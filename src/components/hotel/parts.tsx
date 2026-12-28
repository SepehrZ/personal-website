'use client';
import { useEffect, useRef, useState } from 'react';
import { TypedTitle } from '@/components/TypedTitle';
import { cad, isDate } from '@/lib/hotel/format';

/* Small parts that the hotel screens and forms share.
   The data-... attributes on buttons are what tests/browser/hotel.mjs clicks on. */

export function ScreenHead({ title, sub, children }: { title: string; sub: string; children?: React.ReactNode }) {
  return <div className="head"><div><TypedTitle>{title}</TypedTitle><p className="soft">{sub}</p></div>{children}</div>;
}

/* Columns named in "right" hold numbers and line up on the right. On phones a wide table turns into cards. */
export function Table({ columns, right = [], rows }: { columns: string[]; right?: string[]; rows: React.ReactNode[][] }) {
  const side = (column: string) => (right.includes(column) ? 'r' : undefined);
  return (
    <table className={columns.length > 4 || columns.includes('Email') ? 'stack' : undefined}>
      <thead><tr>{columns.map(c => <th key={c} scope="col" className={side(c)}>{c}</th>)}</tr></thead>
      <tbody>
        {rows.map((cells, i) => <tr key={i}>{cells.map((cell, j) => <td key={columns[j]} data-l={columns[j]} className={side(columns[j])}>{cell}</td>)}</tr>)}
      </tbody>
    </table>
  );
}

export const Empty = ({ children }: { children: string }) => <p className="empty">{children}</p>;

export function Owing({ balance }: { balance: number }) {
  if (balance > 0) return <span className="due">{cad(balance)} owing</span>;
  if (balance < 0) return <span className="due">{cad(-balance)} overpaid</span>;
  return <span className="paid">Paid</span>;
}

/* A date that counts only when it is a full, real date. A half-typed year such as 0002 is left alone while typing. */
export function DateField({ label, value, onDate, optional, ...rest }: { label: string; value: string; onDate: (value: string) => void; optional?: boolean } & React.ComponentProps<'input'>) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (input.current!.value !== value) input.current!.value = value; }, [value]);
  return (
    <label>
      {label}
      <input {...rest} ref={input} type="date" min="2000-01-01" max="2099-12-31" defaultValue={value}
        onChange={e => { const v = e.target.value; if (isDate(v) || (optional && !v)) onDate(v); }}
        onBlur={e => { e.target.value = value; }} />
    </label>
  );
}

/* A delete button asks once by changing its own label, then acts on the second press. */
export function ConfirmButton({ label, ask, act, ...rest }: { label: string; ask: string; act: () => void } & React.ComponentProps<'button'>) {
  const [sure, setSure] = useState(false);
  return (
    <button {...rest} type="button" className={sure ? 'btn del sure' : 'btn del'} onBlur={() => setSure(false)}
      onClick={() => { setSure(!sure); if (sure) act(); }}>
      {sure ? ask : label}
    </button>
  );
}
