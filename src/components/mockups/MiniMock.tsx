'use client';

import { Check, Search } from 'lucide-react';
import { useEffect, useRef, type CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import { onScreen } from '@/motion/onScreen';

/** What each small replay needs to know. Every name and figure in them is an example. */
interface Replays {
  /** A contact record whose missing fields fill in; the marked ones are the ones added. */
  enrich: { readonly fields: readonly (readonly [name: string, value: string, added: boolean])[] };
  /** A question typed in plain words, then the people it finds. */
  search: { readonly query: string; readonly results: readonly (readonly [initials: string, name: string, about: string])[] };
  /** The parts of an ideal customer profile lighting up, then how many people fit. */
  icp: { readonly items: readonly string[]; readonly count: string };
  /** A nudge dropping in, with its two choices. */
  nudge: { readonly title: string; readonly note: string; readonly actions: readonly [first: string, second: string] };
  /** The day's top actions being ticked off. */
  day: { readonly items: readonly (readonly [action: string, why: string])[] };
}
type Replay<K extends keyof Replays> = { readonly kind: K; readonly label: string } & Replays[K];
export type MiniMockKind = { [K in keyof Replays]: Replay<K> }[keyof Replays];

/** How long a part waits before it plays, for styles/replay.css. */
const after = (seconds: number) => ({ '--after': `${seconds}s` }) as CSSProperties;

function Enrich({ fields }: Replays['enrich']) {
  return (
    <dl className="replay__record">
      {fields.flatMap(([name, value, added], n) => [
        <dt key={name}>{name}</dt>,
        <dd key={`${name}-value`} data-added={added || undefined} style={after(1 + n * 0.7)}>
          {value}
        </dd>,
      ])}
    </dl>
  );
}

/** The query after a fifth of it is typed, then two fifths and so on, as text the styles can show one after another. */
function typedInFifths(query: string) {
  const steps = [1, 2, 3, 4, 5].map((n) => [`--typed-${n}`, JSON.stringify(query.slice(0, Math.ceil((query.length * n) / 5)))]);
  return Object.fromEntries(steps) as CSSProperties;
}

function PlainSearch({ query, results }: Replays['search']) {
  return (
    <div>
      <div className="replay__query">
        <Search size={13} aria-hidden="true" />
        <span className="replay__typed" style={typedInFifths(query)} />
        <span className="replay__caret" aria-hidden="true" />
      </div>
      <ul className="replay__lines mt-2">
        {results.map(([initials, name, about], n) => (
          <li key={name} style={after(2 + n * 0.5)}>
            <span className="replay__face" aria-hidden="true">
              {initials}
            </span>
            <span className="flex flex-col leading-tight">
              <b className="font-medium">{name}</b>
              <span className="text-muted">{about}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Icp({ items, count }: Replays['icp']) {
  return (
    <div>
      <p className="replay__heading">Ideal customer profile</p>
      <div className="replay__chips">
        {items.map((part, n) => (
          <span key={part} style={after(n * 0.45)}>
            {part}
          </span>
        ))}
      </div>
      <p className="replay__count" style={after(2.4)}>
        <Check size={12} aria-hidden="true" /> {count}
      </p>
    </div>
  );
}

function Nudge({ title, note, actions: [first, second] }: Replays['nudge']) {
  return (
    <div className="replay__nudge">
      <b>{title}</b>
      <small>{note}</small>
      <div className="replay__actions">
        <span>{first}</span>
        <span>{second}</span>
      </div>
    </div>
  );
}

function Day({ items }: Replays['day']) {
  return (
    <ul className="replay__lines">
      {items.map(([action, why], n) => (
        <li key={action} style={after(0.3 + n * 0.5)}>
          <span className="replay__tick" style={after(1.4 + n * 1.3)} aria-hidden="true">
            <Check size={11} />
          </span>
          {action}
          <span className="ml-auto text-muted">{why}</span>
        </li>
      ))}
    </ul>
  );
}

function Scene({ mock }: { mock: MiniMockKind }) {
  switch (mock.kind) {
    case 'enrich':
      return <Enrich {...mock} />;
    case 'search':
      return <PlainSearch {...mock} />;
    case 'icp':
      return <Icp {...mock} />;
    case 'nudge':
      return <Nudge {...mock} />;
    case 'day':
      return <Day {...mock} />;
  }
}

/**
 * A small moving picture that replays what one feature does (brief 5). The movement is a 9 second loop in
 * styles/replay.css that runs only while the picture is on screen, and it rests on the finished picture when
 * motion is off. It is an illustration, not an app screen, so it is always labelled as an example.
 */
export function MiniMock({ mock, className }: { mock: MiniMockKind; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    return onScreen(el, 0.2, (visible) => {
      el.dataset['inview'] = String(visible);
    });
  }, []);
  return (
    <div ref={box} role="img" aria-label={`${mock.label}, example`} data-inview="false" className={cx('replay', className)}>
      <span className="replay__label" aria-hidden="true">
        example
      </span>
      <Scene mock={mock} />
    </div>
  );
}
