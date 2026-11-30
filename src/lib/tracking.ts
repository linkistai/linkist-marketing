/**
 * Google Tag Manager with the marketing team's container (GTM-P8RPQ6RG: the GA4 tag G-77QMEQVJXH and the
 * Meta Pixel), D75. It starts only after the visitor allows it in the cookie notice, or in a notice-only
 * market (the UAE, D87) unless they switch it off, and only on the live site, so previews and local builds
 * never send data.
 * One boot script serves both the pre-paint check in <head> (a returning visitor who already allowed it) and
 * the cookie notice (the moment someone allows it). The container's noscript iframe is left out: it would run
 * without consent and only serves browsers with JavaScript off.
 */
import { COUNTRY_COOKIE, NOTICE_ONLY } from '@/lib/consent-region';
import { SITE_URL } from '@/lib/site';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    /** The container has started on this page. */
    __linkistGtm?: boolean;
    /** The visitor switched the tags off on this page after they started. */
    __linkistGtmOff?: boolean;
  }
}

export const GTM_ID = process.env['NEXT_PUBLIC_GTM_ID']?.trim() || 'GTM-P8RPQ6RG';

/** Where the cookie notice keeps the visitor's choice. */
export const CONSENT_KEY = 'linkist-consent';
/** The country hint the edge middleware sets, and the markets where a notice is enough: the UAE since D87 (consent-region.ts). */
export { COUNTRY_COOKIE, NOTICE_ONLY };

/** Hosts the container runs on: the live site with and without www, or a comma list in NEXT_PUBLIC_GTM_HOSTS for a QA build. */
export const GTM_HOSTS: readonly string[] = (() => {
  const raw = process.env['NEXT_PUBLIC_GTM_HOSTS']?.trim();
  if (raw) return raw.split(',').map((h) => h.trim()).filter(Boolean);
  const apex = new URL(SITE_URL).hostname.replace(/^www\./, '');
  return [`www.${apex}`, apex];
})();

/** Starts the container once: Consent Mode defaults (granted, since it only runs with consent), the gtm.js start event and the container script. */
export function bootJs(id: string = GTM_ID): string {
  return `if(!window.__linkistGtm){window.__linkistGtm=true;window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${id}';document.head.appendChild(s);}`;
}

/** The pre-paint script for <head>: on the live site, start the container straight away for a visitor whose choice already allows it. */
export function headScript(): string {
  return `(function(){try{if(${JSON.stringify(GTM_HOSTS)}.indexOf(location.hostname)<0)return;var c=null;try{c=localStorage.getItem('${CONSENT_KEY}')}catch(e){}var m=document.cookie.match(/(?:^|; )${COUNTRY_COOKIE}=([A-Z]{2})/);var n=!!m&&${JSON.stringify(NOTICE_ONLY)}.indexOf(m[1])>=0;if(c==='granted'||(n&&c!=='denied')){${bootJs()}}}catch(e){}})();`;
}

/** Whether this page is on a host where the container may run. */
export function trackingHere(): boolean {
  return typeof window !== 'undefined' && GTM_HOSTS.includes(window.location.hostname);
}

/** Starts the container when the visitor allows it; on a page where it already runs, switches the tags back on. */
export function startTags(): void {
  if (!trackingHere()) return;
  if (window.__linkistGtm) {
    setTagConsent(true);
    return;
  }
  window.__linkistGtmOff = false;
  const s = document.createElement('script');
  s.text = bootJs();
  document.head.appendChild(s);
}

/** The visitor changed their mind on a page where the container already runs: Consent Mode for Google, the Pixel's own switch for Meta. */
export function setTagConsent(granted: boolean): void {
  if (typeof window === 'undefined' || !window.__linkistGtm) return;
  const v = granted ? 'granted' : 'denied';
  window.gtag?.('consent', 'update', { analytics_storage: v, ad_storage: v, ad_user_data: v, ad_personalization: v });
  window.fbq?.('consent', granted ? 'grant' : 'revoke');
  window.__linkistGtmOff = !granted;
}

/** Pushes an event for the tag manager, only while the container runs with the visitor's consent. */
export function track(event: Record<string, unknown>): void {
  if (typeof window === 'undefined' || !window.__linkistGtm || window.__linkistGtmOff) return;
  window.dataLayer?.push(event);
}

/** The GA4 web stream's measurement ID: the one the container's Google tag loads (D92). */
export const GA4_ID = process.env['NEXT_PUBLIC_GA4_ID']?.trim() || 'G-77QMEQVJXH';

/** What GA4 accepts as an event name: a letter, then letters, digits or underscores, 40 characters at most. */
export const GA4_EVENT_NAME = /^[A-Za-z][A-Za-z0-9_]{0,39}$/;

/**
 * Sends an event straight to GA4 (D92). The container's Google tag is GA4's base tag with no event tags, so
 * data layer events such as `cta_button_click` never reach GA4. A gtag event addressed to the property's ID
 * does: the Google tag reads it from the data layer. Like track(), nothing is sent unless the container runs
 * with the visitor's consent. With `then`, the callback runs once GA4 has the event, or after 800 ms at most,
 * so a click that leaves the page is still counted; without tracking it runs at once.
 */
export function ga4Event(name: string, params: Record<string, string> = {}, then?: () => void): void {
  const on = typeof window !== 'undefined' && !!window.__linkistGtm && !window.__linkistGtmOff && typeof window.gtag === 'function';
  if (!on) {
    then?.();
    return;
  }
  if (!then) {
    window.gtag?.('event', name, { ...params, send_to: GA4_ID });
    return;
  }
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    then();
  };
  window.setTimeout(go, 800);
  window.gtag?.('event', name, { ...params, send_to: GA4_ID, event_callback: go, event_timeout: 700 });
}
