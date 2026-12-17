import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, BellRing } from 'lucide-react';
import { Faq, type FaqItem } from '@/components/Faq';
import { InView } from '@/components/InView';
import { PreviewNote } from '@/components/PreviewNote';
import { ScreenFrame } from '@/components/ScreenFrame';
import { MiniMock } from '@/components/mockups/MiniMock';
import { ClickEvents } from '@/components/early-access/ClickEvents';
import { Audience } from '@/components/love/Audience';
import { ClaimSheet } from '@/components/love/ClaimSheet';
import { HomeScreenGuide } from '@/components/love/HomeScreenGuide';
import { Foot, HomeScreenPhone, Top } from '@/components/love/LandingParts';
import { PreviewBar } from '@/components/love/PreviewBar';
import { StickyClaim } from '@/components/love/StickyClaim';
import { Tbc } from '@/components/love/Tbc';
import { ADDRESS_LINES, LEGAL_NAME } from '@/content/company';
import { CAPABILITIES } from '@/content/home';
import { CARD_TIERS } from '@/content/plans';
import { getPlans } from '@/lib/console-data';
import { featureValue, money, planByConsoleKey } from '@/lib/console-plans';
import { LOVE, LOVE_PATH, loveHidden, loveMissing, worthOfDays } from '@/lib/love100';
import { pageMeta } from '@/lib/site';

export function generateMetadata(): Metadata {
  return pageMeta('Get Linkist Pro free for 100 days', 'Remember who you meet, why they matter and when to follow up. Claim 100 days of Linkist Pro, free.', LOVE_PATH, {
    image: '/og/100-days-of-love.png',
    noindex: !LOVE.live,
  });
}

/**
 * 100 Days of Love (D105), the landing page for the ads with PopUp Teams. Its sections follow the agency's
 * "Campaign landing page structure" in order; the words start from Surya's mockup (16 December 2026); the look is
 * the site's own: smoke, grey gradient accents, red for the button only. The comparison with separate tools and the
 * testimonials are left out, because there is no source for either yet.
 */

const O = LOVE;
const WHO = O.eligibility ?? 'New members in the UAE';
const CLOSES = O.closes ?? '[closing date]';
const STARTS = O.starts ?? 'the day you sign up';

const PAYS = [
  { title: 'AI Enrichment', body: 'Company, role and context filled in for you, so you spend less time on research.' },
  { title: 'ICP Matching', body: 'Find opportunities already in your network before you pay to look elsewhere.' },
  { title: 'Intelligent Nudges and AI Follow-up', body: 'Miss fewer follow-ups, with a draft ready when the moment comes.' },
  { title: 'Voice notetaker and mini-CRM', body: 'Talk instead of typing, and track deals in the same place.' },
] as const;

/** `y` is where the crop sits on the capture, so the part that matters is readable. Search has no capture of a plain-words query yet, so it plays the home page's example instead. */
const SEARCH_EXAMPLE = CAPABILITIES.find((c) => c.object === 'search')!.mock;
const FEATURES = [
  { title: 'AI Enrichment', body: 'Turn a name into a useful record. You check it before it is saved.', src: '/screens/v6-enrich.png', y: '47%', alt: 'Contact Intelligence screen listing what an enrichment run looks for' },
  { title: 'Natural-Language Search', body: 'Find people by what you remember, not exact names.', src: null, y: '', alt: '' },
  { title: 'ICP Matching', body: 'Say who you are looking for. See who already fits.', src: '/screens/v6-icpdetail.png', y: '30%', alt: 'A connection profile for fintech founders, ready to activate' },
  { title: 'Intelligent Nudges', body: 'See what changed and who needs you today.', src: '/screens/v6-home.png', y: '70.5%', alt: 'Nudges on the dashboard: an ICP match, a contact going cold and a scheduled call' },
] as const;

function faqs(proPrice: string, cancelFree: boolean): FaqItem[] {
  return [
    { q: 'Is it really free?', a: 'Yes, for 100 days. You add a payment card when you sign up, and nothing is charged until day 101.' },
    { q: 'Do I need an NFC card?', a: 'No. Linkist works without one, and you can add a card at any time.' },
    { q: 'What happens on day 101?', a: `Pro carries on and your card is charged: ${proPrice}, whichever you chose.${cancelFree ? ' Cancel before day 101 and you pay nothing; you stay on the free Essential plan.' : ''}` },
    { q: 'What happens to my contacts?', a: 'They stay. If Pro ends, you move to the free Essential plan, and your profile, profile address and contacts are kept. Only the paid features stop.' },
    { q: 'How is my data used?', a: 'You decide how your contacts are used. Linkist protects them and never sells them, and AI stays off until you switch it on.' },
    { q: 'Do I need to download an app?', a: 'No. Linkist runs in your phone’s browser, and you can add it to your home screen so it opens like an app. The App Store and Google Play versions are coming soon.' },
  ];
}

