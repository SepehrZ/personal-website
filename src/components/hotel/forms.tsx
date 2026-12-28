'use client';
import { cad, day } from '@/lib/hotel/format';
import { Table } from './parts';
import { DialogTitle, Field, RecordForm } from './RecordForm';
import type { FormProps } from './types';

export function GuestForm({ id, db, change, open, close }: FormProps & { id?: number }) {
  const guest = db.guest(id);
  /* Previous and Next go round in a circle, like the Access form. */
  const step = (by: number) => {
    const all = db.guests().map(g => g.GuestID);
    open({ kind: 'guest', id: all[(all.indexOf(id!) + by + all.length) % all.length], stepped: true });
  };
  return (
    <>
      <DialogTitle>{id ? 'Guest management' : 'New guest'}</DialogTitle>
      {id && (
        <div className="step">
          <button className="btn go" type="button" data-step="-1" onClick={() => step(-1)}>Previous guest</button>
          <button className="btn go" type="button" data-step="1" onClick={() => step(1)}>Next guest</button>
        </div>
      )}
      <RecordForm key={id} close={close} hint="Demo only. Use made-up details. They are gone when you reload or close the page."
        saveLabel={id ? 'Save' : 'Add guest'} removeLabel="Delete guest"
        save={v => change(() => { if (id) db.editGuest(id, v); else db.addGuest(v); }, id ? 'Guest updated' : 'Guest added')}
        remove={id ? () => change(() => db.deleteGuest(id), 'Guest deleted') : undefined}>
        <Field half name="FirstName" label="First name" defaultValue={guest?.FirstName} maxLength={25} autoComplete="off" />
        <Field half name="LastName" label="Last name" defaultValue={guest?.LastName} maxLength={25} autoComplete="off" />
        <Field name="Email" label="Email" defaultValue={guest?.Email} type="email" maxLength={100} autoComplete="off" />
        <Field name="Phone" label="Phone (optional)" defaultValue={guest?.Phone ?? ''} type="tel" maxLength={20} placeholder="604-555-0101" autoComplete="off" />
      </RecordForm>
      {id && <GuestStays id={id} db={db} open={open} />}
    </>
  );
}

function GuestStays({ id, db, open }: Pick<FormProps, 'db' | 'open'> & { id: number }) {
  const list = db.reservations({ guestId: id });
  return (
    <div className="pays">
      <h2>Guest reservations</h2>
      {list.length ? (
        <Table columns={['ID', 'Room', 'Check-in', 'Check-out']} rows={list.map(r => [
          <button key="id" className="link" type="button" data-open={r.ReservationID} aria-label={`Open reservation ${r.ReservationID}`} onClick={() => open({ kind: 'reservation', id: r.ReservationID })}>#{r.ReservationID}</button>,
          r.RoomNumber, day(r.CheckIn), day(r.CheckOut),
        ])} />
      ) : <p className="soft">None yet.</p>}
    </div>
  );
}

export function RoomTypeForm({ id, db, change, close }: FormProps & { id?: number }) {
  const type = db.type(id);
  return (
    <>
      <DialogTitle>{id ? 'Edit room type' : 'New room type'}</DialogTitle>
      <RecordForm close={close} hint={id ? 'A new price applies to every reservation of this type, past ones too, so their balances can change.' : ''}
        save={v => change(() => db.saveType(id, v), id ? 'Room type updated' : 'Room type added')}
        remove={id ? () => change(() => db.deleteType(id), 'Room type deleted') : undefined}>
        <Field name="TypeName" label="Name" defaultValue={type?.TypeName} maxLength={30} />
        <Field name="PricePerNight" label="Price per night ($)" defaultValue={type?.PricePerNight.toFixed(2)} inputMode="decimal" />
      </RecordForm>
    </>
  );
}

export function RoomForm({ id, db, change, close }: FormProps & { id?: number }) {
  const room = db.room(id);
  return (
    <>
      <DialogTitle>{id ? `Room ${id}` : 'Add room'}</DialogTitle>
      <RecordForm close={close} saveLabel={id ? 'Save' : 'Create room'} removeLabel="Delete room"
        save={v => change(() => { if (id) db.editRoom(id, v); else db.addRoom(v); }, id ? 'Room updated' : 'Room added')}
        remove={id ? () => change(() => db.deleteRoom(id), 'Room deleted') : undefined}>
        <Field half name="RoomNumber" label="Room number" defaultValue={room?.RoomNumber} inputMode="numeric" maxLength={4} />
        <Field half name="Floor" label="Floor" defaultValue={room?.Floor} inputMode="numeric" maxLength={2} />
        <label>Type
          <select id="TypeID" name="TypeID" defaultValue={room?.TypeID}>
            {db.types().map(t => <option key={t.TypeID} value={t.TypeID}>{t.TypeName}, {cad(t.PricePerNight)}</option>)}
          </select>
        </label>
      </RecordForm>
    </>
  );
}
