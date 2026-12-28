'use client';
import { useEffect, useState } from 'react';
import { TypedTitle } from '@/components/TypedTitle';
import type { View } from './types';

const links: [View, string][] = [['desk', 'Front desk'], ['reservations', 'Reservations'], ['guests', 'Guests'], ['rooms', 'Rooms'], ['reports', 'Reports'], ['database', 'Database']];

export function HotelHeader({ view }: { view?: View }) {
  const [rings, setRings] = useState(0), [clicks, setClicks] = useState(0);
  useEffect(() => {
    const first = setTimeout(() => setRings(n => n + 1), 1500);
    return () => clearTimeout(first);
  }, []);
  return (
    <header><div className="wrap">
      <div className="name" data-brand="" onClick={() => { setRings(rings + 1); setClicks(clicks + 1); }}>
        <Bell key={rings} ringing={rings > 0} />
        <TypedTitle as="span" play={clicks}>Hotel front desk</TypedTitle>
      </div>
      <nav aria-label="Screens">{links.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={id === view ? 'page' : undefined}>{name}</a>)}</nav>
    </div></header>
  );
}

/* A pixel desk bell. A new key draws it again, which starts the ringing again. */
function Bell({ ringing }: { ringing: boolean }) {
  return (
    <svg className={ringing ? 'ring' : undefined} viewBox="0 0 19 14" aria-hidden="true" shapeRendering="crispEdges">
      <path className="waves" d="M1 3h1v1h-1zM17 3h1v1h-1zM0 4h1v1h-1zM18 4h1v1h-1zM0 6h1v1h-1zM18 6h1v1h-1z" />
      <g className="dome">
        <path className="knob" d="M8 1h3v1h-3zM9 2h1v1h-1z" />
        <path className="body" d="M7 3h5v1h-5zM5 4h9v1h-9zM4 5h11v1h-11zM4 6h11v1h-11zM4 7h11v1h-11zM4 8h11v1h-11z" />
        <path className="shine" d="M7 4h2v1h-2zM6 5h1v1h-1zM6 6h1v1h-1z" />
      </g>
      <path className="base" d="M3 10h13v1h-13zM4 11h11v1h-11z" />
    </svg>
  );
}
