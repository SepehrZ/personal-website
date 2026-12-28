/* Tests for db.js. Run: node tests/db.test.js */
'use strict';
const assert = require('assert');
const path = require('path');
const H = require(path.join(__dirname, '..', 'db.js'));
const initSqlJs = require(path.join(__dirname, '..', 'sql-asm.js'));

const list = [];
const test = (name, fn) => list.push([name, fn]);
let SQL, h; // h is a fresh sample database for every test
const eq = assert.deepStrictEqual;

/* ---------- helpers ---------- */
const snap = (d = h) => JSON.stringify(d.dump());
// The call must fail with this message, and must not change any data.
function no(fn, msg, d = h) {
  const before = snap(d);
  assert.throws(fn, e => { assert.match(e.message, msg); return true; });
  eq(snap(d), before, 'a rejected change altered the data');
}
const guest = (o = {}) => ({ FirstName: 'Ann', LastName: 'Lee', Phone: '', Email: 'ann@example.com', ...o });
const resv = (o = {}) => ({ GuestID: 1, RoomNumber: 103, CheckIn: '2027-03-10', CheckOut: '2027-03-15', ...o });
const pay = (Amount, PaymentDate = '2027-03-10') => ({ Amount, PaymentDate });
const guestRow = id => h.rows('SELECT * FROM GUEST WHERE GuestID = ?', [id])[0];
const ids = a => a.map(r => r.ReservationID);
const rooms = a => a.map(r => r.RoomNumber);
const toC = x => Math.round(x * 100);
const nightsOf = (a, b) => { // counts one day at a time, without the code under test
  let n = 0; const d = new Date(a + 'T12:00:00Z');
  while (d.toISOString().slice(0, 10) < b) { d.setUTCDate(d.getUTCDate() + 1); n++; }
  return n;
};
const BAD_IDS = [999999, 0, -1, 'abc', null, undefined, '', '1 OR 1=1'];

/* ---------- date helpers ---------- */
test('date helpers: leap years, year ends, night counts', () => {
  eq(H.addDays('2028-02-28', 1), '2028-02-29');
  eq(H.addDays('2027-02-28', 1), '2027-03-01');
  eq(H.addDays('2026-12-31', 1), '2027-01-01');
  eq(H.addDays('2027-01-01', -1), '2026-12-31');
  eq(H.nights('2028-02-28', '2028-03-01'), 2);
  eq(H.nights('2026-03-07', '2026-03-09'), 2); // clocks change
  eq(H.isoOf(H.dayNo('2099-12-31')), '2099-12-31');
});

/* ---------- sample data ---------- */
test('sample data matches the project script', () => {
  const d = h.dump();
  eq(Object.keys(d).map(k => d[k].length), [6, 5, 8, 8, 9]);
  eq(d.GUEST[0], [1, 'Maria', 'Lopez', '604-555-0101', 'maria.lopez@example.com']);
  eq(d.ROOM_TYPE.map(r => r.slice(1)), [['Standard', 120], ['Deluxe', 180], ['Suite', 300], ['Economy', 90], ['Family', 220]]);
  eq(d.ROOM, [[101, 1, 1], [102, 1, 1], [201, 2, 2], [202, 2, 2], [301, 3, 3], [302, 3, 3], [103, 4, 1], [203, 5, 2]]);
  eq(d.RESERVATION[7], [8, 2, 302, '2026-12-24', '2026-12-27']);
  eq(d.PAYMENT[6], [7, 5, 1000, '2026-12-20']);
  eq(h.reservations().map(r => [r.ReservationID, r.Nights, r.Total, r.Paid, r.Balance]), [
    [1, 3, 360, 360, 0], [2, 3, 360, 360, 0], [3, 3, 540, 540, 0], [7, 1, 120, 120, 0],
    [4, 2, 360, 360, 0], [5, 5, 1500, 1500, 0], [6, 2, 360, 360, 0], [8, 3, 900, 0, 900]]);
});

