'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { onScreen } from '@/motion/onScreen';

/** A wrapper whose data-inview turns "true", for good, the first time a quarter of it shows, so its styles can play an entrance once. */
export function InView({ className, children }: { className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    return onScreen(el, 0.25, (visible) => {
      if (visible) el.dataset['inview'] = 'true';
    });
  }, []);
  return (
    <div ref={box} className={className} data-inview="false">
      {children}
    </div>
  );
}
