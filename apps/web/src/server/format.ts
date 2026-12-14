/** "21 December 2026", in the school's own time zone. */
export function formatDate(date: Date, timeZone = 'UTC', locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(date);
}

/** "21 Dec 2026, 14:05", in the given time zone. */
export function formatDateTime(date: Date, timeZone = 'UTC', locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(date);
}

export const DAY_MS = 86_400_000;

/** Whole days left until `end`, rounded up; 0 once it has passed. */
export function daysLeft(end: Date, now = new Date()): number {
  return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / DAY_MS));
}
