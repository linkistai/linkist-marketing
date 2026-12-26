import { CHECK_EMAIL, formRoute, looksLikeEmail } from '@/lib/form-route';

export const runtime = 'nodejs';

/** "Join the Linkist community", on the home page and the community page. */
export const POST = formRoute('community', (field) => {
  const email = field('email', 200);
  return {
    wrong: { email: !looksLikeEmail(email) && CHECK_EMAIL },
    mail: { subject: '[linkist website] community sign-up', text: `Join the community: ${email}` },
  };
});
