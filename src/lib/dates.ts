// Day and week helpers in the app time zone (America/New_York). See docs/decisions.md#time.
// Dates are 'YYYY-MM-DD' strings; instants are Date objects. Never hard-code a UTC offset:
// Intl handles daylight saving.
import { APP_TIME_ZONE } from './constants';

const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: APP_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: APP_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function parseDate(date: string): number {
  const m = DATE_RE.exec(date);
  if (!m) throw new Error(`Invalid date (expected YYYY-MM-DD): ${date}`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function formatUtcDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** How far the app time zone's wall clock is ahead of UTC at `instant`, in ms (negative for New York). */
function zoneOffsetMs(instant: Date): number {
  const p: Record<string, number> = {};
  for (const { type, value } of partsFormatter.formatToParts(instant)) {
    if (type !== 'literal') p[type] = Number(value);
  }
  const wallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return wallAsUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** The app-time-zone calendar date of an instant. */
export function toAppDate(instant: Date): string {
  return dateFormatter.format(instant);
}

/** The current date in the app time zone. */
export function today(now: Date = new Date()): string {
  return toAppDate(now);
}

/** Calendar arithmetic on 'YYYY-MM-DD' strings. */
export function addDays(date: string, n: number): string {
  return formatUtcDate(parseDate(date) + n * DAY_MS);
}

/** The Monday of the week containing `date`. */
export function startOfWeek(date: string): string {
  const day = new Date(parseDate(date)).getUTCDay(); // 0 = Sunday
  return addDays(date, -((day + 6) % 7));
}

/** The instant today began (midnight) in the app time zone, e.g. 04:00 or 05:00 UTC. */
export function startOfToday(now: Date = new Date()): Date {
  const midnightAsUtc = parseDate(today(now));
  // First guess with the offset at that UTC midnight, then correct once with the offset at the
  // guessed instant (they differ only on DST-change days; NY changes at 2 AM, never at midnight).
  let instant = midnightAsUtc - zoneOffsetMs(new Date(midnightAsUtc));
  instant = midnightAsUtc - zoneOffsetMs(new Date(instant));
  return new Date(instant);
}
