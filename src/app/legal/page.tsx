import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { cx } from '@/lib/cx';
import { longDate } from '@/lib/dates';
import { getLiveLegal, type LegalDoc } from '@/lib/legal';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
  'Legal',
  'The Linkist Terms of Service and Privacy Policy as published, plus drafts for counsel: cookies, acceptable use, refunds and shipping, sub-processors, security overview, accessibility, company information and the contact data notice.',
  '/legal',
  { image: '/og/legal.png' },
);

const PER_ROW = {
  two: '[grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr))]',
  three: '[grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))]',
};
const HEADING = 'font-display text-[clamp(26px,2.6vw,34px)] font-semibold tracking-[-0.03em]';

const stamp = (doc: LegalDoc) => (doc.status === 'draft' ? `Draft of ${longDate(doc.updated)}` : `Version ${doc.version || '1'}, effective ${longDate(doc.effective)}`);

/** Cards that open the documents, each with its date, its title and what it covers. */
function Documents({ docs, perRow }: { docs: readonly LegalDoc[]; perRow: keyof typeof PER_ROW }) {
  return (
    <ul className={cx('mt-6 grid gap-[18px]', PER_ROW[perRow])}>
      {docs.map((doc) => (
        <li key={doc.slug} className="flex">
          <Link href={`/legal/${doc.slug}`} className="card card--panel group flex w-full flex-col p-[26px] no-underline transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-[rgba(238,80,100,0.35)]">
            <p className="font-body text-[11px] uppercase tracking-[0.08em] text-muted">{stamp(doc)}</p>
            <h3 className="mt-3 font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-text">{doc.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-[1.55] text-body">{doc.summary}</p>
            <span className="mt-5 inline-flex min-h-[24px] items-center gap-1.5 text-sm font-medium text-white transition-colors group-hover:text-white">
              Read <ArrowRight aria-hidden="true" size={14} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The legal hub (brief 4): every document dated, the two in force marked as published, the drafts marked for counsel. */
export default async function LegalHub() {
  const all = await getLiveLegal();
  const published = all.filter((doc) => doc.status === 'published');
  const drafts = all.filter((doc) => doc.status === 'draft');
  const terms = all.find((doc) => doc.slug === 'terms');
  const since = longDate(terms?.effective ?? '');
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Legal', href: '/legal' }]}
        eyebrow="Legal"
        title={
          <>
            The documents, <span className="em-coral">dated</span>.
          </>
        }
        lede={`The Terms of Service and Privacy Policy, ${terms ? `version ${terms.version} of ${since}` : ''}, are in force. ${drafts.length === 8 ? 'Eight' : drafts.length} drafts await counsel and are not in force.`}
      />
      <section className="section !pt-0" aria-labelledby="in-force">
        <div className="container">
          <h2 id="in-force" className={HEADING}>
            In force
          </h2>
          <Documents docs={published} perRow="two" />
          <h2 id="drafts" className={cx('mt-16', HEADING)}>
            Drafts for counsel
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-body">Built on the earlier Linkist policies (version 1.1 of 1 June 2026) and not yet updated to the Terms of Service and Privacy Policy {terms?.version} of {since}. None is in force.</p>
          <Documents docs={drafts} perRow="three" />
        </div>
      </section>
    </>
  );
}
