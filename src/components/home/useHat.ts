'use client';
import { useEffect, useRef } from 'react';
import { placeHat } from '@/lib/placeHat';
import { hasLook } from '@/lib/season';

/* Santa hat, baby goat, green hat, bird and so on, on the first letter of a text. Only in those seasons. */
export function useHat<Host extends HTMLElement>() {
  const hat = useRef<HTMLElement>(null), host = useRef<Host>(null), marker = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!hat.current || !host.current || !marker.current || !hasLook('xmas', 'lunar', 'pats', 'nowruz', 'valentine', 'easter', 'fools', 'sizdah', 'earth', 'mothers', 'fathers', 'canada', 'thanksgiving', 'halloween', 'yalda')) return;
    return placeHat(hat.current, host.current, marker.current);
  }, []);
  return { hat, host, marker };
}
