'use client';

import { useRef, useState, type KeyboardEvent } from 'react';

const WHO = [
  { tab: 'Founders and SME owners', line: 'Keep investors, customers and partners moving from first meeting to deal, without a spreadsheet.' },
  { tab: 'BD and sales', line: 'See which of your contacts fit your ideal customer before you pick up the phone.' },
  { tab: 'Consultants and freelancers', line: 'Remember what each client cares about and when you last spoke.' },
  { tab: 'Community builders and recruiters', line: 'Recall who knows whom, then make the right introduction at the right time.' },
] as const;

/** Who it is for: four audiences, one use case each (agency structure, section 8). */
export function Audience() {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (at + step + WHO.length) % WHO.length;
    setAt(n);
    tabs.current[n]?.focus();
  };
  return (
    <div className="lv-who">
      <div role="tablist" aria-label="Who it is for" className="lv-who__tabs" onKeyDown={onKey}>
        {WHO.map((w, i) => (
          <button
            key={w.tab}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`lv-who-${i}`}
            aria-selected={i === at}
            aria-controls="lv-who-panel"
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
          >
            {w.tab}
          </button>
        ))}
      </div>
      <p id="lv-who-panel" role="tabpanel" aria-labelledby={`lv-who-${at}`} className="lv-who__line">
        {WHO[at]!.line}
      </p>
    </div>
  );
}
