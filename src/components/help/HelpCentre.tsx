'use client';

import { Search } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Question } from '@/components/Faq';
import { SiteLink } from '@/components/SiteLink';
import { HELP, HELP_CATEGORIES, type HelpCategory, type HelpEntry } from '@/content/help';
import { fillPlanText, type PlansData } from '@/lib/console-plans';

const EVERYTHING = 'All';
type Shelf = HelpCategory | typeof EVERYTHING;
const SHELVES: readonly Shelf[] = [EVERYTHING, ...HELP_CATEGORIES];

const FOUND = { background: 'color-mix(in srgb, var(--brand-coral) 35%, transparent)', color: 'inherit', borderRadius: 3 } as const;

/** A search word as a pattern that matches only itself, whatever its capitals. */
const asTyped = (word: string) => {
  const literal = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(${literal})`, 'gi');
};

/** The text with every place the search word appears marked. */
function Marked({ text, word }: { text: string; word: string }) {
  if (!word) return text;
  // Splitting on a captured pattern leaves the matches at the odd places.
  return text.split(asTyped(word)).map((piece, n) =>
    n % 2 ? (
      <mark key={n} style={FOUND}>
        {piece}
      </mark>
    ) : (
      piece
    ),
  );
}

/** "3 answers for “card” in Find", read out as the visitor types; nothing while everything shows. */
function summary(count: number, word: string, shelf: Shelf): string {
  if (!word && shelf === EVERYTHING) return '';
  return [count === 1 ? '1 answer' : `${count} answers`, word && `for “${word}”`, shelf !== EVERYTHING && `in ${shelf}`].filter(Boolean).join(' ');
}

function Entry({ entry, word, group }: { entry: HelpEntry; word: string; group: string }) {
  return (
    <Question id={entry.id} group={word ? undefined : group} open={word !== ''} title={<Marked text={entry.q} word={word} />}>
      <div className="faq__body">
        <p>
          <Marked text={entry.a} word={word} />
        </p>
        {entry.links && entry.links.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-3 text-sm">
            {entry.links.map((to) => (
              <SiteLink key={to.href} href={to.href} className="link">
                {to.label}
              </SiteLink>
            ))}
          </p>
        )}
      </div>
    </Question>
  );
}

/**
 * The help centre: every question on its category's shelf, with a search that narrows them as the visitor
 * types and opens what it finds. Plan prices and limits in the answers come from the Admin Console (D102).
 */
export function HelpCentre({ plans }: { plans: PlansData }) {
  const [typed, setTyped] = useState('');
  const [shelf, setShelf] = useState<Shelf>(EVERYTHING);
  const word = useDeferredValue(typed.trim());

  const entries = useMemo(() => HELP.map((entry): HelpEntry => ({ ...entry, a: fillPlanText(entry.a, plans) })), [plans]);
  const found = useMemo(() => {
    const sought = word.toLowerCase();
    return entries.filter(({ category, q, a }) => (shelf === EVERYTHING || shelf === category) && [q, a].some((text) => text.toLowerCase().includes(sought)));
  }, [entries, shelf, word]);

  return (
    <div>
      <label className="relative block max-w-[640px]">
        <span className="sr-only">Find an answer</span>
        <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted" />
        <input type="search" className="helpsearch" placeholder="Search, for example ICP Matching or shipping" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </label>
      <p role="status" aria-live="polite" className="mt-3 min-h-[20px] text-sm text-muted">
        {summary(found.length, word, shelf)}
      </p>
      <nav aria-label="Categories" className="mt-10 flex flex-wrap gap-2">
        {SHELVES.map((name) => (
          <button key={name} type="button" aria-pressed={name === shelf} className="pilltab !min-h-[44px] !px-4 !text-[13px]" onClick={() => setShelf(name)}>
            {name}
          </button>
        ))}
      </nav>
      {HELP_CATEGORIES.map((category) => {
        const onShelf = found.filter((entry) => entry.category === category);
        const heading = `help-${category.replace(/\s+/g, '-')}`;
        return onShelf.length === 0 ? null : (
          <section key={category} aria-labelledby={heading} className="mt-12 grid items-start gap-x-16 gap-y-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="lg:sticky lg:top-[110px]">
              <h2 id={heading} className="font-display text-[26px] font-semibold tracking-[-0.025em]">
                {category}
              </h2>
            </div>
            <div className="faq">
              {onShelf.map((entry) => (
                <Entry key={entry.id} entry={entry} word={word} group={`help-${category}`} />
              ))}
            </div>
          </section>
        );
      })}
      {found.length === 0 && (
        <div className="card mt-8 p-6">
          <p className="font-semibold">We have no answer for that yet.</p>
          <p className="mt-1 text-sm text-muted">Try a shorter word, or ask the assistant. It answers from these same {HELP.length} entries and says so when it does not know.</p>
        </div>
      )}
    </div>
  );
}
