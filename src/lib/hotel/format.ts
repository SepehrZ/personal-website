import { addDays, monthStart } from './db';

export const cad = (n: number) => '$' + n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatDate = (s: string, options: Intl.DateTimeFormatOptions) => new Date(s + 'T00:00:00Z').toLocaleDateString('en-CA', { timeZone: 'UTC', ...options });
export const day = (s: string) => formatDate(s, { month: 'short', day: 'numeric', year: 'numeric' });
export const isDate = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s) && s >= '2000-01-01' && s <= '2099-12-31';
export const many = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/* The first day on the calendar for a desk date: the 1st in the month view, five days earlier in the two-week view. */
export function calendarStart(today: string, month: boolean) {
  if (month) return monthStart(today);
  const start = addDays(today, -5);
  return isDate(start) ? start : today;
}
