import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { SiteLink, type LinkTo } from './SiteLink';
import { StructuredData } from './StructuredData';

export interface FaqItem {
  readonly q: string;
  readonly a: string;
  /** Shown under the answer, such as a tracked journey link (D69). */
  readonly links?: readonly LinkTo[];
}

/** One question that opens and closes by itself, without any script. Of those that share a `group`, only one is open at a time. */
export function Question({ id, group, open, title, children }: { id?: string; group?: string; open?: boolean; title: ReactNode; children: ReactNode }) {
  return (
    <details id={id} name={group} open={open}>
      <summary>
        <h3>{title}</h3>
        <span className="faq__plus" aria-hidden="true">
          <Plus size={14} strokeWidth={2.5} />
        </span>
      </summary>
      {children}
    </details>
  );
}

function Answer({ a, links = [] }: FaqItem) {
  return (
    <>
      <p className="faq__body">{a}</p>
      {links.length > 0 && (
        <p className="faq__body flex flex-wrap gap-x-5 gap-y-2 !pt-0">
          {links.map((to) => (
            <SiteLink key={to.href} href={to.href} className="font-semibold text-white underline underline-offset-2">
              {to.label}
            </SiteLink>
          ))}
        </p>
      )}
    </>
  );
}

interface FaqProps {
  readonly items: readonly FaqItem[];
  /** Names the group, for a page with more than one list. */
  readonly name?: string;
  /** Tells search engines about these questions too. */
  readonly jsonLd?: boolean;
  /** With a title, the list sits on the right and this heading stays in view on its left. */
  readonly title?: ReactNode;
  readonly eyebrow?: string;
  readonly num?: string;
  readonly lede?: ReactNode;
  /** A picture under the heading. */
  readonly aside?: ReactNode;
}

/** Questions and answers, the first one open. On its own it is a plain list; with a title it becomes a two-column section. */
export function Faq({ items, name = 'faq', jsonLd, title, eyebrow = 'FAQ', num, lede, aside }: FaqProps) {
  const questions = (
    <div className="faq">
      {items.map((item, n) => (
        <Question key={item.q} group={name} open={n === 0} title={item.q}>
          <Answer {...item} />
        </Question>
      ))}
      {jsonLd && <StructuredData type="FAQPage" mainEntity={items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))} />}
    </div>
  );
  if (!title && !aside) return questions;

  const heading = title && (
    <>
      <p className="eyebrow eyebrow--plain">
        {num && <span className="eyebrow__num">{num}</span>}
        {eyebrow}
      </p>
      <h2 className="display-2 mt-[18px]">{title}</h2>
      {lede && <p className="lede mt-5">{lede}</p>}
    </>
  );
  return (
    <div className="grid items-start gap-[clamp(32px,5vw,72px)] [grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))]">
      <div data-reveal="rise" className="md:sticky md:top-[110px]">
        {heading}
        {aside && <div className={heading ? 'mt-8' : ''}>{aside}</div>}
      </div>
      {questions}
    </div>
  );
}
