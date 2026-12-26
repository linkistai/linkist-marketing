'use client';

import { useId, useState } from 'react';
import { cx } from '@/lib/cx';
import { HumanCheck } from './HumanCheck';
import { PostForm } from './PostForm';
import { useSend } from './useSend';

interface NewsletterProps {
  /** Where the address goes: the blog's list, or /api/community for the community. */
  readonly endpoint?: string;
  readonly label?: string;
  readonly button?: string;
  readonly placeholder?: string;
  /** The small line under the field. */
  readonly note?: string;
  /** The taller version for a band of its own, whose label only screen readers hear. */
  readonly large?: boolean;
}

/** A sign-up with one field, the email address: for new articles, or for the community. */
export function Newsletter({ endpoint = '/api/subscribe', label = 'Product notes by email', button = 'Subscribe', placeholder = 'you@example.com', note = 'Now and then, with no tracking. Unsubscribe whenever you like.', large = false }: NewsletterProps) {
  const { send, sending, problem, check } = useSend(endpoint, 'That did not work. Please try again.');
  const [joined, setJoined] = useState(false);
  // A page can hold two of these, so each has an id of its own.
  const field = useId();
  if (joined)
    return (
      <p role="status" className="text-sm font-medium text-[var(--brand-green)]">
        Thank you. You are signed up.
      </p>
    );
  return (
    <PostForm
      className="flex flex-col gap-2"
      onSend={async (fields) => {
        const { ok } = await send(Object.fromEntries(fields));
        setJoined(ok === true);
      }}
    >
      <label htmlFor={field} className={large ? 'sr-only' : 'text-xs font-semibold uppercase tracking-[0.04em] text-muted'}>
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id={field} name="email" type="email" placeholder={placeholder} required className={cx('min-w-0 flex-1 rounded-full border border-line-strong bg-surface px-5 text-base text-text', large ? 'min-h-[50px]' : 'min-h-[44px]')} />
        <button type="submit" className={cx('btn btn--primary', !large && 'btn--sm')} disabled={sending}>
          {sending ? 'Sending' : button}
        </button>
      </div>
      <HumanCheck check={check} />
      {problem ? (
        <p role="alert" className="text-xs text-accent-ink">
          {problem.fields['email'] ?? problem.text}
        </p>
      ) : (
        <p className="text-xs text-muted">{note}</p>
      )}
    </PostForm>
  );
}
