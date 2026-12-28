'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { dayNumber, dayToDate, LAST_DAY, longDate, noon, startDay } from '@/lib/date/calendars.ts';
import { format, utc } from '@/lib/date/intl.ts';
import { today } from '@/lib/date/zones.ts';
import { useConverter } from './context';

const inRange = (date: Date) => dayNumber(date) >= startDay('gregory') && dayNumber(date) <= LAST_DAY;
const firstOf = (date: Date) => noon(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
const monthName = (month: Date) => format('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(month);

/* One month of days to pick from. It is always Gregorian. */
export function MonthPicker({ date, cal, onPick }: { date: Date; cal: string; onPick: (day: Date) => void }) {
  const { order, say } = useConverter();
  const [month, setMonth] = useState(() => firstOf(date));
  const days = useRef<HTMLDivElement>(null);
  const focusNext = useRef(0); /* the day that gets the focus after the arrow keys changed the month */
  const y = month.getUTCFullYear(), m = month.getUTCMonth() + 1;
  const count = utc(y, m + 1, 0).getUTCDate();
  const chosen = +firstOf(date) === +month ? date.getUTCDate() : 0;

  useLayoutEffect(() => {
    if (focusNext.current) days.current!.querySelectorAll('button')[Math.min(focusNext.current, count) - 1].focus();
    focusNext.current = 0;
  }, [month, count]);

  const move = (by: number, focusDay = 0) => {
    const to = noon(y, m + by, 1);
    if (!inRange(to)) return;
    focusNext.current = focusDay;
    setMonth(to);
    if (!focusDay) say(monthName(to));
  };
  const moveByKey = (e: React.KeyboardEvent, day: Date) => {
    const jump = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], months = { PageUp: -1, PageDown: 1 }[e.key];
    if (!jump && !months) return;
    e.preventDefault();
    if (months) return move(months, day.getUTCDate());
    const to = dayToDate(dayNumber(day) + jump!);
    if (!inRange(to)) return;
    focusNext.current = to.getUTCDate();
    setMonth(firstOf(to));
  };
  const arrow = (sign: string, name: string, by: number) => <button type="button" className="gnav" aria-label={name} onClick={() => move(by)}>{sign}</button>;

  return (
    <>
      <div className="ghead">
        {arrow('«', 'Previous year', -12)}
        {arrow('‹', 'Previous month', -1)}
        <span className="gtitle">{monthName(month)}</span>
        {arrow('›', 'Next month', 1)}
        {arrow('»', 'Next year', 12)}
      </div>
      <div className="gweek" aria-hidden="true">{[...'SMTWTFS'].map((letter, i) => <span key={i}>{letter}</span>)}</div>
      <div ref={days} className="gdays">
        {Array.from({ length: month.getUTCDay() }, (_, i) => <span key={`gap${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const n = i + 1, day = noon(y, m, n);
          return (
            <button key={n} type="button" className={['gday', n === chosen && 'on', dayNumber(day) === dayNumber(today()) && 'today'].filter(Boolean).join(' ')}
              aria-label={longDate(day, order)} aria-pressed={n === chosen}
              tabIndex={n === (chosen || 1) ? 0 : -1} /* one Tab stop. The arrow keys do the rest */
              onClick={() => onPick(day)} onKeyDown={e => moveByKey(e, day)}>{n}</button>
          );
        })}
      </div>
      {cal !== 'gregory' && <p className="muted small">This picker shows Gregorian months.</p>}
    </>
  );
}