/* ---------- guests ---------- */
test('guest: add, list, edit, delete', () => {
  const id = h.addGuest(guest({ Phone: '6045550199' }));
  eq(id, 7);
  eq(guestRow(id), { GuestID: 7, FirstName: 'Ann', LastName: 'Lee', Phone: '604-555-0199', Email: 'ann@example.com' });
  h.editGuest(String(id), guest({ FirstName: 'Anna' })); // ids arrive from the page as text
  eq(guestRow(id).FirstName, 'Anna'); eq(guestRow(id).Phone, null);
  h.editGuest(id, guest({ FirstName: 'Anna' })); // saving without changes is allowed
  h.deleteGuest(String(id));
  eq(h.guests().length, 6);
});
test('guest: required fields refuse empty, blank and missing values', () => {
  for (const f of ['FirstName', 'LastName', 'Email']) for (const v of ['', '   ', '\t\n', '\u00a0', null, undefined]) {
    no(() => h.addGuest(guest({ [f]: v })), /is required/);
    no(() => h.editGuest(1, guest({ [f]: v })), /is required/);
  }
});
test('guest: spaces are trimmed and collapsed', () => {
  const g = guestRow(h.addGuest(guest({ FirstName: '  Mary   Ann ', LastName: '\tLee\n', Email: ' ann@example.com ' })));
  eq([g.FirstName, g.LastName, g.Email], ['Mary Ann', 'Lee', 'ann@example.com']);
});
test('guest: max lengths pass and one over fails', () => {
  const mail = n => 'a'.repeat(n - 6) + '@ex.ca';
  const id = h.addGuest(guest({ FirstName: 'f'.repeat(25), LastName: 'l'.repeat(25), Email: mail(100) }));
  eq([guestRow(id).FirstName.length, guestRow(id).LastName.length, guestRow(id).Email.length], [25, 25, 100]);
  no(() => h.addGuest(guest({ FirstName: 'f'.repeat(26) })), /at most 25/);
  no(() => h.addGuest(guest({ LastName: 'l'.repeat(26) })), /at most 25/);
  no(() => h.addGuest(guest({ Email: mail(101) })), /at most 100/);
  no(() => h.editGuest(1, guest({ FirstName: 'f'.repeat(26) })), /at most 25/);
  h.addGuest(guest({ FirstName: '  ' + 'f'.repeat(25) + '  ', Email: 'b@ex.ca' })); // spaces do not count
});
test('guest: quotes, SQL injection, HTML and non-Latin names are stored as typed', () => {
  const names = ["O'Brien", '"Quoted"', "'); DROP TABLE GUEST;--", "' OR '1'='1", '<b>x</b>&amp;', '<img src=x onerror=1>', 'Zoë Núñez', '李小龍', 'محمد', 'Владимир', '🙂🙂', '100%_?', '$& $1', '\\'];
  names.forEach((n, i) => {
    const id = h.addGuest(guest({ FirstName: n, LastName: n, Email: `n${i}@example.com` }));
    eq([guestRow(id).FirstName, guestRow(id).LastName], [n, n]);
    assert(h.guests(n).some(g => g.GuestID === id), 'search must find ' + n);
    eq(h.addReservation(resv({ GuestID: id, CheckIn: `2027-05-${10 + i}`, CheckOut: `2027-05-${11 + i}` })) > 0, true);
    eq(h.reportStays(n).length, 1);
    eq(h.reservations({ find: n }).length, 1);
  });
  eq(h.guests().length, 6 + names.length);
});
test('guest: email must be unique, whatever the case', () => {
  no(() => h.addGuest(guest({ Email: 'maria.lopez@example.com' })), /already uses that email/);
  no(() => h.addGuest(guest({ Email: ' MARIA.Lopez@Example.COM ' })), /already uses that email/);
  no(() => h.editGuest(2, guest({ Email: 'Maria.Lopez@example.com' })), /already uses that email/);
  h.editGuest(1, guest({ Email: 'MARIA.LOPEZ@example.com' })); // own email in another case
  eq(guestRow(1).Email, 'MARIA.LOPEZ@example.com');
});
test('guest: bad emails are refused, unusual good ones pass', () => {
  for (const e of ['x', 'x@', '@x.com', 'x@y', 'x@y.', 'x@.com', 'x@y..com', 'a b@x.com', 'a@b@c.com', 'a@x.com,b@x.com', 'a@x.com;', "' OR 1=1"])
    no(() => h.addGuest(guest({ Email: e })), /must look like/);
  ["o'brien@example.com", 'a+tag@mail.example.co.uk', 'x_y-z@ex-ample.ca', 'ü@exämple.de'].forEach(e => h.addGuest(guest({ Email: e })));
});
test('guest: phone formats', () => {
  ['6045550199', '(604) 555-0199', '604.555.0199', ' 604 555 0199 '].forEach((p, i) =>
    eq(guestRow(h.addGuest(guest({ Phone: p, Email: `p${i}@x.ca` }))).Phone, '604-555-0199'));
  eq(guestRow(h.addGuest(guest({ Phone: '   ', Email: 'q@x.ca' }))).Phone, null);
  for (const p of ['123', '604555019', '60455501999', '16045550199', '+1 604 555 0199', '604-555-01O1', 'phone', '---', '604-555-0199 x2', '٦٠٤٥٥٥٠١٩٩'])
    no(() => h.addGuest(guest({ Phone: p })), /10 digits/);
});
test('guest: search by name, email, phone, case and blanks', () => {
  const f = s => h.guests(s).map(g => g.GuestID);
  eq(f('LOPEZ'), [1]); eq(f('maria lo'), [1]); eq(f('  chen '), [2]); eq(f('555-0106'), [6]); eq(f('aisha.khan@'), [3]);
  eq(f('').length, 6); eq(f('   ').length, 6); eq(h.guests().length, 6);
  eq(f('nobody'), []); eq(f('%'), []); eq(f('_'), []); eq(f("' OR 1=1 --"), []);
  eq(h.guests().map(g => g.LastName), ['Chen', 'Khan', 'Lopez', 'Novak', 'Smith', 'Tremblay']);
  eq(h.guests('lopez')[0].Stays, 2);
  h.addGuest(guest()); eq(h.guests('ann@')[0].Stays, 0);
});
test('regression: search ignores case for accented and non-Latin capitals', () => {
  const id = h.addGuest(guest({ FirstName: 'Élodie', LastName: 'NUÑEZ' })), cy = h.addGuest(guest({ FirstName: 'Иван', Email: 'i@x.ca' }));
  for (const s of ['Élodie', 'élodie', 'ÉLODIE', 'nuñez', 'NUÑEZ']) eq(h.guests(s).map(g => g.GuestID), [id], s);
  eq(h.guests('иван')[0].GuestID, cy); eq(h.guests('Иван')[0].GuestID, cy);
  const r = h.addReservation(resv({ GuestID: id }));
  eq(ids(h.reservations({ find: 'Élodie nuñez' })), [r]);
});
test('guest: deletes and stale ids', () => {
  no(() => h.deleteGuest(1), /2 reservations, so the foreign key/);
  no(() => h.deleteGuest(3), /1 reservation, so the foreign key/);
  for (const id of BAD_IDS) { no(() => h.editGuest(id, guest()), /no longer exists/); no(() => h.deleteGuest(id), /no longer exists/); }
});

