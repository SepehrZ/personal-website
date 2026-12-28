import { DAY, utc } from './intl.ts';
import { toMoment, wallClock } from './zones.ts';

/* The time between two moments. Count like a person: whole months, then whole days, then hours and minutes. */
export function gapBetween(a: Date, b: Date, tz: string) {
  const [low, high] = a <= b ? [a, b] : [b, a];
  const start = wallClock(low, tz), end = wallClock(high, tz);

  /* the moment that is this many months and days after the start */
  function step(months: number, days: number) {
    if (!months && !days) return low;
    const monthIndex = start.m - 1 + months;
    const y = start.y + Math.floor(monthIndex / 12), m = monthIndex % 12 + 1;
    const lastDay = utc(y, m + 1, 0).getUTCDate(); /* January 31 + 1 month = last day of February */
    const day = utc(y, m, Math.min(start.d, lastDay) + days);
    return toMoment({ ...start, y: day.getUTCFullYear(), m: day.getUTCMonth() + 1, d: day.getUTCDate() }, tz).date;
  }
  /* the most whole days that fit after this many months */
  function wholeDays(months: number) {
    let days = Math.ceil((+high - +step(months, 0)) / DAY) + 1;
    while (days > 0 && step(months, days) > high) days--;
    return days;
  }

  let months = (end.y - start.y) * 12 + end.m - start.m;
  while (months > 0 && step(months, 0) > high) months--;
  const days = wholeDays(months);
  const seconds = Math.floor((+high - +step(months, days)) / 1000);
  return {
    direction: Math.sign(+b - +a),
    years: Math.floor(months / 12), months: months % 12, days,
    hours: Math.floor(seconds / 3600), minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60,
    totalDays: wholeDays(0),
  };
}
