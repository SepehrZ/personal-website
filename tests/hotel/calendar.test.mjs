/* Checks the calendar maths for every day from 2000 to 2099, without using JavaScript dates as the judge. */
import assert from 'node:assert';
import { test } from 'node:test';
import initSqlJs from 'sql.js';
import * as H from '../../src/lib/hotel/db.ts';

const LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = y => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0), p = n => String(n).padStart(2, '0');

test('every day from 2000 to 2099', () => {
  let cur = '2000-01-01', days = 0, months = 0;
  for (let y = 2000; y <= 2099; y++) for (let m = 1; m <= 12; m++) {
    const n = LEN[m - 1] + (m === 2 && leap(y) ? 1 : 0);
    assert.strictEqual(H.daysInMonth(`${y}-${p(m)}-15`), n, `${y}-${m}`); months++;
    for (let d = 1; d <= n; d++) { assert.strictEqual(cur, `${y}-${p(m)}-${p(d)}`); cur = H.addDays(cur, 1); days++; }
  }
  assert.deepStrictEqual([months, days], [1200, 36525]);
});

test('nights and months across year ends', () => {
  assert.strictEqual(H.nights('2028-02-28', '2028-03-01'), 2); assert.strictEqual(H.nights('2027-02-28', '2027-03-01'), 1);
  assert.strictEqual(H.nights('2026-12-30', '2027-01-02'), 3); assert.strictEqual(H.addMonths('2026-12-31', 1), '2027-01-01');
  assert.strictEqual(H.addMonths('2027-01-31', -1), '2026-12-01');
});

test('stays across month ends', async () => {
  const db = H.open(await initSqlJs()), v = (a, b) => ({ GuestID: 1, RoomNumber: 103, CheckIn: a, CheckOut: b });
  const total = (a, b) => db.reservation(db.addReservation(v(a, b))).Total;
  assert.strictEqual(total('2028-02-27', '2028-03-02'), 4 * 90); assert.strictEqual(total('2027-02-27', '2027-03-02'), 3 * 90);
  assert.strictEqual(total('2027-04-29', '2027-05-01'), 2 * 90); assert.strictEqual(total('2027-07-30', '2027-08-01'), 2 * 90);
  for (const d of ['2027-02-29', '2027-04-31', '2027-06-31', '2027-09-31', '2027-11-31', '2027-12-32']) assert.throws(() => db.addReservation(v(d, '2028-01-05')), /not a real date/);
});
