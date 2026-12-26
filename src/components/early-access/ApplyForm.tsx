'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react';
import { HumanCheck } from '@/components/forms/HumanCheck';
import { PostForm } from '@/components/forms/PostForm';
import { adTags } from '@/components/forms/adTags';
import { useSend } from '@/components/forms/useSend';
import { ga4Event, track } from '@/lib/tracking';

interface Applicant {
  readonly name: string;
  readonly email: string;
}

/**
 * "Apply for Special Consideration" (the owner's "10 Sample application form", 11 December 2026, D98): name, email,
 * mobile with country code and the reason, all required. Complimentary Pro only, with no choice of plan (owner,
 * 11 December 2026, D99); anyone who wants another plan is pointed to the home page or the plans page. It posts to
 * /api/early-access/apply, which stores it as Pending Review; the confirmation shows here and nobody is sent to the app.
 */
export function ApplyForm() {
  const { send, sending, problem, check } = useSend<Applicant>('/api/early-access/apply');
  const [applicant, setApplicant] = useState<Applicant | null>(null);
  const thanks = useRef<HTMLDivElement>(null);
  useEffect(() => thanks.current?.focus(), [applicant]);

  const apply = async (form: FormData) => {
    ga4Event('uae55_apply_submit');
    const { name, email, mobile, reason, website } = Object.fromEntries(form) as Record<string, string>;
    const reply = await send({ name, email, mobile, reason, website, source: adTags() });
    if (!reply.ok) return;
    setApplicant({ name: reply.name || (name ?? ''), email: reply.email || (email ?? '') });
    track({ event: 'generate_lead', form_name: 'complimentary_pro_application' });
    ga4Event('generate_lead', { form_name: 'complimentary_pro_application' });
  };

  if (applicant)
    return (
      <div id="apply" ref={thanks} tabIndex={-1} className="ea-claim ea-apply theme-light" role="status">
        <p className="ea-badge">Pending review</p>
        <h2 className="ea-claim__title mt-3">Thank you, {applicant.name}. We’ve received your application.</h2>
        <p className="mt-3 text-[15px]">
          Your application for a complimentary one-year Linkist Pro subscription is now pending review. We’ll reply to <strong>{applicant.email}</strong>.
        </p>
        <p className="mt-3 text-sm text-muted">Complimentary Pro subscriptions are subject to review and approval. Submission does not guarantee approval.</p>
      </div>
    );

  const wrong = problem?.fields ?? {};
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
      <PostForm onSend={apply} className="mt-6 flex flex-col gap-5">
        <Field name="name" label="Full Name" placeholder="Enter your full name" autoComplete="name" maxLength={80} error={wrong['name']} />
        <Field name="email" label="Email Address" type="email" placeholder="Enter your email address" autoComplete="email" maxLength={200} error={wrong['email']} />
        <Field name="mobile" label="Mobile Number" type="tel" placeholder="Include country code" autoComplete="tel" inputMode="tel" maxLength={30} error={wrong['mobile']} />
        <label className="ea-field">
          <span>
            Why should you be considered for a complimentary Linkist Pro subscription? <Req />
          </span>
          <textarea name="reason" rows={4} maxLength={2000} placeholder="Tell us about yourself and how you intend to use Linkist." className="ea-input ea-textarea" aria-invalid={!!wrong['reason']} required />
          {wrong['reason'] ? <span className="ea-error">{wrong['reason']}</span> : null}
        </label>
        <p className="text-sm text-muted">Complimentary Pro subscriptions are subject to review and approval. Submission does not guarantee approval.</p>
        <HumanCheck check={check} theme="light" />
        {problem && (
          <p role="alert" className="text-sm text-bad">
            {problem.text}
          </p>
        )}
        <button type="submit" className="btn btn--primary w-full" disabled={sending} aria-busy={sending}>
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
      </PostForm>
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
