import { inOrder, noon, type Order } from './calendars.ts';
import { DAY, format, pieces, utc } from './intl.ts';

/* This file asks the device for its zone and its clock style, so use it in the browser only. */
function localZone() {
  let zone = 'UTC';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { /* keep UTC */ }
  /* Since BC stopped changing its clocks in 2026, some phones there call their zone "Dawson Creek", a small BC town
     that has always been on UTC-7. The time is the same, so show the name most people in BC expect.
     Dawson Creek can still be picked from the list. */
  return zone === 'America/Dawson_Creek' ? 'America/Vancouver' : zone;
}
export const LOCAL = localZone();

/* well-known cities first: zone, name to show, country, extra words you can search for */
export const COMMON: [zone: string, name: string, country: string, words: string][] = [
  ['America/Vancouver', 'Vancouver', 'Canada', 'bc british columbia pacific pst'],
  ['America/Edmonton', 'Calgary / Edmonton', 'Canada', 'alberta mountain mst'],
  ['America/Winnipeg', 'Winnipeg', 'Canada', 'manitoba central cst'],
  ['America/Toronto', 'Toronto / Montreal', 'Canada', 'ontario quebec eastern est'],
  ['America/Halifax', 'Halifax', 'Canada', 'nova scotia atlantic'],
  ['America/Los_Angeles', 'Los Angeles', 'United States', 'usa la california pacific pst'],
  ['America/Denver', 'Denver', 'United States', 'usa colorado mountain mst'],
  ['America/Chicago', 'Chicago', 'United States', 'usa illinois central cst'],
  ['America/New_York', 'New York', 'United States', 'usa nyc eastern est'],
  ['America/Mexico_City', 'Mexico City', 'Mexico', ''],
  ['America/Sao_Paulo', 'São Paulo', 'Brazil', 'rio'],
  ['Europe/London', 'London', 'United Kingdom', 'uk england gmt bst'],
  ['Europe/Paris', 'Paris', 'France', 'cet'],
  ['Europe/Berlin', 'Berlin', 'Germany', 'munich frankfurt cet'],
  ['Europe/Istanbul', 'Istanbul', 'Turkey', 'türkiye ankara'],
  ['Europe/Moscow', 'Moscow', 'Russia', ''],
  ['Africa/Cairo', 'Cairo', 'Egypt', ''],
  ['Africa/Lagos', 'Lagos', 'Nigeria', ''],
  ['Asia/Riyadh', 'Riyadh', 'Saudi Arabia', 'jeddah mecca'],
  ['Asia/Dubai', 'Dubai', 'United Arab Emirates', 'uae abu dhabi'],
  ['Asia/Tehran', 'Tehran', 'Iran', 'persia'],
  ['Asia/Karachi', 'Karachi', 'Pakistan', 'lahore islamabad'],
  ['Asia/Kolkata', 'Delhi / Mumbai', 'India', 'kolkata calcutta bangalore ist'],
  ['Asia/Bangkok', 'Bangkok', 'Thailand', ''],
  ['Asia/Shanghai', 'Beijing / Shanghai', 'China', ''],
  ['Asia/Hong_Kong', 'Hong Kong', 'Hong Kong', ''],
  ['Asia/Manila', 'Manila', 'Philippines', ''],
  ['Asia/Singapore', 'Singapore', 'Singapore', ''],
  ['Asia/Seoul', 'Seoul', 'South Korea', 'kst'],
  ['Asia/Tokyo', 'Tokyo', 'Japan', 'osaka jst'],
  ['Australia/Sydney', 'Sydney', 'Australia', 'canberra'],
  ['Pacific/Auckland', 'Auckland', 'New Zealand', 'wellington']
];

/* time zone names: short name, minutes ahead of UTC, full name.
   These never change with the season: PST is always UTC-8 and PDT is always UTC-7. */
