import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { SUPPORT } from '@/content/company';
import { approvalCoupon, approvalHtml, APPROVAL_SUBJECT, approvalText } from '@/lib/approval-email';
import { AUTO_APPROVE_HOURS, approvalAlreadySent, approvedWithoutEmail, autoApproveDue, markApproved, takeApproval } from '@/lib/claims-db';
import { sendMail } from '@/lib/forms';

/**
 * Sends the approval email (owner, 15 December 2026, D104). Vercel calls this every five minutes (vercel.json) with
 * CRON_SECRET. It first approves every application that has been pending for AUTO_APPROVE_HOURS (D109), then emails
 * each approved application once and records when. Someone who applied twice gets one email. Nothing is sent until
 * CRON_SECRET, COMPLIMENTARY_COUPON, the mail key and the database are all set. A failed send is tried again on the
 * next run. The answer and the log carry counts and row numbers, never a name, an address or the coupon.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const digest = (s: string) => createHash('sha256').update(s).digest();

export async function GET(req: Request) {
  const secret = process.env['CRON_SECRET']?.trim();
  if (!secret) return NextResponse.json({ ok: false, reason: 'CRON_SECRET is not set' }, { status: 503 });
  if (!timingSafeEqual(digest(req.headers.get('authorization') ?? ''), digest(`Bearer ${secret}`))) return NextResponse.json({ ok: false }, { status: 401 });

  const coupon = approvalCoupon(process.env['COMPLIMENTARY_COUPON']);
  if (!coupon) return NextResponse.json({ ok: false, reason: 'COMPLIMENTARY_COUPON is not set' }, { status: 503 });
  if (!process.env['RESEND_API_KEY']) return NextResponse.json({ ok: false, reason: 'RESEND_API_KEY is not set' }, { status: 503 });

  const approved = await autoApproveDue(new Date());
  if (approved === null) console.error('[approvals] pending applications could not be approved');
  else if (approved) console.log(`[approvals] approved ${approved} after ${AUTO_APPROVE_HOURS} hours`);

  const due = await approvedWithoutEmail();
  if (!due) {
    console.error('[approvals] the applications could not be read');
    return NextResponse.json({ ok: false, reason: 'the applications could not be read' }, { status: 502 });
  }

  let sent = 0;
  let failed = 0;
  let repeats = 0;
  for (const a of due) {
    if (!(await takeApproval(a))) continue;
    if ((await approvalAlreadySent(a.email)) === true) {
      // The same person applied again: their first application already has the email, so this one is only recorded.
      repeats += 1;
      await markApproved(a.id, new Date());
      continue;
    }
    const mail = await sendMail({
      to: a.email,
      from: process.env['EARLY_ACCESS_FROM'] || 'Linkist <hello@linkist.ai>',
      replyTo: SUPPORT,
      subject: APPROVAL_SUBJECT,
      text: approvalText(a.name, coupon, a.email),
      html: approvalHtml(a.name, coupon, a.email),
      idempotencyKey: `complimentary-approval-${a.id}`,
    });
    if (!mail.ok) {
      failed += 1;
      console.error(`[approvals] row ${a.id}: not sent, try ${a.tries + 1}`);
      continue;
    }
    sent += 1;
    // If this write fails the next run asks Resend again with the same key, and Resend does not deliver it twice.
    if (!(await markApproved(a.id, new Date()))) console.error(`[approvals] row ${a.id}: sent, but the time was not saved`);
  }
  if (sent || failed || repeats) console.log(`[approvals] sent ${sent}, failed ${failed}, repeats ${repeats}`);
  return NextResponse.json({ ok: failed === 0, approved: approved ?? 0, sent, failed, repeats });
}
