/* Hotel Reservation database, data layer.
   Runs the project's five tables in SQLite inside the browser (sql.js).
   Every function that changes data checks the input first, then lets the
   database constraints (primary keys, foreign keys, UNIQUE, CHECK) have the last word.
   A rejected change throws an Error whose message can be shown to the user. */
import type initSqlJs from 'sql.js';

type SqlValue = initSqlJs.SqlValue;
type TableName = 'GUEST' | 'ROOM_TYPE' | 'ROOM' | 'RESERVATION' | 'PAYMENT';
type Dump = Record<TableName, SqlValue[][]>;

/* Ids come from forms as text and from the database as numbers. Values come from forms, so they can be anything. */
type Id = number | string | null | undefined;
type Input = Record<string, unknown>;

export type Guest = { GuestID: number; FirstName: string; LastName: string; Phone: string | null; Email: string };
export type RoomType = { TypeID: number; TypeName: string; PricePerNight: number };
export type Room = { RoomNumber: number; TypeID: number; Floor: number };
export type RoomWithPrice = Room & Omit<RoomType, 'TypeID'>;
export type Payment = { PaymentID: number; Amount: number; PaymentDate: string };
export type Reservation = {
  ReservationID: number; GuestID: number; FirstName: string; LastName: string; RoomNumber: number; TypeName: string; PricePerNight: number;
  CheckIn: string; CheckOut: string; Nights: number; Total: number; Paid: number; Balance: number;
};
export type ReservationFilter = { find?: string; room?: string; id?: string; guest?: string; guestId?: Id; from?: string; to?: string };
/* one statement that ran, for the SQL log */
export type SqlRun = { label: string; sql: string; rows: number; write: boolean };
export type Hotel = ReturnType<typeof open>;

const SCHEMA = `
CREATE TABLE GUEST (
  GuestID    INTEGER PRIMARY KEY AUTOINCREMENT,
  FirstName  VarChar(25) NOT NULL COLLATE NOCASE,
  LastName   VarChar(25) NOT NULL COLLATE NOCASE,
  Phone      Char(12) NULL,
  Email      VarChar(100) NOT NULL UNIQUE COLLATE NOCASE
);
CREATE TABLE ROOM_TYPE (
  TypeID        INTEGER PRIMARY KEY AUTOINCREMENT,
  TypeName      VarChar(30) NOT NULL,
  PricePerNight Numeric(8,2) NOT NULL
);
CREATE TABLE ROOM (
  RoomNumber Int NOT NULL,
  TypeID     Int NOT NULL,
  Floor      Int NOT NULL,
  CONSTRAINT Room_PK PRIMARY KEY (RoomNumber),
  CONSTRAINT Room_Type_FK FOREIGN KEY (TypeID) REFERENCES ROOM_TYPE (TypeID)
    ON UPDATE CASCADE
);
CREATE TABLE RESERVATION (
  ReservationID INTEGER PRIMARY KEY AUTOINCREMENT,
  GuestID       Int NOT NULL,
  RoomNumber    Int NOT NULL,
  CheckIn       Date NOT NULL,
  CheckOut      Date NOT NULL,
  CONSTRAINT Resv_Guest_FK FOREIGN KEY (GuestID) REFERENCES GUEST (GuestID)
    ON UPDATE CASCADE,
  CONSTRAINT Resv_Room_FK FOREIGN KEY (RoomNumber) REFERENCES ROOM (RoomNumber)
    ON UPDATE CASCADE,
  CONSTRAINT Resv_Dates_CK CHECK (CheckOut > CheckIn)
);
CREATE TABLE PAYMENT (
  PaymentID     INTEGER PRIMARY KEY AUTOINCREMENT,
  ReservationID Int NOT NULL,
  Amount        Numeric(8,2) NOT NULL,
  PaymentDate   Date NOT NULL,
  CONSTRAINT Pay_Resv_FK FOREIGN KEY (ReservationID) REFERENCES RESERVATION (ReservationID)
    ON UPDATE CASCADE
);`;