/* ---------- room types ---------- */
test('type: add, edit, delete, list', () => {
  const id = h.saveType(null, { TypeName: ' Pent  house ', PricePerNight: ' 999.95 ' });
  eq(h.types().find(t => t.TypeID === id), { TypeID: 6, TypeName: 'Pent house', PricePerNight: 999.95, Rooms: 0 });
  eq(h.saveType(String(id), { TypeName: 'PENT HOUSE', PricePerNight: 5 }), id);
  eq(h.types()[0].TypeID, id); // cheapest first
  h.deleteType(id);
  eq(h.types().map(t => [t.TypeName, t.Rooms]), [['Economy', 1], ['Standard', 2], ['Deluxe', 2], ['Family', 1], ['Suite', 2]]);
});
test('type: bad names, duplicates, stale ids, blocked deletes', () => {
  const t = (n, p = 10) => ({ TypeName: n, PricePerNight: p });
  no(() => h.saveType(null, t('  ')), /required/);
  no(() => h.saveType(null, t('x'.repeat(31))), /at most 30/);
  h.saveType(null, t('x'.repeat(30)));
  no(() => h.saveType(null, t(' suite ')), /already exists/);
  no(() => h.saveType(1, t('SUITE')), /already exists/);
  h.saveType(null, t('Été'));
  no(() => h.saveType(null, t('ÉTÉ')), /already exists/); // regression, same cause as the search
  no(() => h.saveType(999, t('New')), /no longer exists/);
  no(() => h.saveType('abc', t('New')), /no longer exists/);
  no(() => h.deleteType(1), /2 rooms use/); no(() => h.deleteType(4), /1 room uses/);
  for (const id of BAD_IDS) no(() => h.deleteType(id), /no longer exists/);
});
const BAD_MONEY = ['', '  ', null, undefined, 0, '0', '0.00', -5, '-0.01', '1.005', '10.123', '1e3', '1E3', 1e21, '1,000', '$5', 'abc', NaN, Infinity, '.5', '5.', '+5', '0x10', '1 000', 1000000, '999999.995', '999999999999999999999'];
test('money: the same rules for prices and payments', () => {
  for (const m of BAD_MONEY) {
    no(() => h.saveType(1, { TypeName: 'Standard', PricePerNight: m }), /Price per night (is|must|can)/);
    no(() => h.addPayment(8, pay(m)), /Amount (is|must|can)/);
  }
  for (const [m, want] of [['0.01', 0.01], [999999.99, 999999.99], ['007.50', 7.5], [' 12.3 ', 12.3]]) {
    h.saveType(5, { TypeName: 'Family', PricePerNight: m });
    eq(h.types().find(t => t.TypeID === 5).PricePerNight, want);
  }
});

/* ---------- rooms ---------- */
test('room: add, list, edit, delete', () => {
  eq(h.addRoom({ RoomNumber: '9999', TypeID: '5', Floor: '99' }), 9999);
  h.addRoom({ RoomNumber: 1, TypeID: 1, Floor: 1 });
  eq(rooms(h.rooms()), [1, 101, 102, 103, 201, 202, 203, 301, 302, 9999]);
  h.editRoom('9999', { RoomNumber: '9998', TypeID: '1', Floor: '2' });
  eq(h.rooms().pop(), { RoomNumber: 9998, Floor: 2, TypeID: 1, TypeName: 'Standard', PricePerNight: 120 });
  h.deleteRoom('9998'); eq(h.rooms().length, 9);
});
test('room: bad numbers, floors, types, duplicates and stale ids', () => {
  const r = o => ({ RoomNumber: 500, TypeID: 1, Floor: 5, ...o });
  for (const v of ['', ' ', null, 0, -1, 10000, '1.5', '1e2', 'abc', '10a', '99999999999999999999']) {
    no(() => h.addRoom(r({ RoomNumber: v })), /Room number/); no(() => h.editRoom(101, r({ RoomNumber: v })), /Room number/);
  }
  for (const v of ['', 0, 100, -1, 1.5]) no(() => h.addRoom(r({ Floor: v })), /Floor/);
  no(() => h.addRoom(r({ TypeID: 77 })), /type no longer exists/); no(() => h.editRoom(101, r({ TypeID: 77 })), /type no longer exists/);
  no(() => h.addRoom(r({ RoomNumber: 101 })), /already exists/); no(() => h.addRoom(r({ RoomNumber: '0101' })), /already exists/);
  no(() => h.editRoom(101, r({ RoomNumber: 102 })), /already exists/);
  for (const id of BAD_IDS) { no(() => h.editRoom(id, r()), /no longer exists/); no(() => h.deleteRoom(id), /no longer exists/); }
  no(() => h.deleteRoom(101), /2 reservations/); no(() => h.deleteRoom(302), /1 reservation,/);
});
test('room: a new number cascades into its reservations', () => {
  h.editRoom(101, { RoomNumber: 111, TypeID: 1, Floor: 1 });
  eq(ids(h.reservations({ find: '111' })), [1, 7]);
  eq(h.rows('SELECT COUNT(*) AS n FROM RESERVATION WHERE RoomNumber = 101')[0].n, 0);
  eq(h.reservation(1).Balance, 0);
  no(() => h.addReservation(resv({ RoomNumber: 101 })), /room no longer exists/);
  no(() => h.addReservation(resv({ RoomNumber: 111, CheckIn: '2026-12-02', CheckOut: '2026-12-03' })), /already booked/);
  h.editRoom(111, { RoomNumber: 111, TypeID: 1, Floor: 2 }); // same number again
});

