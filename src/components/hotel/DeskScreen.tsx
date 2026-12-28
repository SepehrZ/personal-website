'use client';
import { useLayoutEffect, useRef } from 'react';
import { addDays, addMonths, dayNo, daysInMonth, type Hotel, type Reservation } from '@/lib/hotel/db';
import { cad, calendarStart, day, formatDate, isDate } from '@/lib/hotel/format';
import { DateField, Empty, ScreenHead } from './parts';
import type { Choices, ScreenProps } from './types';

type Data = ReturnType<typeof loadDesk>;
export const loadDesk = (db: Hotel) => ({ rooms: db.rooms(), reservations: db.reservations() });

const isWeekend = (date: string) => [0, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay());

export function DeskScreen({ data: { rooms, reservations }, choices, choose, open }: ScreenProps<Data>) {
  const { today, start, month } = choices;
  const length = month ? daysInMonth(start) : 14, end = addDays(start, length - 1);
  const inHouse = reservations.filter(r => r.CheckIn <= today && r.CheckOut > today);
  const numbers = [
    [reservations.filter(r => r.CheckIn === today).length, 'arriving'],
    [reservations.filter(r => r.CheckOut === today).length, 'leaving'],
    [`${inHouse.length} of ${rooms.length}`, 'rooms taken tonight'],
    [cad(reservations.reduce((sum, r) => sum + Math.max(0, r.Balance), 0)), 'owing on all reservations'],
  ];
  const jump = (changes: Partial<Choices>) => choose({ ...changes, jump: choices.jump + 1 });
  const show = (asMonth: boolean) => jump({ month: asMonth, start: calendarStart(today, asMonth) });
  const move = (by: -1 | 1) => {
    const to = month ? addMonths(start, by) : addDays(start, by * 7);
    jump(isDate(to) && isDate(addDays(to, 13)) ? { start: to } : {});
  };

  return (
    <>
      <ScreenHead title="Front desk" sub={`Sample data. The desk is set to ${formatDate(today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.`}>
        <div className="tools">
          <DateField label="Desk date" id="today" value={today} onDate={date => jump({ today: date, start: calendarStart(date, month) })} />
          <button className="btn go" data-new="reservation" onClick={() => open({ kind: 'reservation' })}>New reservation</button>
        </div>
      </ScreenHead>
      <div className="nums">{numbers.map(([number, name]) => <div key={name}><b>{number}</b><span>{name}</span></div>)}</div>
      <div className="pager">
        <h2>
          {month
            ? <>{formatDate(start, { month: 'long', year: 'numeric' })}<span>{length} days</span></>
            : `${formatDate(start, { month: 'short', day: 'numeric', ...(start.slice(0, 4) === end.slice(0, 4) ? {} : { year: 'numeric' }) })} to ${day(end)}`}
        </h2>
        <div className="seg" role="group" aria-label="Calendar view">
          <button data-view="week" aria-pressed={!month} onClick={() => show(false)}>2 weeks</button>
          <button data-view="month" aria-pressed={month} onClick={() => show(true)}>Month</button>
        </div>
        <div className="seg">
          <button data-move="-7" aria-label={month ? 'Previous month' : 'One week earlier'} onClick={() => move(-1)}>‹</button>
          <button data-move="0" onClick={() => show(month)}>Today</button>
          <button data-move="7" aria-label={month ? 'Next month' : 'One week later'} onClick={() => move(1)}>›</button>
        </div>
      </div>
      {rooms.length ? (
        <>
          <Board rooms={rooms} reservations={reservations} choices={choices} length={length} open={open} />
          <p className="key soft"><span><i />Paid</span><span><i className="o" />Still owes</span><span>One box is one night, so the check-out day stays free. Tap a free box to book it.</span></p>
        </>
      ) : <Empty>There are no rooms yet. Add one on the Rooms screen.</Empty>}
    </>
  );
}

