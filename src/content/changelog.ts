/**
 * Changelog (brief 4, checkpoint 5). Linkist has not published product release notes, so this
 * page lists only dated events with a public source, and states what is in the product today
 * without a launch date. Product release notes join it when the team publishes them (C17).
 */
export type ChangeTag = 'Product' | 'Website' | 'Blog' | 'Legal';

export interface Change {
  readonly date: string;
  readonly tag: ChangeTag;
  readonly title: string;
  readonly items: readonly string[];
  readonly source: string;
}

export const CHANGELOG: readonly Change[] = [
  {
    date: '2026-09-25',
    tag: 'Website',
    title: 'A new design, and prices in AED and US dollars',
    items: [
      'Every page in the new Linkist design: near-black grounds, the deeper red, a one-screen home hero with For teams and For individuals, and motion on by default with a switch in the footer.',
      'Every plan, NFC card and bundle price in UAE dirhams and US dollars, with one USD / AED switch that the pricing blocks share and your device remembers.',
      'The plan comparison lists every feature plan by plan, the how-it-works screens come from the latest app design, and the assistant answers from the whole site, prices included.',
    ],
    source: 'This site, docs/decision-log.md (D57 to D59)',
  },
  {
    date: '2026-09-10',
    tag: 'Website',
    title: 'The new Linkist website, in preview',
    items: [
      'Home, how it works, five feature pages, five use cases, NFC cards, bundles, pricing with the full plan comparison, and teams.',
      'AI and your data, and security, written from the published privacy policy and terms with the section cited on every card.',
      'The blog moved across with all 7 articles at their existing addresses, plus this changelog, the help centre, the assistant and the community page.',
      'Get the App and Get NFC Card in the header and footer, and a two-slide hero for the PRM app and the NFC cards.',
    ],
    source: 'This site, docs/decision-log.md',
  },
  {
    date: '2026-07-23',
    tag: 'Blog',
    title: 'Two articles on identity and AI memory',
    items: ['LinkedIn Profile vs Digital Identity: Why Professionals Need Both (23 July).', 'AI Can Remember Everyone You Meet. But Should It? (21 July).'],
    source: 'linkist.ai/blogs',
  },
  {
    date: '2026-07-01',
    tag: 'Blog',
    title: 'Relationship capital, and the tap-to-follow-up flow',
    items: ['What Is Relationship Capital, and Why Is It a Business Asset?', 'How AI Turns an NFC Tap Into a Smarter Professional Follow-Up.'],
    source: 'linkist.ai/blogs, dated July 2026',
  },
  {
    date: '2026-06-01',
    tag: 'Blog',
    title: 'The first three guides',
    items: ['What Is Personal Relationship Management and Why Do Professionals Need It?', 'How to Network at Business Events in the UAE and Be Remembered.', 'What Is a Digital Business Card? A Complete Guide for UAE Professionals and Global Teams.'],
    source: 'linkist.ai/blogs, dated June 2026',
  },
  {
    date: '2026-11-23',
    tag: 'Legal',
    title: 'Terms of Service and Privacy Policy, version 1.4',
    items: [
      'The single Terms and Privacy document is split into a Terms of Service (sections 1 to 28) and a Privacy Policy (sections P1 to P21), published from the Linkist Admin Console.',
      'They cover prices set separately for the UAE in AED and elsewhere in USD, lifetime plans, Bundles, group purchases and voucher codes, Card Writer and your own NFC tags, messages and introductions between users, and connected Google and Microsoft accounts. A faulty, damaged or wrong Card is replaced at no cost, and every Card carries a QR code.',
    ],
    source: 'Linkist Admin Console, policy version 1.4, reproduced at /legal/terms and /legal/privacy',
  },
  {
    date: '2026-09-07',
    tag: 'Legal',
    title: 'Linkist Terms and Privacy, version 1.0',
    items: [
      'One plain-language document for the Essential, Enhanced, Pro and Teams plans replaces all earlier terms of service and privacy policies: a short version, key words, Part 1 the terms of use in 20 sections, Part 2 privacy in 16.',
      'AI features are off until switched on, every result shows its confidence, and no AI decision seriously affects people. Paid plans renew automatically with 30 days\' notice of price changes; payments already made are not refunded except in three listed cases. The Teams plan sets out roles, team versus personal contacts, and what happens when a team ends.',
    ],
    source: 'Documents supplied by RatioX Labs DWC-LLC, reproduced at /legal/terms and /legal/privacy',
  },
  {
    date: '2026-06-01',
    tag: 'Legal',
    title: 'Privacy policy and terms of service, version 1.1',
    items: [
      'The privacy policy names RatioX Labs DWC-LLC as controller, sets separate consents for AI features, contact import, location and marketing, and publishes the retention schedule and your rights.',
      'The terms cover custom card orders (changes within 24 hours, defective returns within 7 days), automatic renewal of subscriptions, AI outputs as assistive only, and the prohibited data list.',
    ],
    source: 'linkist.ai/privacy, linkist.ai/terms',
  },
];

/** In the product today; the store and public pages say so, but no launch date is published. */
export const IN_PRODUCT: readonly { title: string; body: string }[] = [
  { title: 'Sign in with a code', body: 'Email or mobile number and a one-time code on one screen that also creates the account.' },
  { title: 'NFC cards in three materials', body: 'PVC and brushed metal in white or black with four patterns, and cherry wood, priced in AED and US dollars, from AED 75 ($20). Every card includes PRM Essential.' },
  { title: 'Bring your own NFC card', body: 'An NFC card or sticker you already own can be encoded with your live profile for free, from the Bring your own NFC page.' },
  { title: 'A billing hub', body: 'Plans, AI credit top-ups, invoices and NFC card orders in one place at prm.linkist.ai.' },
];

/** Announced by the product as coming; not available today. */
export const UPCOMING: readonly { title: string; body: string }[] = [
  { title: 'Native iOS and Android apps', body: 'Coming soon to the App Store and Google Play. Until they are listed, Linkist is a web app on your phone.' },
  { title: 'Enterprise', body: 'Upcoming. Single sign-on, CRM and HRMS integration and product customisation are planned for it.' },
];
