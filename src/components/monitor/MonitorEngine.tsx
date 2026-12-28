'use client';
import { useEffect } from 'react';

/* Starts the monitor tests once the page is on the screen. A module runs only once, also when React runs an effect twice. */
export function MonitorEngine() {
  useEffect(() => { import('@/lib/monitor/engine'); }, []);
  return null;
}
