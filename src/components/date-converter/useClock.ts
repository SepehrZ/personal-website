import { useSyncExternalStore } from 'react';

/* Calls back right as each second starts. */
function everySecond(tick: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const wait = () => { timer = setTimeout(() => { tick(); wait(); }, 1000 - Date.now() % 1000); };
  wait();
  return () => clearTimeout(timer);
}
const never = () => () => {};
const second = () => Math.floor(Date.now() / 1000) * 1000;

/* The current time in whole seconds. While "running" is true, the component is drawn again every second. */
export const useClock = (running: boolean) => new Date(useSyncExternalStore(running ? everySecond : never, second, second));
