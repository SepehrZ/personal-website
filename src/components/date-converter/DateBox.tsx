'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { calInfo, dayNumber, explain, findDate, numbers, orderOf, startDay, writeDate, type Order } from '@/lib/date/calendars.ts';
import { today } from '@/lib/date/zones.ts';
import { useConverter } from './context';
import { MonthPicker } from './MonthPicker';
import { useOutsideClick } from './useOutsideClick';

/* "date" is the last good date. "good" is false while the boxes are empty or wrong. */
export type DateValue = { date: Date; good: boolean };
export const goodDate = ({ date, good }: DateValue) => (good ? date : null);

type Part = 'd' | 'm' | 'y';
type Box = React.RefObject<HTMLInputElement | null>;
const parts = {
  d: { name: 'Day', length: 2, hint: 'DD' },
  m: { name: 'Month', length: 2, hint: 'MM' },
  y: { name: 'Year', length: 4, hint: 'YYYY' },
};

const read = (box: Box) => box.current!.value;
const write = (box: Box, text: string | number) => { box.current!.value = String(text); };

type Props = {
  id: string;
  prefix: string; /* starts the id of every field in this box */
  label: string;
  cal?: string;
  value: DateValue;
  onChange: (value: DateValue) => void;
  withToday?: boolean;
  withOrder?: boolean;
};

/* Day, month and year boxes, plus a month to pick from. For another calendar, give it a new key. */
export function DateBox({ id, prefix, label, cal = 'gregory', value, onChange, withToday, withOrder = true }: Props) {
  const { order } = useConverter();
  const { date, good } = value, { type: canType, yearDigits = 4 } = calInfo(cal);
  const tooEarly = dayNumber(date) < startDay(cal);
  const [note, setNote] = useState(tooEarly ? 'This calendar starts later than your last date. Type a new date.' : '');
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null), fields = useRef<HTMLDivElement>(null), field = useRef<HTMLDivElement>(null);
  const pickButton = useRef<HTMLButtonElement>(null), popup = useRef<HTMLDivElement>(null);
  /* The boxes keep what is typed, also when it is not a date yet */
  const dayBox = useRef<HTMLInputElement>(null), monthBox = useRef<HTMLInputElement>(null), yearBox = useRef<HTMLInputElement>(null);
  const boxes = { d: dayBox, m: monthBox, y: yearBox };
  const jumped = useRef(false); /* true just after a full box moved us to the next one by itself */
  const typedIn = useRef(false); /* true when a box changed since it got the focus */

  const keys: Part[] = orderOf(cal, order) === 'dmy' ? ['d', 'm', 'y'] : ['m', 'd', 'y'];
  const start = canType && !tooEarly ? numbers(date, cal) : undefined;

  const set = (newDate: Date) => {
    if (canType) {
      const n = numbers(newDate, cal);
      for (const key of keys) write(boxes[key], n[key]);
    }
    setNote('');
    onChange({ date: newDate, good: true });
  };

  /* Read the boxes. "done" is true when the person has finished typing, "inside" when they are still in one of the boxes. */
  const check = (done: boolean, inside: boolean) => {
    const [d, m, y] = (['d', 'm', 'y'] as const).map(key => read(boxes[key]));
    let message = '', found: Date | null = null;
    if (!d || !m || !y) {
      if (done && !inside) message = 'Please fill in the day, month and year.';
    } else if (yearDigits === 4 && y.length < 3) {
      /* 26 could mean 1926 or 2026, so ask instead of guessing (0026 still works for the real year 26) */
      if (done) message = 'Please type all 4 digits of the year.';
    } else if (done || y.length >= yearDigits) {
      found = findDate(cal, +y, +m, +d);
      if (!found) message = explain(cal, +y, +m, +d);
    }
    setNote(message);
    onChange(found ? { date: found, good: true } : { date, good: false });
  };

  const typed = (key: Part) => {
    const next = boxes[keys[keys.indexOf(key) + 1]] as Box | undefined, digits = read(boxes[key]).replace(/\D/g, '');
    if (digits !== read(boxes[key])) write(boxes[key], digits);
    jumped.current = false;
    typedIn.current = true;
    check(false, true);
    if (next && digits.length === 2) { next.current!.focus(); jumped.current = true; }
  };
  /* "/" goes to the next box, Backspace in an empty box goes back */
  const moveByKey = (e: React.KeyboardEvent, key: Part) => {
    const place = keys.indexOf(key), empty = !read(boxes[key]);
    if (['/', '-', '.', ' '].includes(e.key)) {
      e.preventDefault();
      /* in 25/12/2027 the page already moved on after "25", so that "/" must not move it again */
      if (!jumped.current && !empty && place < 2) boxes[keys[place + 1]].current!.focus();
      return;
    }
    jumped.current = false;
    if (e.key === 'Backspace' && empty && place > 0) {
      e.preventDefault();
      boxes[keys[place - 1]].current!.focus();
    }
    if (e.key === 'Enter') check(true, true);
  };
  /* pasting 27/12/2026 or 2026-12-27 fills all three boxes */
  const paste = (e: React.ClipboardEvent) => {
    const found = e.clipboardData.getData('text').match(/\d+/g);
    if (found?.length !== 3) return;
    e.preventDefault();
    const places: Part[] = found[0].length > 2 ? ['y', 'm', 'd'] : keys;
    places.forEach((key, i) => { write(boxes[key], found[i].slice(0, parts[key].length)); });
    check(true, true);
  };
  /* Leaving a box checks what was typed in it. After leaving all of them with one still empty, it is fair to ask. */
  const leave = (e: React.FocusEvent) => {
    const inside = fields.current!.contains(e.relatedTarget);
    if (typedIn.current || (!inside && !good)) check(true, inside);
    typedIn.current = false;
  };

  /* Open the month where there is room: under the date, or above it when the bottom of the screen is too close.
     It never makes the page longer, so the page does not jump. */
  useLayoutEffect(() => {
    if (!open) return;
    const spot = field.current!.getBoundingClientRect(), gap = 14;
    const below = window.innerHeight - spot.bottom - gap, above = spot.top - gap;
    popup.current!.classList.toggle('up', popup.current!.offsetHeight > below && above > below);
  }, [open]);
  useOutsideClick(host, open, () => setOpen(false));
  const closeAndReturn = () => { setOpen(false); pickButton.current!.focus({ preventScroll: true }); };

  return (
    <div ref={host} className="ctl datebox" id={id} role="group" aria-label={label} onKeyDown={e => { if (e.key === 'Escape' && open) closeAndReturn(); }}>
      <div className="dateline">
        <div ref={field} className="datefield">
          <div ref={fields} className="fields">
            {canType ? keys.map((key, i) => (
              <PartBox key={key} part={key} id={prefix + key} noteId={`${prefix}note`} start={start?.[key]} wrong={!!note} slash={i > 0} input={boxes[key]}
                onTyped={typed} onKey={moveByKey} onLeave={leave} onPaste={paste} onPress={() => { jumped.current = false; }} />
            )) : <b className="vo">{writeDate(date, cal, order)}</b>}
          </div>
          <button ref={pickButton} type="button" className="pick" id={`${prefix}pick`} aria-label={open ? 'Close calendar' : 'Pick from calendar'}
            aria-expanded={open} aria-controls={`${prefix}grid`} onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14v12H3zM3 9h14M7 2.5V6M13 2.5V6" /></svg>
          </button>
        </div>
        {withToday && <button type="button" className="btn" id="todayBtn" onClick={() => set(today())}>Today</button>}
      </div>
      <div ref={popup} className="grid" id={`${prefix}grid`} hidden={!open}>
        {/* a new key goes back to the month of the date */}
        {open && <MonthPicker key={dayNumber(date)} date={date} cal={cal} onPick={day => { set(day); closeAndReturn(); }} />}
      </div>
      <p className="note" id={`${prefix}note`} role="status">{note}</p>
      {withOrder && cal === 'gregory' && <OrderChoice name={`${prefix}order`} />}
      {/* calendars with one format show it instead of a choice */}
      {cal !== 'gregory' && canType && <p className="fixedorder">{keys[0] === 'd' ? 'Day / Month / Year' : 'Month / Day / Year'}</p>}
    </div>
  );
}

