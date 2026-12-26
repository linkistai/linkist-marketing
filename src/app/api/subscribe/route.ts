import { CHECK_EMAIL, formRoute, looksLikeEmail } from '@/lib/form-route';

export const runtime = 'nodejs';

/** The blog's email sign-up. The team gets the address and keeps the list. */
export const POST = formRoute('subscribe', (field) => {
  const email = field('email', 200);
  return {
    wrong: { email: !looksLikeEmail(email) && CHECK_EMAIL },
    mail: { subject: '[linkist website] newsletter sign-up', text: `Subscribe: ${email}` },
  };
});
