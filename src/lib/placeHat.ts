import type { HatTune } from './season';

type Ink = { l: number; w: number; t: number; h: number };
const cache: Record<string, Ink> = {};
const santa: HatTune = { dx: 12, dy: -17, s: 94, r: -25 };

/* Draws the letter on a canvas and scans its pixels: gives the real ink box whatever the font. */
function ink(letter: string, font: string, size: number): Ink | null {
  const key = `${font}|${letter}`;
  if (cache[key]) return cache[key];
  const side = Math.ceil(size * 1.8), canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const g = canvas.getContext('2d');
  if (!g) return null;
  g.font = font;
  g.textBaseline = 'alphabetic';
  const bx = Math.round(size * 0.4), by = Math.round(size * 1.3);
  g.fillText(letter, bx, by);
  const data = g.getImageData(0, 0, side, side).data;
  let x0 = side, x1 = -1, y0 = side, y1 = -1;
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (data[(y * side + x) * 4 + 3] > 24) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 < 0) return null;
  const box = { l: x0 - bx, w: x1 - x0 + 1, t: by - y0, h: y1 - y0 + 1 };
  if (document.fonts.check(font)) cache[key] = box; /* only remember it once the real font is in */
  return box;
}

/* Puts a hat (or the little holiday animal) on the first letter of the text in "host", and keeps it there
   while the text is typed or the page changes size. "marker" stands on the line that the letters stand on. */
export function placeHat(hat: HTMLElement, host: HTMLElement, marker: HTMLElement) {
  function place() {
    const letters = [...host.childNodes].find((n): n is Text => n.nodeType === Node.TEXT_NODE && !!(n as Text).length);
    const range = document.createRange();
    if (letters) { range.setStart(letters, 0); range.setEnd(letters, 1); }
    const letter = range.getBoundingClientRect();
    if (!letters || !letter.width) { hat.classList.remove('on'); return; }
    const box = hat.parentElement!.getBoundingClientRect(), style = getComputedStyle(host), size = parseFloat(style.fontSize);
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const first = style.textTransform === 'uppercase' ? letters.data[0].toUpperCase() : letters.data[0];
    const k = ink(first, font, size) || { l: 0, w: size * 0.5, t: size * 0.75, h: size * 0.75 };
    const left = letter.left + k.l, top = marker.getBoundingClientRect().bottom - k.t;
    const tune = window.__hatTune || santa;
    hat.style.width = Math.max(k.h * 0.74 * tune.s / 100, 12) + 'px'; /* sized from the letter's height */
    hat.style.left = left - k.h * 0.46 + k.h * tune.dx / 100 - box.left + 'px';
    hat.style.top = top - k.h * 0.12 + k.h * tune.dy / 100 - box.top + 'px';
    hat.style.transform = `rotate(${tune.r}deg)`;
    hat.classList.add('on');
  }
  const letters = new MutationObserver(place), size = new ResizeObserver(place);
  letters.observe(host, { childList: true, characterData: true, subtree: true });
  size.observe(hat.parentElement!); /* the heading changes size when the typing block appears */
  window.addEventListener('resize', place);
  document.fonts.addEventListener('loadingdone', place);
  document.fonts.ready.then(place);
  place();
  return () => {
    letters.disconnect();
    size.disconnect();
    window.removeEventListener('resize', place);
    document.fonts.removeEventListener('loadingdone', place);
  };
}
