'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HumanCheck } from '@/components/forms/HumanCheck';
import { PostForm } from '@/components/forms/PostForm';
import { adTags } from '@/components/forms/adTags';
import { useSend } from '@/components/forms/useSend';
import { LOVE_WELCOME_PATH, isInAppBrowser } from '@/lib/love100';
import { COMPANY } from '@/lib/site';
import { ga4Event, track } from '@/lib/tracking';

/**
 * The sign-up sheet every "Start my 100 days free" button opens (D105, D110): a bottom sheet on a phone, a centred
 * dialog on a desktop. Email only: the app makes the member's personal code from the email on the link (Surya's flow,
 * 18 December 2026), so a Google button here, with no email, would bring no code. The email goes to /api/love100,
 * which saves it and answers with the app's address. Google sign-in is still offered in the app itself.
 */
export function ClaimSheet() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { send, sending, problem, clear, check } = useSend<{ next: string | null }>('/api/love100', 'That did not work. Please try again.');
  /** On the draft there is no app address to go to, so the sheet says what would happen next instead. */
  const [preview, setPreview] = useState(false);
  const [inApp, setInApp] = useState(false);

  useEffect(() => {
    setInApp(isInAppBrowser(navigator.userAgent));
    const open = ({ target }: MouseEvent) => {
      const pressed = target instanceof Element && target.closest('[data-claim]');
      if (!pressed || !dialog.current || dialog.current.open) return;
      clear();
      setPreview(false);
      dialog.current.showModal();
      ga4Event('love100_sheet_open');
      track({ event: 'love100_sheet_open' });
    };
    document.addEventListener('click', open);
    return () => document.removeEventListener('click', open);
  }, [clear]);

  const start = async (form: FormData) => {
    const { ok, next } = await send({ email: form.get('email'), marketing: form.has('marketing'), website: form.get('website'), source: adTags() });
    if (!ok) return;
    track({ event: 'generate_lead', form_name: 'love100' });
    ga4Event('generate_lead', { form_name: 'love100' }, () => (next ? window.location.assign(next) : setPreview(true)));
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
        {preview ? (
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
            <PostForm onSend={start} className="mt-5 flex flex-col gap-4">
              <label className="ea-field">
                <span>Email</span>
                <input name="email" type="email" inputMode="email" autoComplete="email" placeholder="name@company.com" maxLength={200} required className="ea-input" aria-invalid={problem !== null} />
              </label>
              <label className="lv-check">
                <input type="checkbox" name="marketing" />
                <span>Email me Linkist tips and offers too. Optional.</span>
              </label>
              <HumanCheck check={check} theme="light" />
              {problem && (
                <p role="alert" className="text-sm text-bad">
                  {problem.text}
                </p>
              )}
              <button type="submit" className="btn btn--primary w-full" disabled={sending} aria-busy={sending}>
                Continue to Linkist
              </button>
            </PostForm>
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
