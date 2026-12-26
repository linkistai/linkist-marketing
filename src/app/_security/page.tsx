import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { ShieldCheck } from 'lucide-react';
import { StartFree, TextLink } from '@/components/Button';
import { ClosingBand } from '@/components/ClosingBand';
import { Faq } from '@/components/Faq';
import { Section, SectionHead } from '@/components/Section';
import { CONTACT_DATA, CONTROLLER, CONTROLS, DPO_EMAIL_PUBLISHED, PRIVACY_EMAIL_PUBLISHED, PRIVACY_URL, PROVIDERS, RETENTION, RIGHTS, SECURITY_FAQ, SECURITY_NOT_PUBLISHED, SITE_CONTROLS, SUPPORT_EMAIL_PUBLISHED, TERMS_URL, TRANSFER_SAFEGUARDS } from '@/content/trust';
import { pageMeta } from '@/lib/site';
import { J } from '@/content/journeys';

export const metadata: Metadata = pageMeta(
  'Security and trust',
  'Where your data lives, who can see it, how it is protected, what you can ask for, and what Linkist has not published yet. Written for a sceptical reader from the published Terms and Privacy.',
  '/security',
  { image: '/og/security.png' },
);

const GLANCE = [
  ['Sign-in', 'Email or mobile number and a one-time code, a password you set, biometrics when enabled'],
  ['Law', 'The United Arab Emirates as applied in Dubai, plus your local consumer protection'],
  ['Responsible', CONTROLLER.name + ', Dubai'],
  ['Named providers', 'None yet; a list at linkist.ai/legal/providers is promised'],
  ['Attestations', 'None claimed'],
] as const;

/**
 * Removed from the website on 29 September 2026 (owner). The folder is private (`_security`, outside
 * routing), /security redirects to the Privacy part of the Terms and Privacy (next.config.ts), and nothing links here. To publish it again:
 * rename the folder to `security`, drop the redirect, and put the footer link and the sitemap entry back.
 */
