'use client';
import type { Hotel } from '@/lib/hotel/db';
import { cad, day } from '@/lib/hotel/format';
import { DateField, Empty, ScreenHead, Table } from './parts';
import type { Choices, ScreenProps } from './types';

export function loadReports(db: Hotel, choices: Choices) {
  const names = db.lastNames(), lastName = names.includes(choices.lastName) ? choices.lastName : names[0] || '';
  return {
    names, lastName,
    stays: db.reportStays(lastName),
    checkIns: db.reportBetween(choices.checkInFrom, choices.checkInTo),
    revenue: db.reportRevenue(),
    free: db.reportFree(choices.night),
  };
}

export function ReportsScreen({ data, choices, choose }: ScreenProps<ReturnType<typeof loadReports>>) {
  const { names, lastName, stays, checkIns, revenue, free } = data, { night, checkInFrom, checkInTo } = choices;
  const most = Math.max(1, ...revenue.map(r => r.TotalRevenue));
  return (
    <>
      <ScreenHead title="Reports" sub="The four report queries from the project" />
      <section className="rep">
        <h2>Revenue by room type</h2>
        {revenue.length ? (
          <div className="rev">
            {revenue.map(r => [
              <span key={r.TypeName}>{r.TypeName}</span>,
              <i key={r.TypeName + ' bar'} style={{ width: `${r.TotalRevenue / most * 100}%` }} />,
              <b key={r.TypeName + ' total'}>{cad(r.TotalRevenue)}</b>,
            ])}
          </div>
        ) : <Empty>No payments yet.</Empty>}
      </section>
      <section className="rep">
        <h2>Rooms free on one night</h2>
        <div className="tools"><DateField label="Night" id="night" required value={night} onDate={date => choose({ night: date })} /></div>
        {free.length
          ? <Table columns={['Room', 'Type', 'Per night']} right={['Per night']} rows={free.map(r => [<b key="room">{r.RoomNumber}</b>, r.TypeName, cad(r.PricePerNight)])} />
          : <Empty>Every room is taken that night.</Empty>}
      </section>
      <section className="rep">
        <h2>Check-ins between two dates</h2>
        <div className="tools">
          <DateField label="From" id="ra" required value={checkInFrom} onDate={date => choose({ checkInFrom: date })} />
          <DateField label="To" id="rb" required value={checkInTo} onDate={date => choose({ checkInTo: date })} />
        </div>
        {checkInFrom > checkInTo ? <Empty>The first date is after the second one.</Empty>
          : checkIns.length ? <Table columns={['ID', 'Guest', 'Room', 'Check-in', 'Check-out']} rows={checkIns.map(r => [`#${r.ReservationID}`, r.LastName, r.RoomNumber, day(r.CheckIn), day(r.CheckOut)])} />
          : <Empty>Nobody checks in between those dates.</Empty>}
      </section>
      <section className="rep">
        <h2>Stay history for one last name</h2>
        <div className="tools"><label>Last name<select id="last" value={lastName} onChange={e => choose({ lastName: e.target.value })}>{names.map(n => <option key={n}>{n}</option>)}</select></label></div>
        {stays.length
          ? <Table columns={['Guest', 'Room', 'Check-in', 'Check-out']} rows={stays.map(r => [`${r.FirstName} ${r.LastName}`, r.RoomNumber, day(r.CheckIn), day(r.CheckOut)])} />
          : <Empty>No stays on record.</Empty>}
      </section>
    </>
  );
}
