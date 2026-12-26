import type { Viewport } from 'next';
import { DM_Sans, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { CurrencyProvider } from '@/components/Currency';
import { PromoBar, PromoProvider } from '@/components/Promotions';
import { SiteChrome } from '@/components/SiteChrome';
import { Tracking } from '@/components/Tracking';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { livePromos } from '@/content/promotions';
import { SITE_META } from '@/lib/site';
import { headScript } from '@/lib/tracking';
import { MotionProvider } from '@/motion/MotionProvider';
import { SmoothScroll } from '@/motion/SmoothScroll';
import { FIRST_PAINT } from '@/motion/first-paint';
import { CookieNotice } from '@/components/CookieNotice';
import { Footer } from '@/components/Footer';
import { Nav } from '@/components/Nav';
import { PageSlot } from '@/components/PageSlot';
import './globals.css';

// DM Sans for display and headings, Inter for body, UI, labels and figures (brief, Design system; no
// mono face since the owner's round of 30 September 2026, D65), self-hosted through next/font. The
// display face uses font-display optional so a slow first load keeps the adjusted fallback instead of
// reflowing headlines.
const display = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-display-next', display: 'optional' });
const body = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body-next', display: 'swap' });

/** For the few pages that do not describe themselves through pageMeta, such as "page not found". */
export const metadata = SITE_META;

export const viewport: Viewport = { themeColor: '#050505' };

export default function RootLayout({ children }: { children: ReactNode }) {
  // Offers that are on when the page is built (src/content/promotions.ts); the bar's id on <html>
  // gives the header and the first section room for it before the first paint.
  const live = livePromos(new Date());
  const bar = live.find((p) => p.placements.includes('bar'));
  return (
    <html lang="en-GB" data-promo={bar?.id} className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        {/* Google Tag Manager, as high in <head> as it can go, for a visitor who already allowed it in the cookie notice or one in the UAE who has not switched it off (D87); other first-time visitors start it from the notice (D75). */}
        <script dangerouslySetInnerHTML={{ __html: headScript() }} />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: FIRST_PAINT }} />
        {/* The first stop of the Tab key, for people who browse without a mouse. */}
        <a className="btn btn--primary skip" href="#main">
          Skip to content
        </a>
        <MotionProvider />
        <SmoothScroll />
        <CurrencyProvider>
          <PromoProvider live={live}>
            <SiteChrome>
              <PromoBar />
              <Nav />
            </SiteChrome>
            <main id="main">
              <PageSlot>{children}</PageSlot>
            </main>
            <SiteChrome>
              <Footer />
              <ChatWidget />
            </SiteChrome>
            <CookieNotice />
            <Tracking />
          </PromoProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
