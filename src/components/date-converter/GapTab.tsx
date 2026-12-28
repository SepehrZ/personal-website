'use client';
import { useState } from 'react';
import { noon, type Order } from '@/lib/date/calendars.ts';
import { gapBetween } from '@/lib/date/gap.ts';
import { plural } from '@/lib/date/intl.ts';
import { cityOf, clockChangeNote, clockText, dateText, LOCAL, readMoment, today, wallClock } from '@/lib/date/zones.ts';
import { useConverter } from './context';
import { DateBox, goodDate, type DateValue } from './DateBox';
import { useClock } from './useClock';
import { ZonePicker } from './ZonePicker';

type End = { date: DateValue; time: string; zone: string };
type Choices = { live: boolean; from: End; to: End }; /* live: count from now */
const momentOf = ({ date, time, zone }: End) => readMoment(goodDate(date), time, zone);

function firstChoices(): Choices {
  const now = wallClock(new Date(), LOCAL), two = (n: number) => String(n).padStart(2, '0');
  return {
    live: true,
    from: { date: { date: today(), good: true }, time: `${two(now.h)}:${two(now.mi)}`, zone: LOCAL },
    to: { date: { date: noon(now.y + 1, 1, 1), good: true }, time: '00:00', zone: LOCAL }, /* start with a countdown to New Year */
  };
}

/* The answer in words and numbers. Null while a date or time is missing. */
function answer({ live, from, to }: Choices, now: Date, order: Order) {
  const start = live ? { date: now } : momentOf(from), end = momentOf(to);
  if (!start || !end) return null;
  const gap = gapBetween(start.date, end.date, live ? LOCAL : from.zone);
  let title = live ? (gap.direction < 0 ? 'Time since' : 'Time left until') : (gap.direction < 0 ? 'To is earlier than From, by' : 'Time between');
  if (gap.direction === 0) title = 'Same moment';

  const units = (['years', 'months', 'days', 'hours', 'minutes', 'seconds'] as const).slice(0, live ? 6 : 5);
  /* skip zeros at the front: "4 days", not "0 years 0 months 4 days" */
  while (units.length > 1 && gap[units[0]] === 0) units.shift();
  const numbers = units.map(unit => ({ unit, number: gap[unit], name: gap[unit] === 1 ? unit.slice(0, -1) : unit }));
  return {
    numbers,
    /* one quiet line above the numbers: "Time left until Fri, 1 Jan 2027, 12:00 AM" */
    line: title + (live && gap.direction !== 0
      ? ` ${dateText(end.date, to.zone, order)}, ${clockText(end.date, to.zone)}${to.zone === LOCAL ? '' : ` in ${cityOf(to.zone)}`}` : ''),
    total: gap.years || gap.months ? `or ${plural(gap.totalDays, 'day')}` : '',
    spoken: `${title} ${numbers.map(n => `${n.number} ${n.name}`).join(', ')}`,
  };
}

/* The time between two moments, or a countdown. */
export function GapTab({ open }: { open: boolean }) {
  const { order, say } = useConverter();
  const [choices, setChoices] = useState(firstChoices);
  const { live, from, to } = choices;
  const now = useClock(open && live);
  const result = answer(choices, now, order);
  const start = live ? null : momentOf(from), end = momentOf(to);

  /* Only a change by the visitor is read out. The ticks of the live count are not, or a screen reader never stops. */
  const change = (changes: Partial<Choices>) => {
    const next = { ...choices, ...changes }, spoken = answer(next, now, order)?.spoken;
    setChoices(next);
    if (spoken) say(spoken);
  };
  const changeFrom = (part: Partial<End>) => change({ from: { ...from, ...part } });
  const changeTo = (part: Partial<End>) => change({ to: { ...to, ...part } });

  return (
    <>
      <div className="line">
        <h2 className="mhead">From</h2>
        <div className="row">
          <div className="radios" role="radiogroup" aria-label="From">
            <label><input autoComplete="off" type="radio" name="from" value="now" checked={live} onChange={() => change({ live: true })} />Now</label>
            <label><input autoComplete="off" type="radio" name="from" value="custom" checked={!live} onChange={() => change({ live: false })} />Another time</label>
          </div>
          <div id="f1Custom" className="row" hidden={live}>
            {/* two dates, one choice of order: it is under the last one */}
            <DateBox id="f1Date" prefix="f1_" label="From date" value={from.date} onChange={date => changeFrom({ date })} withOrder={false} />
            <div className="ctl time">
              <label className="sr" htmlFor="f1Time">Time</label>
              <input autoComplete="off" id="f1Time" type="time" defaultValue={from.time} onChange={e => changeFrom({ time: e.target.value })} />
            </div>
            <ZonePicker id="f1Zone" className="ctl city" label="Time zone" value={from.zone} when={start?.date ?? now} onPick={zone => changeFrom({ zone })} />
            <p id="f1Note" className="note" role="status">{clockChangeNote(start, from.zone)}</p>
          </div>
        </div>
      </div>
      <div className="line">
        <h2 className="mhead">To</h2>
        <div className="row">
          <DateBox id="t1Date" prefix="t1_" label="To date" value={to.date} onChange={date => changeTo({ date })} />
          <div className="ctl time">
            <label className="sr" htmlFor="t1Time">Time</label>
            <input autoComplete="off" id="t1Time" type="time" defaultValue={to.time} onChange={e => changeTo({ time: e.target.value })} />
          </div>
          <ZonePicker id="t1Zone" className="ctl city" label="Time zone" value={to.zone} when={end?.date ?? now} onPick={zone => changeTo({ zone })} />
          <p id="t1Note" className="note" role="status">{clockChangeNote(end, to.zone)}</p>
        </div>
      </div>
      <div id="gapOut" className="out">
        {result ? (
          <>
            <h2 className="gaphead">{result.line}</h2>
            <div className="gapbig">{result.numbers.map(({ unit, number, name }) => <div key={unit} className="gunit"><b>{number}</b><span>{name}</span></div>)}</div>
            {result.total && <p className="gaptot">{result.total}</p>}
          </>
        ) : <p className="muted">Fill in the date and time to see the answer.</p>}
      </div>
    </>
  );
}
