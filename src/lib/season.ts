/* What public/flag.js leaves on window before the page is drawn. */
export type Season = {
  look: (date: Date) => string;
  preview: string;
  demo: boolean;
  moon?: { cls: string; name: string; year?: string; at: Date; colors: number[][]; words: string[] };
};
export type HatTune = { dx: number; dy: number; s: number; r: number };

declare global {
  interface Window {
    season?: Season;
    __hatTune?: HatTune;
    wiped?: () => boolean;
  }
}

export const looks = ['xmas', 'lunar', 'pats', 'nowruz', 'valentine', 'easter', 'fools', 'sizdah', 'earth', 'mothers', 'fathers', 'canada', 'thanksgiving', 'halloween', 'yalda', 'ny-go'] as const;
export const hasLook = (...names: string[]) => names.some(name => document.documentElement.classList.contains(name));
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
