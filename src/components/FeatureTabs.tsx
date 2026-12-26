'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface FeatureTab {
  readonly key: string;
  readonly title: string;
  readonly body: string;
  readonly plan?: string;
  /** The app screen beside the words. Null while there is no capture yet, and the words then stand alone. */
  readonly screen: ReactNode | null;
}

/** Where each key moves the open tab, for `count` tabs. The arrows go round in a circle. */
const KEYS: Readonly<Record<string, (at: number, count: number) => number>> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowDown: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at || count) - 1,
  ArrowUp: (at, count) => (at || count) - 1,
  Home: () => 0,
  End: (_at, count) => count - 1,
};

const twoDigits = (n: number) => String(n).padStart(2, '0');

/** "What is inside" on a feature page (v2): pill tabs, and under them the open one as words beside an app screen. */
export function FeatureTabs({ tabs, label }: { tabs: readonly FeatureTab[]; label: string }) {
  const [openTab, setOpenTab] = useState(0);
  const pills = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const tabId = (t: FeatureTab) => `${uid}-tab-${t.key}`;
  const panelId = (t: FeatureTab) => `${uid}-panel-${t.key}`;

  const onKeyDown = (event: KeyboardEvent) => {
    const to = KEYS[event.key]?.(openTab, tabs.length);
    if (to === undefined) return;
    event.preventDefault();
    setOpenTab(to);
    pills.current[to]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
        {tabs.map((tab, n) => (
          <button
            key={tab.key}
            ref={(pill) => {
              pills.current[n] = pill;
            }}
            type="button"
            role="tab"
            id={tabId(tab)}
            aria-controls={panelId(tab)}
            aria-selected={n === openTab}
            tabIndex={n === openTab ? 0 : -1}
            className="pilltab"
            onClick={() => setOpenTab(n)}
          >
            {tab.title}
          </button>
        ))}
      </div>
      {tabs.map((tab, n) => (
        <div key={tab.key} role="tabpanel" id={panelId(tab)} aria-labelledby={tabId(tab)} hidden={n !== openTab} className="mt-[clamp(32px,4vw,48px)]">
          <TabContent tab={tab} place={`${twoDigits(n + 1)} / ${twoDigits(tabs.length)}`} />
        </div>
      ))}
    </div>
  );
}

function TabContent({ tab, place }: { tab: FeatureTab; place: string }) {
  return (
    <div className="grid items-center gap-[clamp(32px,5vw,72px)] [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]">
      <div className="min-w-0">
        <p className="font-body text-xs tracking-[0.04em] text-coral">{place}</p>
        <h3 className="mt-3 font-display text-[clamp(26px,2.6vw,34px)] font-semibold tracking-[-0.03em]">{tab.title}</h3>
        <p className="lede mt-3 max-w-[520px]">{tab.body}</p>
        {tab.plan && <p className="tag tag--plan mt-5">{tab.plan}</p>}
      </div>
      {tab.screen && <div className="min-w-0">{tab.screen}</div>}
    </div>
  );
}
