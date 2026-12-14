import SNAPSHOT from '@/content/console-plans.json';
import { checkConsolePlans, type PlansData } from '@/lib/console-plans';

/**
 * The console's published plans as of the last build (src/content/console-plans.json, refreshed by
 * scripts/sync-plans.ts before every build; D102). Pages read the live data through src/lib/console-data.ts;
 * this copy is their fallback, and the source for text bundled into the browser (the assistant's answers).
 */
let cached: PlansData | null = null;
export function snapshotPlans(): PlansData {
  if (cached) return cached;
  const c = checkConsolePlans(SNAPSHOT);
  if (!c.ok) throw new Error(`src/content/console-plans.json fails a check: ${c.reason}`);
  cached = c.data;
  return cached;
}
