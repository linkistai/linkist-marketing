import { Button } from '@/components/Button';
import { DeadEnd } from '@/components/DeadEnd';
import { SIGN_IN_URL } from '@/lib/site';

export const metadata = { title: 'Page not found', robots: { index: false, follow: false } };

const TITLE = (
  <>
    That page is <span className="em-coral">not here</span>.
  </>
);
const WAYS = (
  <>
    <Button href="/">Home</Button>
    <Button href="/how-it-works" variant="secondary">
      How Linkist works
    </Button>
  </>
);

export default function PageNotFound() {
  return (
    <DeadEnd code={404} pulse title={TITLE} lede="The link may be an old one, or a letter in the address may be off. You can start again from either of these pages." ways={WAYS}>
      Already a member?{' '}
      <a href={SIGN_IN_URL} className="underline">
        Sign in
      </a>{' '}
      to the app.
    </DeadEnd>
  );
}