/* ---------- reservations ---------- */
test('reservation: add, read, edit, delete', () => {
  const id = h.addReservation(resv({ GuestID: '1', RoomNumber: '103' }));
  eq(h.reservation(String(id)), { ReservationID: 9, GuestID: 1, FirstName: 'Maria', LastName: 'Lopez', RoomNumber: 103, TypeName: 'Economy', PricePerNight: 90, CheckIn: '2027-03-10', CheckOut: '2027-03-15', Nights: 5, Total: 450, Paid: 0, Balance: 450 });
  h.editReservation(String(id), resv({ GuestID: 2, RoomNumber: 203, CheckOut: '2027-03-12' }));
  eq([h.reservation(id).LastName, h.reservation(id).Total], ['Chen', 440]);
  h.deleteReservation(String(id)); eq(h.reservation(id), undefined);
});
test('reservation: impossible or badly written dates', () => {
  for (const d of ['', ' ', null, undefined, '2026-02-30', '2027-02-29', '2026-04-31', '2026-13-01', '2026-00-10', '2026-01-00', '2100-02-29', '26-01-01', '2026-1-1', '01/02/2026', '2026-12-01T00:00', 'tomorrow', "2026-12-01' --", '1999-12-31', '2100-01-01', '0000-01-01']) {
    no(() => h.addReservation(resv({ CheckIn: d })), /Check-in (is|must)/);
    no(() => h.addReservation(resv({ CheckOut: d })), /Check-out (is|must be between)/);
    no(() => h.editReservation(1, resv({ CheckIn: d })), /Check-in (is|must)/);
    no(() => h.addPayment(8, { Amount: 5, PaymentDate: d }), /Payment date (is|must)/);
  }
});
test('reservation: check-out on or before check-in, and the 60 night limit', () => {
  no(() => h.addReservation(resv({ CheckOut: '2027-03-10' })), /after check-in/);
  no(() => h.addReservation(resv({ CheckOut: '2027-03-09' })), /after check-in/);
  no(() => h.editReservation(8, resv({ CheckOut: '2027-03-10' })), /after check-in/);
  no(() => h.addReservation(resv({ CheckIn: '2027-01-01', CheckOut: '2027-03-03' })), /at most 60/);
  eq(h.reservation(h.addReservation(resv({ CheckIn: '2027-01-01', CheckOut: '2027-03-02' }))).Nights, 60);
});
test('reservation: leap days, year end and range ends', () => {
  const n = (a, b) => h.reservation(h.addReservation(resv({ CheckIn: a, CheckOut: b }))).Nights;
  eq(n('2028-02-28', '2028-03-01'), 2); eq(n('2028-02-27', '2028-02-28'), 1); eq(n('2027-02-28', '2027-03-01'), 1);
  eq(n('2026-12-31', '2027-01-01'), 1); eq(n('2000-01-01', '2000-01-02'), 1); eq(n('2099-12-30', '2099-12-31'), 1);
});
test('reservation: missing guest or room', () => {
  no(() => h.addReservation(resv({ GuestID: '' })), /Guest is required/); no(() => h.addReservation(resv({ GuestID: 99 })), /guest no longer/);
  no(() => h.addReservation(resv({ RoomNumber: '' })), /Room is required/); no(() => h.addReservation(resv({ RoomNumber: 555 })), /room no longer/);
  no(() => h.addReservation(resv({ GuestID: '1 OR 1=1' })), /whole number/);
});
test('reservation: every overlap shape is refused and every touching shape is allowed', () => {
  h.addReservation(resv()); // 10 to 15 March
  const d = n => '2027-03-' + String(n).padStart(2, '0');
  let clashes = 0;
  for (let a = 6; a <= 18; a++) for (let b = a + 1; b <= 19; b++) {
    const nights = [...Array(b - a)].map((_, i) => a + i), hit = nights.some(x => x >= 10 && x < 15), v = resv({ GuestID: 2, CheckIn: d(a), CheckOut: d(b) });
    eq(h.isFree(103, d(a), d(b)), !hit); eq(h.isFree('103', d(a), d(b), 9), true);
    if (hit) { clashes++; no(() => h.addReservation(v), /Room 103 is already booked from 2027-03-10 to 2027-03-15 \(reservation 9\)/); }
    else h.deleteReservation(h.addReservation(v));
    h.deleteReservation(h.addReservation({ ...v, RoomNumber: 203 })); // another room is never a problem
  }
  assert(clashes > 40);
});
test('reservation: back-to-back stays on both sides', () => {
  h.addReservation(resv()); h.addReservation(resv({ CheckIn: '2027-03-15', CheckOut: '2027-03-16' })); h.addReservation(resv({ CheckIn: '2027-03-09', CheckOut: '2027-03-10' }));
  eq(h.reservations({ from: '2027-03-01' }).length, 3);
});
test('reservation: an edit does not clash with itself but does with others', () => {
  const a = h.addReservation(resv()), b = h.addReservation(resv({ CheckIn: '2027-03-15', CheckOut: '2027-03-20' }));
  h.editReservation(a, resv()); h.editReservation(a, resv({ CheckIn: '2027-03-11', CheckOut: '2027-03-14' })); h.editReservation(a, resv());
  no(() => h.editReservation(a, resv({ CheckOut: '2027-03-16' })), new RegExp('reservation ' + b));
  const c = h.addReservation(resv({ RoomNumber: 203 }));
  no(() => h.editReservation(c, resv()), /already booked/); // move to an occupied room
  h.editReservation(c, resv({ RoomNumber: 301 }));
});
test('reservation: stale ids and blocked deletes', () => {
  for (const id of BAD_IDS) {
    no(() => h.editReservation(id, resv()), /no longer exists/); no(() => h.deleteReservation(id), /no longer exists/);
    no(() => h.addPayment(id, pay(5)), /no longer exists/); no(() => h.deletePayment(id), /no longer exists/);
    eq(h.reservation(id), undefined); eq(h.payments(id), []);
  }
  no(() => h.deleteReservation(2), /2 payments/); no(() => h.deleteReservation(1), /1 payment,/);
});
test('reservation: search and date filters', () => {
  const f = o => ids(h.reservations(o));
  eq(f({ find: 'lopez' }), [1, 6]); eq(f({ find: ' MARIA LOPEZ ' }), [1, 6]); eq(f({ find: '#8' }), [8]); eq(f({ find: '201' }), [3, 6]);
  eq(f({ find: '   ' }).length, 8); eq(f().length, 8); eq(f({ find: '', from: '', to: '' }).length, 8); eq(f({ find: '%' }), []);
  // "from" and "to" mean staying at least one night from that day to that day
  for (let i = 0; i < 32; i++) for (let j = i; j < 32; j += 3) {
    const from = H.addDays('2026-11-28', i), to = H.addDays('2026-11-28', j);
    eq(f({ from, to }), h.dump().RESERVATION.filter(r => r[4] > from && r[3] <= to).sort((a, b) => a[3] < b[3] ? -1 : 1).map(r => r[0]));
  }
  eq(f({ find: 'lopez', from: '2026-12-10' }), [6]);
});

