'use client';
import { useEffect, useRef, useState } from 'react';
import { SectionLink, type SectionId } from './SectionNav';
import { useHat } from './useHat';

const links: { to: SectionId; name: string }[] = [
  { to: 'about', name: 'About me' },
  { to: 'projects', name: 'Projects' },
  { to: 'skills', name: 'Skills' },
  { to: 'education', name: 'Education' },
  { to: 'contact', name: 'Contacts' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null), menu = useRef<HTMLElement>(null);

  /* a click outside or the Escape key closes the phone menu */
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => {
      const at = e.target as Node;
      if (!menu.current?.contains(at) && !button.current?.contains(at)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('click', click);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('click', click); document.removeEventListener('keydown', key); };
  }, [open]);

  return (
    <>
      <header className="top">
        <div className="l">
          <Brand />
          <SectionLink className="say" to="contact">Say hi</SectionLink>
        </div>
        <nav className="nav" aria-label="Sections">
          {links.map(l => <SectionLink key={l.to} to={l.to} spy>{l.name}</SectionLink>)}
        </nav>
        <button ref={button} className={open ? 'mbtn open' : 'mbtn'} id="menuBtn" type="button" aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span id="menuTxt">{open ? 'Close' : 'Menu'}</span><i />
        </button>
      </header>
      <nav ref={menu} className={open ? 'menu open' : 'menu'} id="menu" aria-label="Main menu"
        onClick={e => { if ((e.target as Element).closest('a')) setOpen(false); }}
        onBlur={e => {
          /* tabbing past the last link closes the menu */
          const next = e.relatedTarget;
          if (next && next !== button.current && !e.currentTarget.contains(next)) setOpen(false);
        }}>
        {[{ to: 'top' as const, name: 'Home' }, ...links].map((l, i) => (
          <SectionLink key={l.to} className="mi" to={l.to} spy><em aria-hidden="true">0{i}</em>{l.name}</SectionLink>
        ))}
      </nav>
    </>
  );
}

function Brand() {
  const { hat, host, marker } = useHat<HTMLSpanElement>();
  return (
    /* a plain link, not next/link: pressing the logo loads the site again */
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a className="brand" href="/">
      <i ref={marker} className="bl" aria-hidden="true" /><i ref={hat} className="hat" aria-hidden="true" /><span ref={host}>SEPEHR.$H</span>
    </a>
  );
}
