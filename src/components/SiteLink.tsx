import Link from 'next/link';
import type { ReactNode } from 'react';
import { cta } from '@/content/journeys';

export interface LinkTo {
  readonly label: string;
  readonly href: string;
}

/**
 * One link, whichever way it goes. A page of this site opens through Next.js; an outside address is a plain
 * link, and when it is one of the tracked journeys it also carries the tag manager's click class and its
 * placement tag (D69, D75).
 */
export function SiteLink({ href, className = '', children }: { href: string; className?: string; children: ReactNode }) {
  if (!href.startsWith('http'))
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  return (
    <a href={href} {...cta(href, className)}>
      {children}
    </a>
  );
}
