'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Hotel, SqlRun } from '@/lib/hotel/db';
import { calendarStart, many } from '@/lib/hotel/format';
import { openHotel } from '@/lib/hotel/openHotel';
import { DatabaseScreen } from './DatabaseScreen';
import { DeskScreen, loadDesk } from './DeskScreen';
import { GuestForm, RoomForm, RoomTypeForm } from './forms';
import { HotelHeader } from './HotelHeader';
import { GuestsScreen, loadGuests, loadReservations, loadRooms, ReservationsScreen, RoomsScreen } from './ListScreens';
import { loadReports, ReportsScreen } from './ReportsScreen';
import { ReservationForm } from './ReservationForm';
import type { Choices, FormRequest, ScreenProps, View } from './types';

const TODAY = '2026-12-20'; /* the project's sample bookings are in December 2026, so the desk opens on that date */
const firstChoices: Choices = {
  today: TODAY, start: calendarStart(TODAY, false), month: false, jump: 0,
  room: '', id: '', guest: '', from: '', to: '', findGuest: '',
  night: '2026-12-03', checkInFrom: '2026-12-01', checkInTo: '2026-12-15', lastName: 'Lopez',
};

/* Runs database calls and notes the SQL behind them. */
function watch<Result>(db: Hotel, run: () => Result) {
  const log: SqlRun[] = [];
  db.onRun(entry => log.push(entry));
  return { result: run(), log };
}

/* A screen first loads its data, so the page knows which SQL it needed, and then draws it. */
type Draw = (props: Omit<ScreenProps<unknown>, 'data'>) => React.ReactNode;
function screen<Data>(load: (db: Hotel, choices: Choices) => Data, Screen: React.ComponentType<ScreenProps<Data>>) {
  return (db: Hotel, choices: Choices) => {
    const { result, log } = watch(db, () => load(db, choices));
    const draw: Draw = props => <Screen data={result} {...props} />;
    return { draw, log };
  };
}
const screens: Record<View, ReturnType<typeof screen>> = {
  desk: screen(loadDesk, DeskScreen),
  reservations: screen(loadReservations, ReservationsScreen),
  guests: screen(loadGuests, GuestsScreen),
  rooms: screen(loadRooms, RoomsScreen),
  reports: screen(loadReports, ReportsScreen),
  database: screen(() => null, DatabaseScreen),
};

/* The address decides which screen is open: /hotel-front-desk/#guests */
const onHash = (run: () => void) => { window.addEventListener('hashchange', run); return () => window.removeEventListener('hashchange', run); };
function currentView(): View {
  const name = location.hash.slice(1);
  return Object.hasOwn(screens, name) ? (name as View) : 'desk';
}

export function HotelApp() {
  const [db, setDb] = useState<Hotel>(), [failed, setFailed] = useState(false);
  const view = useSyncExternalStore(onHash, currentView, () => 'desk' as const);

  /* Every visit starts with the sample data. Changes live in memory only. */
  useEffect(() => {
    openHotel().then(setDb, () => setFailed(true));
    try { localStorage.removeItem('hotelFrontDesk1'); } catch { /* storage is blocked. An older version saved changes there */ }
    const back = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); };
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  return (
    <>
      <HotelHeader view={db && view} />
      {db ? <FrontDesk db={db} view={view} /> : (
        <main className="wrap" id="view">
          <div className="head"><div>
            <h1>Front desk</h1>
            <p className="soft" id="load">{failed ? 'The database could not start in this browser. Try reloading the page.' : 'Opening the database…'}</p>
          </div></div>
        </main>
      )}
    </>
  );
}

function FrontDesk({ db, view }: { db: Hotel; view: View }) {
  const [choices, setChoices] = useState(firstChoices);
  const [lastChange, setLastChange] = useState<SqlRun>();
  const [form, setForm] = useState<FormRequest | null>(null), [formNumber, setFormNumber] = useState(0);
  const [message, setMessage] = useState<Message>();
  const say = (text: string) => setMessage({ text });

  const close = useCallback(() => setForm(null), []);
  useEffect(() => onHash(close), [close]);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [view]);

  const open = (request: FormRequest) => {
    if (request.kind === 'room' && !db.types().length) return say('Add a room type first');
    if (request.kind === 'reservation' && !db.guests().length) return say('Add a guest first');
    if (request.kind === 'reservation' && !db.rooms().length) return say('Add a room first');
    setForm(request);
    if (request.kind !== 'guest' || !request.stepped) setFormNumber(n => n + 1); /* a new form starts empty */
  };
  const change = (run: () => void, done: string) => {
    const { log } = watch(db, run);
    setLastChange(log.findLast(entry => entry.write)); /* this also draws the screen again, with the new data */
    say(done);
  };
  const reset = () => { db.reset(); setLastChange(undefined); say('Sample data is back'); };

  const { draw, log } = screens[view](db, choices);
  const formProps = { db, today: choices.today, change, open, close };
  return (
    <>
      <main className="wrap" id="view" tabIndex={-1}>
        {draw({ choices, choose: changes => setChoices(now => ({ ...now, ...changes })), open, reset })}
      </main>
      <SqlLog runs={lastChange ? [{ ...lastChange, label: `Last change: ${lastChange.label}` }, ...log] : log} />
      <RecordDialog form={form} close={close}>
        {form?.kind === 'guest' && <GuestForm key={formNumber} id={form.id} {...formProps} />}
        {form?.kind === 'type' && <RoomTypeForm key={formNumber} id={form.id} {...formProps} />}
        {form?.kind === 'room' && <RoomForm key={formNumber} id={form.id} {...formProps} />}
        {form?.kind === 'reservation' && <ReservationForm key={formNumber} id={form.id} room={form.room} date={form.date} {...formProps} />}
      </RecordDialog>
      <Toast message={message} />
    </>
  );
}

/* A short message at the bottom of the screen. It fades out by itself. */
type Message = { text: string };
function Toast({ message }: { message?: Message }) {
  const [faded, setFaded] = useState<Message>();
  useEffect(() => {
    const timer = setTimeout(() => setFaded(message), 2600);
    return () => clearTimeout(timer);
  }, [message]);
  return <div id="toast" role="status" className={message && message !== faded ? 'on' : undefined}>{message?.text}</div>;
}

/* What this screen ran, plus the last change. */
function SqlLog({ runs }: { runs: SqlRun[] }) {
  return (
    <section id="sql" aria-label="SQL log"><div className="wrap"><details id="log">
      <summary>See the SQL behind this screen</summary>
      <div id="logs">
        {runs.map((run, i) => <div key={i}><h3>{run.label} ({many(run.rows, 'row')})</h3><pre tabIndex={0}>{run.sql};</pre></div>)}
        {!runs.length && <p>This screen shows the design, so it runs no queries.</p>}
      </div>
    </details></div></section>
  );
}

/* One dialog for every record. */
function RecordDialog({ form, close, children }: { form: FormRequest | null; close: () => void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!form) { el.close(); return; }
    if (!el.open) el.showModal();
    el.scrollTop = 0;
    /* A new record starts in its first field. A saved one does not, so phones keep the keyboard down. */
    if (form.kind !== 'guest' || !form.stepped) el.querySelector<HTMLElement>(form.id ? '#dt' : '#f input, #f select')!.focus();
  }, [form]);
  return (
    <dialog ref={dialog} id="dlg" aria-labelledby="dt" onClose={close} onClick={e => { if (e.target === dialog.current && e.nativeEvent.offsetY < 0) close(); }}>
      {children}
    </dialog>
  );
}
