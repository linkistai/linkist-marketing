'use client';

import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { HELP, HELP_CATEGORIES, type HelpCategory } from '@/content/help';
import { cta } from '@/content/journeys';
import { fillPlanText, type PlansData } from '@/lib/console-plans';

const norm = (s: string) => s.toLowerCase();

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  const lower = norm(text);
  const needle = norm(q);
  let i = 0;
  let idx = lower.indexOf(needle);
  let k = 0;
  while (idx >= 0) {
    parts.push(text.slice(i, idx));
    parts.push(
      <mark key={k++} style={{ background: 'color-mix(in srgb, var(--brand-coral) 35%, transparent)', color: 'inherit', borderRadius: 3 }}>
        {text.slice(idx, idx + needle.length)}
      </mark>,
    );
    i = idx + needle.length;
    idx = lower.indexOf(needle, i);
  }
  parts.push(text.slice(i));
  return <>{parts}</>;
}

/** Category sidebar, instant search with highlighting, exclusive accordion per category. Plan prices and limits in the answers come from the Admin Console (`plans`, D102). */
export function HelpCentre({ plans }: { plans: PlansData }) {
  const entries = useMemo(() => HELP.map((h) => ({ ...h, a: fillPlanText(h.a, plans) })), [plans]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<HelpCategory | 'All'>('All');
  const dq = useDeferredValue(q.trim());
  const results = useMemo(() => {
    const needle = norm(dq);
    return entries.filter((h) => (cat === 'All' || h.category === cat) && (!needle || norm(h.q).includes(needle) || norm(h.a).includes(needle)));
  }, [dq, cat, entries]);
  return (
    <div>
      <label className="relative block max-w-[640px]">
        <span className="sr-only">Search the help centre</span>
        <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, for example ICP Matching or shipping" className="helpsearch" autoComplete="off" />
      </label>
      <p className="mt-3 min-h-[20px] text-sm text-muted" role="status" aria-live="polite">
        {dq || cat !== 'All' ? `${results.length} ${results.length === 1 ? 'answer' : 'answers'}${dq ? ` for “${dq}”` : ''}${cat !== 'All' ? ` in ${cat}` : ''}` : ''}
      </p>
      <nav aria-label="Categories" className="mt-10 flex flex-wrap gap-2">
        {(['All', ...HELP_CATEGORIES] as const).map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className="pilltab !min-h-[44px] !px-4 !text-[13px]">
            {c}
          </button>
        ))}
      </nav>
      {results.length ? (
        HELP_CATEGORIES.filter((c) => results.some((r) => r.category === c)).map((c) => {
          const items = results.filter((r) => r.category === c);
          return (
            <section key={c} className="mt-12 grid items-start gap-x-16 gap-y-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" aria-labelledby={`help-${c.replace(/\s+/g, '-')}`}>
              <div className="lg:sticky lg:top-[110px]">
                <h2 id={`help-${c.replace(/\s+/g, '-')}`} className="font-display text-[26px] font-semibold tracking-[-0.025em]">
                  {c}
                </h2>
              </div>
              <div className="faq">
                {items.map((r) => (
                  <details key={r.id} id={r.id} name={dq ? undefined : `help-${c}`} open={!!dq}>
                    <summary>
                      <h3>
                        <Highlight text={r.q} q={dq} />
                      </h3>
                      <span className="faq__plus" aria-hidden="true">
                        <Plus size={14} strokeWidth={2.5} />
                      </span>
                    </summary>
                    <div className="faq__body">
                      <p>
                        <Highlight text={r.a} q={dq} />
                      </p>
                      {r.links?.length ? (
                        <p className="mt-2 flex flex-wrap gap-3 text-sm">
                          {r.links.map((l) =>
                            l.href.startsWith('http') ? (
                              <a key={l.href} href={l.href} {...cta(l.href, 'link')}>
                                {l.label}
                              </a>
                            ) : (
                              <Link key={l.href} href={l.href} className="link">
                                {l.label}
                              </Link>
                            ),
                          )}
                        </p>
                      ) : null}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          );
        })
      ) : (
        <div className="card mt-8 p-6">
          <p className="font-semibold">No answer matches that yet.</p>
          <p className="mt-1 text-sm text-muted">Try a shorter word, or ask the assistant. It answers from these same {HELP.length} entries and says so when it does not know.</p>
        </div>
      )}
    </div>
  );
}
