import { clientIp, rateLimit, readJsonObject, sendMail, tooMany, verifyTurnstile } from '@/lib/forms';

/** One field of the form as trimmed text, cut to `max` characters, and empty when the form sent anything but text. */
type Field = (name: string, max: number) => string;

/** What a form's fields add up to. */
interface Message {
  /** A sentence for every field that needs correcting. The mail goes only when there is none. */
  readonly wrong: Readonly<Record<string, string | false>>;
  /** The email the team gets. */
  readonly mail: { readonly subject: string; readonly text: string; readonly replyTo?: string };
}

export const looksLikeEmail = (address: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
export const CHECK_EMAIL = 'Please check the email address.';

const reply = (body: object, status = 200) => Response.json(body, { status });

/**
 * The route behind one of the site's short forms, which end up as an email to the team. Each address gets five
 * tries in ten minutes. Whoever fills in the hidden `website` field is a robot: it is told all went well, and
 * nothing is sent. Then come the form's own checks, Cloudflare's check for people while it is on, and the mail.
 */
export function formRoute(name: string, read: (field: Field) => Message) {
  return async function POST(req: Request): Promise<Response> {
    const ip = clientIp(req);
    const limit = rateLimit(`${name}:${ip}`, 5, 10 * 60_000);
    if (!limit.ok) return tooMany(limit.retryAfter);

    const sent = await readJsonObject(req);
    if (!sent) return reply({ error: 'This route takes a form as a JSON object.' }, 400);
    const field: Field = (key, max) => {
      const value = sent[key];
      return typeof value === 'string' ? value.trim().slice(0, max) : '';
    };
    if (field('website', 1)) return reply({ ok: true });

    const { wrong, mail } = read(field);
    const errors = Object.entries(wrong).filter(([, words]) => words);
    if (errors.length) return reply({ errors: Object.fromEntries(errors) }, 422);

    const person = await verifyTurnstile(field('turnstile', 4000), ip);
    if (!person.ok) return reply({ error: person.reason, turnstile: true }, person.status);

    const delivery = await sendMail({ to: process.env['LEAD_TO'], ...mail });
    return delivery.ok ? reply({ ok: true }) : reply({ error: delivery.reason }, delivery.status);
  };
}
