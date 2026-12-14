'use client';

import { CurrencySwitch, useCurrency } from '@/components/Currency';
import { TOPUP_NOTE } from '@/content/plans';
import type { PlansData } from '@/lib/console-plans';
import { formatMoney } from '@/lib/glossary';

const nf = new Intl.NumberFormat('en-US');

/**
 * AI credit top-up packs, as the Linkist Admin Console publishes them (sync spec v2, D102): credits, actions and
 * prices as sent, in the shared USD / AED switch, the recommended pack marked. The explanation of credits comes
 * from Linkist (TOPUP_NOTE in src/content/plans.ts) and shows once it is filled in.
 */
export function TopUps({ plans }: { plans: PlansData }) {
  const { currency: cur } = useCurrency();
  if (!plans.topUps.length) return null;
  return (
    <div>
      <div className="mb-6 flex justify-end">
        <CurrencySwitch label="Show top-up prices in" />
      </div>
      <ul className="m-0 grid list-none gap-3.5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))]" data-reveal="rise" data-reveal-stagger="0.06">
        {plans.topUps.map((t) => {
          const price = t.price[cur] ?? (cur === 'AED' ? undefined : t.price.USD);
          return (
            <li key={t.key} className={`card card--panel relative flex flex-col !rounded-[24px] p-[26px] ${t.recommended ? 'card--featured' : ''}`}>
              {t.recommended ? <span className="plan-badge">Recommended</span> : null}
              <p className="font-body text-[28px] font-semibold tracking-[-0.02em] tabular">{nf.format(t.credits)}</p>
              <p className="text-sm text-body">AI credits</p>
              {t.actions !== null ? <p className="mt-1 text-xs text-muted">{nf.format(t.actions)} actions</p> : null}
              <p className="mt-auto pt-6 font-body text-xl font-semibold tabular">{price !== undefined ? formatMoney(price, cur) : formatMoney(t.price.USD!, 'USD')}</p>
              <p className="text-xs text-muted">one time</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-[22px] max-w-[760px] text-xs leading-normal text-muted">
        {TOPUP_NOTE ? `${TOPUP_NOTE} ` : ''}Credits are valid for one year. Top-ups are bought in the billing hub at prm.linkist.ai.
      </p>
    </div>
  );
}
