/* Hotel front desk, the screens. All data goes through db.js. */
(async function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Styles are set here, not written in the HTML, so the page also works on sites that block inline styles.
  const paint = el => el.querySelectorAll('[data-css]').forEach(x => { x.style.cssText = x.dataset.css; });
  const { addDays, nights, dayNo, monthStart, addMonths, daysInMonth } = HotelDB;
  const TODAY = '2026-12-20'; // the project's sample bookings are in December 2026, so the desk opens on that date
  const cad = n => '$' + Number(n).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt = (s, o) => new Date(s + 'T00:00:00Z').toLocaleDateString('en-CA', { timeZone: 'UTC', ...o });
  const day = s => fmt(s, { month: 'short', day: 'numeric', year: 'numeric' });
  const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s) && s >= '2000-01-01' && s <= '2099-12-31';
  const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ---------- start ---------- */
  // Every visit starts with the sample data. Changes live in memory only; what an older version saved is deleted.
  let db;
  try { localStorage.removeItem('hotelFrontDesk1'); } catch (e) { /* storage blocked */ }
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  try {
    db = HotelDB.open(await initSqlJs(), null);
  } catch (e) {
    $('load').textContent = 'The database could not start in this browser. Try reloading the page.';
    return;
  }

  const ui = { today: TODAY, start: addDays(TODAY, -5), month: false, room: '', id: '', guest: '', from: '', to: '', gfind: '', last: 'Lopez', a: '2026-12-01', b: '2026-12-15', night: '2026-12-03' };

  /* ---------- SQL log: what this screen ran, plus the last change ---------- */
  let log = [], lastWrite = null;
  db.onRun(x => { if (x.write) lastWrite = x; else log.push(x); });
  function drawLog() {
    const list = (lastWrite ? [{ ...lastWrite, label: 'Last change: ' + lastWrite.label }] : []).concat(log);
    $('logs').innerHTML = list.map(x => `<h3>${esc(x.label)} (${many(x.rows, 'row')})</h3><pre tabindex="0">${esc(x.sql)};</pre>`).join('') || '<p>This screen shows the design, so it runs no queries.</p>';
  }

  let toastTimer;
  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ---------- screens ---------- */
  const head = (title, sub, btn = '') => `<div class="head"><div><h1 data-type>${title}</h1><p class="soft">${sub}</p></div>${btn}</div>`;
  const add = (what, label) => `<button class="btn go" data-new="${what}">${label}</button>`;
  const owing = r => r.Balance > 0 ? `<span class="due">${cad(r.Balance)} owing</span>` : r.Balance < 0 ? `<span class="due">${cad(-r.Balance)} overpaid</span>` : '<span class="paid">Paid</span>';
  const tbl = (cols, rows) => `<table${cols.length > 4 || cols.includes('Email') ? ' class="stack"' : ''}><thead><tr>${cols.map(c => `<th scope="col"${c[0] === '>' ? ' class="r"' : ''}>${c.replace('>', '')}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => `<td data-l="${cols[i].replace('>', '')}"${cols[i][0] === '>' ? ' class="r"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const empty = m => `<p class="empty">${m}</p>`;

  const views = {
    desk() {
      const t = ui.today, M = ui.month, s = M ? monthStart(ui.start) : ui.start, N = M ? daysInMonth(s) : 14, end = addDays(s, N - 1);
      const rooms = db.rooms(), all = db.reservations(), days = [...Array(N)].map((_, i) => addDays(s, i));
      const cls = d => (d === t ? ' now' : '') + ([0, 6].includes(new Date(d + 'T00:00:00Z').getUTCDay()) ? ' we' : '') + (d.endsWith('-01') && d !== s ? ' first' : '');
      const inHouse = all.filter(r => r.CheckIn <= t && r.CheckOut > t);
      const n = [[all.filter(r => r.CheckIn === t).length, 'arriving'], [all.filter(r => r.CheckOut === t).length, 'leaving'],
        [`${inHouse.length} of ${rooms.length}`, 'rooms taken tonight'], [cad(all.reduce((a, r) => a + Math.max(0, r.Balance), 0)), 'owing on all reservations']];
      // One box is one night: a stay fills the boxes from check-in to the night before check-out.
      const bar = r => {
        const L = Math.max(0, dayNo(r.CheckIn) - dayNo(s)), R = Math.min(N, dayNo(r.CheckOut) - dayNo(s));
        if (R <= L) return '';
        const tiny = M && R - L === 1; // no room for a name: show initials
        const cl = r.CheckIn < s, cr = dayNo(r.CheckOut) - dayNo(s) > N, nm = esc(r.FirstName + ' ' + r.LastName);
        return `<button class="bar${r.Balance > 0 ? ' owe' : ''}${cl ? ' cl' : ''}${cr ? ' cr' : ''}${tiny ? ' one' : ''}" data-css="left:calc(${L / N * 100}% + ${cl ? 0 : 3}px);width:calc(${(R - L) / N * 100}% - ${(cl ? 0 : 3) + (cr ? 0 : 3)}px)" data-edit="reservation" data-id="${r.ReservationID}" title="${nm}, ${day(r.CheckIn)} to ${day(r.CheckOut)}" aria-label="Reservation ${r.ReservationID}: ${nm}, room ${r.RoomNumber}, ${day(r.CheckIn)} to ${day(r.CheckOut)}, ${r.Balance > 0 ? cad(r.Balance) + ' owing' : 'paid'}">${esc(tiny ? r.FirstName[0] + r.LastName[0] : r.LastName)}${r.Balance > 0 && !M ? ', owes ' + cad(r.Balance).replace('.00', '') : ''}</button>`;
      };
      return head('Front desk', `Sample data. The desk is set to ${fmt(t, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.`, `<div class="tools"><label>Desk date<input type="date" id="today" min="2000-01-01" max="2099-12-31" value="${t}"></label>${add('reservation', 'New reservation')}</div>`)
        + `<div class="nums">${n.map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
        <div class="pager"><h2>${M ? `${fmt(s, { month: 'long', year: 'numeric' })}<span>${N} days</span>` : `${fmt(s, { month: 'short', day: 'numeric', ...(s.slice(0, 4) === end.slice(0, 4) ? {} : { year: 'numeric' }) })} to ${day(end)}`}</h2>
        <div class="seg" role="group" aria-label="Calendar view"><button data-view="week" aria-pressed="${!M}">2 weeks</button><button data-view="month" aria-pressed="${M}">Month</button></div>
        <div class="seg"><button data-move="-7" aria-label="${M ? 'Previous month' : 'One week earlier'}">&#8249;</button><button data-move="0">Today</button><button data-move="7" aria-label="${M ? 'Next month' : 'One week later'}">&#8250;</button></div></div>`
        + (rooms.length ? `<div class="board${M ? ' month' : ''}" id="board" data-css="--n:${N}" tabindex="0" role="region" aria-label="Room calendar"><div><div class="bh"><div class="rn"><span>Room</span></div><div class="days">${days.map(d => `<span class="${cls(d).trim()}">${fmt(d, d.endsWith('-01') && !M ? { month: 'short' } : { weekday: M ? 'narrow' : 'short' })}<b>${+d.slice(8)}</b></span>`).join('')}</div></div>
        ${rooms.map(m => `<div class="br"><div class="rn"><b>${m.RoomNumber}</b><span>${esc(m.TypeName)}</span></div><div class="track">${days.map(d => all.some(r => r.RoomNumber === m.RoomNumber && r.CheckIn <= d && r.CheckOut > d) ? `<i class="cell${cls(d)}"></i>` : `<button class="cell${cls(d)}" tabindex="-1" data-new="reservation" data-room="${m.RoomNumber}" data-date="${d}" aria-label="Book room ${m.RoomNumber} from ${day(d)}">+</button>`).join('')}${all.filter(r => r.RoomNumber === m.RoomNumber).map(bar).join('')}</div></div>`).join('')}</div></div>
        <p class="key soft"><span><i></i>Paid</span><span><i class="o"></i>Still owes</span><span>One box is one night, so the check-out day stays free. Tap a free box to book it.</span></p>` : empty('There are no rooms yet. Add one on the Rooms screen.'));
    },

    reservations() {
      const f = { room: ui.room, id: ui.id, guest: ui.guest, from: ui.from, to: ui.to }, on = Object.values(f).some(Boolean), list = db.reservations(f);
      return head('Reservation search', `${many(list.length, 'reservation')} ${on ? 'found' : 'in total'}`, add('reservation', 'New reservation'))
        + `<div class="tools filters"><label class="wide">Guest name<input type="search" id="guest" autocomplete="off" value="${esc(ui.guest)}"></label><label>Room number<input type="search" id="room" inputmode="numeric" autocomplete="off" value="${esc(ui.room)}"></label><label>Reservation ID<input type="search" id="id" inputmode="numeric" autocomplete="off" value="${esc(ui.id)}"></label><label>Staying from<input type="date" id="from" value="${ui.from}"></label><label>Until<input type="date" id="to" value="${ui.to}"></label>${on ? '<button class="btn" data-clear="1">Clear</button>' : ''}</div>`
        + (list.length ? tbl(['ID', 'Guest', 'Room', 'Check-in', 'Check-out', '>Total', '>Balance'], list.map(r => [
          `<button class="link" data-edit="reservation" data-id="${r.ReservationID}" aria-label="Open reservation ${r.ReservationID}">#${r.ReservationID}</button>`, `<b>${esc(r.FirstName + ' ' + r.LastName)}</b>`, `${r.RoomNumber} ${esc(r.TypeName)}`, day(r.CheckIn), day(r.CheckOut), cad(r.Total), owing(r)])) : empty('No reservations match. Try a shorter name or clear the search.'));
    },

    guests() {
      const list = db.guests(ui.gfind);
      return head('Guest management', many(list.length, 'guest') + (ui.gfind ? ' found' : ''), add('guest', 'New guest'))
        + `<div class="tools filters"><label class="wide">Search<input type="search" id="gfind" placeholder="Name, email or phone" value="${esc(ui.gfind)}"></label></div>`
        + (list.length ? tbl(['Guest', 'Phone', 'Email', '>Stays'], list.map(g => [`<button class="link" data-edit="guest" data-id="${g.GuestID}">${esc(g.FirstName + ' ' + g.LastName)}</button>`, esc(g.Phone || 'Not given'), `<span data-css="overflow-wrap:anywhere">${esc(g.Email)}</span>`, g.Stays])) : empty('No guests found.'));
    },

    rooms() {
      const rooms = db.rooms(), types = db.types();
      return head('Room management', `${many(rooms.length, 'room')}, ${many(types.length, 'room type')}`)
        + `<div class="two"><section><div class="sec"><h2>Rooms</h2>${add('room', 'New room')}</div>${rooms.length ? tbl(['Room', 'Type', 'Floor', '>Per night'], rooms.map(r => [`<button class="link" data-edit="room" data-id="${r.RoomNumber}">${r.RoomNumber}</button>`, esc(r.TypeName), r.Floor, cad(r.PricePerNight)])) : empty('No rooms yet.')}</section>
        <section><div class="sec"><h2>Room types</h2>${add('type', 'New type')}</div>${types.length ? tbl(['Type', 'Rooms', '>Per night'], types.map(t => [`<button class="link" data-edit="type" data-id="${t.TypeID}">${esc(t.TypeName)}</button>`, t.Rooms, cad(t.PricePerNight)])) : empty('No room types yet.')}<p class="soft" data-css="margin-top:12px">The price lives only in ROOM_TYPE. Change it once and every room of that type follows.</p></section></div>`;
    },

    reports() {
      const names = [...new Set(db.rows('SELECT LastName FROM GUEST ORDER BY LastName').map(r => r.LastName))];
      if (!names.includes(ui.last)) ui.last = names[0] || '';
      const stays = db.reportStays(ui.last), btw = db.reportBetween(ui.a, ui.b), rev = db.reportRevenue(), free = db.reportFree(ui.night);
      const top = Math.max(1, ...rev.map(r => r.TotalRevenue));
      const d = (id, l, v) => `<label>${l}<input type="date" id="${id}" value="${v}" required></label>`;
      return head('Reports', 'The four report queries from the project')
        + `<section class="rep"><h2>Revenue by room type</h2>${rev.length ? `<div class="rev">${rev.map(r => `<span>${esc(r.TypeName)}</span><i data-css="width:${r.TotalRevenue / top * 100}%"></i><b>${cad(r.TotalRevenue)}</b>`).join('')}</div>` : empty('No payments yet.')}</section>
        <section class="rep"><h2>Rooms free on one night</h2><div class="tools">${d('night', 'Night', ui.night)}</div>${free.length ? tbl(['Room', 'Type', '>Per night'], free.map(r => [`<b>${r.RoomNumber}</b>`, esc(r.TypeName), cad(r.PricePerNight)])) : empty('Every room is taken that night.')}</section>
        <section class="rep"><h2>Check-ins between two dates</h2><div class="tools">${d('ra', 'From', ui.a)}${d('rb', 'To', ui.b)}</div>${ui.a > ui.b ? empty('The first date is after the second one.') : btw.length ? tbl(['ID', 'Guest', 'Room', 'Check-in', 'Check-out'], btw.map(r => ['#' + r.ReservationID, esc(r.LastName), r.RoomNumber, day(r.CheckIn), day(r.CheckOut)])) : empty('Nobody checks in between those dates.')}</section>
        <section class="rep"><h2>Stay history for one last name</h2><div class="tools"><label>Last name<select id="last">${names.map(n => `<option${n === ui.last ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>${stays.length ? tbl(['Guest', 'Room', 'Check-in', 'Check-out'], stays.map(r => [esc(r.FirstName + ' ' + r.LastName), r.RoomNumber, day(r.CheckIn), day(r.CheckOut)])) : empty('No stays on record.')}</section>`;
    },

    database() {
      return head('Hotel reservation database', 'CSIS 2300 Database I group project, Douglas College')
        + `<div class="scroll er" tabindex="0" role="region" aria-label="E-R diagram"><img src="/hotel-front-desk/er-diagram.png" alt="E-R diagram. A guest makes many reservations. Each reservation is booked in one room. Each room has one room type. A reservation is paid by many payments."></div>
        <div class="gap"><h2>Tables and keys</h2>${tbl(['Table', 'Primary key', 'Foreign keys'], [['GUEST', 'GuestID', 'None'], ['ROOM_TYPE', 'TypeID', 'None'], ['ROOM', 'RoomNumber', 'TypeID'], ['RESERVATION', 'ReservationID', 'GuestID, RoomNumber'], ['PAYMENT', 'PaymentID', 'ReservationID']].map(r => [`<b>${r[0]}</b>`, r[1], r[2]]))}</div>
        <div class="facts"><div><h2>Why room type is separate</h2><p>The price lives in one place. Change it once and every room of that type follows.</p></div>
        <div><h2>Why payment is separate</h2><p>A reservation can be paid in parts, so each payment gets its own row. Reservation 2 has two.</p></div>
        <div><h2>Why it is in 3NF</h2><p>Every column depends on the key, the whole key and nothing but the key, so there are no update, insert or delete anomalies.</p></div>
        <div><h2>What the rules do</h2><p>Foreign keys stop you deleting a guest, room or reservation that other records need. Emails and room numbers must be unique, and check-out must be after check-in. Try to break one.</p></div>
        <div><h2>How it runs</h2><p>The project was built in MySQL with Microsoft Access forms. This web version loads the same tables into SQLite, a small SQL database that runs inside the browser, so it needs no server.</p></div>
        <div><h2>Who built it</h2><p>Database and E-R design by Sepehr Sheikhani. The original Access forms, which these screens follow, were built by a teammate.</p></div>
        <div><h2>Your changes</h2><p data-css="margin-bottom:12px">They last until you reload or close the page. Nobody else sees them.</p><button class="btn del" id="reset">Reset sample data</button></div></div>`;
    }
  };

  let view = 'desk';
  // The two-week view starts five days before the desk date.
  const weekOf = t => { const s = addDays(t, -5); return isDate(s) ? s : t; };
  function draw(jump) {
    log = [];
    const keep = document.activeElement && $('view').contains(document.activeElement) && document.activeElement.id;
    const sx = $('board') && !jump ? $('board').scrollLeft : null;
    $('view').innerHTML = views[view](); paint($('view'));
    if ($('board')) $('board').scrollLeft = sx === null ? Math.max(0, dayNo(ui.today) - dayNo(ui.month ? monthStart(ui.start) : ui.start) - 1) * (ui.month ? 33 : 42) : sx;
    if (keep && $(keep)) $(keep).focus();
    document.querySelectorAll('nav a').forEach(a => a.hash === '#' + view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    drawLog();
  }
  function route() {
    const v = location.hash.slice(1);
    view = Object.prototype.hasOwnProperty.call(views, v) ? v : 'desk';
    if ($('dlg').open) $('dlg').close();
    draw(); window.scrollTo(0, 0);
    if (window.typeTitle) window.typeTitle($('view').querySelector('h1'));   // the title types itself when a screen opens
  }

  /* ---------- forms ---------- */
  const dlg = $('dlg');
  const F = (id, label, value, attr = '', half = '') => `<label class="${half}">${label}<input id="${id}" name="${id}" value="${esc(value)}" ${attr}></label>`;
  const Sel = (id, label, opts, value, half = '') => `<label class="${half}">${label}<select id="${id}" name="${id}">${opts.map(o => `<option value="${o[0]}"${String(o[0]) === String(value) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;
  const values = f => Object.fromEntries(new FormData(f));

  // One dialog for every record: fields, a hint, an error line, Save, Cancel and (when editing) Delete.
  function openForm({ title, fields, save: onSave, remove, before = '', extra = '', saveLabel = 'Save', delLabel = 'Delete', clear, ready }) {
    dlg.innerHTML = `<h2 id="dt" tabindex="-1">${title}</h2>${before}<form id="f" novalidate>${fields}<p class="hint" id="hint"></p><p class="err" id="err" role="alert"></p><div class="acts"><button class="btn ok" type="submit">${saveLabel}</button>${clear ? '<button class="btn go" type="button" id="clear">Clear form</button>' : ''}<button class="btn" type="button" id="cancel">Close</button>${remove ? `<button class="btn del" type="button" id="del">${delLabel}</button>` : ''}</div></form>${extra}`;
    paint(dlg);
    const f = $('f');
    f.onsubmit = e => {
      e.preventDefault();
      try { const m = onSave(values(f)); dlg.close(); draw(); toast(m); } catch (x) { $('err').textContent = x.message; }
    };
    f.addEventListener('input', () => { $('err').textContent = ''; });
    $('cancel').onclick = () => dlg.close();
    if (clear) $('clear').onclick = clear;
    if (remove) sure($('del'), 'Delete for good?', () => { const m = remove(); dlg.close(); draw(); toast(m); }, $('err'));
    if (ready) ready(f);
    if (!dlg.open) dlg.showModal();
    // A new record starts in its first field. An open one does not, so phones keep the keyboard down.
    dlg.scrollTop = 0; (remove ? $('dt') : f.querySelector('input,select')).focus();
  }
  // A delete button asks once by changing its own label, then acts on the second press.
  function sure(b, ask, act, err) {
    const label = b.textContent;
    b.onclick = () => {
      if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = ask; return; }
      b.classList.remove('sure'); b.textContent = label;
      try { act(); } catch (x) { err.textContent = x.message; }
    };
    b.onblur = () => { b.classList.remove('sure'); b.textContent = label; };
  }

  function guestStays(id) {
    const list = db.reservations({ guestId: id });
    return `<div class="pays"><h2>Guest reservations</h2>${list.length ? tbl(['ID', 'Room', 'Check-in', 'Check-out'], list.map(r => [`<button class="link" type="button" data-open="${r.ReservationID}" aria-label="Open reservation ${r.ReservationID}">#${r.ReservationID}</button>`, r.RoomNumber, day(r.CheckIn), day(r.CheckOut)])) : '<p class="soft">None yet.</p>'}</div>`;
  }

  const forms = {
    guest(id) {
      const g = id ? db.rows('SELECT * FROM GUEST WHERE GuestID = ?', [+id])[0] : {};
      if (!g) return draw();
      openForm({
        title: id ? 'Guest management' : 'New guest',
        fields: F('FirstName', 'First name', g.FirstName, 'maxlength="25" autocomplete="off"', 'half') + F('LastName', 'Last name', g.LastName, 'maxlength="25" autocomplete="off"', 'half') + F('Email', 'Email', g.Email, 'type="email" maxlength="100" autocomplete="off"') + F('Phone', 'Phone (optional)', g.Phone, 'type="tel" maxlength="20" placeholder="604-555-0101" autocomplete="off"'),
        save: v => { if (id) db.editGuest(id, v); else db.addGuest(v); return id ? 'Guest updated' : 'Guest added'; },
        saveLabel: id ? 'Save' : 'Add guest', delLabel: 'Delete guest',
        remove: id && (() => { db.deleteGuest(id); return 'Guest deleted'; }),
        before: id ? '<div class="step"><button class="btn go" type="button" data-step="-1">Previous guest</button><button class="btn go" type="button" data-step="1">Next guest</button></div>' : '',
        extra: id ? guestStays(id) : '',
        ready() {
          $('hint').textContent = 'Demo only. Use made-up details. They are gone when you reload or close the page.';
          // Previous and Next go round in a circle, like the Access form.
          const all = db.guests().map(x => x.GuestID), at = all.indexOf(+id);
          dlg.querySelectorAll('[data-step]').forEach(b => { b.onclick = () => { forms.guest(all[(at + +b.dataset.step + all.length) % all.length]); dlg.querySelector(`[data-step="${b.dataset.step}"]`).focus(); }; });
          dlg.querySelectorAll('[data-open]').forEach(b => { b.onclick = () => forms.reservation(b.dataset.open); });
        }
      });
    },
    type(id) {
      const t = id ? db.rows('SELECT * FROM ROOM_TYPE WHERE TypeID = ?', [+id])[0] : {};
      if (!t) return draw();
      openForm({
        title: id ? 'Edit room type' : 'New room type',
        fields: F('TypeName', 'Name', t.TypeName, 'maxlength="30"') + F('PricePerNight', 'Price per night ($)', id ? Number(t.PricePerNight).toFixed(2) : '', 'inputmode="decimal"'),
        save: v => { db.saveType(id, v); return id ? 'Room type updated' : 'Room type added'; },
        remove: id && (() => { db.deleteType(id); return 'Room type deleted'; }),
        ready() { if (id) $('hint').textContent = 'A new price applies to every reservation of this type, past ones too, so their balances can change.'; }
      });
    },
    room(id) {
      const r = id ? db.rows('SELECT * FROM ROOM WHERE RoomNumber = ?', [+id])[0] : {}, types = db.types();
      if (!r) return draw();
      if (!types.length) return toast('Add a room type first');
      openForm({
        title: id ? 'Room ' + id : 'Add room',
        fields: F('RoomNumber', 'Room number', r.RoomNumber, 'inputmode="numeric" maxlength="4"', 'half') + F('Floor', 'Floor', r.Floor, 'inputmode="numeric" maxlength="2"', 'half') + Sel('TypeID', 'Type', types.map(t => [t.TypeID, `${t.TypeName}, ${cad(t.PricePerNight)}`]), r.TypeID),
        saveLabel: id ? 'Save' : 'Create room', delLabel: 'Delete room',
        save: v => { if (id) db.editRoom(id, v); else db.addRoom(v); return id ? 'Room updated' : 'Room added'; },
        remove: id && (() => { db.deleteRoom(id); return 'Room deleted'; })
      });
    },
    reservation(id, pre = {}) {
      const r = id ? db.reservation(id) : { CheckIn: pre.date || ui.today, CheckOut: addDays(pre.date || ui.today, 1), RoomNumber: pre.room };
      if (!r) return draw();
      const guests = db.guests(), rooms = db.rooms();
      if (!guests.length || !rooms.length) return toast(guests.length ? 'Add a room first' : 'Add a guest first');
      openForm({
        title: id ? 'Reservation #' + id : 'New reservation',
        fields: Sel('GuestID', 'Guest', (id ? [] : [['', 'Choose a guest']]).concat(guests.map(g => [g.GuestID, `${g.LastName}, ${g.FirstName}`])), r.GuestID || '')
          + F('CheckIn', 'Check-in', r.CheckIn, 'type="date" min="2000-01-01" max="2099-12-31"', 'half') + F('CheckOut', 'Check-out', r.CheckOut, 'type="date" min="2000-01-01" max="2099-12-31"', 'half')
          + Sel('RoomNumber', 'Room', rooms.map(m => [m.RoomNumber, '']), r.RoomNumber)
          + '<label class="half">Price per night<output id="price"></output></label><label class="half">Total amount<output id="total"></output></label>',
        saveLabel: id ? 'Save' : 'Save reservation', delLabel: 'Delete',
        clear: id ? null : () => forms.reservation(null),
        save: v => { if (id) db.editReservation(id, v); else db.addReservation(v); return id ? 'Reservation updated' : 'Reservation added'; },
        remove: id && (() => { db.deleteReservation(id); return 'Reservation deleted'; }),
        extra: id ? '<div class="pays" id="pays"></div>' : '',
        ready(f) {
          let picked = !!(id || pre.room);
          const sync = e => {
            const v = values(f), ok = isDate(v.CheckIn) && isDate(v.CheckOut) && v.CheckOut > v.CheckIn;
            if (e && e.target.id === 'RoomNumber') picked = true;
            if (e && e.target.id === 'CheckIn' && isDate(v.CheckIn) && v.CheckOut <= v.CheckIn) { $('CheckOut').value = addDays(v.CheckIn, 1); return sync(); }
            // Show which rooms are taken for these dates, and start on the first free one.
            rooms.forEach((m, i) => { const free = !ok || db.isFree(m.RoomNumber, v.CheckIn, v.CheckOut, +id || 0), o = $('RoomNumber').options[i]; o.textContent = `${m.RoomNumber} ${m.TypeName}, ${cad(m.PricePerNight)}${free ? '' : ' (taken)'}`; o.dataset.free = free ? 1 : ''; });
            if (!picked) { const i = rooms.findIndex((m, i) => $('RoomNumber').options[i].dataset.free); if (i >= 0) $('RoomNumber').selectedIndex = i; }
            const m = rooms.find(x => x.RoomNumber === +$('RoomNumber').value), n = ok ? nights(v.CheckIn, v.CheckOut) : 0;
            $('hint').textContent = !ok ? 'Pick a check-out date after check-in.' : !$('RoomNumber').selectedOptions[0].dataset.free ? `Room ${m.RoomNumber} is taken for those dates.` : many(n, 'night');
            $('price').textContent = cad(m.PricePerNight); $('total').textContent = n ? cad(n * m.PricePerNight) : '';
          };
          f.addEventListener('input', sync); sync();
          if (id) drawPays(id);
        }
      });
    }
  };

  function drawPays(id) {
    const r = db.reservation(id), list = db.payments(id), day0 = ui.today;
    $('pays').innerHTML = `<h2>Payments</h2><p class="soft">${cad(r.Paid)} of ${cad(r.Total)} paid. ${owing(r)}</p><ul>${list.map(p => `<li><span>${day(p.PaymentDate)}</span><b>${cad(p.Amount)}</b><button class="btn del" type="button" data-pay="${p.PaymentID}" aria-label="Remove payment of ${cad(p.Amount)}">Remove</button></li>`).join('')}</ul>
      ${r.Balance > 0 ? `<form id="pf" novalidate>${F('Amount', 'Amount ($)', r.Balance.toFixed(2), 'inputmode="decimal"', 'half')}${F('PaymentDate', 'Paid on', day0, 'type="date" min="2000-01-01" max="2099-12-31"', 'half')}<p class="err" id="perr" role="alert"></p><div class="acts"><button class="btn" type="submit">Add payment</button></div></form>` : '<p class="err" id="perr" role="alert"></p>'}`;
    const done = m => { draw(); drawPays(id); toast(m); };
    $('pays').querySelectorAll('[data-pay]').forEach(b => sure(b, 'Sure?', () => { db.deletePayment(b.dataset.pay); done('Payment removed'); }, $('perr')));
    if ($('pf')) $('pf').onsubmit = e => { e.preventDefault(); try { db.addPayment(id, values(e.target)); done('Payment added'); } catch (x) { $('perr').textContent = x.message; } };
  }

  /* ---------- events ---------- */
  $('view').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.new) forms[d.new](null, { room: d.room, date: d.date });
    else if (d.edit) forms[d.edit](d.id);
    else if (d.view) { ui.month = d.view === 'month'; ui.start = ui.month ? monthStart(ui.today) : weekOf(ui.today); draw(true); $('view').querySelector(`[data-view="${d.view}"]`).focus(); }
    else if (d.move) {
      const s = !+d.move ? (ui.month ? monthStart(ui.today) : weekOf(ui.today)) : ui.month ? addMonths(ui.start, Math.sign(d.move)) : addDays(ui.start, +d.move);
      if (isDate(s) && isDate(addDays(s, 13))) ui.start = s;
      draw(true);
      $('view').querySelector(`[data-move="${d.move}"]`).focus();
    }
    else if (d.clear) { ui.guest = ui.room = ui.id = ui.from = ui.to = ''; draw(); $('guest').focus(); }
    else if (b.id === 'reset') {
      if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Erase my changes?'; b.onblur = () => { b.classList.remove('sure'); b.textContent = 'Reset sample data'; }; }
      else { b.onblur = null; db.reset(); lastWrite = null; draw(); toast('Sample data is back'); }
    }
  });
  let typing;
  $('view').addEventListener('input', e => {
    const id = e.target.id;
    if (!['guest', 'room', 'id', 'gfind'].includes(id)) return;
    ui[id] = e.target.value; clearTimeout(typing);
    typing = setTimeout(() => { if (!$(id)) return; const p = e.target.selectionStart; draw(); $(id).focus(); $(id).setSelectionRange(p, p); }, 160);
  });
  $('view').addEventListener('change', e => {
    const id = e.target.id, v = e.target.value, key = { ra: 'a', rb: 'b', night: 'night', from: 'from', to: 'to', last: 'last' }[id];
    if (id === 'today') { if (!isDate(v)) return draw(); ui.today = v; ui.start = ui.month ? monthStart(v) : weekOf(v); draw(true); }
    else if (key) { if (id === 'last' || isDate(v) || (!v && (id === 'from' || id === 'to'))) ui[key] = v; draw(); }
  });
  dlg.addEventListener('click', e => { if (e.target === dlg && e.offsetY < 0) dlg.close(); });
  addEventListener('hashchange', route);

  // another tab changed the bookings: load them, so the two tabs never overwrite each other
  route();
})();