// Parents first, so the foreign keys are satisfied while loading.
const COLS: Record<TableName, string[]> = {
  GUEST: ['GuestID', 'FirstName', 'LastName', 'Phone', 'Email'],
  ROOM_TYPE: ['TypeID', 'TypeName', 'PricePerNight'],
  ROOM: ['RoomNumber', 'TypeID', 'Floor'],
  RESERVATION: ['ReservationID', 'GuestID', 'RoomNumber', 'CheckIn', 'CheckOut'],
  PAYMENT: ['PaymentID', 'ReservationID', 'Amount', 'PaymentDate']
};

const TABLES = Object.keys(COLS) as TableName[];

const SAMPLE: Dump = {
  GUEST: [
    [1, 'Maria', 'Lopez', '604-555-0101', 'maria.lopez@example.com'],
    [2, 'James', 'Chen', '604-555-0102', 'james.chen@example.com'],
    [3, 'Aisha', 'Khan', '778-555-0103', 'aisha.khan@example.com'],
    [4, 'Daniel', 'Smith', '778-555-0104', 'daniel.smith@example.com'],
    [5, 'Sofia', 'Novak', '604-555-0105', 'sofia.novak@example.com'],
    [6, 'Liam', 'Tremblay', '250-555-0106', 'liam.tremblay@example.com']],
  ROOM_TYPE: [[1, 'Standard', 120], [2, 'Deluxe', 180], [3, 'Suite', 300], [4, 'Economy', 90], [5, 'Family', 220]],
  ROOM: [[101, 1, 1], [102, 1, 1], [201, 2, 2], [202, 2, 2], [301, 3, 3], [302, 3, 3], [103, 4, 1], [203, 5, 2]],
  RESERVATION: [
    [1, 1, 101, '2026-12-01', '2026-12-04'], [2, 2, 102, '2026-12-02', '2026-12-05'],
    [3, 3, 201, '2026-12-03', '2026-12-06'], [4, 4, 202, '2026-12-10', '2026-12-12'],
    [5, 5, 301, '2026-12-15', '2026-12-20'], [6, 1, 201, '2026-12-20', '2026-12-22'],
    [7, 6, 101, '2026-12-08', '2026-12-09'], [8, 2, 302, '2026-12-24', '2026-12-27']],
  PAYMENT: [
    [1, 1, 360, '2026-12-04'], [2, 2, 100, '2026-11-20'], [3, 2, 260, '2026-12-05'],
    [4, 3, 540, '2026-12-06'], [5, 4, 360, '2026-12-12'], [6, 5, 500, '2026-12-01'],
    [7, 5, 1000, '2026-12-20'], [8, 6, 360, '2026-12-22'], [9, 7, 120, '2026-12-09']]
};

/* ---------- small helpers ---------- */
const DAY = 864e5;
export const dayNo = (s: string) => Date.parse(s + 'T00:00:00Z') / DAY;
export const isoOf = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
export const addDays = (s: string, n: number) => isoOf(dayNo(s) + n);
// Months come from the real calendar, so 28, 29, 30 and 31 days all work, leap years included.
export const monthStart = (s: string) => s.slice(0, 8) + '01';
export function addMonths(s: string, n: number) {
  const m = +s.slice(0, 4) * 12 + +s.slice(5, 7) - 1 + n;
  return `${String(Math.floor(m / 12)).padStart(4, '0')}-${String(m % 12 + 1).padStart(2, '0')}-01`;
}
export const daysInMonth = (s: string) => dayNo(addMonths(s, 1)) - dayNo(monthStart(s));
export const nights = (a: string, b: string) => dayNo(b) - dayNo(a);
function fail(message: string): never { throw new Error(message); }

const typed = (v: unknown) => String(v == null ? '' : v).trim();

