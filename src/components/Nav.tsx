'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { CircleUserRound, Menu, X } from 'lucide-react';
import { G } from '@/lib/glossary';
import { J } from '@/content/journeys';
import { Button } from './Button';

/** The pages in the header, in order. */
const PAGES: readonly (readonly [href: string, label: string])[] = [
  ['/how-it-works', 'How it works'],
  ['/features', 'Features'],
  ['/use-cases', 'Use cases'],
  ['/nfc-cards', 'NFC cards'],
  ['/pricing', 'Pricing'],
  ['/teams', 'Teams'],
  ['/blogs', 'Blog'],
];

/**
 * From this width the seven pages and three buttons fit in one row. It was 1180 px when there were two
 * buttons; below 1280 px three of the page names now break onto a second line (D80).
 */
const WIDE = '(min-width: 1280px)';

/** While the menu is open: the page behind stays still, and Escape or a wide enough window closes the menu. */
function useOpenMenu(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia(WIDE);
    if (wide.matches) return close();

    const stop = new AbortController();
    window.addEventListener('keydown', ({ key }) => key === 'Escape' && close(), { signal: stop.signal });
    wide.addEventListener('change', close, { signal: stop.signal });
    document.body.style.overflow = 'hidden';
    return () => {
      stop.abort();
      document.body.style.overflow = '';
    };
  }, [open, close]);
}

function PageLinks({ look, onFollow }: { look: string; onFollow?: () => void }) {
  const path = usePathname();
  return PAGES.map(([href, label]) => {
    const here = path === href || path.startsWith(`${href}/`);
    return (
      <Link key={href} href={href} aria-current={here ? 'page' : undefined} className={look} onClick={onFollow}>
        {label}
      </Link>
    );
  });
}

/** Opens the member's own app (owner, 17 November 2026, D80). */
function AccountButton({ href, icon, size, className }: { href: string; icon: number; size?: 'sm'; className?: string }) {
  return (
    <Button href={href} variant="ghost" size={size} className={className}>
      <CircleUserRound size={icon} aria-hidden="true" className="shrink-0" />
      {G.ctaAccount}
    </Button>
  );
}

/**
 * The header (v2): one solid bar fixed across the full width of the window, looking the same wherever the
 * page is scrolled to (owner, 1 October 2026, D67). The logo is on the left, the pages in the middle and
 * the three buttons on the right. On a narrower window the bar keeps Get the App and a menu button, and
 * the menu fills the screen with the pages and all three buttons.
 */
export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useEffect(close, [path, close]);
  useOpenMenu(open, close);

  const inMenu = 'w-full !min-h-[52px]';
  const MenuIcon = open ? X : Menu;
  return (
    <>
      <header className="v2nav">
        <div className="v2nav__bar">
          <div className="container v2nav__inner">
            <Link href="/" aria-label="Linkist home" className="inline-flex min-h-[44px] items-center no-underline">
              <Image src="/brand/lockup.png" alt="Linkist" width={1352} height={422} priority className="h-[36px] w-auto sm:h-[44px]" />
            </Link>
            <nav aria-label="Primary" className="hidden items-center gap-0.5 min-[1280px]:flex">
              <PageLinks look="v2nav__link" />
            </nav>
            <div className="hidden items-center gap-2 min-[1280px]:flex">
              <Button href={J.header_get_nfc_card} variant="secondary" size="sm">
                {G.ctaNfc}
              </Button>
              <Button href={J.header_get_app} size="sm">
                {G.ctaApp}
              </Button>
              <AccountButton href={J.header_account} icon={17} size="sm" />
            </div>
            <div className="flex items-center gap-2 min-[1280px]:hidden">
              <Button href={J.header_mobile_get_app} size="sm">
                {G.ctaApp}
              </Button>
              <button type="button" aria-expanded={open} aria-controls="mobile-nav" className="v2nav__menu-btn" onClick={() => setOpen(!open)}>
                <MenuIcon size={20} aria-hidden="true" />
                <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>
      {open && (
        <div id="mobile-nav" className="v2nav__overlay min-[1280px]:hidden">
          <nav aria-label="Primary mobile" className="flex flex-col">
            <PageLinks look="v2nav__big" onFollow={close} />
          </nav>
          <div className="mt-6 flex flex-col gap-2.5">
            <Button href={J.mobile_menu_get_app} className={inMenu}>
              {G.ctaApp}
            </Button>
            <Button href={J.mobile_menu_get_nfc_card} variant="secondary" className={inMenu}>
              {G.ctaNfc}
            </Button>
            <AccountButton href={J.mobile_menu_account} icon={18} className={inMenu} />
          </div>
        </div>
      )}
    </>
  );
}
