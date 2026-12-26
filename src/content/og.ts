/** The picture that shows when a page is shared. `pnpm og` draws one for each entry into public/og; give every new page an entry. */
export interface OgPage {
  /** Its file name. */
  readonly slug: string;
  /** The small line above the title, and the title. */
  readonly eyebrow: string;
  readonly title: string;
  /** What stands at the right: a screen from public/screens, in a phone, ... */
  readonly screen?: string;
  /** ... or any picture under public, as a rounded card, such as the cover of an article. */
  readonly image?: string;
  /** The line at the bottom, for a page that needs its own. */
  readonly foot?: string;
}

export const OG_PAGES: readonly OgPage[] = [
  { slug: 'default', title: 'Capture Contacts. Remember Context. Act at the right time.', eyebrow: 'Personal Relationship Manager', screen: 'v6-home' },
  { slug: 'home', title: 'Capture Contacts. Remember Context. Act at the right time.', eyebrow: 'Personal Relationship Manager', screen: 'profile-rhea' },
  { slug: '100-days-of-love', title: 'Get Linkist Pro free for 100 days.', eyebrow: '100 Days of Love', screen: 'v6-detail', foot: 'Remember who you meet, why they matter and when to follow up.' },
  { slug: 'experience', title: 'Stop collecting contacts. Start building relationships.', eyebrow: 'The Linkist difference', screen: 'v6-home' },
  { slug: 'how-it-works', title: 'Capture and share. Build relationships. Act and grow.', eyebrow: 'How Linkist works', screen: 'v12-shareready' },
  { slug: 'features', title: 'Easy to use. Intelligent by design.', eyebrow: 'Features', screen: 'v6-home' },
  { slug: 'features-capture', title: 'Save the contact. Save the context.', eyebrow: 'Capture', screen: 'v6-capture' },
  { slug: 'features-find', title: 'Find the people worth your attention.', eyebrow: 'Find', screen: 'v6-icpdetail' },
  { slug: 'features-act', title: 'Know what to do next.', eyebrow: 'Act', screen: 'v6-home' },
  { slug: 'features-profiles', title: 'One live profile. Every way to share it.', eyebrow: 'Profiles and cards', screen: 'profile-zayn' },
  { slug: 'features-teams', title: 'Relationships that stay with the company.', eyebrow: 'Teams', screen: 'v6-contacts' },
  { slug: 'use-cases', title: 'See Linkist at work.', eyebrow: 'Built for real connections', screen: 'v6-home' },
  { slug: 'nfc-cards', title: 'Tap. Share. Make the first impression count.', eyebrow: 'Linkist NFC cards', screen: 'v6-share' },
  { slug: 'bring-your-own', title: 'Already have a NFC card or sticker? Bring it. We will make it live.', eyebrow: 'Bring your own NFC', screen: 'v12-shareready' },
  { slug: 'bundles', title: 'The NFC card and PRM Pro together.', eyebrow: 'Bundled offers', screen: 'v6-share' },
  { slug: 'pricing', title: 'Start free. Add more when you need it.', eyebrow: 'Linkist PRM pricing', screen: 'v6-home' },
  { slug: 'teams', title: 'Relationships that stay with the company.', eyebrow: 'Linkist for teams', screen: 'v6-contacts' },
  {
    slug: 'early-access',
    title: 'Built in the UAE. Now it’s yours first.',
    eyebrow: 'Celebrating 55 years of the UAE',
    screen: 'v12-profile-natalie-dark',
    foot: 'Limited Founding Member places. One year of Linkist Pro, worth AED 400 (USD 100), at no cost to you.',
  },
  { slug: 'ai', title: 'What the AI does. What it sees. How to switch it off.', eyebrow: 'AI and your data', screen: 'v6-enrich' },
  { slug: 'security', title: 'Check every line for yourself.', eyebrow: 'Security and trust' },
  { slug: 'blogs', title: 'Network smarter, not harder.', eyebrow: 'Linkist Insights', image: '/blog/linkedin-profile-vs-digital-identity/cover.jpg' },
  { slug: 'help', title: 'Answers, with their sources.', eyebrow: 'Help centre' },
  { slug: 'chat', title: 'Your question, answered from the help centre.', eyebrow: 'Ask the assistant' },
  { slug: 'changelog', title: 'Every change, with its date.', eyebrow: 'Changelog' },
  { slug: 'community', title: 'Join the Linkist community.', eyebrow: 'Community' },
  { slug: 'legal', title: 'The documents, dated.', eyebrow: 'Legal' },
  { slug: 'contact', title: 'Talk to the Linkist team.', eyebrow: 'Contact' },
  { slug: 'about', title: 'Made in Dubai for the people you meet.', eyebrow: 'About Linkist' },
  { slug: 'customers', title: 'Why we name no customers yet.', eyebrow: 'Customers' },
];