function text(v: unknown, label: string, max: number) {
  const s = typed(v).replace(/\s+/g, ' ');
  if (!s) fail(`${label} is required.`);
  if (s.length > max) fail(`${label} can be at most ${max} characters.`);
  return s;
}
function whole(v: unknown, label: string, min: number, max: number) {
  const s = typed(v);
  if (!s) fail(`${label} is required.`);
  if (!/^\d+$/.test(s) || +s < min || +s > max) fail(`${label} must be a whole number from ${min} to ${max}.`);
  return +s;
}
function money(v: unknown, label: string) {
  const s = typed(v);
  if (!s) fail(`${label} is required.`);
  if (!/^\d+(\.\d{1,2})?$/.test(s)) fail(`${label} must be a positive number with at most 2 decimals, such as 120.00.`);
  const n = Math.round(+s * 100) / 100;
  if (n <= 0) fail(`${label} must be more than 0.`);
  if (n > 999999.99) fail(`${label} can be at most 999999.99.`);
  return n;
}
function date(v: unknown, label: string) {
  const s = typed(v);
  if (!s) fail(`${label} is required.`);
  if (!/^\d{4}-\d\d-\d\d$/.test(s) || isNaN(dayNo(s)) || isoOf(dayNo(s)) !== s) fail(`${label} is not a real date.`);
  if (s < '2000-01-01' || s > '2099-12-31') fail(`${label} must be between 2000 and 2099.`);
  return s;
}
function email(v: unknown) {
  const s = text(v, 'Email', 100);
  if (!/^[^\s@,;]+@[^\s@,;.]+(\.[^\s@,;.]+)+$/.test(s)) fail('Email must look like name@example.com.');
  return s;
}
function phone(v: unknown) {
  const s = typed(v);
  if (!s) return null;
  const d = s.replace(/\D/g, '');
  if (!/^[\d\s().-]+$/.test(s) || d.length !== 10) fail('Phone must have 10 digits, such as 604-555-0101.');
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
}

/* ---------- the database ---------- */
/* "saved" is what dump() gave earlier. Without it, or when it is damaged, the database starts with the sample data. */
export function open(SQL: initSqlJs.SqlJsStatic, saved?: unknown) {
  let db: initSqlJs.Database, onRun: (run: SqlRun) => void = () => {};

  // The statement with its values filled in, for showing on screen. Execution always uses ? parameters.
  const shown = (sql: string, p: SqlValue[]) => {
    let i = 0;
    return sql.replace(/\?/g, () => {
      const v = p[i++];
      return v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
    });
  };
  function rows<Row = Record<string, SqlValue>>(sql: string, p: SqlValue[] = [], label = '') {
    const st = db.prepare(sql), out: Row[] = [];
    try { st.bind(p); while (st.step()) out.push(st.getAsObject() as Row); } finally { st.free(); }
    if (label) onRun({ label, sql: shown(sql, p), rows: out.length, write: false });
    return out;
  }
  function write(label: string, sql: string, p: SqlValue[]) {
    try { db.run(sql, p); } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      if (/UNIQUE.*GUEST\.Email/.test(m)) fail('Another guest already uses that email.');
      if (/UNIQUE.*ROOM\.RoomNumber/.test(m)) fail('That room number already exists.');
      if (/FOREIGN KEY/.test(m)) fail('The database blocked this: another record depends on it, or it points to a record that does not exist.');
      if (/CHECK/.test(m)) fail('Check-out must be after check-in.');
      throw e;
    }
    const n = db.getRowsModified();
    onRun({ label, sql: shown(sql, p), rows: n, write: true });
    return n;
  }
  const lastId = () => rows<{ id: number }>('SELECT last_insert_rowid() AS id')[0].id;
  const one = <Row = { x: number }>(sql: string, p?: SqlValue[]): Row | undefined => rows<Row>(sql, p)[0];
  const count = (table: TableName, where: string, id: Id) => one<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table} WHERE ${where} = ?`, [Number(id)])!.n;

  function build(data: Dump) {
    if (db) db.close();
    db = new SQL.Database();
    db.run('PRAGMA foreign_keys = ON');
    // MySQL's DATEDIFF, so the same SQL text runs here and in MySQL.
    db.create_function('DATEDIFF', (a: string, b: string) => dayNo(a) - dayNo(b));
    // SQLite's own LOWER only changes A to Z; this one also handles names such as Élodie.
    db.create_function('LOWER', (s: SqlValue) => s === null ? null : String(s).toLowerCase());
    db.run(SCHEMA);
    for (const t of TABLES) for (const r of data[t])
      db.run(`INSERT INTO ${t} (${COLS[t].join(', ')}) VALUES (${COLS[t].map(() => '?').join(', ')})`, r);
  }
  const dump = () => {
    const o = {} as Dump;
    for (const t of TABLES) o[t] = rows(`SELECT * FROM ${t}`).map(r => COLS[t].map(c => r[c]));
    return o;
  };

  // Damaged values can still load, so a saved copy must also pass the same checks as the forms.
  function checkSaved() {
    for (const g of rows('SELECT * FROM GUEST')) { text(g.FirstName, 'First name', 25); text(g.LastName, 'Last name', 25); phone(g.Phone); email(g.Email); }
    for (const t of rows('SELECT * FROM ROOM_TYPE')) { text(t.TypeName, 'Type name', 30); money(t.PricePerNight, 'Price per night'); }
    for (const r of rows('SELECT * FROM ROOM')) { whole(r.RoomNumber, 'Room number', 1, 9999); whole(r.Floor, 'Floor', 1, 99); }
    for (const r of rows('SELECT * FROM RESERVATION')) { date(r.CheckIn, 'Check-in'); date(r.CheckOut, 'Check-out'); }
    for (const p of rows('SELECT * FROM PAYMENT')) { money(p.Amount, 'Amount'); date(p.PaymentDate, 'Payment date'); }
    if (one(`SELECT 1 AS x FROM RESERVATION AS a JOIN RESERVATION AS b ON a.RoomNumber = b.RoomNumber
        WHERE a.ReservationID < b.ReservationID AND a.CheckIn < b.CheckOut AND b.CheckIn < a.CheckOut`)) fail('Two saved bookings overlap.');
  }

  let restored = false;
  if (saved) try { build(saved as Dump); checkSaved(); restored = true; } catch { /* damaged save: fall back to the sample data */ }
  if (!restored) build(SAMPLE);

  const RES = `SELECT r.ReservationID, r.GuestID, g.FirstName, g.LastName, r.RoomNumber, t.TypeName, t.PricePerNight,
       r.CheckIn, r.CheckOut, DATEDIFF(r.CheckOut, r.CheckIn) AS Nights,
       DATEDIFF(r.CheckOut, r.CheckIn) * t.PricePerNight AS Total,
       (SELECT COALESCE(SUM(p.Amount), 0) FROM PAYMENT AS p
        WHERE p.ReservationID = r.ReservationID) AS Paid
