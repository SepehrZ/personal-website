/* Checks the date and time zone rules with dates that are known from other sources. Run: npm test */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { explain, findDate, noon, numbers, writeDate } from '../../src/lib/date/calendars.ts';
import { gapBetween } from '../../src/lib/date/gap.ts';
import { clockChangeNote, readMoment } from '../../src/lib/date/zones.ts';

const iso = date => date && date.toISOString().slice(0, 10);

test('new year days of other calendars', () => {
  assert.equal(iso(findDate('persian', 1405, 1, 1)), '2026-03-21');
  assert.equal(iso(findDate('islamic-umalqura', 1447, 1, 1)), '2025-06-26');
  assert.equal(iso(findDate('coptic', 1742, 1, 1)), '2025-09-11');
  assert.match(writeDate(noon(2026, 2, 17), 'chinese', 'dmy'), /month 1, day 1/i);
  assert.match(writeDate(noon(2025, 9, 23), 'hebrew', 'dmy'), /^1 Tishri 5786$/);
});

test('every day of ten years survives the way there and back', () => {
  for (const cal of ['gregory', 'persian', 'indian', 'buddhist', 'coptic', 'ethiopic', 'roc', 'islamic-umalqura', 'islamic-civil']) {
    for (let i = 0; i < 3653; i += 1) {
      const day = noon(2020, 1, 1 + i), n = numbers(day, cal);
      assert.equal(iso(findDate(cal, n.y, n.m, n.d)), iso(day), `${cal} ${iso(day)}`);
    }
  }
});

test('days that do not exist are refused and explained', () => {
  assert.equal(findDate('gregory', 2027, 2, 29), null);
  assert.match(explain('gregory', 2027, 2, 29), /only 28 days/);
  assert.equal(iso(findDate('gregory', 2028, 2, 29)), '2028-02-29');
  assert.equal(findDate('gregory', 2027, 13, 1), null);
});

test('hours that the clock change skips or repeats', () => {
  const spring = readMoment(noon(2026, 3, 8), '02:30', 'America/New_York');
  assert.equal(spring.date.toISOString(), '2026-03-08T07:30:00.000Z');
  assert.notEqual(clockChangeNote(spring, 'America/New_York'), '');
  assert.notEqual(clockChangeNote(readMoment(noon(2026, 11, 1), '01:30', 'America/New_York'), 'America/New_York'), '');
  assert.equal(clockChangeNote(readMoment(noon(2026, 6, 1), '01:30', 'America/New_York'), 'America/New_York'), '');
  assert.equal(readMoment(null, '12:00', 'UTC'), null);
  assert.equal(readMoment(noon(2026, 6, 1), '', 'UTC'), null);
});

test('the time between two moments', () => {
  const at = text => new Date(`${text}Z`);
  const gap = (a, b) => { const g = gapBetween(at(a), at(b), 'UTC'); return [g.direction, g.years, g.months, g.days, g.hours, g.minutes, g.seconds, g.totalDays]; };
  /* a month after the 31st of January is the last day of February, and a year after the 29th of February is the 28th */
  assert.deepEqual(gap('2026-01-31T00:00', '2026-02-28T00:00'), [1, 0, 1, 0, 0, 0, 0, 28]);
  assert.deepEqual(gap('2024-02-29T00:00', '2025-02-28T00:00'), [1, 1, 0, 0, 0, 0, 0, 365]);
  assert.deepEqual(gap('2026-01-01T10:00', '2025-12-31T09:59'), [-1, 0, 0, 1, 0, 1, 0, 1]);
  assert.deepEqual(gap('2020-01-01T00:00', '2026-03-04T05:06:07'), [1, 6, 2, 3, 5, 6, 7, 2254]);
  assert.equal(gap('2026-01-01T00:00', '2026-01-01T00:00')[0], 0);
});
