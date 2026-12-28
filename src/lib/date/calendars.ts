import { DAY, pieces, utc } from './intl.ts';

/* type:   can you type a date in it? (the others have leap months or eras, so they are read only)
   common: shown before "Show all"
   start:  its first day, written as a Gregorian date */
export type CalendarInfo = {
  id: string; name: string; group: 'Solar' | 'Lunisolar' | 'Lunar';
  type?: boolean; common?: boolean; months?: number; yearDigits?: number;
  start: [year: number, month: number, day: number];
};
export const CALS: CalendarInfo[] = [
  { id: 'gregory', name: 'Gregorian', group: 'Solar', type: true, common: true, start: [1, 1, 1] },
  { id: 'persian', name: 'Persian (Solar Hijri)', group: 'Solar', type: true, common: true, start: [622, 3, 21] },
  { id: 'indian', name: 'Indian National', group: 'Solar', type: true, common: true, start: [79, 3, 22] },
  { id: 'buddhist', name: 'Buddhist', group: 'Solar', type: true, start: [1, 1, 1] },
  { id: 'coptic', name: 'Coptic', group: 'Solar', type: true, months: 13, start: [284, 8, 29] },
  { id: 'ethiopic', name: 'Ethiopic', group: 'Solar', type: true, months: 13, start: [8, 8, 27] },
  { id: 'roc', name: 'Minguo (Taiwan)', group: 'Solar', type: true, yearDigits: 3, start: [1912, 1, 1] },
  { id: 'japanese', name: 'Japanese', group: 'Solar', start: [1, 1, 1] },
  { id: 'hebrew', name: 'Hebrew', group: 'Lunisolar', common: true, start: [1, 1, 1] },
  { id: 'chinese', name: 'Chinese', group: 'Lunisolar', common: true, start: [1, 1, 1] },
  { id: 'dangi', name: 'Korean (Dangi)', group: 'Lunisolar', start: [1, 1, 1] },
  { id: 'islamic-umalqura', name: 'Islamic (Umm al-Qura)', group: 'Lunar', type: true, common: true, start: [622, 7, 19] },
  { id: 'islamic-civil', name: 'Islamic (civil)', group: 'Lunar', type: true, start: [622, 7, 19] }
];
export const calInfo = (id: string) => CALS.find(c => c.id === id)!;

/* Calendar dates are kept as noon UTC. Noon keeps them away from midnight mistakes. */
export const noon = (y: number, m: number, d: number) => utc(y, m, d, 12);
export const dayNumber = (date: Date) => Math.floor(date.getTime() / DAY);
export const dayToDate = (n: number) => new Date(n * DAY + DAY / 2);
export const startDay = (cal: string) => dayNumber(noon(...calInfo(cal).start));
export const LAST_DAY = dayNumber(noon(9999, 12, 31));

type Numbers = { y: number; m: number; d: number; leap?: boolean };
type Month = { day: number; y: number; m: number; leap: boolean };
type Table = {
  year: number; first: [number, number, number]; data: string;
  odd?: Record<string, number>; /* months with an unusual length */
  opened?: { months: Month[]; end: number };
};

