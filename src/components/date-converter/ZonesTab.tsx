'use client';
import { useState } from 'react';
import { cityOf, clockChangeNote, clockText, compareToYou, dateText, LOCAL, readMoment, today } from '@/lib/date/zones.ts';
import { useConverter } from './context';
import { DateBox, goodDate, type DateValue } from './DateBox';
import { useClock } from './useClock';
import { ZonePicker } from './ZonePicker';

/* One moment in many cities. */
export function ZonesTab({ open }: { open: boolean }) {
  const { order, say } = useConverter();
  const [live, setLive] = useState(true); /* now, or another time */
  const [date, setDate] = useState<DateValue>(() => ({ date: today(), good: true }));
  const [time, setTime] = useState('12:00'), [lastTime, setLastTime] = useState(time);
  const [source, setSource] = useState(LOCAL);
  const [cities, setCities] = useState(['America/New_York', 'Europe/London', 'Asia/Tokyo']);
  const now = useClock(open && live);

  const moment = live ? { date: now } : readMoment(goodDate(date), time, source);
  /* while the date or time is wrong, the last answer stays, faded */
  const shown = (moment ?? readMoment(date.date, lastTime, source)!).date;
  const note = live ? '' : moment ? clockChangeNote(moment, source) : time ? '' : 'Please choose a time.';
  const first = live ? LOCAL : source;
  const zones = [...new Set([first, LOCAL, ...cities])];

  const add = (tz: string) => {
    if (tz !== LOCAL && !cities.includes(tz)) setCities([...cities, tz]);
    say(`${cityOf(tz)} added`);
  };
  const remove = (tz: string) => {
    setCities(cities.filter(c => c !== tz));
    say(`${cityOf(tz)} removed`);
    document.getElementById('tzAddBtn')!.focus();
  };

  return (
    <>
      <div className="row">
        <div className="radios" role="radiogroup" aria-label="Which time">
          <label><input autoComplete="off" type="radio" name="when" value="now" checked={live} onChange={() => setLive(true)} />Now</label>
          <label><input autoComplete="off" type="radio" name="when" value="custom" checked={!live} onChange={() => setLive(false)} />Another time</label>
        </div>
        <div id="tzCustom" className="row" hidden={live}>
          <DateBox id="tzDate" prefix="tz_" label="Date" value={date} onChange={setDate} />
          <div className="ctl time">
            <label className="sr" htmlFor="tzTime">Time</label>
            <input autoComplete="off" id="tzTime" type="time" defaultValue={time} onChange={e => { setTime(e.target.value); if (e.target.value) setLastTime(e.target.value); }} />
          </div>
          <ZonePicker id="tzSrc" className="ctl city" label="Time zone" value={source} when={shown} onPick={setSource} />
        </div>
      </div>
      <p id="tzNote" className="note" role="status">{note}</p>
      <div id="tzList" className={moment ? 'out zones' : 'out zones bad'}>
        {zones.map((tz, i) => (
          <div key={tz} className={i === 0 ? 'zcard mine' : 'zcard'}>
            <h2 className="zcity">{cityOf(tz)}</h2>
            <div className="ztime">{clockText(shown, tz, live)}</div>
            <div className="zdate">{dateText(shown, tz, order)}</div>
            <div className="zoff">{tz === LOCAL ? 'Your time' : compareToYou(shown, tz)}</div>
            {cities.includes(tz) && i > 0 && <button type="button" className="zx" aria-label={`Remove ${cityOf(tz)}`} onClick={() => remove(tz)}>×</button>}
          </div>
        ))}
      </div>
      <ZonePicker id="tzAdd" label="Compare with" text="+ Add a city or time zone" when={shown} onPick={add} />
    </>
  );
}
