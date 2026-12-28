'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/season';
import { useSectionNav, type SectionId } from './SectionNav';
import { useTypewriter } from './useTypewriter';

/* Calls "seen" once, when the element scrolls into view. */
function useSeen(seen: () => void) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      seen();
    }, { rootMargin: '0px 0px -8% 0px' });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [seen]);
  return ref;
}

/* A box that fades in when it scrolls into view. */
export function Reveal({ className, children }: { className: string; children: React.ReactNode }) {
  const [shown, setShown] = useState(false);
  const ref = useSeen(useCallback(() => setShown(true), []));
  return <div ref={ref as React.Ref<HTMLDivElement>} className={`${className} rv${shown ? ' in' : ''}`}>{children}</div>;
}

/* A numbered part of the page. Its title types itself when it is first seen, when it is clicked, and when a menu link leads to it. */
export function Section({ id, number, title, center, children }: { id: SectionId; number: string; title: string; center?: boolean; children: React.ReactNode }) {
  const [typed, typer] = useTypewriter(title);
  const [shown, setShown] = useState(false);
  const block = useRef<HTMLElement>(null);
  const { onArrive } = useSectionNav();

  const type = useCallback(() => {
    setShown(true);
    typer.type(title, 85, () => typer.wait(700, () => typer.setCursor(false)));
  }, [title, typer]);
  const heading = useSeen(type);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const stop = onArrive(id, () => {
      type();
      const el = block.current;
      if (!el || reducedMotion()) return;
      clearTimeout(timer);
      el.classList.remove('arrive');
      void el.offsetWidth; /* lets the border flash start again */
      el.classList.add('arrive');
      timer = setTimeout(() => el.classList.remove('arrive'), 1400);
    });
    return () => { stop(); clearTimeout(timer); };
  }, [id, onArrive, type]);

  return (
    <section ref={block} className={center ? 'block center' : 'block'} id={id}>
      <p className="lab">{`[${number} // ${title}]`}</p>
      {/* screen readers get the whole title, not the half-typed one */}
      <h2 ref={heading as React.Ref<HTMLHeadingElement>} className={`pix sec-title rv${shown ? ' in' : ''}`} aria-label={title} onClick={type}>
        <span className="ty">{typed.text}</span><span className="cur" hidden={!typed.cursor} />
      </h2>
      {children}
    </section>
  );
}
