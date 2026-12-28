'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/season';
import { HolidayScenes } from './HolidayScenes';
import { ChristmasTree, Sleigh } from './Christmas';
import { SectionLink, useSectionNav } from './SectionNav';
import { useHat } from './useHat';
import { useTypewriter } from './useTypewriter';

const HELLO = "hi, i'm";
const NAME = 'Sepehr\nSheikhani'; /* change to 'Sepehr' to go back to the short name */
const ROLES = ['Computer Information Systems student', 'learning Java, Python, C++ and C#'];

/* The top of the page types itself: "> hi, i'm", then the name, then a role line that keeps changing. */
export function Hero() {
  const [hello, helloType] = useTypewriter(HELLO);
  const [name, nameType] = useTypewriter(NAME);
  const [role, roleType] = useTypewriter(ROLES[0]);
  const [started, setStarted] = useState(false);
  const hero = useRef<HTMLElement>(null), away = useRef(false);
  const { hat, host, marker } = useHat<HTMLSpanElement>();
  const { onArrive } = useSectionNav();

  const play = useCallback(() => {
    helloType.stop(); nameType.stop(); roleType.stop();
    setStarted(true);
    if (reducedMotion()) { helloType.setText(HELLO); nameType.setText(NAME); roleType.setText(ROLES[0]); return; }

    const nextRole = (turn: number) => {
      if (away.current || document.hidden) { roleType.wait(500, () => nextRole(turn)); return; }
      const text = ROLES[turn % ROLES.length];
      roleType.type(text, 45, () => roleType.wait(turn ? 1900 : 2600, () =>
        roleType.erase(text, () => roleType.wait(250, () => nextRole(turn + 1)))));
    };
    nameType.setText(''); nameType.setCursor(false);
    roleType.setText(''); roleType.setCursor(false);
    helloType.type(HELLO, 70, () => {
      helloType.setCursor(false);
      nameType.type(NAME, 115, () => nameType.wait(500, () => { nameType.setCursor(false); nextRole(0); }));
    });
  }, [helloType, nameType, roleType]);

  useEffect(() => {
    const first = requestAnimationFrame(play);
    return () => cancelAnimationFrame(first);
  }, [play]);
  useEffect(() => onArrive('top', play), [onArrive, play]);

  /* nothing moves while the top of the page is off the screen */
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => {
      away.current = !entry.isIntersecting;
      document.documentElement.classList.toggle('hoff', away.current);
    });
    seen.observe(hero.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <section ref={hero} className={started ? 'hero' : 'hero wait'}>
      <Sleigh />
      <HolidayScenes />
      <p className="prompt"><span className="gt">&gt;</span> <span id="hi">{hello.text}</span><span className="cur" hidden={!hello.cursor} /></p>
      <h1 className="pix big" aria-label="Sepehr Sheikhani">
        <i ref={marker} className="bl" aria-hidden="true" /><span ref={host} id="name" onClick={play}>{name.text}</span>
        <span className="cur" hidden={!name.cursor} /><i ref={hat} className="hat" aria-hidden="true" />
      </h1>
      <p className="role">
        <span className="vh">{ROLES[0]}</span><span id="role" aria-hidden="true">{role.text}</span><span className="cur" hidden={!role.cursor} />
      </p>
      <p className="goal">Looking for an internship or entry-level role</p>
      <SectionLink className="cta" to="projects">See projects <b>»</b></SectionLink>
      <ChristmasTree />
      <div className="hl"><p>[// Douglas College]</p><p>[// New Westminster, BC]</p></div>
    </section>
  );
}
