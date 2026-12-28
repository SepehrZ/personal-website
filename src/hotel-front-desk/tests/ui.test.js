/* Clicks through every form in a real browser.
   Run "npm start" in the main folder, then in a second terminal: node src/hotel-front-desk/tests/ui.test.js
   Needs Playwright: npm install --no-save playwright && npx playwright install chromium */
'use strict';
const { chromium } = require('playwright');
const URL = 'http://localhost:' + (process.env.PORT || 8000) + '/hotel-front-desk/';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
let ok = 0, bad = 0;

function t(name, cond, info = '') {
  if (cond) ok++;
  else { bad++; console.log('FAIL', name, info); }
}

async function run(b, width, height, hasTouch) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch });
  const g = await c.newPage();
  const errs = [];
  g.on('pageerror', e => errs.push(String(e)));

  /* ---------- helpers ---------- */
  const wait = ms => g.waitForTimeout(ms);
  const click = s => g.click(s);
  const T = s => g.innerText(s);
  const count = s => g.locator(s).count();
  const value = s => g.inputValue(s);
  const has = async (s, ...parts) => { const x = await T(s); return parts.every(p => x.includes(p)); };
  const go = async v => { await click(`nav a[href="#${v}"]`); await wait(40); };
  const save = async () => { await click('#f button[type=submit]'); await wait(30); };
  const opened = () => g.evaluate(() => document.getElementById('dlg').open);
  const fill = async o => {
    for (const [id, v] of Object.entries(o)) {
      const tag = await g.evaluate(i => document.getElementById(i).tagName, id);
      if (tag === 'SELECT') await g.selectOption('#' + id, String(v));
      else await g.fill('#' + id, String(v));
    }
  };
  const rejects = async (name, part, o) => {
    await fill(o); await save();
    const e = await opened() ? await T('#err') : '';
    t(name, await opened() && e.includes(part), e);
  };
  const del = async () => { await click('#del'); await click('#del'); await wait(30); };
  const close = async () => { if (await opened()) await click('#cancel'); };
  const change = async (s, v) => { await g.fill(s, v); await g.dispatchEvent(s, 'change'); };
  const search = async (s, v) => { await g.fill(s, v); await wait(260); };
  const rows = () => count('tbody tr');
  const loaded = () => g.waitForSelector('#load', { state: 'detached' });

  await g.goto(URL); await loaded();

  /* ---------- guests ---------- */
  await go('guests'); await click('[data-new=guest]'); await save();
  t('empty guest', await opened() && await has('#err', 'required'));
  await rejects('spaces only', 'First name is required', { FirstName: '   ', LastName: 'B', Email: 'a@b.co' });
  await rejects('bad email', 'Email must', { FirstName: 'Zoë', Email: 'nope' });
  await rejects('duplicate email any case', 'already uses', { Email: 'MARIA.lopez@example.com' });
  await rejects('bad phone', '10 digits', { Email: 'zoe@b.co', Phone: '123' });
  await fill({ FirstName: '<img src=x onerror=alert(1)>'.slice(0, 25), LastName: 'O\'Brien"&', Phone: '(604) 555 0199' }); await save();
  t('guest added', !await opened() && await has('main', 'O\'Brien"&', '604-555-0199'));
  t('no html injected', await count('main img') === 0);
  await search('#gfind', "o'brien");
  t('guest search', await rows() === 1);
  t('search keeps focus', await g.evaluate(() => document.activeElement.id) === 'gfind');
  await search('#gfind', '%'); t('wildcard is plain text', await has('main', 'No guests'));
  await search('#gfind', ''); t('search cleared', await rows() === 7);
  await click('text=James Chen'); t('guest stays listed', await count('.pays tbody tr') === 2);
  await del(); t('guest delete blocked by FK', await opened() && await has('#err', 'foreign key'));
  const seen = [];
  for (let i = 0; i < 7; i++) { await click('[data-step="1"]'); seen.push(await value('#Email')); }
  t('next guest visits all and loops', new Set(seen).size === 7 && seen[6] === 'james.chen@example.com', seen);
  await click('[data-step="-1"]'); await click('[data-step="1"]');
  t('previous then next', await value('#Email') === 'james.chen@example.com');
  await fill({ FirstName: 'Jim' }); await save(); t('guest edited', await has('main', 'Jim Chen'));
  await click("text=O'Brien"); await click('#del'); t('delete asks first', await opened());
  await click('#del'); await wait(30); t('guest deleted', !await has('main', "O'Brien"));

  /* ---------- rooms and room types ---------- */
  await go('rooms'); await click('[data-new=room]'); await save(); t('empty room', await has('#err', 'required'));
  await rejects('duplicate room', 'already exists', { RoomNumber: '101', Floor: '1' });
  await rejects('letters in room', 'whole number', { RoomNumber: '10a' });
  await rejects('zero floor', 'whole number', { RoomNumber: '401', Floor: '0' });
  await rejects('decimal floor', 'whole number', { Floor: '1.' });
  await fill({ Floor: '4' }); await save(); t('room added', await count('[data-edit=room][data-id="401"]') === 1);
  await click('[data-edit=room][data-id="401"]'); await del(); t('room deleted', await count('[data-edit=room][data-id="401"]') === 0);
  await click('[data-edit=room][data-id="101"]'); await del(); t('room delete blocked', await has('#err', 'foreign key'));
  await fill({ RoomNumber: '110' }); await save(); await go('reservations');
  t('renumber cascades', await has('main', '110 Standard') && !await has('main', '101 '));
  await go('rooms'); await click('[data-edit=room][data-id="110"]'); await fill({ RoomNumber: '101' }); await save();
  await click('[data-new=type]');
  await rejects('type needs price', 'required', { TypeName: 'Loft' });
  await rejects('negative price', 'positive', { PricePerNight: '-5' });
  await rejects('3 decimals', '2 decimals', { PricePerNight: '1.234' });
  await rejects('zero price', 'more than 0', { PricePerNight: '0' });
  await rejects('duplicate type', 'already exists', { TypeName: 'suite', PricePerNight: '10' });
  await fill({ TypeName: 'Loft', PricePerNight: '99.99' }); await save(); t('type added', await has('main', '$99.99'));
  await click('text=Loft'); await del(); t('type deleted', !await has('main', 'Loft'));
  await click('[data-edit=type][data-id="3"]'); await del(); t('type delete blocked', await has('#err', 'foreign key')); await close();

  /* ---------- reservations ---------- */
  await go('reservations'); await click('[data-new=reservation]'); await save(); t('guest needed', await has('#err', 'Guest is required'));
  await fill({ GuestID: '4', CheckIn: '2026-12-24', CheckOut: '2026-12-26' }); await fill({ RoomNumber: '302' });
  t('taken shown', await has('#hint', 'taken') && await has('#RoomNumber', '(taken)'));
  await save(); t('double booking blocked', await has('#err', 'already booked'));
  await fill({ RoomNumber: '301' }); t('price and total', await T('#price') === '$300.00' && await T('#total') === '$600.00');
  await fill({ CheckOut: '2026-12-24' }); await save(); t('same-day blocked', await has('#err', 'after check-in'));
  await fill({ CheckIn: '2026-12-28' }); t('check-out follows check-in', await value('#CheckOut') === '2026-12-29');
  await click('#clear'); t('clear form', await value('#GuestID') === '' && await value('#CheckIn') === '2026-12-20');
  await fill({ GuestID: '4', CheckIn: '2026-12-27', CheckOut: '2026-12-29', RoomNumber: '302' }); await save();
  t('back-to-back allowed', !await opened() && await has('main', '#9'));
  await click('[data-edit=reservation][data-id="9"]'); await rejects('edit into clash', 'already booked', { CheckIn: '2026-12-26' });
  await fill({ CheckIn: '2026-12-27', CheckOut: '2026-12-30' }); await save(); t('extend own stay', !await opened() && await has('main', '$900.00'));
  await click('[data-edit=reservation][data-id="9"]');
  await fill({ Amount: '1000' }); await click('#pf button'); t('overpay blocked', await has('#perr', 'more than'));
  await fill({ Amount: 'abc' }); await click('#pf button'); t('letters in amount', await has('#perr', 'positive'));
  await fill({ Amount: '300.50' }); await click('#pf button'); t('part payment', await has('#pays', '$599.50 owing'));
  await click('#pf button'); t('paid off exactly', await count('#pf') === 0 && await has('#pays', 'Paid'));
  await del(); t('delete with payments blocked', await has('#err', 'foreign key'));
  await rejects('shorten below paid', 'already paid', { CheckOut: '2026-12-28' });
  for (let i = 0; i < 4; i++) await g.locator('[data-pay]').first().click(); // two payments, and each asks once
  t('payments removed', await count('[data-pay]') === 0);
  await del(); t('reservation deleted', !await opened() && !await has('main', '#9'));
  await search('#guest', 'lopez'); t('find by guest', await rows() === 2); await click('[data-clear]');
  await search('#room', '201'); t('find by room', await rows() === 2); await click('[data-clear]');
  await search('#id', '5'); t('find by id', await rows() === 1);
  await search('#id', 'x'); t('find nothing', await has('main', 'No reservations')); await click('[data-clear]');
  await change('#from', '2026-12-20'); t('find from date', await rows() === 2, await rows());
  await click('[data-clear]'); t('clear search', await rows() === 8);

  /* ---------- front desk calendar ---------- */
  await go('desk'); t('desk bars', await count('.bar') === 3);
  // every stay must cover exactly its own nights, box edge to box edge
  const misfits = () => g.evaluate(() => {
    const days = [...document.querySelectorAll('.days span')].map(e => e.getBoundingClientRect()), out = [];
    for (const b of document.querySelectorAll('.bar')) {
      const m = b.title.match(/, (\S+ \S+ \S+) to (.+)$/);
      const nights = Math.round((Date.parse(m[2] + ' UTC') - Date.parse(m[1] + ' UTC')) / 864e5);
      const r = b.getBoundingClientRect(), cut = / c[lr]/.test(b.className);
      const L = days.findIndex(x => Math.abs(x.left - r.left) < 4), R = days.findIndex(x => Math.abs(x.right - r.right) < 4);
      if (L < 0 || R < 0 || (!cut && R - L + 1 !== nights)) out.push([b.title, L, R, nights]);
    }
    return out;
  });
  let off = await misfits(); t('stays fill their boxes, 2 weeks', off.length === 0, off);
  t('check-out day is free', await count('button.cell[data-room="201"][data-date="2026-12-22"]') === 1 && await count('button.cell[data-room="201"][data-date="2026-12-21"]') === 0);
  await click('[data-view=month]'); off = await misfits(); t('stays fill their boxes, month', off.length === 0, off); await click('[data-view=week]');
  await click('[data-move="-7"]'); await click('[data-move="-7"]'); t('earlier weeks', await count('.bar') >= 5); await click('[data-move="0"]');
  await click('.cell[data-room="103"][data-date="2026-12-22"]');
  t('tap a day', await value('#RoomNumber') === '103' && await value('#CheckIn') === '2026-12-22');
  await fill({ GuestID: '6' }); await save(); t('booked from board', await count('.bar') === 4);
  await change('#today', '2026-12-01'); t('desk date', await has('main', 'December 1'));

  // the month view against JavaScript's own calendar
  await change('#today', '2026-12-20'); await click('[data-view=month]');
  const wrong = [];
  for (let i = 0, y = 2026, m = 11; i < 40; i++) {
    const length = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), first = 'SMTWTFS'[new Date(Date.UTC(y, m, 1)).getUTCDay()];
    const right = await count('.days span') === length && await has('.pager h2', `${MONTHS[m]} ${y}`, `${length} days`) && (await g.locator('.days span').first().innerText())[0] === first;
    if (!right) wrong.push([y, m + 1]);
    await click('[data-move="7"]');
    if (++m > 11) { m = 0; y++; }
  }
  t('40 months match a real calendar', wrong.length === 0, wrong);
  await click('[data-move="0"]'); t('back to today', await has('.pager h2', 'December 2026'));
  t('month shows all bookings', await count('.bar') === 9, await count('.bar'));
  const bars = await g.evaluate(() => [...document.querySelectorAll('.br')].map(b => {
    const w = b.querySelector('.track').offsetWidth;
    return [b.querySelector('.cell').dataset.room, [...b.querySelectorAll('.bar')].map(x => [(x.offsetLeft - 2) / w * 31, (x.offsetWidth + 4) / w * 31])];
  }));
  const initials = await g.locator('.bar.one').allInnerTexts();
  t('one-night stay shows initials in month view', initials.length >= 1 && initials.every(x => x.length === 2));
  t('bars sit on the right days', bars.some(([room, x]) => room === '301' && x.length && Math.abs(x[0][0] - 14) < .1 && Math.abs(x[0][1] - 5) < .1), bars);
  await click('[data-view=week]'); t('two weeks', await count('.days span') === 14);

  /* ---------- reports ---------- */
  await go('reports'); t('revenue report', await has('main', '$1,500.00', '$1,260.00', '$840.00'));
  await change('#ra', '2026-12-20'); t('reversed dates', await has('main', 'after the second'));
  await g.selectOption('#last', 'Khan'); t('stay history', await has('main', 'Aisha Khan'));

  /* ---------- refresh, SQL log, reset ---------- */
  await g.reload(); await loaded(); await go('reservations'); t('refresh starts fresh', await rows() === 8 && !await has('main', '#10'));
  await click('#log summary'); t('sql log', await has('#logs', 'FROM RESERVATION')); await click('#log summary');
  await go('database'); t('er diagram loads', await g.evaluate(() => document.querySelector('.er img').naturalWidth) > 1000);
  await click('#reset'); await click('#reset'); await go('reservations'); t('reset', await rows() === 8 && await has('main', 'James'));
  await g.evaluate(() => localStorage.setItem('hotelFrontDesk1', '{"GUEST":5'));
  await g.reload(); await loaded(); t('damaged save recovers', await rows() === 8);
  for (const v of ['desk', 'reservations', 'guests', 'rooms', 'reports', 'database']) {
    await go(v); t(`no sideways scroll ${v} ${width}`, await g.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const small = await g.evaluate(() => [...document.querySelectorAll('nav a,.btn')].filter(e => e.offsetHeight < 40).length);
  t('tap targets', small === 0, small);
  t('no script errors', errs.length === 0, errs);
  await c.close();
}

(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  await run(b, 1280, 900, false);
  await run(b, 360, 740, true);
  await b.close();
  console.log(`${ok} passed, ${bad} failed`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
