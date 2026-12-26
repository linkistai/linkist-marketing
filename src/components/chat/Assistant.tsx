'use client';

import { Bot, Send } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { SiteLink } from '@/components/SiteLink';
import { J, cta } from '@/content/journeys';
import { cx } from '@/lib/cx';
import { SUGGESTED } from '@/lib/knowledge';
import { useConversation, type Message } from './useConversation';

type Ask = (question: string) => Promise<void>;

const SPEAKER: Record<Message['from'], { name: string; side: string; look: CSSProperties }> = {
  visitor: { name: 'You', side: 'self-end', look: { background: 'var(--brand-crimson)', color: '#fff' } },
  assistant: { name: 'Linkist assistant', side: 'self-start', look: { background: 'var(--color-surface2)' } },
};

/** The bring-your-own answer comes from the help centre, but a click on it here counts for the assistant (C14). */
const ownTag = (href: string) => (href === J.help_byon ? J.assistant_byon : href);

/** Under an answer: other questions that fit, then the links of the one that was answered. */
function ReadOn({ sources = [], ask }: { sources: Message['sources']; ask: Ask }) {
  const [answered, ...others] = sources.map((source) => source.entry);
  return (
    <>
      {others.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-2 text-xs">
          <span className="text-muted">Related:</span>
          {others.map(({ id, q }) => (
            <button key={id} type="button" className="underline" onClick={() => void ask(q)}>
              {q}
            </button>
          ))}
        </p>
      )}
      {answered?.links?.length ? (
        <p className="mt-2 flex flex-wrap gap-3 text-xs">
          {answered.links.map(({ label, href }) => (
            <SiteLink key={href} href={ownTag(href)} className="underline">
              {label}
            </SiteLink>
          ))}
        </p>
      ) : null}
    </>
  );
}

function Bubble({ from, text, children }: { from: Message['from']; text: string; children?: React.ReactNode }) {
  const { name, side, look } = SPEAKER[from];
  return (
    <li className={cx('max-w-[92%] rounded-2xl px-4 py-3 text-sm', side)} style={look}>
      <p className="sr-only">{name}</p>
      <p>{text}</p>
      {children}
    </li>
  );
}

const StartHint = () => (
  <p className="mt-2 text-xs">
    <a href={J.assistant_start_now} {...cta(J.assistant_start_now, 'font-semibold underline')}>
      Start Now
    </a>
    <span className="text-muted"> with an email or a mobile number.</span>
  </p>
);

/** Some questions to begin with, until the visitor has asked one. */
function Openers({ count, ask }: { count: number; ask: Ask }) {
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      {SUGGESTED.slice(0, count).map((question) => (
        <button key={question} type="button" className="suggestion text-sm" onClick={() => void ask(question)}>
          {question}
        </button>
      ))}
    </div>
  );
}

/**
 * The site's assistant, on its own page and, `compact`, in the panel every other page can open. It says that it
 * is automated, answers from the help centre (useConversation), and offers Start Now under every answer.
 */
export function Assistant({ compact = false }: { compact?: boolean }) {
  const { messages, thinking, ask } = useConversation();
  const [draft, setDraft] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const field = compact ? 'chat-q-widget' : 'chat-q';
  const started = messages.length > 1;

  useEffect(() => {
    // The braces stay: scrollIntoView now returns a Promise in Chromium, and React would call it to clean up.
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  /** Every way of asking empties the field, so a half-typed question is not sent by mistake later. */
  const put: Ask = (question) => {
    if (question.trim()) setDraft('');
    return ask(question);
  };
  const send = (event: FormEvent) => {
    event.preventDefault();
    void put(draft);
  };

  return (
    <div className={cx('flex flex-col', compact ? 'h-full' : 'card min-h-[520px]')}>
      <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-sm">
        <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--brand-crimson)_22%,transparent)] text-coral" aria-hidden="true">
          <Bot size={15} />
        </span>
        <span className="font-semibold">Linkist assistant</span>
        <span className="ml-auto rounded-md bg-surface2 px-2 py-0.5 text-xs text-muted">Automated, not a person</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4" role="log" aria-live="polite" aria-relevant="additions">
        <ul className="flex flex-col gap-3">
          {messages.map(({ from, text, sources }, n) => (
            <Bubble key={n} from={from} text={text}>
              {from === 'assistant' && n > 0 && (
                <>
                  <ReadOn sources={sources} ask={put} />
                  <StartHint />
                </>
              )}
            </Bubble>
          ))}
          {thinking && <li className="self-start rounded-2xl bg-surface2 px-4 py-3 text-sm text-muted">Checking the help pages</li>}
        </ul>
        <div ref={end} />
      </div>

      <div className="border-t border-line p-3">
        {!started && <Openers count={compact ? 3 : 6} ask={put} />}
        <form className="flex gap-2" onSubmit={send}>
          <label className="sr-only" htmlFor={field}>
            Your question
          </label>
          <input
            id={field}
            className="min-w-0 flex-1 rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-base text-text"
            placeholder="Ask about plans, cards, ICP Matching"
            autoComplete="off"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="submit" className="btn btn--primary btn--sm" aria-label="Send" disabled={thinking || !draft.trim()}>
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
        <p className="mt-2 text-[11px] text-muted">It reads only our help pages and product facts, never your data. This site does not keep what you type.</p>
      </div>
    </div>
  );
}
