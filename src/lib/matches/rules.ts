// Pure helpers for matches: the boost a match triggered, and date labels for the UI.
// Imports the pure boost rules, not '@/lib/boosts' (which pulls in drizzle), so client components
// can use these helpers.
import type { BoostMatch } from '@/lib/boosts';
import { boostCategoryFor, boostExpiresOn } from '@/lib/boosts/rules';
import { CATEGORIES } from '@/lib/constants';
import type { TriggeredBoost } from './types';

/** The boost this match gives (at most one), with `active` = its window includes `today`. */
export function triggeredBoostFor(match: BoostMatch, today: string): TriggeredBoost | null {
  const slug = boostCategoryFor(match);
  if (!slug) return null;
  const expiresOn = boostExpiresOn(match.playedOn);
  return {
    categoryId: CATEGORIES.find((c) => c.slug === slug)!.id,
    categorySlug: slug,
    expiresOn,
    active: match.playedOn <= today && today <= expiresOn,
  };
}

/** The display name of a category slug, e.g. 'shooting' → 'Shooting'. */
export function categoryName(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
}

const shortFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'short',
  day: 'numeric',
});
const longFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

// A 'YYYY-MM-DD' calendar date read as UTC midnight, so formatting in UTC never shifts the day.
const asUtc = (date: string) => new Date(`${date}T00:00:00Z`);

/** '2026-12-09' → 'Dec 9'. */
export function formatShortDate(date: string): string {
  return shortFormat.format(asUtc(date));
}

/** '2026-12-09' → 'Wed, Dec 9, 2026'. */
export function formatLongDate(date: string): string {
  return longFormat.format(asUtc(date));
}
