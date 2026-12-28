'use client';
import { useState } from 'react';
import { calInfo, CALS, longDate, writeDate } from '@/lib/date/calendars.ts';
import { today } from '@/lib/date/zones.ts';
import { useConverter } from './context';
import { DateBox, type DateValue } from './DateBox';

const groups = { Solar: 'Solar (sun)', Lunisolar: 'Lunisolar (moon and sun)', Lunar: 'Lunar (moon)' };

/* Old and far away dates are less sure. */
function warning(year: number) {
  if (year < 1583) return 'For dates this old, today\'s calendar rules are carried backwards. History books may differ.';
  if (year < 1912) return 'For older dates, moon calendars can be a day or a leap month off.';
  if (year > 2049) return 'This far ahead, some calendars are estimates and can be a day off.';
}

/* One date in every calendar. */
export function CalendarsTab() {
  const { order, say } = useConverter();
  const [cal, setCal] = useState('gregory');
  const [value, setValue] = useState<DateValue>(() => ({ date: today(), good: true }));
  const [showAll, setShowAll] = useState(false);
  const { date, good } = value, note = warning(date.getUTCFullYear());

  const change = (next: DateValue) => {
    setValue(next);
    if (next.good) say(longDate(next.date, order));
  };
  const cards = (list: typeof CALS) => (
    <div className="ocards">
      {list.map(c => (
        <div key={c.id} className={c.id === cal ? 'ocard mine' : 'ocard'}><span className="oname">{c.name}</span><span className="odate">{writeDate(date, c.id, order)}</span></div>
      ))}
    </div>
  );

  return (
    <>
      <div className="row">
        <div className="ctl calpick">
          <label className="sr" htmlFor="calSel">Calendar</label>
          <select autoComplete="off" id="calSel" value={cal} onChange={e => { setCal(e.target.value); setValue({ date, good: true }); }}>
            {CALS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <DateBox key={cal} id="calDate" prefix="f_" label="Date" cal={cal} value={value} onChange={change} withToday />
      </div>
      {!calInfo(cal).type && <p id="calHint" className="muted small">You cannot type in this calendar. Pick a day with the calendar button instead.</p>}
      {/* a wrong date keeps the last answer, faded, until it is right */}
      <div id="calOut" className={good ? 'out' : 'out bad'}>
        <h2 className="wday">{longDate(date, order)}</h2>
        {/* a short list has no groups. The full list is split by sun and moon */}
        {showAll ? Object.entries(groups).map(([group, title]) => (
          <div key={group} className="ogroup"><h3>{title}</h3>{cards(CALS.filter(c => c.group === group))}</div>
        )) : <div className="ogroup">{cards(CALS.filter(c => c.common || c.id === cal))}</div>}
        {note && <p className="muted small">{note}</p>}
        <button type="button" className="btn showall" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : `Show all ${CALS.length} calendars`}</button>
      </div>
    </>
  );
}