export const NAMED: [name: string, minutes: number, fullName: string][] = [
  ['UTC', 0, 'Coordinated Universal Time'], ['GMT', 0, 'Greenwich Mean Time'],
  ['PST', -480, 'Pacific Standard Time'], ['PDT', -420, 'Pacific Daylight Time'],
  ['MST', -420, 'Mountain Standard Time'], ['MDT', -360, 'Mountain Daylight Time'],
  ['CST', -360, 'Central Standard Time'], ['CDT', -300, 'Central Daylight Time'],
  ['EST', -300, 'Eastern Standard Time'], ['EDT', -240, 'Eastern Daylight Time'],
  ['AST', -240, 'Atlantic Standard Time'], ['ADT', -180, 'Atlantic Daylight Time'],
  ['NST', -210, 'Newfoundland Standard Time'], ['NDT', -150, 'Newfoundland Daylight Time'],
  ['AKST', -540, 'Alaska Standard Time'], ['AKDT', -480, 'Alaska Daylight Time'], ['HST', -600, 'Hawaii Standard Time'],
  ['BRT', -180, 'Brasilia Time'], ['ART', -180, 'Argentina Time'],
  ['WET', 0, 'Western European Time'], ['BST', 60, 'British Summer Time'],
  ['CET', 60, 'Central European Time'], ['CEST', 120, 'Central European Summer Time'],
  ['EET', 120, 'Eastern European Time'], ['EEST', 180, 'Eastern European Summer Time'],
  ['MSK', 180, 'Moscow Time'], ['TRT', 180, 'Turkey Time'],
  ['WAT', 60, 'West Africa Time'], ['CAT', 120, 'Central Africa Time'], ['SAST', 120, 'South Africa Standard Time'], ['EAT', 180, 'East Africa Time'],
  ['AST (Arabia)', 180, 'Arabia Standard Time'], ['IRST', 210, 'Iran Standard Time'], ['GST', 240, 'Gulf Standard Time'],
  ['PKT', 300, 'Pakistan Standard Time'], ['IST', 330, 'India Standard Time'], ['NPT', 345, 'Nepal Time'],
  ['ICT', 420, 'Indochina Time'], ['CST (China)', 480, 'China Standard Time'], ['HKT', 480, 'Hong Kong Time'],
  ['SGT', 480, 'Singapore Time'], ['PHT', 480, 'Philippine Time'], ['JST', 540, 'Japan Standard Time'], ['KST', 540, 'Korea Standard Time'],
  ['AWST', 480, 'Australian Western Standard Time'], ['ACST', 570, 'Australian Central Standard Time'],
  ['AEST', 600, 'Australian Eastern Standard Time'], ['AEDT', 660, 'Australian Eastern Daylight Time'],
  ['NZST', 720, 'New Zealand Standard Time'], ['NZDT', 780, 'New Zealand Daylight Time']
];

/* every UTC offset in use, from UTC-12 to UTC+14, in minutes (the extra ones are half and quarter hours) */
export const OFFSETS = [-570, -210, 210, 270, 330, 345, 390, 525, 570, 630, 765, ...Array.from({ length: 27 }, (_, i) => (i - 12) * 60)].sort((a, b) => a - b);
export function offsetText(minutes: number) {
  const size = Math.abs(minutes), rest = size % 60;
  return (minutes < 0 ? '-' : '+') + Math.floor(size / 60) + (rest ? ':' + String(rest).padStart(2, '0') : '');
}

/* A zone with a fixed distance from UTC is written "PST@-480": the name, then the minutes.
   Browsers know city zones only, so for these the clock is moved by hand and then read as UTC. */
const FIXED = new Map<string, number>([
  ...NAMED.map(([name, minutes]) => [`${name}@${minutes}`, minutes] as const),
  ...OFFSETS.map(minutes => [`UTC${offsetText(minutes)}@${minutes}`, minutes] as const),
]);

/* Daylight saving comes from the browser, which knows the rules of every zone.
   These places changed their rules in 2026, so an old phone or browser may still have the old ones.
   Their new time is written here: minutes ahead of UTC, from when, until when. Source: IANA time zone data 2026f. */
type Rule = { minutes: number; from: Date; until?: Date; zones: string[] };
const NEW_RULES: Rule[] = [
  { minutes: -420, from: new Date('2026-11-01T00:00:00Z'), zones: ['America/Vancouver'] }, /* BC stays on UTC-7 */
  { minutes: -360, from: new Date('2026-11-01T00:00:00Z'), zones: ['America/Edmonton', 'America/Yellowknife', 'America/Inuvik'] }, /* Alberta, NWT: UTC-6 */
  { minutes: -300, from: new Date('2026-11-01T00:00:00Z'), zones: ['America/Winnipeg', 'America/Rainy_River'] }, /* Manitoba: UTC-5 */
  { minutes: 0, from: new Date('2026-09-20T01:00:00Z'), zones: ['Africa/Casablanca', 'Africa/El_Aaiun'] }, /* Morocco: UTC+0 */
  { minutes: -240, from: new Date('2026-11-01T00:00:00Z'), until: new Date('2027-03-14T12:00:00Z'), zones: ['America/Havana'] }, /* Cuba: this winter only */
];

/* a city that has no zone of its own is written "San Diego|America/Los_Angeles": its name, then the zone it uses */
export const realZone = (tz: string) => tz.split('|').pop()!;

/* the date and the browser's zone to read it in */
function inZone(date: Date, tz: string) {
  const moved = (minutes: number) => ({ date: new Date(date.getTime() + minutes * 60000), tz: 'UTC' });
  const fixed = FIXED.get(tz);
  if (fixed !== undefined) return moved(fixed);
  const zone = realZone(tz), rule = NEW_RULES.find(r => r.zones.includes(zone));
  return rule && date >= rule.from && (!rule.until || date < rule.until) ? moved(rule.minutes) : { date, tz: zone };
}