test('reservation: separate room, number, guest and guest id filters', () => {
  const f = o => ids(h.reservations(o));
  eq(f({ room: '201' }), [3, 6]); eq(f({ room: ' 201 ' }), [3, 6]); eq(f({ room: 20 }), []); eq(f({ id: '1' }), [1]); eq(f({ id: 8 }), [8]);
  eq(f({ guest: ' maria   LOPEZ ' }), [1, 6]); eq(f({ guestId: '2' }), [2, 8]); eq(f({ guest: '101' }), []);
  for (const bad of ['abc', '1 OR 1=1', "'", '-1', '0', '1.5']) { eq(f({ room: bad }), []); eq(f({ id: bad }), []); }
  eq(f({ guestId: 'abc' }), []); eq(f({ guest: '%' }), []);
  for (const blank of ['', '  ', null, undefined]) eq(f({ room: blank, id: blank, guest: blank }).length, 8);
  eq(f({ guest: 'lopez', room: '201', from: '2026-12-10', to: '2026-12-31', id: 6, guestId: 1 }), [6]); eq(f({ guest: 'lopez', room: '102' }), []);
  h.editGuest(1, guest({ FirstName: 'Élodie' })); eq(f({ guest: 'ÉLODIE' }), [1, 6]);
});

/* ---------- payments ---------- */
test('payment: pay in parts, refuse too much, finish exactly with cents', () => {
  h.saveType(4, { TypeName: 'Economy', PricePerNight: '33.33' });
  const id = h.addReservation(resv({ CheckOut: '2027-03-13' })); // 99.99
  no(() => h.addPayment(id, pay('100')), /more than the 99\.99 still owed/);
  h.addPayment(id, pay('0.10')); h.addPayment(String(id), pay('0.20')); h.addPayment(id, pay(33.33));
  eq(h.reservation(id).Balance, 66.36);
  no(() => h.addPayment(id, pay('66.37')), /66\.36 still owed/);
  const last = h.addPayment(id, pay('66.36', '2027-03-01'));
  eq([h.reservation(id).Paid, h.reservation(id).Balance], [99.99, 0]);
  no(() => h.addPayment(id, pay('0.01')), /already paid in full/);
  eq(h.payments(id).map(p => p.Amount), [66.36, 0.1, 0.2, 33.33]); // by date, then id
  h.deletePayment(String(last)); eq(h.reservation(id).Balance, 66.36);
  no(() => h.deletePayment(last), /no longer exists/);
});
test('payment: every cent split pays off to exactly 0, never -0', () => {
  h.saveType(4, { TypeName: 'Economy', PricePerNight: '0.01' });
  const id = h.addReservation(resv({ CheckOut: '2027-04-14' })); // 35 nights = 0.35
  for (let a = 1; a < 35; a++) {
    const x = h.addPayment(id, pay((a / 100).toFixed(2))), y = h.addPayment(id, pay(((35 - a) / 100).toFixed(2)));
    assert(Object.is(h.reservation(id).Balance, 0), 'split ' + a); eq(h.reservation(id).Paid, 0.35);
    h.editReservation(id, resv({ CheckOut: '2027-04-14', GuestID: 2 })); // a paid booking can still be saved
    h.deletePayment(x); h.deletePayment(y);
  }
});
test('payment: a stay or room change cannot drop the total below what was paid', () => {
  const id = h.addReservation(resv({ RoomNumber: 203, CheckOut: '2027-03-13' })); // 660
  h.addPayment(id, pay(400));
  no(() => h.editReservation(id, resv({ RoomNumber: 203, CheckOut: '2027-03-11' })), /already paid 400\.00, more than the new total of 220\.00/);
  no(() => h.editReservation(id, resv({ RoomNumber: 103, CheckOut: '2027-03-13' })), /new total of 270\.00/); // cheaper room
  h.editReservation(id, resv({ RoomNumber: 203, CheckOut: '2027-03-12' })); eq(h.reservation(id).Balance, 40);
});
test('price or type change below what was paid: allowed, shown as a negative balance, never hidden', () => {
  h.saveType(1, { TypeName: 'Standard', PricePerNight: 100 });
  eq([h.reservation(1).Total, h.reservation(1).Balance], [300, -60]);
  no(() => h.addPayment(1, pay(1)), /already paid in full/);
  h.saveType(1, { TypeName: 'Standard', PricePerNight: 120 }); eq(h.reservation(1).Balance, 0);
  h.editRoom(101, { RoomNumber: 101, TypeID: 4, Floor: 1 }); eq(h.reservation(1).Balance, -90);
  h.editRoom(101, { RoomNumber: 101, TypeID: 3, Floor: 1 }); eq(h.reservation(1).Balance, 540);
  h.addPayment(1, pay(540)); eq(h.reservation(1).Balance, 0);
});

