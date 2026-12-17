'use client';

import { useEffect, useState } from 'react';
import { isInAppBrowser } from '@/lib/love100';
import { ga4Event, track } from '@/lib/tracking';

/**
 * The conversion for the ads (D105). Counts only when the app sent the visitor here (?from=app), once per browser,
 * so a shared or reloaded link adds nothing. Also says so when the page is open inside another app's browser,
 * where most phones cannot add to the home screen.
 */
export function SignupComplete() {
  const [inApp, setInApp] = useState(false);
  useEffect(() => {
    setInApp(isInAppBrowser(navigator.userAgent));
    if (new URLSearchParams(window.location.search).get('from') !== 'app') return;
    // The tags can start a moment after this page does, on a first visit.
    const t = window.setTimeout(() => {
      try {
        if (localStorage.getItem('love100-done')) return;
        localStorage.setItem('love100-done', '1');
      } catch {
        /* storage blocked: count it */
      }
      track({ event: 'sign_up', form_name: 'love100' });
      ga4Event('sign_up', { form_name: 'love100' });
    }, 1200);
    return () => window.clearTimeout(t);
  }, []);
  return inApp ? (
    <p className="lv-note lv-note--dark mt-6">
      You’re inside another app’s browser. Open its menu and choose <strong>Open in browser</strong> first.
    </p>
  ) : null;
}