FROM RESERVATION AS r
  JOIN GUEST AS g ON r.GuestID = g.GuestID
  JOIN ROOM AS rm ON r.RoomNumber = rm.RoomNumber
  JOIN ROOM_TYPE AS t ON rm.TypeID = t.TypeID`;
  const cents = (x: number) => Math.round(x * 100) / 100 + 0; // + 0 turns -0 into 0
  const withBalance = (r: Omit<Reservation, 'Balance'>): Reservation => ({ ...r, Total: cents(r.Total), Paid: cents(r.Paid), Balance: cents(r.Total - r.Paid) });

  function clash(room: number, ci: string, co: string, exceptId?: Id) {
    return one<Pick<Reservation, 'ReservationID' | 'CheckIn' | 'CheckOut'>>(`SELECT ReservationID, CheckIn, CheckOut FROM RESERVATION
        WHERE RoomNumber = ? AND CheckIn < ? AND CheckOut > ? AND ReservationID <> ?`, [room, co, ci, Number(exceptId) || 0]);
  }
  function checkReservation(v: Input, id?: number) {
    const g = whole(v.GuestID, 'Guest', 1, 1e9), rm = whole(v.RoomNumber, 'Room', 1, 9999);
    const ci = date(v.CheckIn, 'Check-in'), co = date(v.CheckOut, 'Check-out');
    if (!one('SELECT 1 AS x FROM GUEST WHERE GuestID = ?', [g])) fail('That guest no longer exists.');
    const price = one<{ p: number }>('SELECT t.PricePerNight AS p FROM ROOM AS r JOIN ROOM_TYPE AS t ON r.TypeID = t.TypeID WHERE r.RoomNumber = ?', [rm]);
    if (!price) fail('That room no longer exists.');
    if (co <= ci) fail('Check-out must be after check-in.');
    if (nights(ci, co) > 60) fail('A stay can be at most 60 nights.');
    const c = clash(rm, ci, co, id);
    if (c) fail(`Room ${rm} is already booked from ${c.CheckIn} to ${c.CheckOut} (reservation ${c.ReservationID}).`);
    if (id) {
      const paid = one<{ s: number }>('SELECT COALESCE(SUM(Amount), 0) AS s FROM PAYMENT WHERE ReservationID = ?', [id])!.s;
      const total = cents(nights(ci, co) * price.p);
      if (cents(paid) > total) fail(`This guest has already paid ${paid.toFixed(2)}, more than the new total of ${total.toFixed(2)}. Remove a payment first.`);
    }
    return [g, rm, ci, co];
  }
  const must = (n: number, what: string) => { if (!n) fail(`That ${what} no longer exists.`); };

  function reservation(id: Id) {
    const r = one<Omit<Reservation, 'Balance'>>(RES + '\nWHERE r.ReservationID = ?', [Number(id)]);
    return r && withBalance(r);
  }

  return {
    onRun(f: (run: SqlRun) => void) { onRun = f; },
    dump, rows,
    reset() { build(SAMPLE); },

    /* guests */
    guests: (find = '') => rows<Guest & { Stays: number }>(`SELECT g.GuestID, g.FirstName, g.LastName, g.Phone, g.Email, COUNT(r.ReservationID) AS Stays
