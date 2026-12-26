'use client';

import { useEffect, useRef, type RefObject } from 'react';

interface TurnstileApi {
  render(box: HTMLElement, options: Record<string, unknown>): string;
  reset(widget: string): void;
  remove(widget: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** What a form knows about its check: the current pass, and a way to ask for a new one. */
export interface Check {
  /** Proves to the server that a person sent the form. Good for one use, and empty until the check is done. */
  pass: string;
  renew(): void;
}
export const UNCHECKED: Check = { pass: '', renew() {} };

const SITE_KEY = process.env['NEXT_PUBLIC_TURNSTILE_SITE_KEY'];
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** Cloudflare's script, fetched once however many forms ask for it. A failed download can be tried again. */
let script: Promise<TurnstileApi | undefined> | undefined;
function turnstile() {
  script ??= new Promise((resolve) => {
    const tag = document.createElement('script');
    tag.src = SCRIPT;
    tag.onload = () => resolve(window.turnstile);
    tag.onerror = () => {
      script = undefined;
      resolve(undefined);
    };
    document.head.append(tag);
  });
  return script;
}

/**
 * Cloudflare Turnstile, which tells people from robots. It shows only when the site has a key for it. The form
 * keeps the `check`; this box fills in the pass, empties it when it runs out, and renews it after a failed try.
 */
export function HumanCheck({ check, theme = 'dark' }: { check: RefObject<Check>; theme?: 'light' | 'dark' }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let widget: string | undefined;
    let left = false;
    const keep = (pass = '') => {
      check.current.pass = pass;
    };

    void turnstile().then((api) => {
      if (left || !api) return;
      widget = api.render(el, { sitekey: SITE_KEY, theme, callback: keep, 'expired-callback': () => keep(), 'error-callback': () => keep() });
    });
    check.current = {
      pass: '',
      renew() {
        keep();
        if (widget) window.turnstile?.reset(widget);
      },
    };
    return () => {
      left = true;
      check.current = { ...UNCHECKED };
      if (widget) window.turnstile?.remove(widget);
    };
  }, [check, theme]);

  return SITE_KEY ? <div ref={box} className="min-h-[65px]" /> : null;
}