test('regression: 11 nights at 0.03 paid in full leaves 0, not -0', () => {
  h.saveType(4, { TypeName: 'Economy', PricePerNight: '0.03' });
  const id = h.addReservation(resv({ CheckOut: '2027-03-21' })); h.addPayment(id, pay('0.33'));
  assert(Object.is(h.reservation(id).Balance, 0));
});

/* ---------- reports against independent calculations ---------- */
function checkReports(d) {
  const x = d.dump(), G = new Map(x.GUEST.map(g => [g[0], g])), T = new Map(x.ROOM_TYPE.map(t => [t[0], t])), R = new Map(x.ROOM.map(r => [r[0], r]));
  const by = (a, b) => a < b ? -1 : a > b ? 1 : 0, sort = a => a.map(v => JSON.stringify(v)).sort();
  const ordered = (a, k) => a.forEach((r, i) => i && assert(by(a[i - 1][k], r[k]) <= 0, 'order by ' + k));
  for (const last of new Set(x.GUEST.map(g => g[2]))) {
    const got = d.reportStays(last), same = s => s.replace(/[A-Z]/g, c => c.toLowerCase());
    ordered(got, 'CheckIn');
    eq(sort(got.map(r => Object.values(r))), sort(x.RESERVATION.filter(r => same(G.get(r[1])[2]) === same(last)).map(r => [G.get(r[1])[1], G.get(r[1])[2], r[2], r[3], r[4]])));
  }
  for (const [a, b] of [['2026-12-01', '2026-12-15'], ['2026-12-03', '2026-12-03'], ['2027-01-01', '2027-02-10'], ['2026-12-15', '2026-12-01']]) {
    const got = d.reportBetween(a, b); ordered(got, 'CheckIn');
    eq(sort(got.map(r => Object.values(r))), sort(x.RESERVATION.filter(r => r[3] >= a && r[3] <= b).map(r => [r[0], G.get(r[1])[2], r[2], r[3], r[4]])));
  }
  const sum = new Map();
  for (const p of x.PAYMENT) { const t = R.get(x.RESERVATION.find(r => r[0] === p[1])[2])[1]; sum.set(t, (sum.get(t) || 0) + toC(p[2])); }
  const rev = d.reportRevenue();
  eq(sort(rev.map(r => [r.TypeName, r.TotalRevenue])), sort([...sum].map(([t, c]) => [T.get(t)[1], c / 100])));
  rev.forEach((r, i) => i && assert(rev[i - 1].TotalRevenue >= r.TotalRevenue));
  for (const n of ['2026-12-03', '2026-12-04', '2026-12-20', '2026-12-22', '2027-01-15', '2027-02-01']) {
    const taken = new Set(x.RESERVATION.filter(r => r[3] <= n && n < r[4]).map(r => r[2]));
    eq(d.reportFree(n).map(r => Object.values(r)), x.ROOM.filter(r => !taken.has(r[0])).sort((a, b) => a[0] - b[0]).map(r => [r[0], T.get(r[1])[1], T.get(r[1])[2]]));
  }
}
test('reports: sample answers worked out by hand', () => {
  eq(h.reportStays('Lopez').map(r => [r.RoomNumber, r.CheckIn]), [[101, '2026-12-01'], [201, '2026-12-20']]);
  eq(h.reportStays('lopez').length, 2); eq(h.reportStays('Nobody'), []); eq(h.reportStays("' OR '1'='1"), []);
  eq(ids(h.reportBetween('2026-12-01', '2026-12-15')), [1, 2, 3, 7, 4, 5]);
  eq(h.reportRevenue(), [{ TypeName: 'Suite', TotalRevenue: 1500 }, { TypeName: 'Deluxe', TotalRevenue: 1260 }, { TypeName: 'Standard', TotalRevenue: 840 }]);
  eq(rooms(h.reportFree('2026-12-03')), [103, 202, 203, 301, 302]);
  eq(rooms(h.reportFree('2026-12-04')), [101, 103, 202, 203, 301, 302]); // 101 leaves that day
  checkReports(h);
});
test('regression: revenue is exact to the cent', () => {
  const id = h.addReservation(resv()); h.addPayment(id, pay('0.10')); h.addPayment(id, pay('0.20'));
  eq(h.reportRevenue().pop(), { TypeName: 'Economy', TotalRevenue: 0.3 });
});