FROM GUEST AS g
  LEFT JOIN RESERVATION AS r ON g.GuestID = r.GuestID
WHERE INSTR(LOWER(CONCAT(g.FirstName, ' ', g.LastName, ' ', g.Email, ' ', COALESCE(g.Phone, ''))), ?) > 0
GROUP BY g.GuestID, g.FirstName, g.LastName, g.Phone, g.Email
ORDER BY g.LastName, g.FirstName`, [String(find).trim().toLowerCase()], 'List guests'),
    guest: (id: Id) => one<Guest>('SELECT * FROM GUEST WHERE GuestID = ?', [Number(id)]),
    addGuest(v: Input) {
      const p = [text(v.FirstName, 'First name', 25), text(v.LastName, 'Last name', 25), phone(v.Phone), email(v.Email)];
      write('Add guest', 'INSERT INTO GUEST (FirstName, LastName, Phone, Email)\nVALUES (?, ?, ?, ?)', p);
      return lastId();
    },
    editGuest(id: Id, v: Input) {
      const p = [text(v.FirstName, 'First name', 25), text(v.LastName, 'Last name', 25), phone(v.Phone), email(v.Email), Number(id)];
      must(write('Update guest', 'UPDATE GUEST\nSET FirstName = ?, LastName = ?, Phone = ?, Email = ?\nWHERE GuestID = ?', p), 'guest');
    },
    deleteGuest(id: Id) {
      const n = count('RESERVATION', 'GuestID', id);
      if (n) fail(`This guest has ${n} reservation${n > 1 ? 's' : ''}, so the foreign key blocks the delete. Delete the reservation${n > 1 ? 's' : ''} first.`);
      must(write('Delete guest', 'DELETE FROM GUEST\nWHERE GuestID = ?', [Number(id)]), 'guest');
    },

    /* room types and rooms */
    types: () => rows<RoomType & { Rooms: number }>(`SELECT t.TypeID, t.TypeName, t.PricePerNight, COUNT(rm.RoomNumber) AS Rooms
FROM ROOM_TYPE AS t
  LEFT JOIN ROOM AS rm ON t.TypeID = rm.TypeID
GROUP BY t.TypeID, t.TypeName, t.PricePerNight
ORDER BY t.PricePerNight`, [], 'List room types'),
    type: (id: Id) => one<RoomType>('SELECT * FROM ROOM_TYPE WHERE TypeID = ?', [Number(id)]),
    saveType(id: Id, v: Input) {
      const name = text(v.TypeName, 'Type name', 30), price = money(v.PricePerNight, 'Price per night');
      if (one('SELECT 1 AS x FROM ROOM_TYPE WHERE LOWER(TypeName) = LOWER(?) AND TypeID <> ?', [name, Number(id) || 0])) fail('A room type with that name already exists.');
      if (!id) { write('Add room type', 'INSERT INTO ROOM_TYPE (TypeName, PricePerNight)\nVALUES (?, ?)', [name, price]); return lastId(); }
      must(write('Update room type', 'UPDATE ROOM_TYPE\nSET TypeName = ?, PricePerNight = ?\nWHERE TypeID = ?', [name, price, Number(id)]), 'room type');
      return Number(id);
    },
    deleteType(id: Id) {
      const n = count('ROOM', 'TypeID', id);
      if (n) fail(`${n} room${n > 1 ? 's use' : ' uses'} this type, so the foreign key blocks the delete. Move or delete the room${n > 1 ? 's' : ''} first.`);
      must(write('Delete room type', 'DELETE FROM ROOM_TYPE\nWHERE TypeID = ?', [Number(id)]), 'room type');
    },
    rooms: () => rows<RoomWithPrice>(`SELECT rm.RoomNumber, rm.Floor, rm.TypeID, t.TypeName, t.PricePerNight
