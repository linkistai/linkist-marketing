import type { ConsolePlan } from '@/lib/console-plans';
import { planSentence } from '@/lib/console-plans';

/**
 * The Team plan's status on /teams, as the Admin Console publishes it (D102): while the plan is upcoming it reads
 * "coming soon" with no price; once the console publishes it live, its price sentence. A one-line `note` for the
 * hero or the `block` in the plan section.
 */
export function TeamPrice({ plan, variant }: { plan: ConsolePlan | undefined; variant: 'note' | 'block' }) {
  const live = plan?.status === 'live' && !!plan.price;
  const min = plan?.minUsers ? `, minimum ${plan.minUsers} users` : '';
  if (variant === 'note') {
    return <p className="mt-6 text-sm text-body">{live ? planSentence(plan) : `The Team plan is coming soon: everything in Pro for every user${min}.`}</p>;
  }
  return (
    <div className="mt-7">
      {live ? (
        <p className="text-body">{planSentence(plan)}</p>
      ) : (
        <>
          <span className="inline-block rounded-full border border-[rgba(238,80,100,0.45)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-coral">Coming soon</span>
          <p className="mt-3 text-sm text-muted">The price shows here when the plan opens{min ? `. Minimum ${plan!.minUsers} users` : ''}.</p>
        </>
      )}
    </div>
  );
}
