'use client';
import { useRef } from 'react';
import type { Hotel } from '@/lib/hotel/db';
import { cad, day, many } from '@/lib/hotel/format';
import { DateField, Empty, Owing, ScreenHead, Table } from './parts';
import type { Choices, ScreenProps } from './types';

/* ---------- reservations ---------- */
export const loadReservations = (db: Hotel, { room, id, guest, from, to }: Choices) => db.reservations({ room, id, guest, from, to });

export function ReservationsScreen({ data: list, choices, choose, open }: ScreenProps<ReturnType<typeof loadReservations>>) {
  const { guest, room, id, from, to } = choices, searching = !!(guest || room || id || from || to);
  const first = useRef<HTMLInputElement>(null);
  return (
    <>
      <ScreenHead title="Reservation search" sub={`${many(list.length, 'reservation')} ${searching ? 'found' : 'in total'}`}>
        <button className="btn go" data-new="reservation" onClick={() => open({ kind: 'reservation' })}>New reservation</button>
      </ScreenHead>
      <div className="tools filters">
        <label className="wide">Guest name<input ref={first} type="search" id="guest" autoComplete="off" value={guest} onChange={e => choose({ guest: e.target.value })} /></label>
        <label>Room number<input type="search" id="room" inputMode="numeric" autoComplete="off" value={room} onChange={e => choose({ room: e.target.value })} /></label>
        <label>Reservation ID<input type="search" id="id" inputMode="numeric" autoComplete="off" value={id} onChange={e => choose({ id: e.target.value })} /></label>
        <DateField label="Staying from" id="from" optional value={from} onDate={date => choose({ from: date })} />
        <DateField label="Until" id="to" optional value={to} onDate={date => choose({ to: date })} />
        {searching && (
          <button className="btn" data-clear="1" onClick={() => { choose({ guest: '', room: '', id: '', from: '', to: '' }); first.current!.focus(); }}>Clear</button>
        )}
      </div>
      {list.length ? (
        <Table columns={['ID', 'Guest', 'Room', 'Check-in', 'Check-out', 'Total', 'Balance']} right={['Total', 'Balance']} rows={list.map(r => [
          <button key="id" className="link" data-edit="reservation" data-id={r.ReservationID} aria-label={`Open reservation ${r.ReservationID}`} onClick={() => open({ kind: 'reservation', id: r.ReservationID })}>#{r.ReservationID}</button>,
          <b key="guest">{r.FirstName} {r.LastName}</b>, `${r.RoomNumber} ${r.TypeName}`, day(r.CheckIn), day(r.CheckOut), cad(r.Total), <Owing key="balance" balance={r.Balance} />,
        ])} />
      ) : <Empty>No reservations match. Try a shorter name or clear the search.</Empty>}
    </>
  );
}

/* ---------- guests ---------- */
export const loadGuests = (db: Hotel, { findGuest }: Choices) => db.guests(findGuest);

export function GuestsScreen({ data: list, choices: { findGuest }, choose, open }: ScreenProps<ReturnType<typeof loadGuests>>) {
  return (
    <>
      <ScreenHead title="Guest management" sub={many(list.length, 'guest') + (findGuest ? ' found' : '')}>
        <button className="btn go" data-new="guest" onClick={() => open({ kind: 'guest' })}>New guest</button>
      </ScreenHead>
      <div className="tools filters">
        <label className="wide">Search<input type="search" id="gfind" placeholder="Name, email or phone" value={findGuest} onChange={e => choose({ findGuest: e.target.value })} /></label>
      </div>
      {list.length ? (
        <Table columns={['Guest', 'Phone', 'Email', 'Stays']} right={['Stays']} rows={list.map(g => [
          <button key="guest" className="link" data-edit="guest" data-id={g.GuestID} onClick={() => open({ kind: 'guest', id: g.GuestID })}>{g.FirstName} {g.LastName}</button>,
          g.Phone || 'Not given', <span key="email" className="email">{g.Email}</span>, g.Stays,
        ])} />
      ) : <Empty>No guests found.</Empty>}
    </>
  );
}

/* ---------- rooms and room types ---------- */
export const loadRooms = (db: Hotel) => ({ rooms: db.rooms(), types: db.types() });

export function RoomsScreen({ data: { rooms, types }, open }: ScreenProps<ReturnType<typeof loadRooms>>) {
  return (
    <>
      <ScreenHead title="Room management" sub={`${many(rooms.length, 'room')}, ${many(types.length, 'room type')}`} />
      <div className="two">
        <section>
          <div className="sec"><h2>Rooms</h2><button className="btn go" data-new="room" onClick={() => open({ kind: 'room' })}>New room</button></div>
          {rooms.length ? (
            <Table columns={['Room', 'Type', 'Floor', 'Per night']} right={['Per night']} rows={rooms.map(r => [
              <button key="room" className="link" data-edit="room" data-id={r.RoomNumber} onClick={() => open({ kind: 'room', id: r.RoomNumber })}>{r.RoomNumber}</button>,
              r.TypeName, r.Floor, cad(r.PricePerNight),
            ])} />
          ) : <Empty>No rooms yet.</Empty>}
        </section>
        <section>
          <div className="sec"><h2>Room types</h2><button className="btn go" data-new="type" onClick={() => open({ kind: 'type' })}>New type</button></div>
          {types.length ? (
            <Table columns={['Type', 'Rooms', 'Per night']} right={['Per night']} rows={types.map(t => [
              <button key="type" className="link" data-edit="type" data-id={t.TypeID} onClick={() => open({ kind: 'type', id: t.TypeID })}>{t.TypeName}</button>,
              t.Rooms, cad(t.PricePerNight),
            ])} />
          ) : <Empty>No room types yet.</Empty>}
          <p className="soft after">The price lives only in ROOM_TYPE. Change it once and every room of that type follows.</p>
        </section>
      </div>
    </>
  );
}
