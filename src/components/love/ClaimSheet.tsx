'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Turnstile } from '@/components/forms/Turnstile';
import { SOURCE_KEYS } from '@/lib/early-access';
import { LOVE_WELCOME_PATH, isInAppBrowser, readSource } from '@/lib/love100';
import { COMPANY } from '@/lib/site';
import { ga4Event, track } from '@/lib/tracking';

type State = { kind: 'idle' } | { kind: 'busy' } | { kind: 'error'; message: string } | { kind: 'preview' };

const adTags = () => {
  const q = new URLSearchParams(window.location.search);
  return readSource(Object.fromEntries(SOURCE_KEYS.map((k) => [k, q.get(k) ?? ''])));
};

/**
 * The sign-up sheet every "Start my 100 days free" button opens (D105, D110): a bottom sheet on a phone, a centred
 * dialog on a desktop. Email only: the app makes the member's personal code from the email on the link (Surya's flow,
 * 18 December 2026), so a Google button here, with no email, would bring no code. The email goes to /api/love100,
 * which saves it and answers with the app's address. Google sign-in is still offered in the app itself.
 */
export function ClaimSheet() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [inApp, setInApp] = useState(false);
  const [token, setToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const onToken = useCallback((t: string) => setToken(t), []);

  useEffect(() => {
    setInApp(isInAppBrowser(navigator.userAgent));
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest('[data-claim]') : null;
      if (!el || !dialog.current || dialog.current.open) return;
      setState({ kind: 'idle' });
      dialog.current.showModal();
      ga4Event('love100_sheet_open');
      track({ event: 'love100_sheet_open' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState({ kind: 'busy' });
    try {
      const res = await fetch('/api/love100', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: String(fd.get('email') ?? ''), marketing: fd.get('marketing') === 'on', website: String(fd.get('website') ?? ''), turnstile: token, source: adTags() }),
      });
      const data = (await res.json()) as { ok?: boolean; next?: string | null; error?: string };
      if (!res.ok || !data.ok) {
        setState({ kind: 'error', message: data.error ?? 'Something went wrong. Try again.' });
        setResetSignal((n) => n + 1);
        return;
      }
      const next = data.next;
      track({ event: 'generate_lead', form_name: 'love100' });
      ga4Event('generate_lead', { form_name: 'love100' }, () => {
        if (next) window.location.assign(next);
        else setState({ kind: 'preview' });
      });
    } catch {
      setState({ kind: 'error', message: 'Could not reach the server. Try again in a minute.' });
      setResetSignal((n) => n + 1);
    }
  };

  const close = () => dialog.current?.close();
  return (
    <dialog
      ref={dialog}
      className="ea-dialog lv-sheet theme-light"
      aria-labelledby="lv-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="ea-dialog__panel">
        <button type="button" className="ea-dialog__close" aria-label="Close" onClick={close}>
          <X size={20} aria-hidden="true" />
        </button>
        {state.kind === 'preview' ? (
          <div role="status">
            <h2 id="lv-sheet-title" className="ea-claim__title pr-10">
              Next, the Linkist app opens
            </h2>
            <p className="mt-3 text-[15px] text-body">
              This is a preview. On the live page the visitor goes to the app’s sign-up page here, with the email filled in and their own 100-day code. The app then sends them to the welcome page.
            </p>
            <Link href={`${LOVE_WELCOME_PATH}?from=app`} className="btn btn--primary mt-6 w-full">
              See the welcome page
            </Link>
          </div>
        ) : (
          <>
            <h2 id="lv-sheet-title" className="ea-claim__title pr-10">
              Start your 100 days free
            </h2>
            <p className="mt-1.5 text-[15px] text-muted">Enter the email you will sign up with. Your trial is linked to it.</p>
            {inApp ? (
              <p className="lv-note mt-5">
                Opened this from Instagram, Facebook or another app? Open the menu and choose <strong>Open in browser</strong> first. Google sign-in and adding Linkist to your home screen work there.
              </p>
            ) : null}
            {/* method="post" keeps the email out of the address bar if the script has not loaded yet. */}
            <form onSubmit={onSubmit} method="post" noValidate className="mt-5 flex flex-col gap-4">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <label className="ea-field">
                <span>Email</span>
                <input name="email" type="email" inputMode="email" autoComplete="email" placeholder="name@company.com" maxLength={200} required className="ea-input" aria-invalid={state.kind === 'error'} />
              </label>
              <label className="lv-check">
                <input type="checkbox" name="marketing" />
                <span>Email me Linkist tips and offers too. Optional.</span>
              </label>
              <Turnstile onToken={onToken} resetSignal={resetSignal} theme="light" />
              {state.kind === 'error' ? (
                <p role="alert" className="text-sm text-bad">
                  {state.message}
                </p>
              ) : null}
              <button type="submit" className="btn btn--primary w-full" disabled={state.kind === 'busy'} aria-busy={state.kind === 'busy'}>
                Continue to Linkist
              </button>
            </form>
            <p className="mt-4 text-xs text-muted">
              Linkist ({COMPANY}) keeps your email to set up your trial and to help if you don’t finish signing up. We don’t sell it. By continuing you agree to the{' '}
              <a href="#terms" className="underline" onClick={close}>
                offer terms
              </a>{' '}
              and our{' '}
              <Link href="/legal/privacy" className="underline">
                Privacy Policy
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}
