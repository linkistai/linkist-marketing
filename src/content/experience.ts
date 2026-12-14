/**
 * The Linkist experience page (/experience): a before-and-after slider, "Without Linkist" against
 * "With Linkist", from the comparison Liju shared on 14 December 2026 (ChatGPT, read in the owner's
 * Chrome). Copied word for word; the page adds only the sign-up buttons (owner, D101).
 */
export const EXPERIENCE = {
  title: 'Stop collecting contacts.',
  titleAccent: 'Start building relationships.',
  hint: 'Slide to discover the Linkist difference.',
  without: 'Without Linkist',
  with: 'With Linkist',
  compare: 'Compare',
  closing: 'Remember better. Connect with intention.',
} as const;

export interface ExperienceRow {
  readonly label: string;
  readonly without: string;
  readonly with: string;
}

export const EXPERIENCE_ROWS: readonly ExperienceRow[] = [
  { label: 'Capture', without: 'Collect cards. Lose connections.', with: 'Scan, save and share instantly.' },
  { label: 'Enrichment', without: 'Incomplete contact and company details.', with: 'AI-enriched contact and company profiles.' },
  { label: 'Voice Notes', without: 'Forget important conversation details.', with: 'Record voice notes. Preserve context.' },
  { label: 'Action Points', without: 'Lose track of commitments.', with: 'AI extracts action points from notes.' },
  { label: 'Smart Recall', without: 'Struggle to remember who you met.', with: 'Find people by context, not just names.' },
  { label: 'Prioritisation', without: 'Hundreds of contacts. Who matters?', with: 'Identify and prioritise high-value contacts.' },
  { label: 'ICP Matching', without: 'Guess who your potential customers are.', with: 'Match contacts to your ideal customer profile.' },
  { label: 'Follow-ups', without: 'Miss the right moment to reconnect.', with: 'Get timely, intelligent nudges.' },
  { label: 'Opportunities', without: 'Overlook your existing network.', with: 'Discover opportunities within your network.' },
];
