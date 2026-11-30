'use client';

import { useEffect } from 'react';
import { ga4Event } from '@/lib/tracking';

/**
 * Sends a click on any element marked `data-ga4` to GA4 as that event (D92). The early access page marks its
 * buttons this way, so GA4 can count each button by the link that brought the visitor: every shared link
 * carries its own `utm_source`. The claim form's own button and the Activate button send their events from
 * the form itself.
 */
export function ClickEvents() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-ga4]') : null;
      const name = el?.dataset['ga4'];
      if (name) ga4Event(name);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
