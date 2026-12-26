import type { Metadata } from 'next';
import { StartFree, TextLink } from '@/components/Button';
import { ClosingBand } from '@/components/ClosingBand';
import { Faq } from '@/components/Faq';
import { PageHero } from '@/components/PageHero';
import { SectionHead } from '@/components/Section';
import { Bundles } from '@/components/home/Bundles';
import { CardTiers } from '@/components/home/CardTiers';
import { CompareTable } from '@/components/home/CompareTable';
import { PlanCards } from '@/components/home/PlanCards';
import { TopUps } from '@/components/home/TopUps';
import { getPlans } from '@/lib/console-data';
import { fillPlanText, isFree, planSentence } from '@/lib/console-plans';
import { PROTO_ALT } from '@/content/design';
import { PhoneStage } from '@/components/PhoneStage';
import { screen } from '@/lib/screens';
import { J } from '@/content/journeys';
import { pageMeta } from '@/lib/site';

/** Plan names and prices come from the Admin Console (D102); card and bundle prices are the website's own. */
export async function generateMetadata(): Promise<Metadata> {
  const plans = await getPlans();
  const names = plans.plans.filter((p) => p.status === 'live').map((p) => p.name);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : (names[0] ?? 'plans');
  return pageMeta(`Pricing: ${list}`, `Linkist PRM starts free, no card required. ${plans.plans.filter((p) => p.status === 'live' && !isFree(p)).map(planSentence).join(' ')}`, '/pricing', { image: '/og/pricing.png' });
}

const BILLING_FAQ = [
  { q: 'Do I need an NFC card to start?', a: 'No. The Essential plan is free and needs no NFC card. Add a card any time.' },
  { q: 'How does yearly billing work?', a: '{{yearly}} Paid plans renew automatically for the same period unless you cancel (T 14).' },
  { q: 'Which currency am I billed in?', a: 'Every price is listed in US dollars and UAE dirhams; the USD / AED switch beside the prices shows either. The store checks out NFC cards in AED, and the checkout shows the billing currency.' },
  { q: 'Can I cancel?', a: 'Yes. You are responsible for cancelling before the renewal date if you do not want a subscription to renew. What you have paid for runs to the end of its period.' },
  { q: 'Is there an Enterprise plan?', a: '{{plan:enterprise}} Single sign-on, CRM and HRMS integration and product customisation are planned for it.' },
  { q: 'Where do I buy?', a: 'Plans, cards, bundles, AI credit top-ups and invoices are handled in the billing hub at prm.linkist.ai.' },
] as const;

export default async function PricingPage() {
  const plans = await getPlans();
  const faq = BILLING_FAQ.map((f) => ({ q: f.q, a: fillPlanText(f.a, plans) }));
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Pricing', href: '/pricing' }]}
        eyebrow="Linkist PRM pricing"
        title={
          <>
            Start free. <span className="em-coral">Add more</span> when you need it.
          </>
        }
        lede="Four plans to choose from, NFC card is optional. Upgrade when you need richer contact management, AI matching and follow-up, or team collaboration."
        ctas={
          <>
            <StartFree href={J.pricing_hero_start_now} />
            <TextLink href="#compare">Compare PRM plans</TextLink>
          </>
        }
        sideDesktopOnly
        side={<PhoneStage src={screen('v6-home')} alt={PROTO_ALT['v6-home']} width={260} priority />}
      />

      <section id="plans" className="section scroll-mt-[90px] !pt-0">
        <div className="container">
          <PlanCards plans={plans} headingLevel={2} starts={{ essential: J.pricing_prm_essential, enhanced: J.pricing_prm_enhanced, pro: J.pricing_prm_pro }} fallback={J.pricing_hero_start_now} />
        </div>
      </section>

      <section id="compare" className="section section--charcoal scroll-mt-[90px]">
        <div className="container">
          <SectionHead eyebrow="Linkist PRM plans comparison" title={<>Compare the plans <span className="em-coral">feature by feature</span>.</>} lede="What each plan includes, row by row." />
          <div className="mt-10">
            <CompareTable plans={plans} />
          </div>
        </div>
      </section>

      {plans.topUps.length ? (
        <section id="top-ups" className="section scroll-mt-[90px]">
          <div className="container">
            <SectionHead eyebrow="AI credit top-ups" title={<>Top up your <span className="em-coral">AI credits</span>.</>} lede="Add credits to any plan when you need more." />
            <div className="mt-10">
              <TopUps plans={plans} />
            </div>
          </div>
        </section>
      ) : null}

      <section id="cards" className="section section--charcoal">
        <div className="container">
          <SectionHead eyebrow="NFC card pricing" title={<>Tap. Share. Make the <span className="em-coral">first impression</span> count.</>} lede="One-time prices for Starter and Signature in PVC, wood and metal. Every card includes PRM Essential." center />
          <div className="mt-[clamp(40px,5vw,64px)]">
            <CardTiers buy={{ starter: J.pricing_nfc_starter, signature: J.pricing_nfc_signature }} cta={{ href: '/nfc-cards', label: 'Explore NFC cards' }} headingLevel={3} />
          </div>
        </div>
      </section>

      <section id="bundles" className="section">
        <div className="container">
          <SectionHead eyebrow="Bundled offers" title={<>The NFC card and PRM Pro <span className="em-coral">together</span>.</>} center />
          <div className="mt-[clamp(40px,5vw,64px)]">
            <Bundles />
          </div>
        </div>
      </section>

      <section id="faq" className="section section--charcoal">
        <div className="container">
          <Faq items={faq} jsonLd eyebrow="Billing questions" title="How paying for Linkist works." />
        </div>
      </section>

      <ClosingBand href={J.pricing_final_start_now} line1="Start free today." line2="Upgrade when you need to." />
    </>
  );
}
