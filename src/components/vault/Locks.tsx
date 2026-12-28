'use client';
import { useState } from 'react';
import { LOCKS, openLock } from '@/lib/vault/locks';

export function Locks() {
  const [password, setPassword] = useState(''), [code, setCode] = useState('');
  const [messages, setMessages] = useState<string[]>([]);
  const [status, setStatus] = useState(''), [busy, setBusy] = useState(false);
  const number = messages.length + 1;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || busy) return;
    setBusy(true);
    document.cookie = 'vd=1; path=/; max-age=604800; SameSite=Lax; Secure'; /* one of the bait cookies, see next.config.ts */
    setStatus('Checking. This can take a minute.');
    try {
      const inside = await openLock(number - 1, password.trim(), code);
      setCode(inside.code);
      setMessages([...messages, inside.message]);
      setPassword('');
      setStatus('');
    } catch {
      setStatus('Wrong. The lock is still closed.');
    }
    setBusy(false);
  };

  return (
    <>
      <form id="f" onSubmit={submit} hidden={number > LOCKS}>
        <label htmlFor="p">Lock {number} of {LOCKS}</label>
        <input id="p" type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={80} value={password} onChange={e => setPassword(e.target.value)} />
        <button disabled={busy}>Open lock {number}</button>
      </form>
      <p id="s" role="status">{status}</p>
      <ol id="o">{messages.map((message, i) => <li key={i}>{message}</li>)}</ol>
    </>
  );
}
