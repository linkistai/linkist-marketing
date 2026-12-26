import type { HelpEntry } from '@/content/help';
import { clientIp, postJson, rateLimit, readJsonObject, tooMany } from '@/lib/forms';
import { search } from '@/lib/knowledge';

export const runtime = 'nodejs';

const BRIEF = [
  'You are the assistant on the Linkist website.',
  'Answer only from the help entries in the message. When they do not hold the answer, say that you do not know and point to the help centre or support@linkist.ai.',
  'Never make up a feature, a price or a compliance claim.',
  'Write British English, plain and calm, in under 90 words, without em dashes.',
].join(' ');

const reply = (answer: string | null, status = 200) => Response.json({ answer }, { status });

/** The entries put into one short answer by Claude, or null when Claude cannot be reached or refuses. */
async function phrase(question: string, entries: readonly HelpEntry[], key: string): Promise<string | null> {
  const context = entries.map(({ q, a }) => `Q: ${q}\nA: ${a}`).join('\n\n');
  const res = await postJson(
    'https://api.anthropic.com/v1/messages',
    {
      model: process.env['ANTHROPIC_MODEL']?.trim() || 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: BRIEF,
      messages: [{ role: 'user', content: `Context:\n${context}\n\nQuestion: ${question}` }],
    },
    { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
  );
  if (!res?.ok) return null;
  const said: { content?: { type: string; text?: string }[] } | null = await res.json().catch(() => null);
  return said?.content?.find(({ type }) => type === 'text')?.text?.trim() || null;
}

/**
 * Puts the assistant's answer into Claude's words when the site has a key for it. The browser has already found an
 * answer in the help centre by itself, and shows that one whenever this route has none to give. The entries are
 * looked up again here, so nobody can slip in their own. Nothing is logged or kept.
 */
export async function POST(req: Request): Promise<Response> {
  const key = process.env['ANTHROPIC_API_KEY'];
  if (!key) return Response.json({ answer: null, configured: false });
  const limit = rateLimit(`chat:${clientIp(req)}`, 20, 10 * 60_000);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const sent = await readJsonObject(req);
  if (!sent) return Response.json({ error: 'This route takes a question as a JSON object.' }, { status: 400 });
  const question = typeof sent['question'] === 'string' ? sent['question'].trim().slice(0, 500) : '';
  const entries = search(question).map((hit) => hit.entry);
  if (!entries.length) return reply(null);

  const answer = await phrase(question, entries, key);
  return reply(answer, answer ? 200 : 502);
}
