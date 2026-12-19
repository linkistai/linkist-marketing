import { Check, Search } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * "From a first meeting to a lasting connection": the four steps and their rows, in the words and order of Surya's
 * full-page layout (18 December 2026). The cards on the right are drawn examples, labelled as such, as in her layout.
 */
export const LOVE_STEPS = [
  { id: 'lv-capture', name: 'Capture', line: 'Save the moment' },
  { id: 'lv-remember', name: 'Remember', line: 'Recall the context' },
  { id: 'lv-discover', name: 'Discover', line: 'Find opportunities' },
  { id: 'lv-reconnect', name: 'Reconnect', line: 'Act at the right time' },
] as const;

const ROWS: readonly { id: string; eyebrow: string; title: string; body: string; ticks: readonly string[]; card: ReactNode }[] = [
  {
    id: 'lv-capture',
    eyebrow: 'Capture effortlessly',
    title: 'Never lose the story behind a contact.',
    body: 'Scan a business card, import a contact or record a quick voice note after a meeting. Let AI help enrich incomplete contact details.',
    ticks: ['Business card scanning and contact import', 'Voice notes with context', 'AI-assisted contact enrichment'],
    card: (
      <Card title="Capture meeting context" tag="Voice note">
        <Person initials="JM" name="John Mehta" line="Met at GITEX · Dubai" badge="Saved" />
        <div className="lv-ex__voice">
          <p>
            <span>Voice note</span>
            <span>0:28</span>
          </p>
          <i aria-hidden="true" />
        </div>
        <Note label="Meeting context">Discussed a potential partnership. Send company overview and schedule coffee next week.</Note>
      </Card>
    ),
  },
  {
    id: 'lv-remember',
    eyebrow: 'Smart recall',
    title: 'Find someone by what you remember.',
    body: 'Search using a conversation, place, interest or name. Linkist helps you recover context when you need it.',
    ticks: ['Natural-language contact search', 'Meeting notes and important details', 'Enriched profiles for better recall'],
    card: (
      <Card title="Find a connection" tag="Smart search">
        <p className="lv-ex__search">
          <Search size={14} aria-hidden="true" /> fintech founder I met at GITEX
        </p>
        <p className="lv-ex__count">2 relevant results</p>
        <Person initials="RS" name="Rhea Sharma" line="Fintech founder · GITEX" badge="Strong" />
        <Person initials="AK" name="Ahmed Khan" line="Payments · GITEX" badge="Match" />
        <Note label="Context">Both contacts mentioned payment innovation during the conference.</Note>
      </Card>
    ),
  },
  {
    id: 'lv-discover',
    eyebrow: 'Find opportunities',
    title: 'Your next customer may already be in your network.',
    body: 'Describe the kinds of customers or partners you are looking for. Linkist helps identify relevant connections you might otherwise overlook.',
    ticks: ['Ideal customer profile matching', 'Prioritise high-value connections', 'Discover opportunities in your existing network'],
    card: (
      <Card title="Potential opportunities" tag="ICP matching">
        <div className="lv-ex__big">
          <b>3 matches</b>
          <span>Fintech founders · UAE · Top 2 shown</span>
        </div>
        <Person initials="RS" name="Rhea Sharma" line="Founder · Meridian Pay" score="92%" />
        <Person initials="AK" name="Ahmed Khan" line="Fintech · Business owner" score="86%" />
        <Note label="Illustrative match">Prioritise the people who fit what you are looking for.</Note>
      </Card>
    ),
  },
  {
    id: 'lv-reconnect',
    eyebrow: 'Intelligent nudges',
    title: 'Follow through before the opportunity fades.',
    body: 'See what matters today, get reminders before valuable relationships go cold, and prepare an AI-assisted follow-up you can review.',
    ticks: ['Relationship health and prioritisation', 'Timely follow-up reminders', 'AI-assisted message drafts'],
    card: (
      <Card title="Top actions" tag="Today">
        <Action label="Follow-up due" title="You met John at GITEX." line="Send the company overview you discussed." act="Draft a message" />
        <Action label="Relationship cooling" title="Reconnect with Rhea Sharma" line="It’s been 30 days since your last touchpoint." act="Review contact" />
      </Card>
    ),
  },
];

export function LoveFeatures() {
  return (
    <div className="lv-rows">
      {ROWS.map((r) => (
        <article key={r.id} id={r.id} className="lv-row" aria-labelledby={`${r.id}-t`}>
          <div className="lv-row__text">
            <p className="lv-eyebrow">{r.eyebrow}</p>
            <h3 id={`${r.id}-t`} className="lv-row__title">
              {r.title}
            </h3>
            <p className="lv-row__body">{r.body}</p>
            <ul className="lv-ticks">
              {r.ticks.map((t) => (
                <li key={t}>
                  <Check size={15} aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <figure className="lv-row__ex">
            {r.card}
            <figcaption>Illustrative example</figcaption>
          </figure>
        </article>
      ))}
    </div>
  );
}

function Card({ title, tag, children }: { title: string; tag: string; children: ReactNode }) {
  return (
    <div className="lv-ex">
      <p className="lv-ex__head">
        <b>{title}</b>
        <span>{tag}</span>
      </p>
      {children}
    </div>
  );
}

function Person({ initials, name, line, badge, score }: { initials: string; name: string; line: string; badge?: string; score?: string }) {
  return (
    <div className="lv-ex__person">
      <span className="lv-ex__avatar" aria-hidden="true">
        {initials}
      </span>
      <p>
        <b>{name}</b>
        <span>{line}</span>
      </p>
      {badge ? <em className="lv-ex__badge">{badge}</em> : null}
      {score ? <em className="lv-ex__score">{score}</em> : null}
    </div>
  );
}

function Note({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="lv-ex__note">
      <span>{label}</span>
      <p>{children}</p>
    </div>
  );
}

function Action({ label, title, line, act }: { label: string; title: string; line: string; act: string }) {
  return (
    <div className="lv-ex__note lv-ex__action">
      <span>{label}</span>
      <b>{title}</b>
      <p>{line}</p>
      <em aria-hidden="true">{act}</em>
    </div>
  );
}