const Claim = ({ place, className = 'btn btn--primary btn--lg', label = 'Claim my 100 days' }: { place: string; className?: string; label?: string }) => (
  <button type="button" className={className} data-claim data-ga4={`love100_${place}_claim`}>
    {label}
  </button>
);

export default async function LovePage() {
  if (loveHidden()) notFound();
  const plans = await getPlans();
  const pro = planByConsoleKey(plans, 'pro')?.price?.AED;
  const yearly = pro?.yearly ?? null;
  const proPrice = pro?.monthly && yearly ? `${money(pro.monthly, 'AED')} a month or ${money(yearly, 'AED')} a year` : 'the Pro price';
  const scans = featureValue(plans, 'ocr_scans', 'pro');
  const cardFrom = CARD_TIERS.find((t) => t.key === 'signature')!.prices.AED.pvc;
  return (
    <div className="ea lv">
      <ClickEvents />
      {O.live ? null : <PreviewBar missing={loveMissing(O).length} />}
      <Top>
        <Claim place="header" className="btn btn--primary btn--sm ea-top__cta" label="Claim 100 days free" />
      </Top>

      <section className="lv-hero" aria-labelledby="lv-title">
        <Image src="/assets/gen/hero-smoke.webp" alt="" aria-hidden="true" fill priority sizes="100vw" className="lv-hero__smoke" />
        <div className="container lv-hero__grid">
          <div>
            <p className="eyebrow eyebrow--pulse">100 Days of Love</p>
            <h1 id="lv-title" className="lv-h1 mt-5">
              Get Linkist Pro free <span className="em-coral">for 100 days.</span>
            </h1>
            <p className="ea-lede mt-6 max-w-[46ch]">Remember who you meet, why they matter and when to follow up. Your personal relationship manager, with AI.</p>
            <Claim place="hero" className="btn btn--primary btn--lg lv-hero__cta mt-8" />
            <p className="lv-small mt-5 max-w-[46ch]">
              No NFC card needed. Add a payment card at sign-up and pay nothing for 100 days. From day 101, Pro is {proPrice}
              <Tbc ok={!!O.cancelFree}>, unless you cancel before</Tbc>.{' '}
              <a href="#terms" className="underline underline-offset-4">
                Terms apply
              </a>
              .
            </p>
          </div>
          <div className="lv-hero__stage">
            <ScreenFrame kind="phone" src="/screens/v6-detail.png" alt="A contact in Linkist: John Jameson, with touchpoints, last contact and details" preview full priority />
            {/* The nudge the agency asked for beside the contact. Example words, read by screen readers as one note. */}
            <div className="lv-nudge" role="note" aria-label="Example nudge: You met John at GITEX. Want to follow up?">
              <p className="lv-nudge__tag">
                <BellRing size={14} aria-hidden="true" /> Follow-up due
              </p>
              <p className="lv-nudge__text">You met John at GITEX. Want to follow up?</p>
              <p className="lv-nudge__acts" aria-hidden="true">
                <span>Draft a message</span>
                <span>Later</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="ea-section lv-glance" aria-labelledby="lv-glance">
        <div className="container">
          <h2 id="lv-glance" className="ea-h2">
            The offer at a glance
          </h2>
          {/* One mark for each day: Pro on every one of them, then a choice. */}
          <InView className="lv-days" threshold={0.3}>
            <div className="lv-days__dots" aria-hidden="true">
              {Array.from({ length: O.days }, (_, i) => (
                <i key={i} style={{ transitionDelay: `${i * 12}ms` }} />
              ))}
            </div>
            <div className="lv-days__ends">
              <p>
                <b>Day 1</b> Pro switches on
              </p>
              <p>
                <b>Day 100</b> Last free day
              </p>
            </div>
          </InView>
          <dl className="lv-facts">
            <div>
              <dt>What you get</dt>
              <dd>
                <b>Full Linkist Pro</b>
                AI Enrichment, ICP Matching, Intelligent Nudges, voice notes and a mini-CRM.
              </dd>
            </div>
            <div>
              <dt>How long</dt>
              <dd>
                <b>100 days</b>
                <Tbc ok={!!O.starts}>From {STARTS}.</Tbc>
              </dd>
            </div>
            <div>
              <dt>Who qualifies</dt>
              <dd>
                <b>
                  <Tbc ok={!!O.eligibility}>{WHO}</Tbc>
                </b>
                <Tbc ok={!!O.eligibility}>One claim per person.</Tbc>
              </dd>
            </div>
            <div>
              <dt>From day 101</dt>
              <dd>
                <b>Pro, at its price</b>
                {proPrice}, whichever you chose, charged to your card. <Tbc ok={!!O.cancelFree}>Cancel before day 101 to pay nothing and keep your contacts.</Tbc>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="lv-slip" aria-labelledby="lv-slip">
        <div className="container lv-slip__grid">
          <div className="lv-slip__photo">
            <Image src="/assets/gen/uc-event.webp" alt="A table covered in business cards, a lanyard and a phone after an event" width={1200} height={896} sizes="(min-width: 960px) 560px, 92vw" />
          </div>
          <div>
            <h2 id="lv-slip" className="ea-h2">
              Let no connection slip.
            </h2>
            <p className="ea-text mt-6">You come home from a conference with a pocketful of cards. By Friday, half of them are just names. The follow-up to the founder from hall 4 never goes out.</p>
            <p className="ea-text mt-4">
              <strong>Linkist keeps the context while it is fresh, and reminds you before the moment passes.</strong>
            </p>
          </div>
        </div>
      </section>

      <section className="ea-section ea-lifted" aria-labelledby="lv-pays">
        <div className="container lv-pays">
          <div className="lv-pays__worth">
            <h2 id="lv-pays" className="ea-h2">
              Why Pro pays for itself
            </h2>
            {yearly ? (
              <>
                <p className="lv-figure mt-8">
                  <span className="lv-figure__about">About</span> {money(worthOfDays(yearly, O.days), 'AED')}
                </p>
                <p className="ea-text mt-4 max-w-[34ch]">
                  That is what 100 days of Pro costs at the yearly price of {money(yearly, 'AED')}. <strong>Yours are free.</strong>
                </p>
              </>
            ) : null}
            <Claim place="value" className="btn btn--secondary mt-8" />
          </div>
          <ul className="lv-pays__list">
            {PAYS.map((p) => (
              <li key={p.title}>
                <h3 className="ea-h3">{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ea-section" aria-labelledby="lv-how">
        <div className="container">
          <h2 id="lv-how" className="ea-h2">
            How it works
          </h2>
          <p className="ea-text mt-3">Three steps, and Linkist is on your phone.</p>
          <ol className="lv-steps">
            <li>
              <div className="lv-steps__view">
                <ScreenFrame kind="phone" alt="The Linkist app’s sign-up screen, with Google, Microsoft and email" src="/love100/app-sign-in.webp" preview full />
              </div>
              <h3 className="ea-h3">
                <span className="ea-num">1</span> Sign up
              </h3>
              <p>With Google or your email. Choose Pro and add a payment card; you get your own 100-day voucher and nothing is charged until day 101.</p>
            </li>
            <li>
              <div className="lv-steps__view">
                <HomeScreenPhone />
              </div>
              <h3 className="ea-h3">
                <span className="ea-num">2</span> Add it to your home screen
              </h3>
              <p>Linkist is a web app, so there is nothing to download. The guide is below.</p>
            </li>
            <li>
              <div className="lv-steps__view">
                <ScreenFrame kind="phone" alt="The Linkist dashboard with your network figures and nudges" src="/screens/v6-home.png" preview full />
              </div>
              <h3 className="ea-h3">
                <span className="ea-num">3</span> Use it like an app
              </h3>
              <p>Tap the icon and add the first person you met today.</p>
            </li>
          </ol>
          <HomeScreenGuide id="lv-guide" />
        </div>
      </section>

      <section className="ea-section ea-lifted" aria-labelledby="lv-pro">
        <div className="container">
          <h2 id="lv-pro" className="ea-h2">
            What Pro does for you
          </h2>
          <ul className="lv-feats">
            {FEATURES.map((f) => (
              <li key={f.title}>
                <div className="lv-feats__text">
                  <h3 className="ea-h3">{f.title}</h3>
                  <p>{f.body}</p>
                </div>
                {f.src ? (
                  <div className="lv-feats__shot">
                    <Image src={f.src} alt={f.alt} fill sizes="(min-width: 768px) 480px, 84vw" style={{ objectFit: 'cover', objectPosition: `50% ${f.y}` }} />
                  </div>
                ) : (
                  <div className="lv-feats__demo">
                    <MiniMock mock={SEARCH_EXAMPLE} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="lv-also">
            <b>Also in Pro:</b> {scans ? `card scans (${scans}), ` : ''}voice notes, relationship heat map, Network Ask, warm introductions, a deal-tracking mini-CRM and five profiles.
          </p>
          <PreviewNote className="!mt-6" />
        </div>
      </section>

      <section className="ea-section" aria-labelledby="lv-who-title">
        <div className="container">
          <h2 id="lv-who-title" className="ea-h2">
            Who it is for
          </h2>
          <Audience />
        </div>
      </section>

      <section className="lv-card" aria-labelledby="lv-card">
        <div className="container">
          <div className="lv-card__panel">
            <Image src="/assets/cards/sample-john-2x.webp" alt="Example Signature NFC card with a logo and the name John Jameson" width={1200} height={760} sizes="(min-width: 768px) 380px, 80vw" className="lv-card__img" />
            <div>
              <h2 id="lv-card" className="ea-h3">
                Optional: add a Signature NFC card
              </h2>
              <p className="mt-3 text-body">
                Your name and logo on a card that opens your live profile in one tap. From {money(cardFrom, 'AED')}, one-time, with UAE shipping included. Every card includes PRM Essential.
              </p>
              <Link href="/nfc-cards" className="link mt-3" data-ga4="love100_see_cards">
                See Signature cards <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="ea-section" aria-labelledby="lv-trust">
        <div className="container lv-trust">
          <h2 id="lv-trust" className="ea-h2">
            Your connections are yours.
          </h2>
          <div>
            <h3 className="ea-h3">Private by design</h3>
            <p>
              You decide how your contacts are used. We protect them and never sell them, and AI stays off until you switch it on.{' '}
              <Link href="/legal/privacy" className="underline underline-offset-4">
                Privacy Policy
              </Link>
            </p>
          </div>
          <div>
            <h3 className="ea-h3">Built in Dubai</h3>
            <p>
              Linkist is made by {LEGAL_NAME}, {ADDRESS_LINES.join(', ')}.
            </p>
          </div>
        </div>
      </section>

      <section className="ea-section ea-lifted">
        <div className="container">
          <Faq items={faqs(proPrice, !!O.cancelFree)} name="love100-faq" eyebrow="Questions" title="Good to know" jsonLd={O.live} />
        </div>
      </section>

      <section className="lv-final">
        <div className="container text-center">
          <h2 className="lv-final__title">
            Capture the people you meet. <span className="em-coral">Remember why they mattered.</span>
          </h2>
          <Claim place="closing" className="btn btn--primary btn--lg mt-9" />
        </div>
      </section>

      <section id="terms" className="ea-terms" aria-labelledby="lv-terms">
        <div className="container">
          <h2 id="lv-terms" className="lv-terms__title">
            Offer terms {O.termsApproved ? null : <Tbc ok={false}>draft, for Linkist to approve</Tbc>}
          </h2>
          <ul className="ea-terms__list">
            <li>Linkist Pro, free for 100 days.</li>
            <li>
              <Tbc ok={!!O.eligibility}>{WHO}, one voucher per person, issued in the app when you sign up through this page and choose Pro.</Tbc>
            </li>
            <li>
              <Tbc ok={!!O.starts}>The 100 days run from {STARTS}.</Tbc>
            </li>
            <li>
              <Tbc ok={!!O.closes}>Claim by {CLOSES}.</Tbc>
            </li>
            <li>
              A payment card is needed to start. Nothing is charged during the 100 days.
            </li>
            <li>
              From day 101 your card is charged for Pro, {proPrice}, whichever you chose, until you cancel.
            </li>
            <li>
              <Tbc ok={!!O.cancelFree}>Cancel before day 101 and nothing is charged. Your account moves to the free Essential plan and keeps your profile and contacts.</Tbc>
            </li>
            <li>
              The{' '}
              <Link href="/legal/terms" className="underline">
                Linkist Terms of Service
              </Link>{' '}
              apply to your account.
            </li>
          </ul>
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
