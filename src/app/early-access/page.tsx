import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle, Play, Star, Zap, type LucideIcon } from 'lucide-react';
import { CookieChoicesLink } from '@/components/CookieChoicesLink';
import { ApplyForm } from '@/components/early-access/ApplyForm';
import { ClaimForm } from '@/components/early-access/ClaimForm';
import { ClickEvents } from '@/components/early-access/ClickEvents';
import { closedState } from '@/lib/early-access';
import { COMPANY, pageMeta } from '@/lib/site';

const closedNow = () => closedState(new Date(), process.env['EARLY_ACCESS_CLOSED']);

export function generateMetadata(): Metadata {
  return closedNow()
    ? pageMeta('Our launch offer has ended', 'Linkist’s complimentary one-year Pro offer closed at 5 PM UAE time on 11 December 2026. Apply for special consideration.', '/early-access', { image: '/og/early-access.png' })
    : pageMeta('Get early access', 'To mark the UAE’s 55th National Day, we’re giving professionals in the UAE early access and the chance to help shape Linkist.', '/early-access', { image: '/og/early-access.png' });
}

/**
 * Rendered on every request, so the page turns into the post-offer page at 5 PM UAE time on 11 December 2026
 * (D98) to the second, with no rebuild. A claim sent from a page opened before then is refused by the API.
 */
export const dynamic = 'force-dynamic';

/**
 * The UAE 55 early access page, word for word and section for section from Linkist's "Early Access
 * UAE 55 Founding Members Page and Ads" (November 2026), drawn in the site's own type, colours and
 * buttons (owner, 16 November 2026, D77), with the text changes in Liju's notes v2.1 and the hand-off to
 * the app from RatioX Labs (17 November 2026, D79), and the hero's words from the owner's mockup (26 November
 * 2026, D83). A landing page for the ads: its own short header and
 * footer stand in for the site's (SiteChrome). The app screens and video stills are cut from the brief,
 * with real people's details blurred.
 */

const GETS: readonly { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Star, title: 'Founding Member status', body: 'Recognised as one of the first people to use Linkist.' },
  { icon: Zap, title: 'Early access', body: 'Use new features before they are released to everyone.' },
];

/**
 * The sign-up as the app runs it (Liju's notes v2.1, section 6), in three steps (owner, 27 November 2026, D86):
 * creating the account and verifying the email are one step. The app fills in the email only; it asks for the
 * name after payment.
 */
const STEPS = [
  { title: 'Claim your place', body: 'Enter your name and email.' },
  { title: 'Create your account', body: 'Your email is filled in. Choose a password, then enter the 6-digit code we send you.' },
  { title: 'Activate Pro', body: 'Your code UAE55 is applied for you. You pay USD 0.' },
] as const;

/** The offer in plain words (RatioX Labs' hand-off, section 6, with Liju's places and date; the survey is a request). */
const TERMS = [
  'Linkist Pro (annual), free for 12 months.',
  'No card needed to start.',
  'After 12 months, Pro continues at AED 400 (USD 100) a year only if you add a card. Otherwise your account moves to the free Essential plan. We’ll remind you first.',
  'For professionals based in the UAE only.',
  'Places are limited, one per person.',
  'Claim by 11 December 2026, 5 PM UAE time.',
  'The feedback survey 2 weeks after you join is a request, not a condition of the offer.',
] as const;

/** What you can do with Linkist Pro, in the words of the team's mockup, Linkist-UAE55-Early-Access.html (owner, 26 November 2026, D84). */
const FEATURES = [
  { title: 'Share your digital business card', body: 'Share your contact details with a tap or a QR code.' },
  { title: 'Capture the cards you collect', body: 'Scan several business cards at once and save the contact details.' },
  { title: 'Fill in missing details', body: 'Linkist looks for missing details about the person and their company.' },
  { title: 'Find the right people in your contacts', body: 'See which contacts match the customer profile you’re looking for.' },
  { title: 'Follow up on what you promised', body: 'Set a reminder to send the proposal, make the introduction or pick up the conversation.' },
  { title: 'Remember who you met', body: 'Add a note about where you met and what you discussed while it’s fresh.' },
  { title: 'Export to your CRM', body: 'Send your contacts to the CRM your team already uses.' },
] as const;

type Shot = { src: string; title: string; body: string; alt: string };

