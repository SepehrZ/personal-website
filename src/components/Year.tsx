'use client';
import { useSyncExternalStore } from 'react';

const never = () => () => {};

/* The current year on the visitor's clock. "built" is the year the page was built, shown until React starts. */
export function Year({ built }: { built: number }) {
  return useSyncExternalStore(never, () => new Date().getFullYear(), () => built);
}
