import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Button, StartFree, TextLink } from '@/components/Button';
import { Faq } from '@/components/Faq';
import { LogoMark, Wordmark } from '@/components/Logo';
import { NfcCard } from '@/components/NfcCard';
import { BrowserFrame, PhoneFrame } from '@/components/ScreenFrame';
import { Section, SectionHead, Tags } from '@/components/Section';
import { MiniMock, type MiniMockKind } from '@/components/mockups/MiniMock';
import { CAPABILITIES, FAQ } from '@/content/home';
import { screen } from '@/lib/screens';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta('Parts of the website', 'For the people who work on the Linkist website: its colours, type and building blocks on one page.', '/system', { noindex: true });

/** As they are called in src/styles/tokens.css, after --color- or --brand-. */
const COLOURS = ['bg', 'paper', 'surface', 'surface2', 'text', 'body', 'muted', 'crimson', 'crimson-deep', 'red-bright', 'coral', 'good'];

const DAY: MiniMockKind = {
  kind: 'day',
  label: 'Top Actions being ticked off',
  items: [
    ['Follow up with Julian', 'GITEX'],
    ['Reply to Sara', 'Intro'],
    ['Coffee with Omar', 'Cooling'],
  ],
};

function Shelf({ name, about, dark, children }: { name: string; about: string; dark?: boolean; children: ReactNode }) {
  return (
    <Section id={name.toLowerCase()} tone={dark ? 'charcoal' : undefined}>
      <SectionHead title={name} lede={about} />
      <div className="mt-10">{children}</div>
    </Section>
  );
}

/** Every building block of the website in one place, to look over after a change. Kept out of search and linked from nowhere. */
export default function PartsPage() {
  return (
    <>
      <Section>
        <p className="eyebrow">Internal</p>
        <h1 className="display-1 mt-5">Parts of the website</h1>
        <p className="lede mt-6">What the pages are made of. Look here first after a change to the colours or the styles.</p>
        <p className="mt-6 text-sm text-muted">Add ?motion=off to the address to see everything at rest.</p>
      </Section>

      <Shelf name="Colours" about="Their values are in src/styles/tokens.json." dark>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {COLOURS.map((name) => (
            <li key={name} className="text-sm">
              <span aria-hidden="true" className="mb-2 block h-[72px] rounded-xl border border-line" style={{ background: `var(--color-${name}, var(--brand-${name}))` }} />
              {name}
            </li>
          ))}
        </ul>
      </Shelf>

      <Shelf name="Type" about="DM Sans for headings, Inter for everything else.">
        <p className="display-1">First size</p>
        <p className="display-2">Second size</p>
        <p className="display-3">Third size</p>
        <p className="lede mt-4">A lede, one sentence under a heading.</p>
        <p className="mt-4">Running text, with even figures: 1,234,567.</p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Wordmark size={32} />
          <LogoMark size={44} />
          <Tags items={['AI Enrichment', 'ICP Matching', 'Top Actions']} />
        </div>
      </Shelf>

      <Shelf name="Buttons" about="One red button in each view. The others stay quiet." dark>
        <div className="flex flex-wrap items-center gap-4">
          <StartFree href="/" />
          <Button variant="secondary" size="lg">
            Secondary
          </Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <TextLink href="#buttons">Text link</TextLink>
        </div>
      </Shelf>

      <Shelf name="Frames" about="For app screens. Without a picture, a frame says that it is still to come.">
        <div className="grid items-start gap-8 sm:grid-cols-[260px_1fr]">
          <PhoneFrame src={screen('v6-home')} alt="The home screen of the app, from the design" preview />
          <BrowserFrame alt="The store" />
        </div>
      </Shelf>

      <Shelf name="Replays" about="They loop while on screen, and show the finished picture when motion is off." dark>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[...CAPABILITIES.map((ability) => ability.mock), DAY].map((mock) => (
            <MiniMock key={mock.kind} mock={mock} />
          ))}
        </div>
      </Shelf>

      <Shelf name="Cards" about="The NFC cards in each material.">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4">
          <NfcCard tier="starter" material="pvc" />
          <NfcCard tier="signature" material="wood" name="Olivia Jones" meta="NYU Abu Dhabi" />
          <NfcCard tier="signature" material="metal" name="Olivia Jones" meta="NYU Abu Dhabi" />
          <NfcCard tier="founders" material="founders" name="Olivia Jones" meta="Founding member" />
        </div>
      </Shelf>

      <Shelf name="Questions" about="Opening one closes the others." dark>
        <Faq items={FAQ.slice(0, 3)} />
      </Shelf>
    </>
  );
}
