import { Check } from 'lucide-react';
import { valueText, type FeatureValue, type PlansData } from '@/lib/console-plans';

/**
 * The plan comparison, feature by feature, exactly as the Linkist Admin Console publishes it (sync spec v2, D102):
 * its groups and rows in its order, one column per plan marked for the comparison. A scrollable region with a
 * sticky header, groups as full-width rows, ticks and dashes for yes and no (with text for screen readers), and
 * the Pro column tinted. Rows marked as Enterprise extras carry an asterisk and the footnote under the table.
 */
export function CompareTable({ plans }: { plans: PlansData }) {
  const cols = plans.plans.filter((p) => p.inComparison);
  const extras = plans.features.some((f) => f.enterpriseExtra);
  const cell = (v: FeatureValue | undefined) => {
    if (!v) return null;
    if (v.type === 'yes')
      return (
        <>
          <Check size={16} strokeWidth={2.5} aria-hidden="true" className="inline text-coral" />
          <span className="sr-only">Yes</span>
        </>
      );
    if (v.type === 'no')
      return (
        <>
          <span aria-hidden="true" className="text-faint">
            –
          </span>
          <span className="sr-only">No</span>
        </>
      );
    return valueText(v);
  };
  return (
    <div>
      <div className="table-wrap compare" tabIndex={0} role="region" aria-label="The plans compared, feature by feature. Scroll sideways to see all of them.">
        <table className={`table ${cols.length > 3 ? 'min-w-[860px]' : 'min-w-[640px]'}`}>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              {cols.map((p) => (
                <th key={p.key} scope="col" className={`text-center font-body !text-[12px] uppercase !tracking-[0.08em] ${p.key === 'pro' ? 'compare__pro' : ''}`}>
                  {p.name}
                  {p.status === 'upcoming' ? <span className="mx-auto mt-1 block w-fit rounded-full border border-[rgba(238,80,100,0.45)] px-2 py-0.5 font-body text-[9.5px] tracking-[0.04em] text-coral">Coming soon</span> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {plans.featureGroups.flatMap((g) => {
              const rows = plans.features.filter((f) => f.group === g.key);
              if (!rows.length) return [];
              return [
                <tr key={`g-${g.key}`} className="table--group">
                  <td colSpan={cols.length + 1}>{g.label}</td>
                </tr>,
                ...rows.map((f) => (
                  <tr key={f.key}>
                    <th scope="row">
                      {f.label}
                      {f.enterpriseExtra ? '*' : ''}
                    </th>
                    {cols.map((p) => (
                      <td key={p.key} className={`text-center !text-[13px] ${p.key === 'pro' ? 'compare__pro' : ''}`}>
                        {cell(f.values[p.key])}
                      </td>
                    ))}
                  </tr>
                )),
              ];
            })}
          </tbody>
        </table>
      </div>
      {extras ? <p className="mt-3 text-xs text-muted">* Available at cost or custom pricing (Enterprise).</p> : null}
    </div>
  );
}
