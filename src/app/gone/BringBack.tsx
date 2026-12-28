'use client';
import { useState } from 'react';

/* A real person can undo the wipe. It costs some computing time, so tools cannot do it over and over for free. */
export function BringBack() {
  const [busy, setBusy] = useState(false), [status, setStatus] = useState('');
  const bringBack = async () => {
    setBusy(true);
    setStatus('Working. This can take up to a minute.');
    try {
      const text = new TextEncoder();
      const key = await crypto.subtle.importKey('raw', text.encode('back'), 'PBKDF2', false, ['deriveBits']);
      await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(String(Date.now())), iterations: 60_000_000 }, key, 256);
      for (const name of ['va', 'vb', 'vc', 'vd']) document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax; Secure`;
      location.replace('/');
    } catch {
      setBusy(false);
      setStatus('That did not work. Clear the cookies of this website instead.');
    }
  };
  return (
    <>
      <button className="go" id="b" type="button" disabled={busy} onClick={bringBack}>Bring the page back</button>
      <p id="s" role="status">{status}</p>
    </>
  );
}
