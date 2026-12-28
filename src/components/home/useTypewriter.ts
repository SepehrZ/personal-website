'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/season';

/* Types a text one letter at a time. A newer call cancels the older one.
   Returns what to show, and controls that stay the same object, so they are safe in effects. */
export function useTypewriter(initial: string) {
  const [text, setText] = useState(initial);
  const [cursor, setCursor] = useState(false); /* the blinking block after the letters */
  const run = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stop = useCallback(() => {
    run.current++;
    clearTimeout(timer.current);
  }, []);

  const type = useCallback((full: string, speed: number, done?: () => void) => {
    stop();
    if (reducedMotion()) {
      setText(full);
      setCursor(false);
      done?.();
      return;
    }
    const mine = run.current;
    let count = 0;
    setText('');
    setCursor(true);
    const step = () => {
      if (run.current !== mine) return;
      if (count < full.length) {
        setText(full.slice(0, ++count));
        timer.current = setTimeout(step, speed + Math.random() * 45);
      } else done?.();
    };
    step();
  }, [stop]);

  const erase = useCallback((from: string, done?: () => void) => {
    stop();
    const mine = run.current;
    let count = from.length;
    const step = () => {
      if (run.current !== mine) return;
      if (count > 0) {
        setText(from.slice(0, --count));
        timer.current = setTimeout(step, 22);
      } else done?.();
    };
    step();
  }, [stop]);

  /* the next step of a show. A newer call to type, erase or stop cancels it */
  const wait = useCallback((ms: number, next: () => void) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(next, ms);
  }, []);

  useEffect(() => stop, [stop]);
  const controls = useMemo(() => ({ type, erase, wait, stop, setText, setCursor }), [type, erase, wait, stop]);
  return [{ text, cursor }, controls] as const;
}
