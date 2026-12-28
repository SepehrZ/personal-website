/* Small helpers for dates. The browser already knows calendars and time zones (Intl), so there is no date library. */
export const DAY = 86400000; /* milliseconds in one day */

export const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;

/* Date.UTC turns year 26 into 1926, so set the year by hand */
export function utc(y: number, m: number, d: number, h = 0, mi = 0, s = 0) {
  const date = new Date(0);
  date.setUTCFullYear(y, m - 1, d);
  date.setUTCHours(h, mi, s, 0);
  return date;
}

/* making a formatter is slow, so keep each one after its first use */
const formatters = new Map<string, Intl.DateTimeFormat>();
export function format(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options);
  let formatter = formatters.get(key);
  if (!formatter) formatters.set(key, formatter = new Intl.DateTimeFormat(locale, options));
  return formatter;
}
/* turn a date into an object such as {year:'2026', month:'12', day:'27'} */
export function pieces(date: Date, locale: string, options: Intl.DateTimeFormatOptions): Record<string, string> {
  return Object.fromEntries(format(locale, options).formatToParts(date).map(p => [p.type, p.value]));
}
