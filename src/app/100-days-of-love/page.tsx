import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Heart } from 'lucide-react';
import { Faq, type FaqItem } from '@/components/Faq';
import { ClickEvents } from '@/components/early-access/ClickEvents';
import { AppReel } from '@/components/love/AppReel';
import { ClaimSheet } from '@/components/love/ClaimSheet';
import { Foot, Top } from '@/components/love/LandingParts';
import { LOVE_STEPS, LoveFeatures } from '@/components/love/LoveFeatures';
import { PreviewBar } from '@/components/love/PreviewBar';
import { StickyClaim } from '@/components/love/StickyClaim';
import { Tbc } from '@/components/love/Tbc';
import { getPlans } from '@/lib/console-data';
import { money, planByConsoleKey } from '@/lib/console-plans';
import { LOVE, LOVE_INDIA_YEARLY, LOVE_PATH, loveHidden, loveMissing } from '@/lib/love100';
import { COMPANY, pageMeta } from '@/lib/site';

export function generateMetadata(): Metadata {
  return pageMeta('Linkist Pro free for 100 days', 'Remember who you meet, why they matter and when to reconnect. Experience Linkist Pro, your AI-powered personal relationship manager, free for 100 days.', LOVE_PATH, {
    image: '/og/100-days-of-love.png',
    noindex: !LOVE.live,
  });
}

/**
 * 100 Days of Love (D105, rebuilt in D110). Sections, words and order follow Surya's full-page layout and Liju's
 * hero (18 December 2026); the phone shows real app captures, as Surya asked, not a drawn screen. Pro is sold yearly
 * only on this page: no monthly price anywhere (Surya, 18 December). The yearly price comes from the Admin Console.
 */

const O = LOVE;
const CLOSES = O.closes ?? '[closing date]';

const AUDIENCES = [
  { title: 'Entrepreneurs & business owners', body: 'Keep customers, investors and strategic partners connected as your business grows.' },
  { title: 'Sales & business development', body: 'Identify relevant prospects and keep the next conversation from slipping away.' },
  { title: 'Consultants & freelancers', body: 'Turn introductions into trusted client relationships and referrals.' },
  { title: 'Active networkers', body: 'Make every conference, community event and professional meeting more meaningful.' },
] as const;

const ALSO = ['Relationship health', 'Network Ask', 'AI follow-up drafts', 'Mini-CRM', 'Digital profiles'] as const;

function faqs(yearly: string): FaqItem[] {
  return [
    { q: 'Is Linkist Pro really free for 100 days?', a: 'Yes. You get 100 days of Pro access without any subscription payment. A valid payment card is required to activate the trial.' },
    { q: 'Why is a payment card required?', a: 'Your card is registered to enable continued Pro access after your trial. No subscription payment is taken during the free period.' },
    { q: 'What happens after 100 days?', a: `Unless you cancel before the trial ends, your payment card is automatically charged ${yearly} (${LOVE_INDIA_YEARLY} in India) for the next 12 months of Linkist Pro. The annual subscription renews unless cancelled before renewal.` },
    { q: 'How do I cancel before being charged?', a: 'Manage your subscription in your Linkist billing section. Cancel before your trial ends to avoid the annual subscription charge.' },
    { q: 'What happens to my contacts if I cancel?', a: 'Your account moves to the free Essential plan. Your contacts and profile are retained, subject to applicable plan limits.' },
    { q: 'Do I need an NFC card or a download?', a: 'No. Use Linkist directly through your browser. You can optionally add it to your phone’s home screen.' },
    { q: 'Are there limits on AI features?', a: 'The trial includes Pro features subject to the applicable Pro plan credit allowance and usage limits. Review the limits when activating your trial.' },
    { q: 'How is my contact information used?', a: 'Linkist helps organise your contacts and context, and AI features work with the permissions you provide. Read the Privacy Policy for details.', links: [{ label: 'Privacy Policy', href: '/legal/privacy' }] },
  ];
}

const Claim = ({ place, className = 'btn btn--primary btn--lg' }: { place: string; className?: string }) => (
  <button type="button" className={className} data-claim data-ga4={`love100_${place}_claim`}>
    Start my 100 days free
  </button>
);

const Tick = ({ children }: { children: string }) => (
  <li>
    <Check size={15} aria-hidden="true" />
    {children}
  </li>
);

