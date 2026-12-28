'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const stroke = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const profiles = [
  {
    name: 'GitHub', href: 'https://github.com/SepehrZ',
    icon: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg>,
  },
  {
    name: 'LinkedIn', href: 'https://www.linkedin.com/in/sepehr-sheikhani-b0a66a187/',
    icon: <svg {...stroke}><rect x="3" y="3" width="18" height="18" rx="3.5" /><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.7 1-2.7 2.5-2.7s2.2 1 2.2 2.6V16" /></svg>,
  },
  {
    name: 'Instagram', href: 'https://www.instagram.com/sepehr_sh18/',
    icon: <svg {...stroke}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></svg>,
  },
];
const mailSites = [
  { name: 'Gmail', to: 'https://mail.google.com/mail/?view=cm&fs=1&to=' },
  { name: 'Outlook', to: 'https://outlook.live.com/mail/0/deeplink/compose?to=' },
  { name: 'Yahoo', to: 'https://compose.mail.yahoo.com/?to=' },
];
/* The address is decoded only when someone opens the email menu, so simple spam bots that only read the page do not find it.
   To change it, run btoa('new address') in the browser console. */
const address = () => atob('c2VwZWhyLnNoZWlraGFuaTIwMDJAZ21haWwuY29t');

export function Contact() {
  const [open, setOpen] = useState(false), [mail, setMail] = useState('');
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const copyButton = useRef<HTMLButtonElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  /* the button keeps its width when its text changes */
  useLayoutEffect(() => {
    const button = copyButton.current;
    if (!open || !button) return;
    button.style.minWidth = '';
    button.style.minWidth = button.offsetWidth + 'px';
  }, [open]);

  const toggle = () => {
    if (!mail && !window.wiped?.()) setMail(address());
    clearTimeout(timer.current);
    setCopied(null);
    setOpen(!open);
  };
  const copy = async () => {
    let result: 'yes' | 'failed' = 'yes';
    try { await navigator.clipboard.writeText(mail); } catch { result = 'failed'; }
    setCopied(result);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 2200);
  };

  return (
    <>
      <div className="social">
        {profiles.map(p => <a key={p.name} href={p.href} target="_blank" rel="noopener noreferrer" aria-label={p.name} title={p.name}>{p.icon}</a>)}
        {/* it opens a list, so it acts as a button: Enter and Space both work */}
        <a href="#contact" id="emailBtn" className={open ? 'on' : undefined} role="button" aria-label="Email" title="Email" aria-controls="mailPick" aria-expanded={open}
          onClick={e => { e.preventDefault(); toggle(); }}
          onKeyDown={e => { if (e.key === ' ') { e.preventDefault(); if (!e.repeat) toggle(); } }}>
          <svg {...stroke}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 7.5l8 6 8-6" /></svg>
        </a>
      </div>
      <div className={open ? 'mailpick show' : 'mailpick'} id="mailPick" role="group" aria-label="Email me with">
        {mailSites.map(s => <a key={s.name} href={mail ? s.to + encodeURIComponent(mail) : undefined} target="_blank" rel="noopener noreferrer">{s.name}</a>)}
        <button ref={copyButton} type="button" id="mailCopy" aria-live="polite" className={copied ? (copied === 'failed' ? 'raw on' : 'on') : undefined} onClick={copy}>
          {copied === 'yes' ? 'Copied!' : copied === 'failed' ? mail : 'Copy address'}
        </button>
      </div>
    </>
  );
}
