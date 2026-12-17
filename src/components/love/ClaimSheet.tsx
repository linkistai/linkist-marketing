'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Turnstile } from '@/components/forms/Turnstile';
import { SOURCE_KEYS } from '@/lib/early-access';
import { LOVE, LOVE_WELCOME_PATH, isInAppBrowser, loveAppUrl, readSource } from '@/lib/love100';
import { ga4Event, track } from '@/lib/tracking';

type State = { kind: 'idle' } | { kind: 'busy' } | { kind: 'error'; message: string } | { kind: 'preview'; by: 'email' | 'google' };

const adTags = () => {
  const q = new URLSearchParams(window.location.search);
  return readSource(Object.fromEntries(SOURCE_KEYS.map((k) => [k, q.get(k) ?? ''])));
};

/**
 * The sign-up sheet every "Claim" button opens (D105): a bottom sheet on a phone, a centred dialog on a desktop.
 * Accounts are made in the app, so both ways lead there with the voucher applied: the email goes to /api/love100
 * first, which saves it and answers with the app's address; Google goes straight to the app's sign-in page. Inside
 * Instagram, Facebook and similar browsers Google refuses its sign-in, so the sheet offers email only there. Until
 * there is a voucher, the last step says where the visitor would go.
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

  const google = () => {
    const url = loveAppUrl(LOVE, adTags());
    track({ event: 'love100_google' });
    ga4Event('love100_google', {}, () => {
      if (url) window.location.assign(url);
      else setState({ kind: 'preview', by: 'google' });
    });
  };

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
        else setState({ kind: 'preview', by: 'email' });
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
              {state.by === 'email' ? 'Next, the Linkist app opens' : 'Google sign-in happens in the Linkist app'}
            </h2>
            <p className="mt-3 text-[15px] text-body">
              This is a preview. On the live page the visitor goes to the app’s sign-up page here, {state.by === 'email' ? 'with the email filled in and ' : ''}where choosing Pro gives them their own 100-day voucher. The app then sends them to the welcome page.
            </p>
            <Link href={`${LOVE_WELCOME_PATH}?from=app`} className="btn btn--primary mt-6 w-full">
              See the welcome page
            </Link>
          </div>
        ) : (
          <>
            <h2 id="lv-sheet-title" className="ea-claim__title pr-10">
              Claim your 100 days
            </h2>
            <p className="mt-1.5 text-[15px] text-muted">You get your own 100-day voucher in the app.</p>
            {inApp ? (
              <p className="lv-note mt-5">
                Opened this from Instagram, Facebook or another app? Open the menu and choose <strong>Open in browser</strong> first. Google sign-in and adding Linkist to your home screen work there.
              </p>
            ) : (
              <>
                <button type="button" className="lv-google mt-5" onClick={google}>
                  <GoogleMark />
                  Continue with Google
                </button>
                <p className="lv-or">or</p>
              </>
            )}
            {/* method="post" keeps the email out of the address bar if the script has not loaded yet. */}
            <form onSubmit={onSubmit} method="post" noValidate className={`flex flex-col gap-4 ${inApp ? 'mt-5' : ''}`}>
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
                Continue
              </button>
            </form>
            <p className="mt-4 text-xs text-muted">
              We save your email so we can help if you don’t finish. By continuing you agree to the{' '}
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

/** Google's own four-colour G, as its sign-in button rules ask. */
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
