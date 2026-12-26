'use client';

import { useEffect, useState } from 'react';
import type { Chapter } from '@/lib/markdown';

/** The strip of the screen a heading has to cross to count as being read: under the header, down to 30% of the height. */
const READING_STRIP = '-96px 0px -70% 0px';

/** The id of the chapter being read. When several headings cross the strip together, the highest one wins. */
function useChapterInView(chapters: readonly Chapter[]) {
  const [reading, setReading] = useState(chapters[0]?.id);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const strip = new IntersectionObserver(
      (changes) => {
        const tops = changes.filter((c) => c.isIntersecting).map((c) => ({ id: c.target.id, top: c.boundingClientRect.top }));
        if (tops.length) setReading(tops.reduce((highest, next) => (next.top < highest.top ? next : highest)).id);
      },
      { rootMargin: READING_STRIP },
    );
    for (const { id } of chapters) {
      const heading = document.getElementById(id);
      if (heading) strip.observe(heading);
    }
    return () => strip.disconnect();
  }, [chapters]);
  return reading;
}

const ROW = '-ml-px flex min-h-[44px] items-center border-l py-1.5 pl-4 text-sm leading-[1.4] no-underline transition-colors hover:border-red-bright hover:text-white';

/** The contents list beside a long article or legal document, with the chapter being read marked. */
export function Toc({ chapters, title }: { chapters: readonly Chapter[]; title: string }) {
  const reading = useChapterInView(chapters);
  if (chapters.length === 0) return null;
  return (
    <nav aria-label={title}>
      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">{title}</p>
      <ol className="mt-3.5 flex flex-col border-l border-line">
        {chapters.map(({ id, text, level }) => (
          <li key={id} className={level === 3 ? 'pl-3' : ''}>
            {id === reading ? (
              <a href={`#${id}`} aria-current="location" className={`${ROW} border-red-bright font-medium text-white`}>
                {text}
              </a>
            ) : (
              <a href={`#${id}`} className={`${ROW} border-transparent text-body`}>
                {text}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