export default function SecurityPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Security', href: '/security' }]}
        eyebrow="Security and trust"
        title={
          <>
            Check every line <span className="em-coral">for yourself</span>.
          </>
        }
        lede="Where your data lives, who sees it, how it is protected, your rights, and what is not published yet. Every line is sourced."
        ctas={
          <>
            <StartFree href={J.individual} />
            <TextLink href="#not-yet">What is not published yet</TextLink>
          </>
        }
        side={
          <dl className="card card--panel w-full divide-y divide-line p-2">
            {GLANCE.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[120px_1fr] gap-3 px-4 py-3.5 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <Section tone="charcoal" id="controls" glow>
        <SectionHead eyebrow={`${CONTROLS.length} controls`} title={<>What protects your data, and where it is <span className="em-coral">written</span>.</>} lede="The measures the document names, plus the sign-in screen. T is Part 1, P is Part 2." center />
        <ol className="mt-12 grid gap-4 md:grid-cols-2" data-reveal="rise" data-reveal-stagger="0.05">
          {CONTROLS.map((c, i) => (
            <li key={c.title} className="card lift p-6">
              <div className="flex items-center gap-3">
                <span className="inline-grid h-8 w-8 flex-none place-items-center rounded-full bg-crimson font-body text-sm font-semibold text-white">{i + 1}</span>
                <h2 className="display-3 text-[20px]">{c.title}</h2>
              </div>
              <p className="mt-3 text-sm text-body">{c.body}</p>
              <p className="mt-3 font-body text-[11px] text-muted">{c.source}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="providers">
        <SectionHead eyebrow="Who receives data" title={<>{PROVIDERS.length} categories, <span className="em-coral">no names</span> yet.</>} lede="Linkist never sells personal data. The document lists who receives it but names no company yet." center />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" data-reveal="rise" data-reveal-stagger="0.04">
          {PROVIDERS.map((p) => (
            <li key={p.role} className="card card--sm p-4">
              <p className="text-sm font-semibold">{p.role}</p>
              <p className="mt-1 text-xs text-muted">{p.named ?? 'Not named in the document'}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="card p-6" data-reveal="rise">
            <h3 className="font-semibold">Data that moves between countries</h3>
            <p className="mt-2 text-sm text-body">Service providers may be in other countries. When data moves between countries, the document says these protections are used:</p>
            <ul className="mt-3 flex flex-col gap-1 pl-5 text-sm text-body" style={{ listStyle: 'disc' }}>
              {TRANSFER_SAFEGUARDS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="mt-3 font-body text-[11px] text-muted">P 9</p>
          </div>
          <div className="card p-6" data-reveal="rise">
            <h3 className="font-semibold">The people in your contacts</h3>
            <ul className="mt-3 flex flex-col gap-2 pl-5 text-sm text-body" style={{ listStyle: 'disc' }}>
              {CONTACT_DATA.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="mt-3 font-body text-[11px] text-muted">T 7, 11; P 7</p>
          </div>
        </div>
      </Section>

      <Section tone="charcoal" id="retention">
        <SectionHead eyebrow="How long" title={<>Retention, in <span className="em-coral">one table</span>.</>} lede="Payments and invoices stay as long as tax law requires." center />
        <div className="table-wrap mx-auto mt-10 max-w-3xl" tabIndex={0} role="region" aria-label="How long each kind of data is kept. Scroll sideways to see all of it.">
          <table className="table w-full text-sm">
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">Kept for</th>
              </tr>
            </thead>
            <tbody>
              {RETENTION.map((r) => (
                <tr key={r.what}>
                  <th scope="row" className="text-left font-medium">
                    {r.what}
                  </th>
                  <td className="text-body">{r.period}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center font-body text-[11px] text-muted">P 10</p>
      </Section>

      <Section id="rights">
        <div className="grid gap-10 lg:grid-cols-2">
          <div data-reveal="rise">
            <p className="eyebrow">Your rights</p>
            <h2 className="display-2 mt-4">
              What you can <span className="em-coral">ask for</span>.
            </h2>
            <ul className="mt-6 flex flex-col gap-3">
              {RIGHTS.map((r) => (
                <li key={r} className="flex gap-3 text-md text-body">
                  <ShieldCheck size={18} aria-hidden="true" className="mt-0.5 flex-none text-coral" />
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted">Use Settings, Privacy or email privacy@linkist.ai. Linkist may need to confirm who you are and replies within 30 days, or sooner if your local law requires. P 11.</p>
          </div>
          <div className="card self-start p-7" data-reveal="rise">
            <p className="eyebrow">Who is responsible</p>
            <p className="mt-4 font-semibold">{CONTROLLER.name}</p>
            <p className="mt-1 text-sm text-body">{CONTROLLER.address}</p>
            <p className="mt-4 text-sm text-body">
              Privacy: {PRIVACY_EMAIL_PUBLISHED}
              <br />
              Data Protection Officer: {DPO_EMAIL_PUBLISHED}
              <br />
              Support: {SUPPORT_EMAIL_PUBLISHED}
            </p>
            <p className="mt-4 text-sm text-body">Governing law: {CONTROLLER.law}.</p>
            <p className="mt-4 text-sm">
              <a href={TERMS_URL} className="underline">
                Terms and Privacy
              </a>
              <span className="text-muted"> · </span>
              <a href={PRIVACY_URL} className="underline">
                Part 2, Privacy
              </a>
            </p>
            <p className="mt-3 font-body text-[11px] text-muted">P 1, 16; T 19, 20</p>
          </div>
        </div>
      </Section>

      <Section tone="charcoal" id="this-website">
        <SectionHead eyebrow="This website" title={<>What belongs to <span className="em-coral">this site</span>, not the app.</>} lede="The five controls that belong to this marketing site." center />
        <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-5" data-reveal="rise" data-reveal-stagger="0.05">
          {SITE_CONTROLS.map((c) => (
            <li key={c.title} className="card card--hover p-5">
              <ShieldCheck size={18} aria-hidden="true" className="text-coral" />
              <h3 className="mt-3 font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm text-body">{c.body}</p>
              <p className="mt-3 font-body text-[11px] text-muted">{c.source}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="charcoal" id="not-yet">
        <SectionHead eyebrow="Not published yet" title={<>What Linkist does <span className="em-coral">not claim</span>, in plain words.</>} lede="The gaps today." center />
        <ul className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-2" data-reveal="rise" data-reveal-stagger="0.06">
          {SECURITY_NOT_PUBLISHED.map((n) => (
            <li key={n} className="card flex gap-3 p-5">
              <ShieldCheck size={18} aria-hidden="true" className="mt-0.5 flex-none text-coral" />
              <p className="text-sm text-body">{n}</p>
            </li>
          ))}
        </ul>
      </Section>

      <section id="faq" className="section">
        <div className="container">
          <Faq items={SECURITY_FAQ} name="security-faq" jsonLd title="Security, answered." />
        </div>
      </section>

      <ClosingBand href={J.individual} line1="Your contacts, your rules." line2="Start with an email or a mobile number." reassurance="Free, no card needed." />
    </>
  );
}
