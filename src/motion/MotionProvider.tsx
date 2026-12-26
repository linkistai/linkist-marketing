'use client';

import { useEffect } from 'react';
import { initReveals } from './reveal';
import { chosenMotion, motionIsOn } from './setting';

/** Starts the scroll reveals when motion is on, and settles the setting if the inline script in layout.tsx could not. */
export function MotionProvider() {
  useEffect(() => {
    document.documentElement.dataset['motion'] ||= chosenMotion();
    if (!motionIsOn()) return;
    const reveals = initReveals();
    return () => {
      void reveals.then((undo) => undo());
    };
  }, []);
  return null;
}
