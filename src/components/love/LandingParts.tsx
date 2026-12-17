import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CookieChoicesLink } from '@/components/CookieChoicesLink';
import { SUPPORT } from '@/content/company';
import { COMPANY } from '@/lib/site';

/** The slim header: the logo and one button, nothing else (agency structure, section 1). */
export function Top({ children }: { children?: ReactNode }) {
  return (
    <header className="ea-top lv-top">
      <div className="container ea-top__inner">
        <Link href="/">
          <Image src="/brand/lockup.png" alt="Linkist" width={1352} height={422} priority className="h-[30px] w-auto sm:h-[34px]" />
        </Link>
        {children}
      </div>
    </header>
  );
}

/** Campaign terms, Privacy Policy, contact (agency structure, section 13). */
export function Foot({ termsHref }: { termsHref: string }) {
  return (
    <footer className="ea-foot lv-foot">
      <div className="container ea-foot__inner">
        <Link href="/" className="ea-foot__logo">
          <Image src="/brand/lockup.png" alt="Linkist" width={1352} height={422} className="h-[26px] w-auto" />
        </Link>
        <nav aria-label="Legal" className="ea-foot__links">
          <a href={termsHref} className="underline">
            Offer terms
          </a>
          <Link href="/legal/privacy" className="underline">
            Privacy policy
          </Link>
          <a href={`mailto:${SUPPORT}`} className="underline">
            Contact
          </a>
          <CookieChoicesLink />
        </nav>
        <p className="ea-foot__company">Linkist by {COMPANY}</p>
      </div>
    </footer>
  );
}

/** The app's icon among others on a home screen. Drawn, decorative. */
export function HomeScreenPhone() {
  return (
    <div className="phone" aria-hidden="true">
      <div className="phone__notch" />
      <div className="phone__screen lv-home">
        <div className="lv-home__grid">
          {Array.from({ length: 12 }, (_, i) =>
            i === 5 ? (
              <span key={i} className="lv-home__app">
                <Image src="/icon-192.png" alt="" width={192} height={192} />
                <em>Linkist</em>
              </span>
            ) : (
              <i key={i} />
            ),
          )}
        </div>
      </div>
    </div>
  );
}
