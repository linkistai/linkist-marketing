'use client';

import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';

/** Real captures of the app (Surya, 18 December 2026), sample account. `ms` is how long each one stays. */
const SCREENS = [
  { src: '/love100/app-dashboard.webp', w: 720, h: 1468, ms: 7000, alt: 'The Linkist dashboard: a nudge about a hiring bank in Dubai, relationship health and network strength scores' },
  { src: '/love100/app-contacts.webp', w: 720, h: 2954, ms: 12000, alt: 'My Contacts: search, exchanges, introductions and a list of contacts with Invite and Connect' },
  { src: '/love100/app-insights.webp', w: 720, h: 3151, ms: 13000, alt: 'Contact insights: total contacts, companies, profile fill, contacts added per month and where your people are' },
] as const;

/**
 * The hero phone (Surya, 18 December 2026: "use our real app screen", "moving or scrolling screens"). Each real
 * capture scrolls slowly from top to bottom, then the next fades in. With motion off it holds the first screen, and
 * the Pause button stops it for anyone who finds it distracting.
 */
export function AppReel() {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (paused) return;
    // The site switches motion on after the first paint, so this asks again each time rather than once.
    const t = window.setTimeout(() => {
      if (document.documentElement.dataset['motion'] === 'on') setAt((n) => (n + 1) % SCREENS.length);
      else setTick((n) => n + 1);
    }, SCREENS[at]!.ms);
    return () => window.clearTimeout(t);
  }, [at, paused, tick]);
  return (
    <figure className="lv-reel" data-paused={paused || undefined}>
      <div className="phone">
        <div className="phone__notch" aria-hidden="true" />
        <div className="phone__screen lv-reel__screen">
          {SCREENS.map((s, i) => (
            <div key={s.src} className="lv-reel__item" data-on={i === at || undefined} aria-hidden={i !== at} style={{ '--lv-dur': `${s.ms - 2200}ms` } as CSSProperties}>
              <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(min-width: 900px) 330px, 78vw" priority={i === 0} />
            </div>
          ))}
        </div>
      </div>
      <figcaption className="lv-reel__cap">
        <span>Real Linkist screens, sample account</span>
        <button type="button" className="lv-reel__pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
          {paused ? 'Play' : 'Pause'}
        </button>
      </figcaption>
    </figure>
  );
}
