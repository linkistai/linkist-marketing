'use client';

import type { ReactNode } from 'react';

/**
 * Hands the page through as it is. It only stands between <main> and the page: when a visitor's browser wakes the
 * page up before all of its code has arrived, React goes over the last HTML element again, finds <main> already taken,
 * and draws the whole page a second time (error 418). A component in between can be gone over again without harm.
 */
export function PageSlot({ children }: { children: ReactNode }) {
  return children;
}
