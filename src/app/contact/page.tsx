import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ContactForm } from '@/components/forms/ContactForm';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/Section';
import { ADDRESS_LINES, CONTACT_ROUTES, LEGAL_NAME, PHONE, type ContactRoute } from '@/content/company';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
  'Contact',
  'Support, privacy and data requests, partnerships and teams, press, security. Published addresses, a phone and WhatsApp line, the company address in Dubai South, and a form that reaches a real inbox.',
  '/contact',
  { image: '/og/contact.png' },
);

/** One way to reach the company: what it is for, then the address or the number. */
function Way({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="card p-6">
      <h2 className="display-3 text-[22px]">{title}</h2>
      {children}
    </div>
  );
}

function Inbox({ title, body, to, extra }: ContactRoute) {
  return (
    <Way title={title}>
      <p className="mt-2 text-sm text-body">{body}</p>
      {to ? (
        <p className="mt-3 font-body text-sm">
          <a href={`mailto:${to}`}>{to}</a>
        </p>
      ) : (
        <p className="mt-3 text-sm text-muted">No dedicated address yet. Use the form with this topic.</p>
      )}
      {extra && <p className="mt-1 text-xs text-muted">{extra}</p>}
    </Way>
  );
}

/** Contact (brief 4): the routes, with published addresses and environment overrides (C12), the form, and the company address. */
export default function ContactPage() {
  const [street, city] = ADDRESS_LINES;
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Contact', href: '/contact' }]}
        eyebrow="Contact"
        title={
          <>
            Talk to the <span className="em-coral">Linkist team</span>.
          </>
        }
        lede="Self-serve and free, so no sales call. Everything else reaches a real inbox."
      />
      <Section tone="charcoal">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-4">
            {CONTACT_ROUTES.map((route) => (
              <Inbox {...route} key={route.key} />
            ))}
            <Way title="Phone and WhatsApp">
              <p className="mt-2 text-sm text-body">The number the company publishes on linkist.ai.</p>
              <p className="mt-3 flex flex-wrap gap-4 font-body text-sm">
                <a href={PHONE.tel}>{PHONE.display}</a>
                <a href={PHONE.whatsapp} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </p>
            </Way>
            <Way title="Post">
              <p className="mt-2 text-sm text-body">
                {LEGAL_NAME}, trading as Linkist
                <br />
                {street}
                <br />
                {city}
              </p>
            </Way>
            <p className="text-sm text-muted">
              Need an answer now? Look in the{' '}
              <Link className="underline" href="/help">
                help centre
              </Link>
              , or let the{' '}
              <Link className="underline" href="/chat">
                assistant
              </Link>{' '}
              look it up for you, day or night.
            </p>
          </div>
          <section className="card p-6 sm:p-8" aria-labelledby="message">
            <h2 id="message" className="display-3">
              Send a message
            </h2>
            <p className="mt-2 text-sm text-body">Support, teams, partnerships, press, security or the design partner programme. Pick the topic and it lands with the right person.</p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </section>
        </div>
      </Section>
    </>
  );
}