/* ---------- log, reset, dump, reopen ---------- */
test('onRun reports label, row count and SQL with the values filled in; failures are not logged', () => {
  const log = []; h.onRun(x => log.push(x));
  h.guests("o'x?"); h.addGuest(guest({ FirstName: "O'N?", LastName: '$&' }));
  eq([log[0].write, log[0].rows, log[1].write, log[1].rows, log.length], [false, 0, true, 1, 2]);
  assert(log[0].sql.includes("'o''x?'")); assert(log[1].sql.endsWith("VALUES ('O''N?', '$&', NULL, 'ann@example.com')"));
  assert.throws(() => h.addGuest(guest())); eq(log.length, 2);
  h.deletePayment(1); eq(log.pop().label, 'Remove payment');
});
test('reset brings back the sample data and working ids', () => {
  const first = snap(); let runs = 0;
  h.addGuest(guest()); h.deletePayment(1); h.saveType(1, { TypeName: 'Z', PricePerNight: 1 }); h.reset();
  eq(snap(), first); h.onRun(() => runs++); h.reset(); h.guests('É'); eq(runs, 1);
  eq(h.addGuest(guest()), 7); no(() => h.deleteGuest(1), /foreign key/);
});
test('dump survives JSON and reopening, and rules still hold', () => {
  h.addGuest(guest({ FirstName: "Zoë 李 '\"<b>", Phone: '6045550199' })); h.saveType(4, { TypeName: 'Économie', PricePerNight: '33.33' });
  h.saveType(1, { TypeName: 'Standard', PricePerNight: '1.10' }); // leaves overpaid bookings, still a valid save
  h.editRoom(101, { RoomNumber: 9, TypeID: 1, Floor: 1 }); h.addPayment(h.addReservation(resv()), pay('0.07'));
  const d = H.open(SQL, JSON.parse(snap()));
  eq(snap(d), snap()); eq(d.reservations(), h.reservations()); eq(d.guests(), h.guests()); checkReports(d);
  no(() => d.addGuest(guest()), /already uses/, d); no(() => d.deleteRoom(9), /foreign key/, d); no(() => d.addReservation(resv()), /already booked/, d);
  eq(d.addGuest(guest({ Email: 'new@x.ca' })), 8);
  d.reset(); eq(d.guests().length, 6);
});
test('an emptied database reopens empty, not as the sample', () => {
  const e = H.open(SQL, { GUEST: [], ROOM_TYPE: [], ROOM: [], RESERVATION: [], PAYMENT: [] });
  eq([e.guests(), e.types(), e.rooms(), e.reservations(), e.reportRevenue(), e.reportFree('2026-12-03')], [[], [], [], [], [], []]);
  eq(e.addGuest(guest()), 1);
});
test('two open databases do not share data', () => {
  const d = H.open(SQL); d.addGuest(guest()); eq(h.guests().length, 6);
});
test('a damaged save falls back to the sample data', () => {
  const sample = snap(), put = (t, i, j, v) => { const d = h.dump(); d[t][i][j] = v; return d; }, bad = {
    null: null, text: 'garbage', number: 5, 'empty object': {}, array: [1, 2], 'null table': { ...h.dump(), GUEST: null }, 'missing table': (() => { const d = h.dump(); delete d.PAYMENT; return d; })(),
    'short row': (() => { const d = h.dump(); d.GUEST[0] = [1]; return d; })(), 'long row': (() => { const d = h.dump(); d.GUEST[0].push(1); return d; })(),
    'orphan room': (() => { const d = h.dump(); d.ROOM_TYPE = []; return d; })(), 'orphan payment': put('PAYMENT', 0, 1, 99),
    'duplicate id': put('GUEST', 1, 0, 1), 'duplicate email': put('GUEST', 1, 4, 'MARIA.lopez@example.com'), 'dates swapped': put('RESERVATION', 0, 4, '2026-11-01'),
    // regression: the next ones load without a database error, and used to be accepted
    'price as text': put('ROOM_TYPE', 0, 2, 'abc'), 'negative price': put('ROOM_TYPE', 0, 2, -1), 'date as text': put('RESERVATION', 0, 4, 'zzz'), 'impossible date': put('RESERVATION', 7, 4, '2027-02-30'),
    'two bookings on one night': put('RESERVATION', 1, 2, 101), 'negative payment': put('PAYMENT', 0, 2, -5), 'bad payment date': put('PAYMENT', 0, 3, ''), 'floor as text': put('ROOM', 0, 2, 'x'),
    'blank name': put('GUEST', 0, 1, ' '), 'bad email': put('GUEST', 0, 4, 'x'), 'bad phone': put('GUEST', 0, 3, '12')
  };
  for (const k in bad) { const d = H.open(SQL, bad[k]); eq(snap(d), sample, k); no(() => d.deleteGuest(1), /foreign key/, d); }
});