const REMEMBER: readonly Shot[] = [
  { src: '/early-access/remember-1-digital-profile-v2.webp', title: 'Digital profile', body: 'Shared by NFC or QR; saved in one tap', alt: 'Natalie Vale’s digital profile in the Linkist app' },
  { src: '/early-access/remember-2-contact-intelligence-v2.webp', title: 'Contact Intelligence', body: 'Identity verified; ICP match and network value scored', alt: 'Contact Intelligence brief with ICP match and network value scores' },
  { src: '/early-access/remember-3-company-intelligence.webp', title: 'Company Intelligence', body: 'Industry, size, HQ and public signals, with confidence', alt: 'Company Intelligence with industry, company size, headquarters and public signals' },
  { src: '/early-access/remember-4-interaction-log.webp', title: 'Interaction log', body: 'Meetings, calls, intros and notes on one timeline', alt: 'Log Interaction screen with meeting, call, email, message, note and intro types' },
];

const RECONNECT: readonly Shot[] = [
  { src: '/early-access/reconnect-1-daily-dashboard.webp', title: 'Daily dashboard', body: 'AI insight, relationship health and network strength', alt: 'Daily dashboard with relationship health and network strength scores' },
  { src: '/early-access/reconnect-2-smart-signals-v2.webp', title: 'Smart Signals', body: 'Relevance-scored market signals with a suggested next step', alt: 'Smart Signals with a relevance-scored market signal and a suggested next step' },
  { src: '/early-access/reconnect-3-connection-profile.webp', title: 'Connection profile', body: 'Define the ICP once; matching contacts found for you', alt: 'Connection profile with an ICP definition and matching contacts' },
];

const DEMOS = [
  {
    src: '/early-access/demo-business-profile.webp',
    title: 'Create your digital business card',
    body: 'Set up a business profile in minutes and share it by NFC card or QR code.',
    href: 'https://www.youtube.com/watch?v=AemkFHSq9_I',
    length: '1:12',
    alt: 'Linkist demo video, 1 minute 12 seconds',
    event: 'uae55_watch_card_demo',
  },
  {
    src: '/early-access/demo-enrichment.webp',
    title: 'Know who you’re meeting with Contact Intelligence',
    body: 'AI enrichment adds verified role, company and context to every contact.',
    href: 'https://www.youtube.com/watch?v=bUJy8eZwiwE',
    length: '0:44',
    alt: 'Linkist demo video, 44 seconds',
    event: 'uae55_watch_intel_demo',
  },
] as const;

