'use client';
import { memo, useEffect, useRef, useState } from 'react';

const SANTA = ['Ho ho ho!', 'Happy holidays!', 'Merry Christmas!', 'Jingle bells!', 'Have you been good?', 'Delivering presents!', 'Hello from the North Pole!', 'Stay warm!', 'Nice hat!', 'Check your stocking!'];
const GIFTS = ['Not today!', "Don't be naughty!", 'No peeking!'];

/* Santa flies over the page. A click makes him talk. The bubble is placed by hand, because it follows a moving sleigh. */
export const Sleigh = memo(function Sleigh() {
  const bubble = useRef<HTMLElement>(null), sleigh = useRef<HTMLElement>(null);
  const turn = useRef(0), timers = useRef<{ hide?: ReturnType<typeof setTimeout>; watch?: ReturnType<typeof setInterval> }>({});

  const quiet = () => {
    clearTimeout(timers.current.hide);
    clearInterval(timers.current.watch);
    bubble.current?.classList.remove('on');
  };
  useEffect(() => quiet, []);

  /* where Santa is, how wide the bubble and the screen are */
  const spot = () => {
    const box = sleigh.current!.getBoundingClientRect();
    return { x: box.left + box.width * 0.21, wide: bubble.current!.offsetWidth || 170, screen: document.documentElement.clientWidth };
  };
  /* Santa is fully on screen, with room for the bubble on both sides */
  const fits = () => { const { x, wide, screen } = spot(); return x >= wide / 2 + 8 && x <= screen - wide / 2 - 8; };

  const talk = () => {
    quiet();
    if (!fits()) return; /* near the edge: stay quiet */
    const say = bubble.current!;
    say.textContent = SANTA[turn.current++ % SANTA.length];
    const { x, wide, screen } = spot(), middle = Math.min(Math.max(x, wide / 2 + 8), screen - wide / 2 - 8);
    say.style.left = middle - say.offsetParent!.getBoundingClientRect().left + 'px';
    say.style.setProperty('--tx', Math.min(Math.max(x - (middle - wide / 2), 12), wide - 12) + 'px'); /* the tail points at him */
    if (!fits()) return;
    say.classList.add('on');
    timers.current = { hide: setTimeout(quiet, 3800), watch: setInterval(() => { if (!fits()) quiet(); }, 100) };
  };

  return (
    <div className="sky" aria-hidden="true"><div className="sled"><div className="bob">
      <b ref={bubble} className="bub ss" aria-hidden="true" />
      <div className="tilt"><i ref={sleigh} className="sleigh" onClick={talk} /></div>
    </div></div></div>
  );
});

const LIGHTS = ['a', 'b', 'c', 'd', 'b', 'a', 'c'];

export const ChristmasTree = memo(function ChristmasTree() {
  const [clicks, setClicks] = useState(0), [talking, setTalking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const touch = () => {
    setClicks(n => n + 1);
    setTalking(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTalking(false), 2600);
  };
  return (
    <div className="xtree" aria-hidden="true"><div className="tr">
      <i className="tree" />
      {LIGHTS.map((color, i) => <b key={i} className={`lt ${color} l${i + 1}`} />)}
      <b className="gift g1" onClick={touch} /><b className="gift g2" onClick={touch} />
      <b className={talking ? 'bub sg on' : 'bub sg'} aria-hidden="true">{clicks ? GIFTS[(clicks - 1) % GIFTS.length] : ''}</b>
    </div></div>
  );
});
