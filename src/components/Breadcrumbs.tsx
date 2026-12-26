import Link from 'next/link';
import { SITE_URL } from '@/lib/site';
import type { LinkTo } from './SiteLink';
import { StructuredData } from './StructuredData';

export type Crumb = LinkTo;

const HOME: Crumb = { label: 'Home', href: '/' };
/** Every step is a full 44 px tall, so it is easy to tap. */
const STEP = 'inline-flex min-h-[44px] items-center';

/** The way back to the home page, shown above a page's title and given to search engines as a BreadcrumbList. */
export function Breadcrumbs({ items }: { items: readonly Crumb[] }) {
  const trail = [HOME, ...items];
  const here = trail[trail.length - 1];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-2">
        {trail.map((step) => (
          <li key={step.href} className="flex items-center gap-2">
            {step === HOME ? null : <span aria-hidden="true">/</span>}
            {step === here ? (
              <span aria-current="page" className={`${STEP} text-body`}>
                {step.label}
              </span>
            ) : (
              <Link href={step.href} className={`${STEP} no-underline hover:underline`}>
                {step.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <StructuredData
        type="BreadcrumbList"
        itemListElement={trail.map(({ label, href }, n) => ({ '@type': 'ListItem', position: n + 1, name: label, item: href === '/' ? SITE_URL : SITE_URL + href }))}
      />
    </nav>
  );
}
