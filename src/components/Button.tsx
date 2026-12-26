import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { G } from '@/lib/glossary';
import { SiteLink } from './SiteLink';

interface Look {
  readonly variant?: 'primary' | 'secondary' | 'ghost';
  readonly size?: 'sm' | 'md' | 'lg';
  readonly className?: string;
}

/** What a button does: go to an address, or run something on this page. */
type Act = { readonly href: string; readonly onClick?: never } | { readonly href?: never; readonly onClick?: () => void };

export function Button({ variant = 'primary', size = 'md', className, href, onClick, children }: Look & Act & { readonly children: ReactNode }) {
  const look = cx('btn', `btn--${variant}`, size !== 'md' && `btn--${size}`, className);
  return href === undefined ? (
    <button type="button" className={look} onClick={onClick}>
      {children}
    </button>
  ) : (
    <SiteLink href={href} className={look}>
      {children}
    </SiteLink>
  );
}

/**
 * A call to action with its usual words and look. Every placement passes its own tracked link from
 * src/content/journeys.ts, so each button is counted by itself (D69).
 */
const callToAction = (words: string, usual: Look = {}) =>
  function CallToAction({ href, label = words, ...look }: Look & { readonly href: string; readonly label?: string }) {
    return (
      <Button href={href} {...usual} {...look}>
        {label}
      </Button>
    );
  };

/** The main one, "Start Now" ("Start free" until 29 September 2026). */
export const StartFree = callToAction(G.ctaPrimary, { size: 'lg' });
/** To the app. */
export const GetApp = callToAction(G.ctaApp);
/** To the NFC card store. */
export const GetCard = callToAction(G.ctaNfc, { variant: 'secondary' });

/** A quieter way on: words and an arrow, such as "Compare PRM plans". */
export function TextLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <SiteLink href={href} className={cx('link', className)}>
      {children}
      <ArrowRight size={16} aria-hidden="true" />
    </SiteLink>
  );
}
