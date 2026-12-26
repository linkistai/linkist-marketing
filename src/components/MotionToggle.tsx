'use client';

import { useEffect, useState } from 'react';
import { motionIsOn, saveMotion } from '@/motion/setting';

/**
 * The motion switch in the footer (brief 6). Turning motion off takes effect at once and is remembered on
 * this device. Turning it back on reloads the page without any ?motion=off, so every entrance starts afresh.
 */
export function MotionToggle() {
  /** Unknown until the page runs in a browser; the switch shows from then on. */
  const [motion, setMotion] = useState<boolean>();
  useEffect(() => setMotion(motionIsOn()), []);
  if (motion === undefined) return null;

  const flip = () => {
    saveMotion(!motion);
    setMotion(!motion);
    if (motion) return;
    const page = new URL(window.location.href);
    page.searchParams.delete('motion');
    window.location.replace(page);
  };
  return (
    <button type="button" className="inline-flex min-h-[44px] items-center underline" aria-pressed={motion} onClick={flip}>
      {`Motion: ${motion ? 'on' : 'off'}`}
    </button>
  );
}