export default async function LovePage() {
  if (loveHidden()) notFound();
  const plans = await getPlans();
  const pro = planByConsoleKey(plans, 'pro')?.price?.AED;
  const yearly = pro?.yearly ? money(pro.yearly, 'AED') : 'the yearly Pro price';
  const zero = money(0, 'AED');
  return (
    <div className="ea lv">
      <ClickEvents />
      {O.live ? null : <PreviewBar missing={loveMissing(O).length} />}
      <Top>
        <nav aria-label="On this page" className="lv-nav">
          <a href="#explore">Explore Pro</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>
        <Claim place="header" className="btn btn--primary btn--sm ea-top__cta" />
      </Top>

      <section className="lv-hero" aria-labelledby="lv-title">
        <Image src="/assets/gen/hero-smoke.webp" alt="" aria-hidden="true" fill priority sizes="100vw" className="lv-hero__smoke" />
        <div className="container lv-hero__grid">
          <div>
            <p className="lv-eyebrow">
              <Heart size={16} aria-hidden="true" /> 100 Days of Love
            </p>
            <h1 id="lv-title" className="lv-h1 mt-5">
              Build relationships that last. <span className="em-coral block">100 days. On us.</span>
            </h1>
            <p className="lv-hero__lede mt-6">Remember who you meet, why they matter and when to reconnect.</p>
            <p className="ea-text mt-4 max-w-[48ch]">Experience Linkist Pro, your AI-powered personal relationship manager, free for 100 days.</p>
            <ul className="lv-ticks lv-ticks--row mt-6">
              <Tick>Full Pro access</Tick>
              <Tick>{`${zero} today`}</Tick>
            </ul>
            <Claim place="hero" className="btn btn--primary btn--lg lv-hero__cta mt-8" />
            <p className="lv-small mt-5 max-w-[52ch]">
              <strong className="text-white">Payment card required.</strong> {yearly}/year is automatically charged after the 100-day trial, unless you cancel before it ends.{' '}
              <a href="#terms" className="underline underline-offset-4">
                Offer terms
              </a>
            </p>
          </div>
          <div className="lv-hero__stage">
            <AppReel />
          </div>
        </div>
      </section>

      <section className="ea-section lv-offer" aria-labelledby="lv-offer">
        <div className="container">
          <div className="lv-center">
            <h2 id="lv-offer" className="ea-h2">
              100 free days. No payment today.
            </h2>
            <p className="ea-text mt-4">Enjoy Linkist Pro now. Your annual subscription begins after the trial unless you cancel.</p>
          </div>
          <div className="lv-plan">
            <div className="lv-plan__cards">
              <div className="lv-plan__card lv-plan__card--free">
                <p className="lv-plan__when">Days 1–100</p>
                <p className="lv-plan__name">100 days free</p>
                <p className="lv-plan__price">{zero}</p>
                <p className="lv-plan__note">Your trial begins when Pro is activated.</p>
              </div>
              <div className="lv-plan__card">
                <p className="lv-plan__when">From day 101</p>
                <p className="lv-plan__name">12 months of Pro</p>
                <p className="lv-plan__price">
                  {yearly} <small>/ year</small>
                </p>
                <p className="lv-plan__note">Charged automatically unless you cancel before your trial ends.</p>
              </div>
            </div>
            <ol className="lv-line" aria-label="When you pay">
              <li>Trial activation</li>
              <li>First annual payment</li>
              <li>Annual renewal</li>
            </ol>
            <ul className="lv-ticks lv-plan__ticks">
              <Tick>Full Pro access</Tick>
              <Tick>No subscription payment during trial</Tick>
              <Tick>Cancel before trial ends</Tick>
            </ul>
          </div>
          <p className="lv-small mt-6 text-center">
            Eligibility and Pro plan usage limits apply.{' '}
            <a href="#terms" className="underline underline-offset-4">
              View offer terms
            </a>
            .
          </p>
        </div>
      </section>

      <section className="ea-section lv-moment" aria-labelledby="lv-moment">
        <div className="container lv-moment__grid">
          <div className="lv-moment__photo">
            <Image src="/assets/gen/event.webp" alt="Professionals talking with their phones in hand at an evening event on a Dubai rooftop" width={1376} height={768} sizes="(min-width: 900px) 600px, 92vw" />
          </div>
          <div>
            <p className="lv-eyebrow">The moment after the meeting</p>
            <h2 id="lv-moment" className="ea-h2 mt-4">
              A great connection shouldn’t end with a handshake.
            </h2>
            <p className="ea-text mt-6">You meet potential customers, partners and future collaborators every day. Weeks later, a name becomes a blur, the conversation fades and a promising opportunity is missed.</p>
            <p className="ea-text mt-4">
              <strong className="text-white">Linkist keeps the people, the context and the next step together.</strong> Build relationships long after the first introduction.
            </p>
            <a href="#explore" className="lv-link mt-6">
              See what Linkist Pro can do
            </a>
          </div>
        </div>
      </section>

      <section id="explore" className="ea-section lv-explore" aria-labelledby="lv-explore">
        <div className="container">
          <p className="lv-eyebrow">Relationship intelligence</p>
          <h2 id="lv-explore" className="ea-h2 mt-4 max-w-[18ch]">
            From a first meeting to a lasting connection.
          </h2>
          <p className="ea-text mt-4">Capture, remember, discover and reconnect with the people who matter.</p>
          <nav aria-label="Pro features" className="lv-steps4">
            {LOVE_STEPS.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                <b>{s.name}</b>
                <span>{s.line}</span>
              </a>
            ))}
          </nav>
          <LoveFeatures />
          <div className="lv-also">
            <b>Also included in Pro</b>
            <ul>
              {ALSO.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="ea-section lv-who" aria-labelledby="lv-who">
        <div className="container">
          <h2 id="lv-who" className="ea-h2 lv-center max-w-[20ch]">
            Built for people who grow through relationships.
          </h2>
          <ul className="lv-who__grid">
            {AUDIENCES.map((a) => (
              <li key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="how" className="ea-section lv-how" aria-labelledby="lv-how">
        <div className="container lv-center">
          <h2 id="lv-how" className="ea-h2">
            Get started in three simple steps.
          </h2>
          <p className="ea-text mt-4">No physical card or app-store download required.</p>
          <ol className="lv-how__steps">
            <li>
              <span className="lv-how__num">1</span>
              <h3>Create your account</h3>
              <p>Sign up with Google or your email address.</p>
            </li>
            <li>
              <span className="lv-how__num">2</span>
              <h3>Activate your 100 free days</h3>
              <p>Register your payment card. No subscription payment today.</p>
            </li>
            <li>
              <span className="lv-how__num">3</span>
              <h3>Start building relationships</h3>
              <p>Import contacts, capture conversations and explore your network.</p>
            </li>
          </ol>
          <Claim place="steps" className="btn btn--primary btn--lg mt-10" />
          <p className="lv-small mt-4">Payment card required. {yearly}/year after trial unless cancelled beforehand.</p>
        </div>
      </section>

      <section className="ea-section lv-trust" aria-labelledby="lv-trust">
        <div className="container lv-trust__grid">
          <div>
            <p className="lv-eyebrow">Your trust matters</p>
            <h2 id="lv-trust" className="ea-h2 mt-4">
              Your relationships. Your data. Your control.
            </h2>
          </div>
          <ul className="lv-trust__list">
            <li>
              <Check size={16} aria-hidden="true" />
              <div>
                <h3>Privacy first</h3>
                <p>
                  You decide how your contacts are used. Linkist does not sell your contact information.{' '}
                  <Link href="/legal/privacy" className="underline underline-offset-4">
                    Privacy Policy
                  </Link>
                </p>
              </div>
            </li>
            <li>
              <Check size={16} aria-hidden="true" />
              <div>
                <h3>Clear billing</h3>
                <p>No subscription payment during your trial. Manage your subscription from your account.</p>
              </div>
            </li>
            <li>
              <Check size={16} aria-hidden="true" />
              <div>
                <h3>Built in Dubai</h3>
                <p>Developed by {COMPANY}, with relationships at the heart of the product.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section id="faq" className="ea-section">
        <div className="container">
          <Faq items={faqs(yearly)} name="love100-faq" eyebrow="Questions" title="Good to know." lede="Everything you need to know before your 100 days begin." jsonLd={O.live} />
        </div>
      </section>

      <section className="lv-final">
        <div className="container text-center">
          <p className="lv-eyebrow justify-center">
            <Heart size={16} aria-hidden="true" /> 100 Days of Love
          </p>
          <h2 className="lv-final__title mt-5">Give your relationships the attention they deserve.</h2>
          <p className="ea-text mx-auto mt-5">Experience Linkist Pro free for 100 days.</p>
          <Claim place="closing" className="btn btn--primary btn--lg mt-8" />
          <p className="lv-small mx-auto mt-5 max-w-[46ch]">
            {zero} today. Payment card required. {yearly}/year after your trial unless cancelled before it ends.
          </p>
        </div>
      </section>

      <section id="terms" className="ea-terms" aria-labelledby="lv-terms">
        <div className="container">
          <h2 id="lv-terms" className="lv-terms__title">
            Offer terms {O.termsApproved ? null : <Tbc ok={false}>draft, for Linkist to approve</Tbc>}
          </h2>
          <ul className="ea-terms__list">
            <li>100 days of Linkist Pro without a subscription payment, beginning upon successful trial activation.</li>
            <li>A valid payment card is required at activation.</li>
            <li>
              After the trial, {yearly} ({LOVE_INDIA_YEARLY} in India) is automatically charged for the following 12 months unless you cancel before the trial ends.
            </li>
            <li>Annual renewal is automatic unless cancelled before renewal. Pro plan usage limits apply.</li>
            <li>Cancel before your trial ends to avoid the subscription charge. Essential plan retention is subject to its applicable limits.</li>
            <li>{O.eligibility}, new accounts only. One trial per email address and per mobile number.</li>
            <li>
              <Tbc ok={!!O.closes}>Claim by {CLOSES}.</Tbc>
            </li>
          </ul>
          <p className="mt-4 text-sm text-muted">
            See the{' '}
            <Link href="/legal/terms" className="underline">
              Linkist Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/legal/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>

      <Foot termsHref="#terms" />
      {/* On a phone the button stays in reach; the page ends with room for it, so it never covers the footer. */}
      <StickyClaim>
        <Claim place="sticky" className="btn btn--primary w-full" />
      </StickyClaim>
      <ClaimSheet />
    </div>
  );
}
