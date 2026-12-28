import { plural } from './intl.ts';
import { cityOf, COMMON, isZone, LOCAL, NAMED, OFFSETS, offsetLabel, offsetText, realZone } from './zones.ts';

/* "more" is a city from the big list, which is found only by searching */
export type ZoneKind = 'city' | 'name' | 'utc';
export type Zone = { tz: string; name: string; place: string; common: boolean; kind: ZoneKind | 'more'; search: string };

/* lower case without accents, so "sao" finds "São" */
const simple = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* which countries use a zone, asked from the browser (older browsers skip this) */
function countriesByZone() {
  const found: Record<string, string[]> = {};
  try {
    const names = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' });
    const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    for (const code of letters.flatMap(one => letters.map(two => one + two))) {
      const name = names.of(code);
      if (!name) continue;
      const place = new Intl.Locale('und-' + code) as Intl.Locale & { getTimeZones?: () => string[]; timeZones?: string[] };
      for (const zone of (place.getTimeZones ? place.getTimeZones() : place.timeZones) || []) (found[zone] ||= []).push(name);
    }
  } catch { /* city search still works */ }
  return found;
}

let list: Zone[] | undefined;
/* the short list: well-known cities, one city for every zone, the zone names and the UTC offsets */
export function zoneList() {
  if (list) return list;
  let all: string[] = [];
  try { all = Intl.supportedValuesOf('timeZone'); } catch { /* the common cities are enough */ }
  const countries = countriesByZone();
  const entry = (tz: string, name: string, place: string, words = '', kind: ZoneKind = 'city', common = false): Zone =>
    ({ tz, name, place, common, kind, search: simple([name, place, words, tz.replace(/[_/]/g, ' ')].join(' ')) });

  const cities = COMMON.filter(([tz]) => isZone(tz)).map(([tz, name, country, words]) => entry(tz, name, country, words, 'city', true));
  const used = cities.map(z => z.name);
  const others = all.filter(tz => !tz.startsWith('Etc/') && !used.includes(cityOf(tz))).map(tz => {
    const where = countries[tz] || [];
    return entry(tz, cityOf(tz), where.length === 1 ? where[0] : tz.split('/')[0], where.join(' '));
  }).sort((a, b) => a.name.localeCompare(b.name));
  const named = NAMED.map(([name, minutes, fullName]) => entry(`${name}@${minutes}`, name, fullName, '', 'name'));
  const offsets = OFFSETS.map(m => entry(`UTC${offsetText(m)}@${m}`, 'UTC' + offsetText(m), 'same as GMT' + offsetText(m), '', 'utc'));
  return list = [...cities, ...others, ...named, ...offsets];
}

/* The UTC offset of a zone at one moment. Cities with the same zone share the answer, because asking the browser is slow. */
export function offsetsAt(when: Date) {
  const labels = new Map<string, string>();
  return (tz: string) => {
    const zone = realZone(tz);
    let label = labels.get(zone);
    if (!label) labels.set(zone, label = offsetLabel(zone, when));
    return label;
  };
}

let loading: Promise<void> | undefined;
/* Thousands of extra cities live in cities.js. It is only fetched when a city list is opened. */
export function loadCities() {
  loading ??= addCities().catch(() => { loading = undefined; }); /* the short list still works, and the next time tries again */
  return loading;
}
const CONTINENT = /^(Asia|Europe|Africa|America|Pacific|Atlantic|Indian|Australia|Arctic|Antarctica)$/;
async function addCities() {
  const { CITY_NAMES, CITY_PLACES } = await import('./cities.js');
  const short = zoneList(), offset = offsetsAt(new Date());
  const known = new Map(short.filter(z => z.kind === 'city').map(z => [simple(z.name) + offset(z.tz), z.place]));
  const works = CITY_PLACES.map(([, tz]) => isZone(tz));
  for (const text of CITY_NAMES.split('|')) {
    const [name, number] = text.split('~');
    if (!works[+number]) continue;
    const [place, tz] = CITY_PLACES[+number];
    /* already in the short list? (its place is the country, or a continent when the browser knows no country) */
    const twin = known.get(simple(name) + offset(tz));
    if (twin && (twin === place.split(', ').pop() || CONTINENT.test(twin))) continue;
    short.push({ tz: `${name}|${tz}`, name, place, common: false, kind: 'more', search: simple(`${name} ${place}`) });
  }
}

/* The zones for a search, best match first. Without a search: all zones of one kind. */
export function searchZones(query: string, kind: ZoneKind, offset: (tz: string) => string) {
  const words = simple(query).split(/[\s,]+/).filter(Boolean);
  if (!words.length) return { zones: zoneList().filter(z => z.kind === kind), message: '' };

  const found = zoneList().filter(z => {
    /* offsets (utc-7) are only looked up in the short list, or the big list would drown it */
    const utc = z.kind === 'more' ? '' : offset(z.tz).toLowerCase();
    const text = `${z.search} ${utc} ${utc.replace('utc', 'gmt')}`;
    return words.every(w => text.includes(w));
  });
  /* names that start with the search come first */
  const whole = simple(query.trim()).replace(/^gmt(?=[+-])/, 'utc');
  const rank = new Map(found.map(z => {
    const name = simple(z.name);
    const score = name === whole ? 0 : simple(z.place) === whole ? 1 : name.startsWith(whole) ? 2 : name.startsWith(words[0]) ? 3 : 4;
    return [z, realZone(z.tz) === LOCAL ? score - 0.5 : score]; /* same name twice: the one near you first */
  }));
  found.sort((a, b) => rank.get(a)! - rank.get(b)!);
  /* 60 are enough to choose from. More letters narrow it down */
  return { zones: found.slice(0, 60), message: plural(found.length, 'result') };
}