/* some browsers still use the old spelling of a city */
const NEW_NAMES: Record<string, string> = { Calcutta: 'Kolkata', Saigon: 'Ho Chi Minh', Katmandu: 'Kathmandu', Rangoon: 'Yangon', Kiev: 'Kyiv',
  Godthab: 'Nuuk', Faeroe: 'Faroe', Asmera: 'Asmara', Truk: 'Chuuk', Ponape: 'Pohnpei', Enderbury: 'Kanton' };

export function cityOf(tz: string) {
  if (FIXED.has(tz)) return tz.split('@')[0];
  if (tz.includes('|')) return tz.split('|')[0];
  const known = COMMON.find(c => c[0] === tz);
  if (known) return known[1];
  const city = tz.split('/').pop()!.replace(/_/g, ' ');
  if (city === 'Kolkata' || city === 'Calcutta') return 'Delhi / Mumbai';
  return NEW_NAMES[city] || city;
}
export function isZone(tz: string) {
  if (FIXED.has(tz)) return true;
  try { format('en-US', { timeZone: realZone(tz) }); return true; } catch { return false; }
}

/* what a wall clock shows */
export type Clock = { y: number; m: number; d: number; h: number; mi: number; s: number };
export function wallClock(date: Date, tz: string): Clock {
  const there = inZone(date, tz);
  const p = pieces(there.date, 'en-US', { timeZone: there.tz, hourCycle: 'h23', era: 'short', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const year = p.era.startsWith('B') ? 1 - +p.year : +p.year; /* 1 BC is year 0 */
  return { y: year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
}
/* today's date on this device, as a calendar date */
export function today() {
  const now = wallClock(new Date(), LOCAL);
  return noon(now.y, now.m, now.d);
}
/* how far the zone is ahead of UTC at this moment, in milliseconds */
function offset(date: Date, tz: string) {
  const w = wallClock(date, tz);
  return utc(w.y, w.m, w.d, w.h, w.mi, w.s).getTime() - Math.floor(date.getTime() / 1000) * 1000;
}
export const offsetLabel = (tz: string, date: Date) => 'UTC' + offsetText(Math.round(offset(date, tz) / 60000));

/* A clock time in a zone -> the real moment.
   When clocks change, a time can be skipped (none) or happen twice. "problem" says which one. */
export type Moment = { date: Date; problem?: 'skipped' | 'twice' };
export function toMoment(w: Clock, tz: string): Moment {
  const asUtc = utc(w.y, w.m, w.d, w.h, w.mi, w.s).getTime();
  const before = offset(new Date(asUtc - DAY), tz), after = offset(new Date(asUtc + DAY), tz);
  const fits = [...new Set([before, after])].filter(o => offset(new Date(asUtc - o), tz) === o);
  if (!fits.length) return { date: new Date(asUtc - before), problem: 'skipped' };
  return { date: new Date(Math.min(...fits.map(o => asUtc - o))), problem: fits.length > 1 ? 'twice' : undefined };
}
/* a calendar date and a clock time such as "15:45" in a zone. Null while one of them is missing. */
export function readMoment(date: Date | null, time: string, tz: string) {
  if (!date || !time) return null;
  const [h, mi] = time.split(':').map(Number);
  return toMoment({ y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate(), h, mi, s: 0 }, tz);
}

/* show 3:45 PM or 15:45, the same way as this device */
const HOUR12 = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 !== false;
export function clockText(date: Date, tz: string, seconds = false) {
  const there = inZone(date, tz);
  return format('en-US', { timeZone: there.tz, hour: 'numeric', minute: '2-digit', ...(seconds && { second: '2-digit' }),
    ...(HOUR12 ? { hour12: true } : { hourCycle: 'h23' }) }).format(there.date);
}
export function dateText(date: Date, tz: string, order: Order) {
  const there = inZone(date, tz);
  const p = pieces(there.date, 'en-US', { timeZone: there.tz, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  return `${p.weekday}, ${inOrder(order, p.month, p.day, p.year)}`;
}
/* "5 h 30 min ahead of you" */
export function compareToYou(date: Date, tz: string) {
  const minutes = Math.round((offset(date, tz) - offset(date, LOCAL)) / 60000);
  if (minutes === 0) return 'Same time as you';
  const h = Math.floor(Math.abs(minutes) / 60), mi = Math.abs(minutes) % 60;
  const text = [h && `${h} h`, mi && `${mi} min`].filter(Boolean).join(' ');
  return `${text} ${minutes > 0 ? 'ahead of' : 'behind'} you`;
}
/* a kind note when the clocks changed at the chosen time */
export function clockChangeNote(moment: Moment | null, tz: string) {
  if (moment?.problem === 'skipped') return `The clocks in ${cityOf(tz)} jump forward past that time, so this uses ${clockText(moment.date, tz)} instead.`;
  if (moment?.problem === 'twice') return `That time happens twice in ${cityOf(tz)} because the clocks go back. This uses the first one.`;
  return '';
}
