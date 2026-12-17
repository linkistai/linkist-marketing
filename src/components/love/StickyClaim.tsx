'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** The button bar on phones. It steps aside while one of the page's own claim buttons is in view, so the same button never shows twice. */
export function StickyClaim({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = ref.current;
    if (!bar || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      bar.inert = seen.size > 0;
    });
    document.querySelectorAll('section [data-claim]').forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="lv-sticky">
      {children}
    </div>
  );
}
