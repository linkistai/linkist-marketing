const LONG = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

/** "8 December 2026" for 2026-12-08, wherever the visitor or the server is. Nothing when there is no date to read. */
export function longDate(day: string): string {
  const date = new Date(day);
  return Number.isNaN(date.valueOf()) ? '' : LONG.format(date);
}