FROM ROOM AS rm
  JOIN ROOM_TYPE AS t ON rm.TypeID = t.TypeID
ORDER BY rm.RoomNumber`, [], 'List rooms'),
    room: (no: Id) => one<Room>('SELECT * FROM ROOM WHERE RoomNumber = ?', [Number(no)]),
    addRoom(v: Input) {
      const p = [whole(v.RoomNumber, 'Room number', 1, 9999), whole(v.TypeID, 'Room type', 1, 1e9), whole(v.Floor, 'Floor', 1, 99)];
      if (!one('SELECT 1 AS x FROM ROOM_TYPE WHERE TypeID = ?', [p[1]])) fail('That room type no longer exists.');
      write('Add room', 'INSERT INTO ROOM (RoomNumber, TypeID, Floor)\nVALUES (?, ?, ?)', p);
      return p[0];
    },
    // Changing the number also changes it in RESERVATION: ON UPDATE CASCADE.
    editRoom(old: Id, v: Input) {
      const p = [whole(v.RoomNumber, 'Room number', 1, 9999), whole(v.TypeID, 'Room type', 1, 1e9), whole(v.Floor, 'Floor', 1, 99), Number(old)];
      if (!one('SELECT 1 AS x FROM ROOM_TYPE WHERE TypeID = ?', [p[1]])) fail('That room type no longer exists.');
      must(write('Update room', 'UPDATE ROOM\nSET RoomNumber = ?, TypeID = ?, Floor = ?\nWHERE RoomNumber = ?', p), 'room');
    },
    deleteRoom(no: Id) {
      const n = count('RESERVATION', 'RoomNumber', no);
      if (n) fail(`Room ${no} has ${n} reservation${n > 1 ? 's' : ''}, so the foreign key blocks the delete. Move or delete the reservation${n > 1 ? 's' : ''} first.`);
      must(write('Delete room', 'DELETE FROM ROOM\nWHERE RoomNumber = ?', [Number(no)]), 'room');
    },
    isFree: (room: Id, ci: string, co: string, exceptId?: Id) => !clash(Number(room), ci, co, exceptId),

    /* reservations */
    reservations(f: ReservationFilter = {}) {
      const w: string[] = [], p: SqlValue[] = [];
      if (f.find && String(f.find).trim()) {
        w.push("INSTR(LOWER(CONCAT(g.FirstName, ' ', g.LastName, ' ', r.RoomNumber, ' #', r.ReservationID)), ?) > 0");
        p.push(String(f.find).trim().toLowerCase());
      }
      if (f.room && String(f.room).trim()) { w.push('r.RoomNumber = ?'); p.push(+f.room || 0); }
      if (f.id && String(f.id).trim()) { w.push('r.ReservationID = ?'); p.push(+f.id || 0); }
      if (f.guest && String(f.guest).trim()) {
        w.push("INSTR(LOWER(CONCAT(g.FirstName, ' ', g.LastName)), ?) > 0");
        p.push(String(f.guest).trim().toLowerCase().replace(/\s+/g, ' '));
      }
      if (f.guestId) { w.push('r.GuestID = ?'); p.push(Number(f.guestId)); }
      if (f.from) { w.push('r.CheckOut > ?'); p.push(f.from); }
      if (f.to) { w.push('r.CheckIn <= ?'); p.push(f.to); }
      return rows<Omit<Reservation, 'Balance'>>(RES + (w.length ? '\nWHERE ' + w.join('\n  AND ') : '') + '\nORDER BY r.CheckIn, r.ReservationID', p, 'List reservations').map(withBalance);
    },
    reservation,
    addReservation(v: Input) {
      write('Add reservation', 'INSERT INTO RESERVATION (GuestID, RoomNumber, CheckIn, CheckOut)\nVALUES (?, ?, ?, ?)', checkReservation(v));
      return lastId();
    },
    editReservation(id: Id, v: Input) {
      const p = checkReservation(v, Number(id));
      must(write('Update reservation', 'UPDATE RESERVATION\nSET GuestID = ?, RoomNumber = ?, CheckIn = ?, CheckOut = ?\nWHERE ReservationID = ?', [...p, Number(id)]), 'reservation');
    },
    deleteReservation(id: Id) {
      const n = count('PAYMENT', 'ReservationID', id);
      if (n) fail(`This reservation has ${n} payment${n > 1 ? 's' : ''}, so the foreign key blocks the delete. Remove the payment${n > 1 ? 's' : ''} first.`);
      must(write('Delete reservation', 'DELETE FROM RESERVATION\nWHERE ReservationID = ?', [Number(id)]), 'reservation');
    },

    /* payments */
    payments: (id: Id) => rows<Payment>('SELECT PaymentID, Amount, PaymentDate\nFROM PAYMENT\nWHERE ReservationID = ?\nORDER BY PaymentDate, PaymentID', [Number(id)], 'List payments'),
    addPayment(id: Id, v: Input) {
      const a = money(v.Amount, 'Amount'), d = date(v.PaymentDate, 'Payment date');
      const r = reservation(id) || fail('That reservation no longer exists.');
      if (a > r.Balance) fail(r.Balance > 0 ? `That is more than the ${r.Balance.toFixed(2)} still owed.` : 'This reservation is already paid in full.');
      write('Add payment', 'INSERT INTO PAYMENT (ReservationID, Amount, PaymentDate)\nVALUES (?, ?, ?)', [Number(id), a, d]);
      return lastId();
    },
    deletePayment(id: Id) { must(write('Remove payment', 'DELETE FROM PAYMENT\nWHERE PaymentID = ?', [Number(id)]), 'payment'); },

    /* the project's four reports */
    lastNames: () => [...new Set(rows<Pick<Guest, 'LastName'>>('SELECT LastName FROM GUEST ORDER BY LastName').map(r => r.LastName))],
    reportStays: (last: string) => rows<Pick<Reservation, 'FirstName' | 'LastName' | 'RoomNumber' | 'CheckIn' | 'CheckOut'>>(`SELECT g.FirstName, g.LastName, r.RoomNumber, r.CheckIn, r.CheckOut
