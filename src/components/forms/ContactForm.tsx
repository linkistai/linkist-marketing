'use client';

import { useState, type ReactNode } from 'react';
import { TOPICS } from '@/content/topics';
import { HumanCheck } from './HumanCheck';
import { PostForm } from './PostForm';
import { useSend } from './useSend';

const BOX = 'w-full rounded-xl border border-line-strong bg-surface px-3 py-3 text-base text-text';

function Labelled({ label, wrong, children }: { label: string; wrong?: string | undefined; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      {children}
      {wrong && <span className="text-xs font-normal text-bad">{wrong}</span>}
    </label>
  );
}

/** The form on the contact page. Whatever goes wrong is said in words, next to the field or above the button. */
export function ContactForm() {
  const { send, sending, problem, check } = useSend('/api/lead');
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div role="status" className="card p-6">
        <p className="font-semibold">Thank you. We have your message.</p>
        <p className="mt-1 text-sm text-muted">Our answer comes by email.</p>
      </div>
    );

  const wrong = problem?.fields ?? {};
  return (
    <PostForm
      className="flex flex-col gap-4"
      onSend={async (fields) => {
        const { ok } = await send(Object.fromEntries(fields));
        setSent(ok === true);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Labelled label="Your name" wrong={wrong['name']}>
          <input name="name" className={BOX} maxLength={120} required aria-invalid={'name' in wrong} />
        </Labelled>
        <Labelled label="Your email" wrong={wrong['email']}>
          <input name="email" type="email" className={BOX} maxLength={200} required aria-invalid={'email' in wrong} />
        </Labelled>
      </div>
      <Labelled label="Topic">
        <select name="topic" className={BOX}>
          {Object.entries(TOPICS).map(([topic, words]) => (
            <option key={topic} value={topic}>
              {words}
            </option>
          ))}
        </select>
      </Labelled>
      <Labelled label="Message" wrong={wrong['message']}>
        <textarea name="message" rows={5} className={BOX} minLength={10} maxLength={4000} required aria-invalid={'message' in wrong} />
      </Labelled>
      <HumanCheck check={check} />
      {problem && (
        <p role="alert" className="text-sm text-bad">
          {problem.text}
        </p>
      )}
      <button type="submit" className="btn btn--primary self-start" disabled={sending}>
        {sending ? 'Sending' : 'Send'}
      </button>
      <p className="text-xs text-muted">You will not get a sales call. Please leave other people’s personal details out of your message.</p>
    </PostForm>
  );
}
