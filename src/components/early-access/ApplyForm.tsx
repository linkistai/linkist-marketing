'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { Turnstile } from '@/components/forms/Turnstile';
import { SOURCE_KEYS } from '@/lib/early-access';
import { ga4Event, track } from '@/lib/tracking';

type Done = { name: string; email: string };
type State = { kind: 'idle' } | { kind: 'busy' } | { kind: 'done'; done: Done } | { kind: 'error'; message: string; fields?: Record<string, string> };

/**
 * "Apply for Special Consideration" (the owner's "10 Sample application form", 11 December 2026, D98): name, email,
 * mobile with country code and the reason, all required. Complimentary Pro only, with no choice of plan (owner,
 * 11 December 2026, D99); anyone who wants another plan is pointed to the home page or the plans page. It posts to
 * /api/early-access/apply, which stores it as Pending Review; the confirmation shows here and nobody is sent to the app.
 */
export function ApplyForm() {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [token, setToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const onToken = useCallback((t: string) => setToken(t), []);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.kind === 'done') done.current?.focus();
  }, [state]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    ga4Event('uae55_apply_submit');
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams(window.location.search);
    const source: Record<string, string> = {};
    for (const k of SOURCE_KEYS) {
      const v = params.get(k);
      if (v) source[k] = v.slice(0, 200);
    }
    const value = (k: string) => String(fd.get(k) ?? '');
    const payload = { name: value('name'), email: value('email'), mobile: value('mobile'), reason: value('reason'), website: value('website'), turnstile: token, source };
    setState({ kind: 'busy' });
    try {
      const res = await fetch('/api/early-access/apply', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const data = (await res.json()) as Partial<Done> & { ok?: boolean; error?: string; errors?: Record<string, string> };
      if (res.ok && data.ok) {
        setState({ kind: 'done', done: { name: data.name || payload.name, email: data.email || payload.email } });
        track({ event: 'generate_lead', form_name: 'complimentary_pro_application' });
        ga4Event('generate_lead', { form_name: 'complimentary_pro_application' });
      } else {
        setState({ kind: 'error', message: data.error ?? 'Please check the highlighted fields.', fields: data.errors });
        setResetSignal((n) => n + 1);
      }
    } catch {
      setState({ kind: 'error', message: 'Could not reach the server. Try again in a minute.' });
      setResetSignal((n) => n + 1);
    }
  };

  if (state.kind === 'done') {
    const d = state.done;
    return (
      <div id="apply" ref={done} tabIndex={-1} className="ea-claim ea-apply theme-light" role="status">
        <p className="ea-badge">Pending review</p>
        <h2 className="ea-claim__title mt-3">Thank you, {d.name}. We’ve received your application.</h2>
        <p className="mt-3 text-[15px]">
          Your application for a complimentary one-year Linkist Pro subscription is now pending review. We’ll reply to <strong>{d.email}</strong>.
        </p>
        <p className="mt-3 text-sm text-muted">Complimentary Pro subscriptions are subject to review and approval. Submission does not guarantee approval.</p>
      </div>
    );
  }

  const fe = state.kind === 'error' ? (state.fields ?? {}) : {};
  return (
    <div id="apply" tabIndex={-1} className="ea-claim ea-apply theme-light">
      <h2 className="ea-claim__title">Apply for Special Consideration</h2>
      <p className="mt-2 text-[15px]">Request a complimentary one-year Linkist Pro subscription worth AED 400.</p>
      {/* Other plans are not applied for here: they sign up on the site (owner, 11 December 2026, D99). */}
      <p className="ea-apply__other mt-4">
        Want a different plan? Sign up from our{' '}
        <Link href="/" className="underline underline-offset-2" data-ga4="uae55_apply_home">
          home page
        </Link>{' '}
        or choose one on the{' '}
        <Link href="/pricing" className="underline underline-offset-2" data-ga4="uae55_apply_plans">
          plans page
        </Link>
        .
      </p>
      {/* method="post" keeps the details out of the address bar if the page's script has not loaded yet. */}
      <form onSubmit={onSubmit} method="post" className="mt-6 flex flex-col gap-5" noValidate>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <Field name="name" label="Full Name" placeholder="Enter your full name" autoComplete="name" maxLength={80} error={fe['name']} />
        <Field name="email" label="Email Address" type="email" placeholder="Enter your email address" autoComplete="email" maxLength={200} error={fe['email']} />
        <Field name="mobile" label="Mobile Number" type="tel" placeholder="Include country code" autoComplete="tel" inputMode="tel" maxLength={30} error={fe['mobile']} />
        <label className="ea-field">
          <span>
            Why should you be considered for a complimentary Linkist Pro subscription? <Req />
          </span>
          <textarea name="reason" rows={4} maxLength={2000} placeholder="Tell us about yourself and how you intend to use Linkist." className="ea-input ea-textarea" aria-invalid={!!fe['reason']} required />
          {fe['reason'] ? <span className="ea-error">{fe['reason']}</span> : null}
        </label>
        <p className="text-sm text-muted">Complimentary Pro subscriptions are subject to review and approval. Submission does not guarantee approval.</p>
        <Turnstile onToken={onToken} resetSignal={resetSignal} theme="light" />
        {state.kind === 'error' ? (
          <p role="alert" className="text-sm text-bad">
            {state.message}
          </p>
        ) : null}
        <button type="submit" className="btn btn--primary w-full" disabled={state.kind === 'busy'} aria-busy={state.kind === 'busy'}>
          Submit Application
        </button>
        <p className="text-center text-xs text-muted">
          By submitting you agree to our{' '}
          <Link href="/legal/terms" className="underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/legal/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </div>
  );
}

const Req = () => (
  <span aria-hidden="true" className="text-bad">
    *
  </span>
);

function Field({ name, label, error, ...rest }: { name: string; label: string; error?: string | undefined } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="ea-field">
      <span>
        {label} <Req />
      </span>
      <input name={name} required className="ea-input" aria-invalid={!!error} {...rest} />
      {error ? <span className="ea-error">{error}</span> : null}
    </label>
  );
}
