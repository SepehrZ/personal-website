'use client';
import Image from 'next/image';
import { ConfirmButton, ScreenHead, Table } from './parts';
import type { ScreenProps } from './types';

const tables = [
  ['GUEST', 'GuestID', 'None'],
  ['ROOM_TYPE', 'TypeID', 'None'],
  ['ROOM', 'RoomNumber', 'TypeID'],
  ['RESERVATION', 'ReservationID', 'GuestID, RoomNumber'],
  ['PAYMENT', 'PaymentID', 'ReservationID'],
];
const facts = [
  ['Why room type is separate', 'The price lives in one place. Change it once and every room of that type follows.'],
  ['Why payment is separate', 'A reservation can be paid in parts, so each payment gets its own row. Reservation 2 has two.'],
  ['Why it is in 3NF', 'Every column depends on the key, the whole key and nothing but the key, so there are no update, insert or delete anomalies.'],
  ['What the rules do', 'Foreign keys stop you deleting a guest, room or reservation that other records need. Emails and room numbers must be unique, and check-out must be after check-in. Try to break one.'],
  ['How it runs', 'The project was built in MySQL with Microsoft Access forms. This web version loads the same tables into SQLite, a small SQL database that runs inside the browser, so it needs no server.'],
  ['Who built it', 'Database and E-R design by Sepehr Sheikhani. The original Access forms, which these screens follow, were built by a teammate.'],
];

export function DatabaseScreen({ reset }: ScreenProps<null>) {
  return (
    <>
      <ScreenHead title="Hotel reservation database" sub="CSIS 2300 Database I group project, Douglas College" />
      <div className="scroll er" tabIndex={0} role="region" aria-label="E-R diagram">
        <Image src="/hotel-front-desk/er-diagram.png" width={1648} height={975} loading="eager"
          alt="E-R diagram. A guest makes many reservations. Each reservation is booked in one room. Each room has one room type. A reservation is paid by many payments." />
      </div>
      <div className="gap"><h2>Tables and keys</h2><Table columns={['Table', 'Primary key', 'Foreign keys']} rows={tables.map(([name, key, foreign]) => [<b key="name">{name}</b>, key, foreign])} /></div>
      <div className="facts">
        {facts.map(([title, text]) => <div key={title}><h2>{title}</h2><p>{text}</p></div>)}
        <div>
          <h2>Your changes</h2>
          <p className="before">They last until you reload or close the page. Nobody else sees them.</p>
          <ConfirmButton id="reset" label="Reset sample data" ask="Erase my changes?" act={reset} />
        </div>
      </div>
    </>
  );
}
