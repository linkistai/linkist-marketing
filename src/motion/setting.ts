/**
 * The site's one motion setting: html[data-motion], "on" or "off". A script in the page (first-paint.ts)
 * writes it before anything is drawn, the footer switch changes it, and everything that moves reads it from here.
 * On is the default for everyone, whatever the device asks for (owner, 25 September 2026, D59).
 */
export const SAVED_AS = 'linkist-motion-2';

export const motionIsOn = (): boolean => document.documentElement.dataset['motion'] === 'on';

/** What this visitor gets: ?motion=on or ?motion=off for the visit, then the choice saved on the device, then on. */
export function chosenMotion(): 'on' | 'off' {
  const asked = new URLSearchParams(window.location.search).get('motion');
  if (asked === 'on' || asked === 'off') return asked;
  try {
    return window.localStorage.getItem(SAVED_AS) === 'off' ? 'off' : 'on';
  } catch {
    return 'on'; // Storage is blocked in some private windows.
  }
}

/** Turns motion on or off now, and remembers it on this device where storage allows. */
export function saveMotion(on: boolean): void {
  const value = on ? 'on' : 'off';
  document.documentElement.dataset['motion'] = value;
  try {
    window.localStorage.setItem(SAVED_AS, value);
  } catch {
    // The choice then lasts for this page only.
  }
}

/** Tells the caller the setting now, and again whenever it changes. Returns the way to stop listening. */
export function followMotion(tell: (on: boolean) => void): () => void {
  let known: boolean | undefined;
  const check = () => {
    const now = motionIsOn();
    if (now === known) return;
    known = now;
    tell(now);
  };
  const watcher = new MutationObserver(check);
  watcher.observe(document.documentElement, { attributeFilter: ['data-motion'] });
  check();
  return () => watcher.disconnect();
}
