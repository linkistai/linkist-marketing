'use client';

import { EllipsisVertical, Globe, Share, SquarePlus, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { APP_HOST, phoneOs } from '@/lib/love100';

type Os = 'ios' | 'android';
const GUIDE: Record<Os, { label: string; steps: readonly { icon: LucideIcon; title: string; note?: string }[] }> = {
  ios: {
    label: 'iPhone',
    steps: [
      { icon: Globe, title: `Open ${APP_HOST} in Safari` },
      { icon: Share, title: 'Tap Share', note: 'On newer iPhones, tap the three dots first.' },
      { icon: SquarePlus, title: 'Tap Add to Home Screen, then Add', note: 'Scroll down the list if you don’t see it.' },
    ],
  },
  android: {
    label: 'Android',
    steps: [
      { icon: Globe, title: `Open ${APP_HOST} in Chrome` },
      { icon: EllipsisVertical, title: 'Tap the menu', note: 'The three dots at the top right.' },
      { icon: SquarePlus, title: 'Tap Add to Home screen, then Add', note: 'Some phones say Install app.' },
    ],
  },
};

/** How to put the app on the home screen, for each phone. Opens on the visitor's own kind. */
export function HomeScreenGuide({ id }: { id: string }) {
  const [os, setOs] = useState<Os>('ios');
  useEffect(() => setOs(phoneOs(navigator.userAgent)), []);
  return (
    <div className="lv-guide">
      <div className="lv-tabs" role="group" aria-label="Your phone">
        {(Object.keys(GUIDE) as Os[]).map((k) => (
          <button key={k} type="button" aria-pressed={os === k} aria-controls={id} onClick={() => setOs(k)}>
            {GUIDE[k].label}
          </button>
        ))}
      </div>
      <ol id={id} className="lv-guide__steps">
        {GUIDE[os].steps.map(({ icon: Icon, title, note }) => (
          <li key={title}>
            <span className="lv-guide__icon" aria-hidden="true">
              <Icon size={20} strokeWidth={1.7} />
            </span>
            <span>
              <b>{title}</b>
              {note ? <small>{note}</small> : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