/* The box for the day, the month or the year, with a slash before it. */
function PartBox({ part, id, noteId, start, wrong, slash, input, onTyped, onKey, onLeave, onPaste, onPress }: {
  part: Part; id: string; noteId: string; start?: number; wrong: boolean; slash: boolean; input: Box;
  onTyped: (part: Part) => void; onKey: (e: React.KeyboardEvent, part: Part) => void;
  onLeave: (e: React.FocusEvent) => void; onPaste: (e: React.ClipboardEvent) => void; onPress: () => void;
}) {
  const { name, length, hint } = parts[part];
  return (
    <>
      {slash && <span className="slash">/</span>}
      <span className={`fld fld-${part}`}>
        <input ref={input} type="text" inputMode="numeric" autoComplete="off" id={id} maxLength={length} placeholder={hint}
          defaultValue={start} aria-describedby={noteId} aria-invalid={wrong} onFocus={e => e.target.select()} onChange={() => onTyped(part)}
          onPointerDown={onPress} onBlur={onLeave} onKeyDown={e => onKey(e, part)} onPaste={onPaste} />
        <label className="fl sr" htmlFor={id}>{name}</label>
      </span>
    </>
  );
}

const orders: [Order, string][] = [['dmy', 'Day/Month'], ['mdy', 'Month/Day']];
/* Day/Month or Month/Day, right under the date it belongs to. All copies on the page stay the same. */
function OrderChoice({ name }: { name: string }) {
  const { order, setOrder } = useConverter();
  return (
    <div className="radios order" role="radiogroup" aria-label="Date order">
      {orders.map(([choice, text]) => (
        <label key={choice}><input type="radio" name={name} value={choice} checked={order === choice} onChange={() => setOrder(choice)} />{text}</label>
      ))}
    </div>
  );
}
