'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { Turnstile } from '@/components/forms/Turnstile';
import { COMPLIMENTARY, PREFERRED_PLANS, SOURCE_KEYS, planLabel, type PreferredPlan } from '@/lib/early-access';
import { ga4Event, track } from '@/lib/tracking';

type Done = { name: string; email: string; plan: PreferredPlan };
type State = { kind: 'idle' } | { kind: 'busy' } | { kind: 'done'; done: Done } | { kind: 'error'; message: string; fields?: Record<string, string> };

/**
 * "Apply for Special Consideration" (the owner's "10 Sample application form", 11 December 2026, D98): name, email,
 * mobile with country code, preferred subscription (Pro - Complimentary chosen), and the reason, shown and required
 * only for Pro - Complimentary. It posts to /api/early-access/apply, which stores it as Pending Review; the
 * confirmation shows here and nobody is sent to the app.
 */
export function ApplyForm() {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [plan, setPlan] = useState<PreferredPlan>(COMPLIMENTARY);
  const [token, setToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const onToken = useCallback((t: string) => setToken(t), []);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.kind === 'done') done.current?.focus();
  }, [state]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    ga4Event('uae55_apply_submit', { plan });
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams(window.location.search);
    const source: Record<string, string> = {};
    for (const k of SOURCE_KEYS) {
      const v = params.get(k);
      if (v) source[k] = v.slice(0, 200);
    }
    const value = (k: string) => String(fd.get(k) ?? '');
    const payload = { name: value('name'), email: value('email'), mobile: value('mobile'), plan, reason: plan === COMPLIMENTARY ? value('reason') : '', website: value('website'), turnstile: token, source };
    setState({ kind: 'busy' });
    try {
      const res = await fetch('/api/early-access/apply', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const data = (await res.json()) as Partial<Done> & { ok?: boolean; error?: string; errors?: Record<string, string> };
      if (res.ok && data.ok) {
        setState({ kind: 'done', done: { name: data.name || payload.name, email: data.email || payload.email, plan: data.plan ?? plan } });
        track({ event: 'generate_lead', form_name: 'complimentary_pro_application' });
        ga4Event('generate_lead', { form_name: 'complimentary_pro_application', plan });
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
          {d.plan === COMPLIMENTARY
            ? 'Your application for a complimentary one-year Linkist Pro subscription is now pending review. '
            : `Your request for ${planLabel(d.plan)} is now with the Linkist team. `}
          We’ll reply to <strong>{d.email}</strong>.
        </p>
        <p className="mt-3 text-sm text-muted">Complimentary Pro subscriptions are subject to review and approval. Submission does not guarantee approval.</p>
      </div>
    );
  }

  const fe = state.kind === 'error' ? (state.fields ?? {}) : {};
  const complimentary = plan === COMPLIMENTARY;
  return (
    <div id="apply" tabIndex={-1} className="ea-claim ea-apply theme-light">
      <h2 className="ea-claim__title">Apply for Special Consideration</h2>
      <p className="mt-2 text-[15px]">Request a complimentary one-year Linkist Pro subscription worth AED 400.</p>
      {/* method="post" keeps the details out of the address bar if the page's script has not loaded yet. */}
      <form onSubmit={onSubmit} method="post" className="mt-6 flex flex-col gap-5" noValidate>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <Field name="name" label="Full Name" placeholder="Enter your full name" autoComplete="name" maxLength={80} error={fe['name']} />
        <Field name="email" label="Email Address" type="email" placeholder="Enter your email address" autoComplete="email" maxLength={200} error={fe['email']} />
        <Field name="mobile" label="Mobile Number" type="tel" placeholder="Include country code" autoComplete="tel" inputMode="tel" maxLength={30} error={fe['mobile']} />
        <label className="ea-field">
          <span>
            Preferred Subscription <Req />
          </span>
          <select name="plan" value={plan} onChange={(e) => setPlan(e.target.value as PreferredPlan)} className="ea-input ea-select" aria-invalid={!!fe['plan']} required>
            {PREFERRED_PLANS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          {fe['plan'] ? <span className="ea-error">{fe['plan']}</span> : null}
        </label>
        {complimentary ? (
          <label className="ea-field">
            <span>
              Why should you be considered for a complimentary Linkist Pro subscription? <Req />
            </span>
            <textarea name="reason" rows={4} maxLength={2000} placeholder="Tell us about yourself and how you intend to use Linkist." className="ea-input ea-textarea" aria-invalid={!!fe['reason']} required />
            {fe['reason'] ? <span className="ea-error">{fe['reason']}</span> : null}
          </label>
        ) : null}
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
