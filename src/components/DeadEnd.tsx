import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Section } from './Section';

interface DeadEndProps {
  readonly code: number;
  /** Lets the dot beside the code pulse. */
  readonly pulse?: boolean;
  readonly title: ReactNode;
  readonly lede: string;
  /** Buttons to go on from here. */
  readonly ways: ReactNode;
  readonly children?: ReactNode;
}

/** What a visitor sees when there is no page to show: what happened, in plain words, and where to go now. */
export function DeadEnd({ code, pulse, title, lede, ways, children }: DeadEndProps) {
  return (
    <Section>
      <div className="mx-auto max-w-xl text-center">
        <p className={cx('eyebrow justify-center', pulse && 'eyebrow--pulse')}>{code}</p>
        <h1 className="display-1 mt-5">{title}</h1>
        <p className="lede mx-auto mt-5">{lede}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">{ways}</div>
        {children && <p className="mt-8 text-sm text-muted">{children}</p>}
      </div>
    </Section>
  );
}
