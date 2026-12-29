'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { loadCities, offsetsAt, searchZones, zoneList, type Zone, type ZoneKind } from '@/lib/date/zoneList.ts';
import { cityOf, LOCAL, offsetLabel } from '@/lib/date/zones.ts';
import { useConverter } from './context';
import { glideBack, glideToList } from './glide';
import { useOutsideClick } from './useOutsideClick';

/* three kinds of zones. A search looks through all of them */
const kinds: [ZoneKind, string][] = [['city', 'City'], ['name', 'PST / EST'], ['utc', 'UTC +/-']];

type Props = {
  id: string;
  className?: string;
  label: string;
  text?: string; /* a fixed text on the button, instead of the chosen zone */
  value?: string;
  when: Date; /* UTC offsets are shown for this moment: London is +0 in winter, +1 in summer */
  onPick: (tz: string) => void;
};

/* A dropdown of cities and time zones with a search box. */
export function ZonePicker({ id, className = '', label, text, value = '', when, onPick }: Props) {
  const [openedAt, setOpenedAt] = useState<Date | null>(null); /* the list keeps the offsets of the moment it was opened */
  const [kind, setKind] = useState<ZoneKind>('city');
  const host = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const open = !!openedAt;

  const show = () => {
    const now = !text && zoneList().find(z => z.tz === value);
    if (now) setKind(now.kind === 'more' ? 'city' : now.kind);
    setOpenedAt(when);
  };
  const close = (backToButton: boolean) => {
    if (!open) return;
    glideBack();
    setOpenedAt(null);
    if (backToButton) button.current!.focus({ preventScroll: true });
  };
  useOutsideClick(host, open, () => close(false));

  return (
    <div ref={host} className={`${className} zp`.trim()} id={id} onBlur={e => { if (e.relatedTarget && !host.current!.contains(e.relatedTarget)) close(false); }}>
      <span className="sr" id={`${id}Label`}>{label}</span>
      <button ref={button} type="button" className="zpbtn" id={`${id}Btn`} aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}Label ${id}Btn`}
        onClick={() => (open ? close(true) : show())}>
        <span>{text ?? cityOf(value) + (value === LOCAL ? ' (you)' : '')}</span>
        {!text && <small className="sr">{offsetLabel(value, when)}</small>}
      </button>
      {openedAt && (
        <ZoneSearch id={id} label={label} selected={text ? undefined : value} when={openedAt} kind={kind} setKind={setKind} button={button}
          close={() => close(true)} onPick={tz => { close(true); onPick(tz); }} />
      )}
    </div>
  );
}

function ZoneSearch({ id, label, selected, when, kind, setKind, button, close, onPick }: {
  id: string; label: string; selected?: string; when: Date; kind: ZoneKind; setKind: (kind: ZoneKind) => void;
  button: React.RefObject<HTMLButtonElement | null>; close: () => void; onPick: (tz: string) => void;
}) {
  const { say } = useConverter();
  const [query, setQuery] = useState(''), [active, setActive] = useState(-1), [hasCities, setHasCities] = useState(false);
  const popup = useRef<HTMLDivElement>(null), search = useRef<HTMLInputElement>(null), list = useRef<HTMLDivElement>(null);
  const offset = useMemo(() => offsetsAt(when), [when]);
  /* hasCities is not used inside, but the list is longer once the cities are there */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { zones, message } = useMemo(() => searchZones(query, kind, offset), [query, kind, offset, hasCities]);
  const searching = !!message, showCities = !searching && kind === 'city';

  useEffect(() => {
    let here = true;
    loadCities().then(() => { if (here) setHasCities(true); });
    return () => { here = false; };
  }, []);
  useLayoutEffect(() => {
    glideToList(popup.current!, button.current!, list.current!);
    search.current!.focus({ preventScroll: true });
  }, [button]);
  useLayoutEffect(() => { list.current!.scrollTop = 0; }, [query, kind]);
  useLayoutEffect(() => { list.current!.querySelector('.active')?.scrollIntoView({ block: 'nearest' }); }, [active]);
  useEffect(() => { if (message) say(message); }, [message, say]);

  const find = (text: string) => { setQuery(text); setActive(/[^\s,]/.test(text) ? 0 : -1); };
  const moveByKey = (e: React.KeyboardEvent) => {
    const act = {
      ArrowDown: active < zones.length - 1 && (() => setActive(active + 1)),
      ArrowUp: active > 0 && (() => setActive(active - 1)),
      Enter: () => { if (zones[active]) onPick(zones[active].tz); },
      Escape: close,
    }[e.key];
    if (!act) return;
    e.preventDefault();
    act();
  };
  const option = (z: Zone, i: number) => (
    <div key={z.tz} className={i === active ? 'zpitem active' : 'zpitem'} id={`${id}Opt${i}`} role="option" aria-selected={z.tz === selected} onClick={() => onPick(z.tz)}>
      <span className="zpname">{z.name}{z.kind !== 'utc' && <small>{z.place}</small>}</span>
      <small className="zpoff">{z.kind !== 'utc' && offset(z.tz)}</small>
    </div>
  );
  const others = showCities ? zones.findIndex(z => !z.common) : -1; /* where the well-known cities end */

  return (
    <div ref={popup} className="zppop">
      <div className="zpkinds">
        {kinds.map(([k, name]) => <button key={k} type="button" aria-pressed={!searching && k === kind} onClick={() => { setKind(k); find(''); }}>{name}</button>)}
      </div>
      <input ref={search} className="zpsearch" type="text" placeholder="Search, e.g. Paris or PST" autoComplete="off" spellCheck={false}
        role="combobox" aria-label="Search city, country or time zone" aria-controls={`${id}List`} aria-expanded="true" aria-autocomplete="list"
        aria-activedescendant={zones[active] && `${id}Opt${active}`} value={query} onChange={e => find(e.target.value)} onKeyDown={moveByKey} />
      <div ref={list} className="zplist" id={`${id}List`} role="listbox" aria-label={label}>
        {zones.map((z, i) => [
          showCities && i === 0 && <div key="common" className="zpgroup" role="presentation">Common cities</div>,
          i === others && <div key="others" className="zpgroup" role="presentation">All other cities</div>,
          option(z, i),
        ])}
        {!zones.length && <p className="muted zpnone">No match. Try a big city nearby, the country, or something like UTC+3.</p>}
        {showCities && (
          <p className="muted zpnone">
            Type to find thousands more. City data: <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>)
          </p>
        )}
      </div>
    </div>
  );
}
