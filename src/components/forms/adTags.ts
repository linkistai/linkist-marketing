import { SOURCE_KEYS } from '@/lib/early-access';

/** The labels an ad left on this page's address, sent along so the team can see where a sign-up came from. */
export function adTags(): Record<string, string> {
  const address = new URLSearchParams(window.location.search);
  return Object.fromEntries(SOURCE_KEYS.map((key) => [key, (address.get(key) ?? '').trim().slice(0, 200)]).filter(([, value]) => value));
}