/* ---------- random operations ---------- */
test('4000 random operations keep every rule', () => {
  let s = 20261224; const rnd = n => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return Math.floor(s / 4294967296 * n); };
  const pick = a => a.length ? a[rnd(a.length)] : 999, day = () => H.addDays('2026-12-28', rnd(60)), cash = () => (rnd(30000) / 100).toFixed(2);
  const done = {}, refused = {}; let neg = new Map();
  const book = x => { const ci = day(); return { GuestID: rnd(20) ? pick(x.GUEST)[0] : 999, RoomNumber: rnd(20) ? pick(x.ROOM)[0] : 998, CheckIn: ci, CheckOut: H.addDays(ci, rnd(9) - 1) }; };
  const G = i => ({ FirstName: pick(['Élodie', "O'Neil", '李', 'Bob', '']), LastName: pick(['Ng', 'ng', '<i>', 'Smith']), Phone: pick(['', '6045550123', '12']), Email: `u${i % 90}@X.ca` });
  // Would the booking be accepted? Worked out night by night, apart from db.js.
  const allowed = (x, v, id) => {
    const rm = x.ROOM.find(r => r[0] === v.RoomNumber);
    if (!rm || !x.GUEST.some(g => g[0] === v.GuestID) || v.CheckOut <= v.CheckIn || (id && !x.RESERVATION.some(r => r[0] === id))) return false;
    for (let d = v.CheckIn; d < v.CheckOut; d = H.addDays(d, 1)) if (x.RESERVATION.some(r => r[0] !== id && r[2] === v.RoomNumber && r[3] <= d && d < r[4])) return false;
    const paid = x.PAYMENT.filter(p => id && p[1] === id).reduce((a, p) => a + toC(p[2]), 0);
    return paid <= nightsOf(v.CheckIn, v.CheckOut) * toC(x.ROOM_TYPE.find(t => t[0] === rm[1])[2]);
  };
  const balance = (x, r) => nightsOf(r[3], r[4]) * toC(x.ROOM_TYPE.find(t => t[0] === x.ROOM.find(m => m[0] === r[2])[1])[2]) - x.PAYMENT.filter(p => p[1] === r[0]).reduce((a, p) => a + toC(p[2]), 0);
  const ops = {
    addGuest: (x, i) => () => h.addGuest(G(i)), editGuest: (x, i) => () => h.editGuest(pick(x.GUEST)[0], G(i)), deleteGuest: x => () => h.deleteGuest(pick(x.GUEST)[0]),
    addType: () => () => h.saveType(null, { TypeName: 'T' + rnd(12), PricePerNight: cash() }), editType: x => () => h.saveType(pick(x.ROOM_TYPE)[0], { TypeName: 'T' + rnd(12), PricePerNight: cash() }), deleteType: x => () => h.deleteType(pick(x.ROOM_TYPE)[0]),
    addRoom: x => () => h.addRoom({ RoomNumber: 100 + rnd(25), TypeID: pick(x.ROOM_TYPE)[0], Floor: rnd(5) }), editRoom: x => () => h.editRoom(pick(x.ROOM)[0], { RoomNumber: 100 + rnd(25), TypeID: pick(x.ROOM_TYPE)[0], Floor: 1 + rnd(5) }), deleteRoom: x => () => h.deleteRoom(pick(x.ROOM)[0]),
    addResv: x => { const v = book(x); return [() => h.addReservation(v), allowed(x, v)]; }, addResv2: x => ops.addResv(x), editResv: x => { const id = pick(x.RESERVATION)[0], v = book(x); return [() => h.editReservation(id, v), allowed(x, v, id)]; },
    deleteResv: x => { const id = pick(x.RESERVATION)[0]; return [() => h.deleteReservation(id), id !== undefined && !x.PAYMENT.some(p => p[1] === id)]; },
    addPay: x => { const r = pick(x.RESERVATION), owed = Array.isArray(r) ? balance(x, r) : 0, c = rnd(3) ? 1 + rnd(20000) : Math.max(1, owed + rnd(2)); return [() => h.addPayment(r[0], pay((c / 100).toFixed(2))), c <= owed]; },
    deletePay: x => () => h.deletePayment(pick(x.PAYMENT)[0])
  };
  const names = Object.keys(ops);
  for (let i = 0; i < 4000; i++) {
    const x = h.dump(), before = JSON.stringify(x), name = pick(names), op = ops[name](x, i), [run, expected] = Array.isArray(op) ? op : [op]; let ok = true;
    try { run(); } catch (e) { ok = false; assert.match(e.message, /required|exists|blocks|already|must|owed|paid|10 digits/, 'unfriendly message: ' + e.message); }
    (ok ? done : refused)[name] = ((ok ? done : refused)[name] || 0) + 1;
    if (expected !== undefined) eq(ok, expected, `step ${i}: ${name} should ${expected ? 'work' : 'be refused'}`);
    const y = h.dump(); if (!ok) eq(JSON.stringify(y), before, 'refused but changed: ' + name);
    // no orphan rows
    const has = (t, id) => y[t].some(r => r[0] === id);
    assert(y.ROOM.every(r => has('ROOM_TYPE', r[1])) && y.RESERVATION.every(r => has('GUEST', r[1]) && has('ROOM', r[2])) && y.PAYMENT.every(p => has('RESERVATION', p[1])), 'orphan row');
    // no overlapping bookings: no room holds two bookings on one night
    const last = {}; for (const r of [...y.RESERVATION].sort((a, b) => a[3] < b[3] ? -1 : 1)) { assert(r[4] > r[3] && !(last[r[2]] > r[3]), 'overlap after ' + name); last[r[2]] = r[4]; }
    // balances agree with whole-cent arithmetic; only a price or room type change may push one below zero
    const now = new Map();
    for (const r of h.reservations()) { const b = balance(y, y.RESERVATION.find(q => q[0] === r.ReservationID)); eq(toC(r.Balance), b); if (b < 0) { now.set(r.ReservationID, b); assert(name === 'editType' || name === 'editRoom' || neg.get(r.ReservationID) <= b, 'negative balance from ' + name); } }
    neg = now;
    if (i % 100 === 99) checkReports(h);
    if (i % 200 === 199) { const d = H.open(SQL, JSON.parse(JSON.stringify(y))); eq(snap(d), JSON.stringify(y)); eq(d.reservations(), h.reservations()); if (i % 1000 === 999) h = d; }
  }
  for (const n of names) assert(done[n] > 5 && refused[n] > 0, `${n} was not exercised both ways: ${done[n]} / ${refused[n]}`);
});

/* ---------- run ---------- */
(async () => {
  let pass = 0, failed = 0;
  for (const [name, fn] of list) {
    SQL = await initSqlJs(); // new memory for each test: open databases are never closed
    try { h = H.open(SQL); fn(); pass++; console.log('ok    ' + name); } catch (e) { failed++; console.log('FAIL  ' + name + '\n      ' + String(e.stack || e).split('\n').slice(0, 14).join('\n      ')); }
  }
  console.log(`\n${pass} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