/* One row for each room, one box for each night. A stay fills the boxes from check-in to the night before check-out. */
function Board({ rooms, reservations, choices, length, open }: Data & Pick<ScreenProps<Data>, 'choices' | 'open'> & { length: number }) {
  const { today, start, month, jump } = choices;
  const board = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    board.current!.scrollLeft = Math.max(0, dayNo(today) - dayNo(start) - 1) * (month ? 33 : 42); /* the width of one day in hotel.css */
  }, [today, start, month, jump]);

  const days = Array.from({ length }, (_, i) => addDays(start, i));
  const dayClass = (d: string) => [d === today && 'now', isWeekend(d) && 'we', d.endsWith('-01') && d !== start && 'first'].filter(Boolean).join(' ');

  return (
    <div ref={board} className={month ? 'board month' : 'board'} id="board" style={{ '--n': length } as React.CSSProperties} tabIndex={0} role="region" aria-label="Room calendar"><div>
      <div className="bh">
        <div className="rn"><span>Room</span></div>
        <div className="days">
          {days.map(d => (
            <span key={d} className={dayClass(d)}>{formatDate(d, d.endsWith('-01') && !month ? { month: 'short' } : { weekday: month ? 'narrow' : 'short' })}<b>{+d.slice(8)}</b></span>
          ))}
        </div>
      </div>
      {rooms.map(({ RoomNumber, TypeName }) => {
        const stays = reservations.filter(r => r.RoomNumber === RoomNumber);
        return (
          <div key={RoomNumber} className="br">
            <div className="rn"><b>{RoomNumber}</b><span>{TypeName}</span></div>
            <div className="track">
              {days.map(d => stays.some(r => r.CheckIn <= d && r.CheckOut > d)
                ? <i key={d} className={`cell ${dayClass(d)}`} />
                : <button key={d} className={`cell ${dayClass(d)}`} tabIndex={-1} data-new="reservation" data-room={RoomNumber} data-date={d}
                    aria-label={`Book room ${RoomNumber} from ${day(d)}`} onClick={() => open({ kind: 'reservation', room: RoomNumber, date: d })}>+</button>)}
              {stays.map(r => <Stay key={r.ReservationID} stay={r} start={start} length={length} month={month} onOpen={() => open({ kind: 'reservation', id: r.ReservationID })} />)}
            </div>
          </div>
        );
      })}
    </div></div>
  );
}

function Stay({ stay: r, start, length, month, onOpen }: { stay: Reservation; start: string; length: number; month: boolean; onOpen: () => void }) {
  const from = dayNo(r.CheckIn) - dayNo(start), to = dayNo(r.CheckOut) - dayNo(start);
  const left = Math.max(0, from), right = Math.min(length, to);
  if (right <= left) return null;
  const cutLeft = from < 0, cutRight = to > length; /* the stay goes on outside the calendar */
  const tiny = month && right - left === 1; /* no room for a name: show initials */
  const name = `${r.FirstName} ${r.LastName}`, dates = `${day(r.CheckIn)} to ${day(r.CheckOut)}`, owes = r.Balance > 0;
  const gapLeft = cutLeft ? 0 : 3, gapRight = cutRight ? 0 : 3;
  return (
    <button className={['bar', owes && 'owe', cutLeft && 'cl', cutRight && 'cr', tiny && 'one'].filter(Boolean).join(' ')}
      style={{ left: `calc(${left / length * 100}% + ${gapLeft}px)`, width: `calc(${(right - left) / length * 100}% - ${gapLeft + gapRight}px)` }}
      data-edit="reservation" data-id={r.ReservationID} title={`${name}, ${dates}`} onClick={onOpen}
      aria-label={`Reservation ${r.ReservationID}: ${name}, room ${r.RoomNumber}, ${dates}, ${owes ? cad(r.Balance) + ' owing' : 'paid'}`}>
      {tiny ? r.FirstName[0] + r.LastName[0] : r.LastName}{owes && !month && `, owes ${cad(r.Balance).replace('.00', '')}`}
    </button>
  );
}
