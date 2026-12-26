'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type LenisWheel from 'lenis';
import { followMotion } from './setting';

/** How the wheel feels. The anchor offset keeps a heading clear of the fixed header. */
const FEEL = { autoRaf: true, lerp: 0.09, wheelMultiplier: 0.95, anchors: { offset: -96 } };

/**
 * Eases the mouse wheel and the keyboard while motion is on. The page still scrolls natively underneath,
 * so sticky blocks, anchors and the scroll reveals work as usual, and touch screens are left alone. It
 * starts again on every page and follows the footer switch at once.
 */
export function SmoothScroll() {
  const page = usePathname();
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    let wheel: LenisWheel | null = null;
    /** Goes up whenever the easing ends, so a slow download never starts it after that. */
    let round = 0;
    const end = () => {
      round += 1;
      wheel?.destroy();
      wheel = null;
    };
    const begin = async () => {
      const mine = round;
      const { default: Lenis } = await import('lenis');
      if (mine === round) wheel = new Lenis(FEEL);
    };
    const unfollow = followMotion((on) => {
      end();
      if (on) void begin();
    });
    return () => {
      unfollow();
      end();
    };
  }, [page]);
  return null;
}
