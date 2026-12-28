'use client';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Order } from '@/lib/date/calendars.ts';
import { CalendarsTab } from './CalendarsTab';
import { ConverterContext } from './context';
import { GapTab } from './GapTab';
import { ZonesTab } from './ZonesTab';

const tabs = [
  { id: 'cal', name: 'Calendars', Panel: CalendarsTab },
  { id: 'tz', name: 'Time zones', Panel: ZonesTab },
  { id: 'gap', name: 'Time between', Panel: GapTab },
];

const never = () => () => {};
/* False while the page is built, true in the browser. The answers depend on the visitor's clock and zone. */
const useInBrowser = () => useSyncExternalStore(never, () => true, () => false);

export function DateConverter() {
  const inBrowser = useInBrowser();
  const [open, setOpen] = useState(0);
  const [order, setOrder] = useState<Order>('dmy');
  const [message, say] = useState('');
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const shared = useMemo(() => ({ order, setOrder, say }), [order]);

  /* Nothing is kept between visits: every visit starts fresh, with today's date. */
  useEffect(() => {
    try { localStorage.removeItem('date-converter'); } catch { /* storage is blocked. An older version saved choices there */ }
    const back = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); };
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const moveByKey = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: open + 1, ArrowLeft: open - 1 + tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setOpen(to % tabs.length);
    buttons.current[to % tabs.length]!.focus();
  };

  return (
    <main>
      <div className="tabs" role="tablist" aria-label="Tools">
        {tabs.map(({ id, name }, i) => (
          <button key={id} ref={el => { buttons.current[i] = el; }} type="button" role="tab" id={`tab-${id}`} aria-controls={id} aria-selected={i === open}
            tabIndex={i === open ? 0 : -1} onClick={() => setOpen(i)} onKeyDown={moveByKey}>{name}</button>
        ))}
      </div>
      <ConverterContext value={shared}>
        {tabs.map(({ id, Panel }, i) => (
          <section key={id} id={id} className="tab" role="tabpanel" aria-labelledby={`tab-${id}`} hidden={i !== open}>
            {inBrowser && <Panel open={i === open} />}
          </section>
        ))}
      </ConverterContext>
      <p id="say" className="sr" role="status">{message}</p>
    </main>
  );
}
