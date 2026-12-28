'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/season';

export type SectionId = 'top' | 'about' | 'projects' | 'skills' | 'education' | 'contact';
const sections: SectionId[] = ['about', 'projects', 'skills', 'education', 'contact'];

type Nav = {
  active: SectionId;
  /* glide to a section */
  go: (id: SectionId) => void;
  /* call "run" when a glide reaches this section */
  onArrive: (id: SectionId, run: () => void) => () => void;
};
const NavContext = createContext<Nav | null>(null);

export function useSectionNav() {
  const nav = useContext(NavContext);
  if (!nav) throw new Error('useSectionNav needs a SectionNav around it');
  return nav;
}

/* Knows which section is on the screen, and glides to a section when its link is clicked. */
export function SectionNav({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<SectionId>('top');
  const arrivals = useRef(new Map<SectionId, () => void>());
  const glide = useRef(0); /* a new number stops the running glide */
  const locked = useRef<SectionId | null>(null); /* the section that was clicked, until the visitor scrolls */
  const update = useRef(() => {});

  /* section positions are measured only when the page changes size, so scrolling just reads a number */
  useEffect(() => {
    let tops: number[] = [], height = 0, frame = 0;
    const show = () => {
      const y = window.scrollY, view = window.innerHeight;
      let now: SectionId = 'top';
      sections.forEach((id, i) => { if (tops[i] <= y + view * 0.5) now = id; });
      if (y + view >= height - 4 && tops[4] < y + view * 0.75) now = 'contact';
      setActive(locked.current ?? now);
    };
    const measure = () => {
      tops = sections.map(id => document.getElementById(id)!.getBoundingClientRect().top + window.scrollY);
      height = document.documentElement.scrollHeight;
      show();
    };
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(show); };
    const interrupt = () => { glide.current++; locked.current = null; };
    update.current = show;

    const size = new ResizeObserver(measure);
    size.observe(document.body);
    const interruptions = ['wheel', 'touchstart', 'keydown', 'popstate'];
    interruptions.forEach(type => window.addEventListener(type, interrupt, { passive: true }));
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      interruptions.forEach(type => window.removeEventListener(type, interrupt));
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const go = useCallback((id: SectionId) => {
    const el = document.getElementById(id);
    if (!el) return;
    const mine = ++glide.current;
    locked.current = null;
    /* saved before the page moves, so Back returns to where the visitor was */
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    const root = document.documentElement;
    const bar = parseInt(getComputedStyle(root).getPropertyValue('--hh')) || 60;
    const from = window.scrollY, most = root.scrollHeight - window.innerHeight;
    const to = id === 'top' ? 0 : Math.min(most, Math.max(0, el.getBoundingClientRect().top + from - bar));
    const duration = reducedMotion() ? 0 : Math.min(750, Math.max(380, Math.abs(to - from) * 0.35));
    const start = performance.now();
    let arrived = false;
    const step = (now: number) => {
      if (mine !== glide.current) return;
      const part = duration ? Math.min(1, Math.max(0, now - start) / duration) : 1;
      window.scrollTo(0, from + (to - from) * (1 - Math.pow(1 - part, 3)));
      if (!arrived && part >= 0.45) { arrived = true; arrivals.current.get(id)?.(); }
      if (part < 1) { requestAnimationFrame(step); return; }
      locked.current = id === 'top' ? null : id;
      update.current();
      /* the Tab key goes on from the section, not from the menu */
      el.tabIndex = -1;
      el.focus({ preventScroll: true });
      el.addEventListener('blur', () => el.removeAttribute('tabindex'), { once: true });
    };
    requestAnimationFrame(step);
  }, []);

  const onArrive = useCallback((id: SectionId, run: () => void) => {
    const list = arrivals.current;
    list.set(id, run);
    return () => { list.delete(id); };
  }, []);

  const nav = useMemo(() => ({ active, go, onArrive }), [active, go, onArrive]);
  return <NavContext value={nav}>{children}</NavContext>;
}

/* A link to a section. With "spy" it lights up while that section is on the screen. */
export function SectionLink({ to, spy, className = '', children, ...rest }: { to: SectionId; spy?: boolean } & React.ComponentProps<'a'>) {
  const { active, go } = useSectionNav();
  const on = spy && active === to;
  return (
    <a {...rest} href={'#' + to} className={(className + (on ? ' active' : '')).trim() || undefined} aria-current={on ? 'true' : undefined}
      onClick={e => { e.preventDefault(); go(to); }}>
      {children}
    </a>
  );
}
