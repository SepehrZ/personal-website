import { reducedMotion } from '@/lib/season';

/* The zone list always opens straight under its button. If the screen is too short, the page glides down
   to show it, and glides back when the list closes. */
let backTo: number | null = null, hold: ReturnType<typeof setTimeout>;
const behavior = () => (reducedMotion() ? 'auto' : 'smooth');

export function glideToList(popup: HTMLElement, button: HTMLElement, list: HTMLElement) {
  clearTimeout(hold);
  document.body.style.minHeight = '';
  list.style.height = '';
  const spot = button.getBoundingClientRect(), other = popup.offsetHeight - list.offsetHeight;
  const height = Math.max(120, Math.min(list.offsetHeight, window.innerHeight - spot.height - other - 28));
  list.style.height = `${height}px`; /* fixed, so nothing moves while you type */
  const missing = Math.ceil(spot.bottom + other + height + 14 - window.innerHeight);
  backTo = missing > 0 ? window.scrollY : null;
  if (missing > 0) window.scrollBy({ top: missing, behavior: behavior() });
}

/* call this just before the list closes */
export function glideBack() {
  if (backTo === null) return;
  /* closing makes the page shorter: keep its height for a moment, so it glides back instead of snapping */
  document.body.style.minHeight = `${document.documentElement.scrollHeight}px`;
  window.scrollTo({ top: backTo, behavior: behavior() });
  backTo = null;
  hold = setTimeout(() => { document.body.style.minHeight = ''; }, 600);
}
