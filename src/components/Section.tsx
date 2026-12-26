import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface SectionProps {
  readonly id?: string;
  /** The ground it stands on: the page's own near-black, or charcoal between two hairlines. */
  readonly tone?: 'charcoal';
  /** Red light rising from the bottom edge. */
  readonly glow?: boolean;
  readonly className?: string;
  readonly children: ReactNode;
}

/** A band of the page with its content on the page's container. */
export function Section({ id, tone, glow, className, children }: SectionProps) {
  return (
    <section id={id} className={cx('section', tone && 'section--charcoal', glow && 'section--glow', className)}>
      <div className="container">{children}</div>
    </section>
  );
}

interface SectionHeadProps {
  readonly id?: string;
  /** The section's number on the home page; it takes the place of the eyebrow's dot. */
  readonly num?: string;
  readonly eyebrow?: string;
  readonly title: ReactNode;
  readonly lede?: ReactNode;
  readonly center?: boolean;
}

/**
 * The top of a section (v2): eyebrow, H2 and one sentence. The sentence sits to the right of the heading and
 * drops under it when there is no room; `center` stacks all three in the middle.
 */
export function SectionHead({ id, num, eyebrow, title, lede, center }: SectionHeadProps) {
  const words = (
    <>
      {eyebrow && (
        <p className={cx('eyebrow', num && 'eyebrow--plain', center && 'justify-center')}>
          {num && <span className="eyebrow__num">{num}</span>}
          {eyebrow}
        </p>
      )}
      <h2 id={id} className={cx('display-2', eyebrow && 'mt-[18px]')}>
        {title}
      </h2>
    </>
  );
  if (lede && !center)
    return (
      <div data-reveal="rise" className="grid items-end gap-x-16 gap-y-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]">
        <div>{words}</div>
        <p className="lede max-w-[560px]">{lede}</p>
      </div>
    );
  return (
    <div data-reveal="rise" className={center ? 'mx-auto max-w-[860px] text-center' : 'max-w-[900px]'}>
      {words}
      {lede && <p className="lede mx-auto mt-[22px]">{lede}</p>}
    </div>
  );
}

/** The red panel that closes a stage or a use case with what comes of it. */
export function Outcome({ label = 'Outcome', children }: { label?: string; children: ReactNode }) {
  return (
    <p className="outcome">
      <span className="outcome__label">{label}</span>
      {children}
    </p>
  );
}

/** A list with a tick in front of every line. */
export function Bullets({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={cx('bullets', className)}>
      {items.map((line) => (
        <li key={line}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

/** The capabilities a stage or a use case draws on, as small chips spelled the way the glossary spells them. */
export function Tags({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul aria-label="Capabilities" className={cx('flex flex-wrap gap-2', className)}>
      {items.map((name) => (
        <li key={name} className="tag">
          {name}
        </li>
      ))}
    </ul>
  );
}
