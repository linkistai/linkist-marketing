'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { StartFree, TextLink } from '@/components/Button';
import { CurrencySwitch, useCurrency } from '@/components/Currency';
import { PlanPromo } from '@/components/Promotions';
import { PLAN_COPY, UPCOMING_LINK } from '@/content/plans';
import { isFree, type ConsolePlan, type PlansData } from '@/lib/console-plans';
import { formatMoney, type Currency } from '@/lib/glossary';

/** The big figure and the line under it, from the console's prices in the chosen currency. */
function priceParts(p: ConsolePlan, cur: Currency): { figure: string; unit: string; line: string } {
  const price = p.price![cur];
  const per = p.perUser ? '/user' : '';
  if (isFree(p)) return { figure: formatMoney(0, cur), unit: '', line: 'Free, for as long as you like' };
  if (price.monthly !== null) {
    return { figure: formatMoney(price.monthly, cur), unit: `${per}/month`, line: price.yearly !== null ? `or ${formatMoney(price.yearly, cur)}${per} a year` : 'Billed monthly' };
  }
  return { figure: formatMoney(price.yearly ?? 0, cur), unit: `${per}/year`, line: 'Billed annually only' };
}

/**
 * The PRM plan cards, from the Linkist Admin Console (sync spec v2, D102): one card per live plan in the console's
 * order, with its prices in the shared USD / AED switch (AED by default). The tagline, badge and bullets are the
 * website's own copy (src/content/plans.ts). Upcoming plans follow as smaller cards marked "Coming soon", with no
 * price. Pro is featured (red border, dark red wash, "Most popular").
 *
 * `starts`: each plan's own tracked journey link for this page (D69); a live plan without one uses `fallback`.
 */
export function PlanCards({ plans, compact, headingLevel = 3, starts, fallback }: { plans: PlansData; compact?: boolean; headingLevel?: 2 | 3; starts: Readonly<Record<string, string>>; fallback: string }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const { currency: cur } = useCurrency();
  const live = plans.plans.filter((p) => p.status === 'live' && p.price);
  const upcoming = plans.plans.filter((p) => p.status === 'upcoming');
  return (
    <div>
      <div className="mb-6 flex justify-end">
        <CurrencySwitch label="Show plan prices in" />
      </div>
      <div className="grid items-stretch gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,265px),1fr))]" data-reveal="rise" data-reveal-stagger="0.08">
        {live.map((p) => {
          const copy = PLAN_COPY[p.key];
          const featured = !!copy?.badge;
          const { figure, unit, line } = priceParts(p, cur);
          return (
            <article key={p.key} className={`card card--panel relative flex flex-col !rounded-[24px] p-[26px] ${featured ? 'card--featured' : ''}`}>
              {copy?.badge ? <span className="plan-badge">{copy.badge}</span> : null}
              <div className="flex items-center justify-between gap-2">
                <H className="font-body text-[13px] font-medium uppercase tracking-[0.08em] text-soft-2">{p.name}</H>
                {isFree(p) ? <span className="text-xs font-semibold text-muted">No NFC card required</span> : null}
              </div>
              {copy ? <p className="mt-2.5 text-sm italic text-[#9a968f]">{copy.fit}</p> : null}
              {copy?.groups.map((g) => (
                <div key={g.heading} className="mt-[18px]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{g.heading}</p>
                  <ul className="mt-2 flex flex-col gap-[7px] text-sm text-soft">
                    {g.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check size={15} strokeWidth={2.5} aria-hidden="true" className="mt-[3px] flex-none text-coral" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="mt-auto pt-[26px]">
                <PlanPromo plan={p.key} />
                <p className="flex items-baseline gap-1">
                  <span className="font-body text-[28px] font-semibold tracking-[-0.02em] tabular">{figure}</span>
                  {unit ? <span className="text-sm text-body">{unit}</span> : null}
                </p>
                <p className="mt-1 text-xs leading-normal text-muted">{line}</p>
                <div className="mt-4">
                  <StartFree href={starts[p.key] ?? fallback} label="Start Here" size="sm" variant={featured ? 'primary' : 'secondary'} className="w-full !min-h-[46px] !shadow-none" />
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {upcoming.length ? (
        <div className="mt-3.5 grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,265px),1fr))]">
          {upcoming.map((p) => {
            const copy = PLAN_COPY[p.key];
            const link = UPCOMING_LINK[p.key];
            return (
              <article key={p.key} className="card card--panel flex flex-col gap-3 !rounded-[24px] p-[22px] sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <H className="font-body text-[13px] font-medium uppercase tracking-[0.08em] text-soft-2">{p.name}</H>
                    <span className="rounded-full border border-[rgba(238,80,100,0.45)] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-coral">Coming soon</span>
                  </div>
                  {copy ? <p className="mt-1.5 text-sm text-body">{copy.fit}</p> : null}
                </div>
                {link ? (
                  <Link href={link.href} className="flex-none text-sm font-semibold text-white underline underline-offset-4 hover:text-coral">
                    {link.label}
                  </Link>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}
      <div className="mt-[22px] flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="max-w-[760px] text-xs leading-normal text-muted">Software subscription in US dollars or UAE dirhams. No NFC card required.</p>
        {compact ? <TextLink href="/pricing#compare">Compare PRM plans</TextLink> : null}
      </div>
    </div>
  );
}
