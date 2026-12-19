import { proYearly } from '@/content/plans';

/**
 * The email an applicant for complimentary Pro gets once the team approves them (owner, 15 December 2026, D104): the
 * owner's wording, with a button that opens the app's plans page on Pro (annual) with the coupon chosen. The coupon
 * gives a free year to anyone who has it and this repository is public, so it is never written here: it comes from
 * COMPLIMENTARY_COUPON, and without it nothing is sent.
 */
export const APPROVAL_SUBJECT = 'Your complimentary year of Linkist Pro is approved';

/** The coupon from the environment, or null when it is missing or cannot be a coupon. */
export function approvalCoupon(raw: string | undefined): string | null {
  const code = (raw ?? '').trim();
  return /^[A-Za-z0-9_-]{3,40}$/.test(code) ? code : null;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Built like the UAE55 window's "Activate my year of Pro" (RatioX Labs' parameters, D79): Pro (annual), the UAE, the
 * coupon and the applicant's own email chosen, so the app's sign-up page opens with both filled in (owner, 19 December
 * 2026, D108). The email only goes in the applicant's own message.
 */
export function approvalUrl(coupon: string, placement: 'button' | 'link' | 'text', email?: string): string {
  const who = email ? `&email=${encodeURIComponent(email)}` : '';
  return `https://prm.linkist.ai/plans?plan=pro&period=annual&country=AE&coupon=${encodeURIComponent(coupon)}${who}&utm_source=linkist_ai&utm_medium=email&utm_campaign=complimentary_pro&utm_content=approval_email_${placement}`;
}

export function approvalText(name: string, coupon: string, email?: string): string {
  return [
    `Dear ${name},`,
    '',
    `Thank you for your interest in Linkist. We are pleased to approve your application for a complimentary one-year Linkist Pro subscription worth AED ${proYearly('AED')}.`,
    '',
    'Register on Linkist and use the coupon code below to activate your Pro subscription. The link takes you straight to Pro with the code and your email already filled in.',
    '',
    `Coupon code: ${coupon}`,
    '',
    'Activate my year of Pro:',
    approvalUrl(coupon, 'text', email),
    '',
    'We look forward to seeing Linkist help you build stronger business relationships.',
    '',
    'Welcome to Linkist!',
    '',
    'Best regards,',
    'Team Linkist',
  ].join('\n');
}

/** Tables and inline styles, because mail apps ignore most of modern CSS. */
export function approvalHtml(name: string, coupon: string, email?: string): string {
  const worth = `AED ${proYearly('AED')}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>Your complimentary year of Linkist Pro is approved</title>
</head>
<body style="margin:0;padding:0;background:#f2f2f2;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Activate it with coupon ${esc(coupon)}, worth ${worth}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f2f2f2;">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;">
        <tr>
          <td style="background:#141414;padding:28px 40px 36px;font-family:Arial,Helvetica,sans-serif;">
            <a href="https://www.linkist.ai/?utm_source=linkist_ai&amp;utm_medium=email&amp;utm_campaign=complimentary_pro&amp;utm_content=approval_email_logo" style="text-decoration:none;">
              <img src="https://www.linkist.ai/brand/lockup.png" width="150" height="47" alt="Linkist" style="display:block;border:0;width:150px;height:auto;">
            </a>
            <p style="margin:28px 0 10px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#ff6b7f;font-weight:bold;">Application approved</p>
            <h1 style="margin:0;font-size:28px;line-height:1.25;color:#ffffff;font-weight:bold;">Your complimentary year of Linkist Pro</h1>
          </td>
        </tr>
        <tr><td style="height:4px;background:#d41a38;line-height:4px;font-size:0;">&nbsp;</td></tr>
        <tr>
          <td style="padding:36px 40px 8px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#2b2b2b;">
            <p style="margin:0 0 16px;">Dear ${esc(name)},</p>
            <p style="margin:0 0 16px;">Thank you for your interest in Linkist. We are pleased to approve your application for a complimentary one-year Linkist Pro subscription worth <strong>${worth.replace(' ', '&nbsp;')}</strong>.</p>
            <p style="margin:0 0 24px;">Register on Linkist and use the coupon code below to activate your Pro subscription. The button takes you straight to Pro with the code and your email already filled in.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:0 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:2px dashed #d41a38;border-radius:12px;background:#fff5f6;">
              <tr>
                <td align="center" style="padding:20px 16px;font-family:Arial,Helvetica,sans-serif;">
                  <p style="margin:0 0 6px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#8a8a8a;font-weight:bold;">Coupon code</p>
                  <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:30px;letter-spacing:6px;color:#141414;font-weight:bold;">${esc(coupon)}</p>
                  <p style="margin:8px 0 0;font-size:14px;color:#555555;">One year of Linkist Pro &middot; worth ${worth.replace(' ', '&nbsp;')}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:28px 40px 8px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" bgcolor="#d41a38" style="border-radius:999px;">
                  <a href="${esc(approvalUrl(coupon, 'button', email))}" style="display:inline-block;padding:16px 36px;font-family:Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:999px;">Activate my year of Pro</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:4px 40px 28px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#8a8a8a;">
            Button not working? Open <a href="${esc(approvalUrl(coupon, 'link', email))}" style="color:#a3162d;">prm.linkist.ai/plans</a>, choose Pro (yearly) and enter ${esc(coupon)}.
          </td>
        </tr>
        <tr>
          <td style="padding:0 40px 36px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#2b2b2b;border-top:1px solid #eeeeee;">
            <p style="margin:24px 0 16px;">We look forward to seeing Linkist help you build stronger business relationships.</p>
            <p style="margin:0 0 16px;font-weight:bold;">Welcome to Linkist!</p>
            <p style="margin:0;">Best regards,<br>Team Linkist</p>
          </td>
        </tr>
        <tr>
          <td style="background:#f7f7f7;padding:20px 40px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#8a8a8a;">
            You are receiving this email because you applied for complimentary Linkist Pro at linkist.ai.<br>
            <a href="https://www.linkist.ai/?utm_source=linkist_ai&amp;utm_medium=email&amp;utm_campaign=complimentary_pro&amp;utm_content=approval_email_footer" style="color:#8a8a8a;">linkist.ai</a> &middot; Network differently
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}