FROM GUEST AS g
  JOIN RESERVATION AS r ON g.GuestID = r.GuestID
WHERE g.LastName = ?
ORDER BY r.CheckIn`, [String(last)], 'Report: guest stay history'),
    reportBetween: (a: string, b: string) => rows<Pick<Reservation, 'ReservationID' | 'LastName' | 'RoomNumber' | 'CheckIn' | 'CheckOut'>>(`SELECT r.ReservationID, g.LastName, r.RoomNumber, r.CheckIn, r.CheckOut
FROM RESERVATION AS r
  JOIN GUEST AS g ON r.GuestID = g.GuestID
WHERE r.CheckIn BETWEEN ? AND ?
ORDER BY r.CheckIn`, [a, b], 'Report: check-ins between two dates'),
    reportRevenue: () => rows<{ TypeName: string; TotalRevenue: number }>(`SELECT t.TypeName, SUM(p.Amount) AS TotalRevenue
FROM ROOM_TYPE AS t
  JOIN ROOM AS rm ON t.TypeID = rm.TypeID
  JOIN RESERVATION AS r ON rm.RoomNumber = r.RoomNumber
  JOIN PAYMENT AS p ON r.ReservationID = p.ReservationID
GROUP BY t.TypeID, t.TypeName
ORDER BY TotalRevenue DESC`, [], 'Report: revenue per room type').map(r => ({ ...r, TotalRevenue: cents(r.TotalRevenue) })),
    reportFree: (night: string) => rows<Pick<RoomWithPrice, 'RoomNumber' | 'TypeName' | 'PricePerNight'>>(`SELECT rm.RoomNumber, t.TypeName, t.PricePerNight
FROM ROOM AS rm
  JOIN ROOM_TYPE AS t ON rm.TypeID = t.TypeID
WHERE rm.RoomNumber NOT IN
  (SELECT RoomNumber FROM RESERVATION
   WHERE CheckIn <= ? AND CheckOut > ?)
ORDER BY rm.RoomNumber`, [night, night], 'Report: rooms available on one night')
  };
}