const TABLES: Record<string, Table> = {
  'islamic-umalqura': { year: 1343, first: [1924, 8, 1],
    odd: {'1343-9': 28, '1345-5': 31, '1345-8': 28, '1348-11': 31, '1348-12': 28, '1349-10': 28, '1349-11': 31, '1364-8': 28}, /* a few old months really had 28 or 31 days */
    data: '02y5011w0285019o00oc005x01xx028a026t011x01wt012i028l00yc02mt018r00wn02mt011x011x02mt01g502mt011x011x' +
    '02mt01cl011x02w502lm023u02j90191012q02p5011x023u011x010t02250122011x01fx02mr02ms011y02mt00k502mt02ms' +
    '02md0191010t021p0122025101be02mj010q021j00xa01va012k028l023u021h00x901ul00ka015l02pe02as028a021h00j9' +
    '012t029602c202bo02a10239010t014d029601ck02q102oi023q01ue00j2012l00oa028l023u01u500wt01ul00je014l014a' +
    '02mt023e01ta00ha0125025601ck01b9011n023b011q023y014c02ax02oi0279018r02i30122028l01ci02w502tm0239010t' +
    '023x00oc01g901ci01at010t021n00xm01x600qc0295028i023q00xi01v100ks01cp02wi02ms02lm021i00xa01v102ne028k' +
    '027d0237010r021j0112024501be02vn' },
  'chinese': { year: 1901, first: [1901, 2, 19], data:
    '01g202w5100a018r023f0thy012i028p0h8y01g217ad027902170zor00j1012j0ew902p51e3602vm02lh10st021i00ja0tkl' +
    '01ck02w90ioi02vm14iu010r021j0zau028q01ck0lvt01ft1cpf0237010r13yz023x012i0uol02as02890hw302391cfh0112' +
    '023x0zvu014i02p10oqy02mi1gnp023b011y141h025101ci0s6d02w5018q0lg7023f1cgq012i0295107m028i02790tor0217' +
    '1inf00j1012l146h02p502oi0v1h02lh1wel021i00ja131x01cl02w911n602vm02li0l06021j1iom00nu01cl103t01ft01ar' +
    '0tgr010r021n0guy012i1dn902as028910ur0239010t0re502451p62015e02p117pm02mi02hh0tgu011y02450gxe01ci14th' +
    '01et018r0y3b02i301220l3q0295224y028i0279174b021700x70wnv014d02960i1e02oi1e0502lh021h0zot00xi014l0lnu' +
    '02x51klu02vm02li13yu021j00ye0qmt01g501ft0lub01ar1cff010r021n0ztm012i02910tvu028a1jth0239010t14190245' +
    '014a0rl102p102mi0olx02hi1d8u011y02450zw201ci02w50s3u01aj1h1z00x70123142e029601g20tut0285022z0gpn' },
  'dangi': { year: 1912, first: [1912, 2, 18], data:
    '027902170za3023x012i0ew902ax1dn602oi02lh10st01ue00j90tkd01ck02p50ihe02vm14iu010n021j0zau025601ck0lux' +
    '01ft1cpf0237010r13yz01v102960uok02as02890hw302391cff010t023x0zu202pe02p00oqx02mi1jth023a011y141h0251' +
    '01ci0s6d02w502tm0lg6023f1cgm012i028p107m01g201et0tor02171i9700j1012j146h02p502oi0un902lh1wel021i00ja' +
    '167h01ck02p511g202vm02li0l06021j1i9i028q01ck0yix01ft01ar0tgn010r021n0guy00oa1dn902as028910ur0239010t' +
    '0l0d023x1p62015e02p111e202mi02390tgt011y02450gx601ci14th02w502tm0y3a02hn01220l3p0295224y01g2027916bv' +
    '021700x70wnv012l02950i1e02oi1e0502lh02190zot00ja014l' }
};
/* open a table into a list of months: {day: first day number, y, m, leap} */
function monthsOf(table: Table) {
  if (table.opened) return table.opened;
  const months: Month[] = [];
  let day = dayNumber(noon(...table.first));
  for (let i = 0; i < table.data.length; i += 4) {
    const code = parseInt(table.data.slice(i, i + 4), 36), y = table.year + i / 4;
    const leapMonth = Math.floor(code / 8192);
    for (let n = 0; n < (leapMonth ? 13 : 12); n++) {
      const leap = leapMonth > 0 && n === leapMonth; /* the leap month comes right after its twin */
      const m = leapMonth && n >= leapMonth ? n : n + 1;
      months.push({ day, y, m, leap });
      day += table.odd?.[`${y}-${m}`] || ((code >> n) & 1 ? 30 : 29);
    }
  }
  return table.opened = { months, end: day };
}
function lookUp(date: Date, cal: string): Numbers | null {
  const table = TABLES[cal];
  if (!table) return null;
  const { months, end } = monthsOf(table), day = dayNumber(date);
  if (day < months[0].day || day >= end) return null;
  let low = 0, high = months.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (months[middle].day <= day) low = middle; else high = middle - 1;
  }
  const { y, m, leap } = months[low];
  return { y, m, d: day - months[low].day + 1, leap };
}

/* These two only count years from another start, so no lookup is needed */
const YEAR_SHIFT: Record<string, number> = { buddhist: 543, roc: -1911 };