export default function EarlyAccessPage() {
  const closed = closedNow();
  if (closed) return <PostOffer />;
  return (
    <div className="ea">
      {/* Each marked button goes to GA4 as its own event, counted by the link that brought the visitor (D92). */}
      <ClickEvents />
      <Top>
        <a href="#claim" className="btn btn--ghost btn--sm ea-top__cta" data-ga4="uae55_header_claim">
          Claim my year of Pro
        </a>
      </Top>

      <section className="ea-hero">
        <HeroLines />
        <div className="container ea-hero__grid">
          <div>
            <p className="eyebrow eyebrow--accent">Built in the UAE · Celebrating the UAE’s 55th National Day</p>
            <h1 className="ea-h1 mt-5">
              One year of Linkist Pro on us <span className="em-coral">for UAE-based professionals.</span>
            </h1>
            <p className="ea-lede mt-6">
              Linkist helps you remember the people you meet, what you discussed and when to follow up. To mark the UAE’s 55th National Day, we’re inviting professionals in the UAE to join us as Founding Members.
            </p>
            <p className="ea-callout mt-7">
              {/* The amount stays on one line on a phone (D86). */}
              <strong>
                Get 12 months of Linkist Pro, worth <span className="whitespace-nowrap">AED 400 (USD 100)</span>, as a launch offer.
              </strong>{' '}
              No payment details required.
            </p>
          </div>
          <ClaimForm closed={closed} />
        </div>
      </section>

      <section className="ea-section ea-lifted">
        <div className="container">
          <div className="ea-narrow">
            <p className="ea-label">A thank-you to the UAE</p>
            <h2 className="ea-h2 mt-3">Celebrating 55 years of the UAE.</h2>
            <p className="ea-text mt-6">
              Linkist was founded in the UAE, a country that makes it possible to build something new. To mark the UAE’s 55th National Day, we’re giving professionals early access as{' '}
              <strong>Founding Members</strong>, with one year of Linkist Pro,{' '}
              <strong>
                worth <span className="whitespace-nowrap">AED 400 (USD 100)</span>
              </strong>
              , on us.
            </p>
            <p className="ea-text mt-4">Thank you to the UAE, and happy Eid Al Etihad.</p>
            <p className="mt-5 font-semibold">The Linkist team</p>
          </div>
        </div>
      </section>

      <section className="ea-section">
        <div className="container">
          <p className="ea-label">What you get</p>
          <h2 className="ea-h2 mt-3">What you get as a Founding Member</h2>
          <ul className="ea-gets mt-8">
            <li className="card ea-card">
              {/* The usual price struck through: Founding Members pay nothing for the year (D94). */}
              <p className="ea-figure">
                <span className="sr-only">Usually </span>
                <s className="ea-figure__was">
                  AED 400 <span className="ea-figure__usd">(USD 100)</span>
                </s>
                <span className="sr-only">, free for Founding Members</span>
              </p>
              <h3 className="ea-card__title mt-3">One year of Linkist Pro</h3>
              <p className="ea-card__text">
                Full access to the Pro app for 12 months, at no cost. No payment details needed. After 12 months you move to the free Essential plan unless you choose to continue with Pro. We’ll remind you first.
              </p>
            </li>
            {GETS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="card ea-card">
                <Icon size={22} className="ea-icon" aria-hidden="true" />
                <h3 className="ea-card__title mt-4">{title}</h3>
                <p className="ea-card__text">{body}</p>
              </li>
            ))}
            <li className="card ea-card ea-gets__wide">
              <MessageCircle size={22} className="ea-icon" aria-hidden="true" />
              <h3 className="ea-card__title mt-4">A direct line to the team</h3>
              <p className="ea-card__text">Tell us what works and what doesn’t, and help shape the product.</p>
            </li>
          </ul>
          <p className="mt-6 text-[15px]">
            <strong>What we ask in return:</strong> one short feedback survey, 2 weeks after you join.
          </p>
        </div>
      </section>

      <section className="ea-section ea-lifted">
        <div className="container">
          <p className="ea-label">How it works</p>
          <h2 className="ea-h2 mt-3">Three steps, about 60 seconds.</h2>
          <ol className="ea-steps mt-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="ea-step">
                <span className="ea-num" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="ea-card__title">{s.title}</h3>
                  <p className="ea-card__text">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ea-section">
        <div className="container">
          <p className="ea-label">Remember and reconnect</p>
          <h2 className="ea-h2 mt-3">What you can do with Linkist Pro</h2>
          <ul className="ea-features mt-8">
            {FEATURES.map((f) => (
              <li key={f.title} className="card ea-card">
                <h3 className="ea-card__title">{f.title}</h3>
                <p className="ea-card__text">{f.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ea-section ea-lifted">
        <div className="container">
          <p className="ea-label ea-label--live">Live app</p>
          <h2 className="ea-h2 mt-3">See Linkist in action</h2>
          <p className="ea-text mt-3 text-muted">Screens captured from the working Linkist app, October 2026.</p>

          <p className="ea-label mt-12">Remember</p>
          <h3 className="ea-h3 mt-2">Every contact remembered, with context</h3>
          <Phones items={REMEMBER} label="Remember: four app screens" />

          <p className="ea-label mt-14">Reconnect</p>
          <h3 className="ea-h3 mt-2">Decide who to follow up with</h3>
          <Phones items={RECONNECT} label="Reconnect: three app screens" />

          <p className="ea-label mt-14">Product demo</p>
          <h3 className="ea-h3 mt-2">Short walkthroughs, recorded in the working app</h3>
          <ul className="ea-demos mt-6">
            {DEMOS.map((d) => (
              <li key={d.title} className="card ea-demo">
                {/* Out of the tab order, since the Watch link below goes to the same video; screen readers still read it by its alt text. */}
                <a href={d.href} target="_blank" rel="noopener noreferrer" className="ea-demo__thumb" tabIndex={-1} data-ga4={d.event}>
                  <Image src={d.src} alt={d.alt} width={1119} height={622} sizes="(min-width: 768px) 600px, 92vw" />
                </a>
                <div className="ea-demo__body">
                  <h4 className="ea-card__title">{d.title}</h4>
                  <p className="ea-card__text">{d.body}</p>
                  <a href={d.href} target="_blank" rel="noopener noreferrer" className="ea-watch" data-ga4={d.event}>
                    <Play size={13} fill="currentColor" aria-hidden="true" />
                    Watch on YouTube · {d.length}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ea-section ea-final">
        <div className="container text-center">
          <h2 className="ea-h2 mx-auto max-w-[19ch]">Claim your year of Linkist Pro</h2>
          <p className="ea-text mx-auto mt-4 text-muted">Open until 5 PM UAE time on 11 December 2026.</p>
          <a href="#claim" className="btn btn--primary mt-7" data-ga4="uae55_closing_claim">
            Claim my year of Pro
          </a>
        </div>
      </section>

      <section className="ea-terms" aria-labelledby="ea-terms-title">
        <div className="container">
          <h2 id="ea-terms-title" className="ea-label">
            Offer terms
          </h2>
          <ul className="ea-terms__list">
            {TERMS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <Foot />
    </div>
  );
}

/**
 * The page from 5 PM UAE time on 11 December 2026 (the owner's "09 Post-offer landing page", D98): the offer has
 * ended, and anyone who missed it can apply for special consideration on this page. No link here goes to the app.
 */
function PostOffer() {
  return (
    <div className="ea">
      <ClickEvents />
      <Top>
        <a href="#apply" className="btn btn--ghost btn--sm ea-top__cta" data-ga4="uae55_header_apply">
          Apply for Complimentary Pro
        </a>
      </Top>
      <section className="ea-hero ea-post">
        <HeroLines />
        <div className="container">
          <div className="ea-narrow text-center">
            <h1 className="ea-h1">Our Exclusive Launch Offer Has Ended!</h1>
            <p className="ea-post__thanks mt-6">Thank you for the overwhelming response!</p>
            <p className="ea-lede mx-auto mt-4">
              Following the launch of Linkist during GITEX, our complimentary one-year Pro subscription offer worth <span className="whitespace-nowrap">AED 400</span> officially closed at 5 PM UAE time on 11 December 2026.
            </p>
            <h2 className="ea-h2 mt-12">Missed the offer?</h2>
            <p className="ea-lede mx-auto mt-4">If you believe you should still be considered for a complimentary one-year Linkist Pro subscription, submit an application for special consideration. All applications are subject to individual review and approval.</p>
            <a href="#apply" className="btn btn--primary mt-8" data-ga4="uae55_post_apply">
              Apply for Complimentary Pro
            </a>
            <p className="ea-text mx-auto mt-8 text-muted">
              Alternatively, get started with a{' '}
              <Link href="/pricing" className="underline underline-offset-4" data-ga4="uae55_post_free">
                Free account
              </Link>{' '}
              or choose a{' '}
              <Link href="/pricing#compare" className="underline underline-offset-4" data-ga4="uae55_post_plans">
                subscription plan
              </Link>{' '}
              that suits your needs.
            </p>
          </div>
        </div>
      </section>
      <section className="ea-section ea-lifted">
        <div className="container">
          <div className="ea-apply-wrap">
            <ApplyForm />
          </div>
        </div>
      </section>
      <Foot />
    </div>
  );
}

/** The page's short header: the logo, and the button the page passes in. */
function Top({ children }: { children: ReactNode }) {
  return (
    <header className="ea-top">
      <div className="container ea-top__inner">
        <Link href="/">
          <Image src="/brand/lockup.png" alt="Linkist" width={1352} height={422} priority className="h-[30px] w-auto sm:h-[34px]" />
        </Link>
        {children}
      </div>
    </header>
  );
}

function Foot() {
  return (
    <footer className="ea-foot">
      <div className="container ea-foot__inner">
        <Link href="/" className="ea-foot__logo">
          <Image src="/brand/lockup.png" alt="Linkist" width={1352} height={422} className="h-[26px] w-auto" />
        </Link>
        <nav aria-label="Legal" className="ea-foot__links">
          <Link href="/legal/privacy" className="underline">
            Privacy policy
          </Link>
          <Link href="/legal/terms" className="underline">
            Terms
          </Link>
          <CookieChoicesLink />
        </nav>
        <p className="ea-foot__company">Linkist by {COMPANY}</p>
      </div>
    </footer>
  );
}

/** A row of app screens with numbered captions: four across on a wide screen, a sideways scroller on a phone. */
function Phones({ items, label }: { items: readonly Shot[]; label: string }) {
  return (
    <div className="ea-phones-scroll" role="region" aria-label={label} tabIndex={0}>
      <ol className="ea-phones">
        {items.map((s, i) => (
          <li key={s.title} className="ea-phone">
            <Image src={s.src} alt={s.alt} width={484} height={1044} sizes="(min-width: 900px) 290px, 72vw" />
            <div className="ea-phone__cap">
              <span className="ea-num" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <p className="ea-card__title">{s.title}</p>
                <p className="ea-card__text">{s.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Fine lines behind the hero, after the brief's: faint arcs on the right and two crimson rules. Decorative. */
function HeroLines() {
  return (
    <svg className="ea-hero__lines" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1">
        <circle cx="1180" cy="120" r="260" />
        <circle cx="1180" cy="120" r="420" />
        <circle cx="1180" cy="120" r="600" />
      </g>
      <g stroke="rgba(163,22,45,0.45)" strokeWidth="1">
        <line x1="1010" y1="-20" x2="1460" y2="430" />
        <line x1="-40" y1="610" x2="380" y2="790" />
      </g>
    </svg>
  );
}
