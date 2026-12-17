import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClickEvents } from '@/components/early-access/ClickEvents';
import { HomeScreenGuide } from '@/components/love/HomeScreenGuide';
import { Foot, HomeScreenPhone, Top } from '@/components/love/LandingParts';
import { SignupComplete } from '@/components/love/SignupComplete';
import { APP_HOST, LOVE_PATH, LOVE_WELCOME_PATH, loveHidden } from '@/lib/love100';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta('You’re in', 'Your 100 days of Linkist Pro have started. Add Linkist to your home screen.', LOVE_WELCOME_PATH, { image: '/og/100-days-of-love.png', noindex: true });

/**
 * Where the app sends people once their account is made (D105): the thank-you with its own address, for the ads'
 * conversion, and the home screen guide straight away. Never in the sitemap or in search.
 */
export default function LoveWelcomePage() {
  if (loveHidden()) notFound();
  return (
    <div className="ea lv lv--welcome">
      <ClickEvents />
      <Top />
      <section className="ea-section">
        <div className="container lv-welcome">
          <div>
            <h1 className="lv-h1">
              You’re in. <span className="em-coral">Now keep Linkist close.</span>
            </h1>
            <p className="ea-lede mt-6">Your 100 days of Pro have started. Add Linkist to your home screen now, and it is one tap away at your next event.</p>
            <SignupComplete />
            <a href={`https://${APP_HOST}/`} className="btn btn--primary btn--lg mt-8" data-ga4="love100_open_app">
              Open Linkist
            </a>
            <HomeScreenGuide id="lv-welcome-guide" />
          </div>
          <div className="lv-welcome__phone">
            <HomeScreenPhone />
          </div>
        </div>
      </section>
      <Foot termsHref={`${LOVE_PATH}#terms`} />
    </div>
  );
}