/* year, month and day numbers of a date in any calendar you can type in */
export function numbers(date: Date, cal: string): Numbers {
  if (YEAR_SHIFT[cal]) return { y: date.getUTCFullYear() + YEAR_SHIFT[cal], m: date.getUTCMonth() + 1, d: date.getUTCDate() };
  const known = lookUp(date, cal);
  if (known) return known;
  const p = pieces(date, 'en-US-u-ca-' + cal, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
  return { y: parseInt(p.relatedYear || p.year, 10), m: parseInt(p.month, 10), d: parseInt(p.day, 10),
    leap: /[a-z]/i.test(p.month) }; /* a leap month comes back as "6bis" */
}

const ERAS: [name: string, ...start: [number, number, number]][] = [['Reiwa', 2019, 5, 1], ['Heisei', 1989, 1, 8], ['Showa', 1926, 12, 25], ['Taisho', 1912, 7, 30], ['Meiji', 1868, 10, 23]];
function japaneseYear(date: Date) {
  const era = ERAS.find(([, ...start]) => date >= noon(...start)), year = date.getUTCFullYear();
  return era ? `${era[0]} ${year - era[1] + 1}` : String(year);
}

/* The visitor's choice: day before month, or month before day. Only the Gregorian calendar is written both ways, so only
   that one follows the choice. Every other calendar keeps its own order: month first in East Asia, day first in the rest. */
export type Order = 'dmy' | 'mdy';
const MONTH_FIRST = ['chinese', 'dangi', 'japanese', 'roc'];
export function orderOf(cal: string, order: Order): Order {
  if (cal === 'gregory') return order;
  return MONTH_FIRST.includes(cal) ? 'mdy' : 'dmy';
}
/* "27 December 2026" or "December 27, 2026" */
export const inOrder = (order: Order, month: string, day: string | number, year: string | number) =>
  order === 'dmy' ? `${day} ${month} ${year}` : `${month} ${day}, ${year}`;

/* a date written out in one calendar, such as "6 Dey 1405" */
export function writeDate(date: Date, cal: string, order: Order) {
  if (dayNumber(date) < startDay(cal)) return 'Before year 1';
  const own = orderOf(cal, order);
  if (cal === 'japanese' || YEAR_SHIFT[cal]) {
    const p = pieces(date, 'en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
    return inOrder(own, p.month, p.day, cal === 'japanese' ? japaneseYear(date) : numbers(date, cal).y);
  }
  if (cal === 'chinese' || cal === 'dangi') { /* these months have numbers, not names */
    const n = numbers(date, cal);
    return `${n.leap ? 'Leap month' : 'Month'} ${n.m}, day ${n.d}, ${n.y}`;
  }
  if (cal === 'islamic-umalqura') {
    const n = numbers(date, cal);
    return inOrder(own, islamicMonth(n.m), n.d, n.y);
  }
  const p = pieces(date, 'en-US-u-ca-' + cal, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  return inOrder(own, p.month, p.day, p.year);
}
function islamicMonth(m: number) {
  const date = findDate('islamic-civil', 1448, m, 1)!; /* any year works, only the name is needed */
  return pieces(date, 'en-US-u-ca-islamic-civil', { month: 'long', timeZone: 'UTC' }).month;
}
export function longDate(date: Date, order: Order) {
  const p = pieces(date, 'en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return `${p.weekday}, ${inOrder(order, p.month, p.day, p.year)}`;
}

/* The other direction: find the day that has this year, month and day.
   Days are in order, so halve the search again and again, like looking up a word in a dictionary. */
export function findDate(cal: string, y: number, m: number, d: number) {
  const place = (n: Numbers) => (n.y * 14 + n.m) * 32 + n.d, target = place({ y, m, d });
  let low = startDay(cal), high = LAST_DAY;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (place(numbers(dayToDate(middle), cal)) < target) low = middle + 1; else high = middle;
  }
  const found = numbers(dayToDate(low), cal);
  return found.y === y && found.m === m && found.d === d ? dayToDate(low) : null;
}

/* say in plain words why a typed date does not work */
export function explain(cal: string, y: number, m: number, d: number) {
  const months = calInfo(cal).months || 12;
  if (y < 1) return 'The year starts at 1.';
  if (m < 1 || m > months) {
    const swapped = cal === 'gregory' && m >= 1 && d >= 1 && d <= months && m <= 31;
    return `The month goes from 1 to ${months}.${swapped ? ` If ${m} is the day, change the date order.` : ''}`;
  }
  if (d < 1) return 'The day starts at 1.';
  const first = findDate(cal, y, m, 1);
  if (!first) return 'That date is out of range. This page works up to the year 9999 (Gregorian).';
  let length = 31;
  while (length > 1 && !findDate(cal, y, m, length)) length--;
  const month = cal === 'islamic-umalqura' ? islamicMonth(m)
    : pieces(first, 'en-US-u-ca-' + (YEAR_SHIFT[cal] ? 'gregory' : cal), { month: 'long', timeZone: 'UTC' }).month;
  return `${month} ${y} has only ${length} days.`;
}
