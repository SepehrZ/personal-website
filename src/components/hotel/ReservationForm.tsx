'use client';
import { useState } from 'react';
import { addDays, nights } from '@/lib/hotel/db';
import { cad, day, isDate, many } from '@/lib/hotel/format';
import { ConfirmButton, Owing } from './parts';
import { DialogTitle, Field, formValues, messageOf, RecordForm } from './RecordForm';
import type { FormProps } from './types';

const dates = { type: 'date', min: '2000-01-01', max: '2099-12-31' };

export function ReservationForm({ id, room, date, ...props }: FormProps & { id?: number; room?: number; date?: string }) {
  const { db, today, change, open, close } = props;
  const saved = db.reservation(id), rooms = db.rooms();
  const [checkIn, setCheckIn] = useState(saved?.CheckIn ?? date ?? today);
  const [checkOut, setCheckOut] = useState(saved?.CheckOut ?? addDays(checkIn, 1));
  const [picked, setPicked] = useState(saved?.RoomNumber ?? room); /* empty until the visitor chooses a room */

  /* Show which rooms are taken for these dates, and start on the first free one. */
  const ok = isDate(checkIn) && isDate(checkOut) && checkOut > checkIn;
  const isFree = (no: number) => !ok || db.isFree(no, checkIn, checkOut, id);
  const chosen = rooms.find(r => r.RoomNumber === picked) ?? rooms.find(r => isFree(r.RoomNumber)) ?? rooms[0];
  const count = ok ? nights(checkIn, checkOut) : 0;
  const hint = !ok ? 'Pick a check-out date after check-in.' : isFree(chosen.RoomNumber) ? many(count, 'night') : `Room ${chosen.RoomNumber} is taken for those dates.`;

  return (
    <>
      <DialogTitle>{id ? `Reservation #${id}` : 'New reservation'}</DialogTitle>
      <RecordForm close={close} hint={hint} saveLabel={id ? 'Save' : 'Save reservation'}
        clear={id ? undefined : () => open({ kind: 'reservation' })}
        save={v => change(() => { if (id) db.editReservation(id, v); else db.addReservation(v); }, id ? 'Reservation updated' : 'Reservation added')}
        remove={id ? () => change(() => db.deleteReservation(id), 'Reservation deleted') : undefined}>
        <label>Guest
          <select id="GuestID" name="GuestID" defaultValue={saved?.GuestID ?? ''}>
            {!id && <option value="">Choose a guest</option>}
            {db.guests().map(g => <option key={g.GuestID} value={g.GuestID}>{g.LastName}, {g.FirstName}</option>)}
          </select>
        </label>
        <Field half name="CheckIn" label="Check-in" {...dates} value={checkIn} onChange={e => {
          const v = e.target.value;
          setCheckIn(v);
          if (isDate(v) && checkOut <= v) setCheckOut(addDays(v, 1));
        }} />
        <Field half name="CheckOut" label="Check-out" {...dates} value={checkOut} onChange={e => setCheckOut(e.target.value)} />
        <label>Room
          <select id="RoomNumber" name="RoomNumber" value={chosen.RoomNumber} onChange={e => setPicked(+e.target.value)}>
            {rooms.map(r => <option key={r.RoomNumber} value={r.RoomNumber}>{`${r.RoomNumber} ${r.TypeName}, ${cad(r.PricePerNight)}${isFree(r.RoomNumber) ? '' : ' (taken)'}`}</option>)}
          </select>
        </label>
        <label className="half">Price per night<output id="price">{cad(chosen.PricePerNight)}</output></label>
        <label className="half">Total amount<output id="total">{count ? cad(count * chosen.PricePerNight) : ''}</output></label>
      </RecordForm>
      {id && <Payments id={id} {...props} />}
    </>
  );
}

function Payments({ id, db, today, change }: FormProps & { id: number }) {
  const [error, setError] = useState('');
  const reservation = db.reservation(id);
  if (!reservation) return null; /* it was just deleted, and the dialog is closing */
  const { Paid, Total, Balance } = reservation;
  const attempt = (run: () => void, message: string) => { try { change(run, message); setError(''); } catch (e) { setError(messageOf(e)); } };
  const errorLine = <p className="err" id="perr" role="alert">{error}</p>;
  return (
    <div className="pays" id="pays">
      <h2>Payments</h2>
      <p className="soft">{cad(Paid)} of {cad(Total)} paid. <Owing balance={Balance} /></p>
      <ul>
        {db.payments(id).map(p => (
          <li key={p.PaymentID}>
            <span>{day(p.PaymentDate)}</span><b>{cad(p.Amount)}</b>
            <ConfirmButton data-pay={p.PaymentID} aria-label={`Remove payment of ${cad(p.Amount)}`} label="Remove" ask="Sure?" act={() => attempt(() => db.deletePayment(p.PaymentID), 'Payment removed')} />
          </li>
        ))}
      </ul>
      {Balance > 0 ? (
        /* a new balance starts a new form, filled in with what is still owed */
        <form key={Balance} id="pf" noValidate onSubmit={e => { e.preventDefault(); const values = formValues(e.currentTarget); attempt(() => db.addPayment(id, values), 'Payment added'); }}>
          <Field half name="Amount" label="Amount ($)" defaultValue={Balance.toFixed(2)} inputMode="decimal" />
          <Field half name="PaymentDate" label="Paid on" {...dates} defaultValue={today} />
          {errorLine}
          <div className="acts"><button className="btn" type="submit">Add payment</button></div>
        </form>
      ) : errorLine}
    </div>
  );
}
