import { hasLook } from '@/lib/season';

let started = false;

/* Loads and starts the canvas drawings of this season. On a normal day nothing is downloaded.
   They draw for as long as the page is open, so they start only once. */
export async function startHolidays() {
  if (started || !hasLook('xmas', 'lunar', 'pats', 'nowruz', 'valentine', 'easter', 'fools', 'sizdah', 'earth', 'mothers', 'fathers', 'canada', 'thanksgiving', 'halloween', 'yalda', 'ny-go')) return;
  started = true;
  const scenes = await Promise.all([
    import('./newyear'), /* first: the others listen to its countdown */
    hasLook('lunar') && import('./lunar'),
    hasLook('pats') && import('./pats'),
    hasLook('nowruz') && import('./nowruz'),
    hasLook('valentine') && import('./valentine'),
    hasLook('easter') && import('./easter'),
    hasLook('fools') && import('./fools'),
    hasLook('sizdah') && import('./sizdah'),
    hasLook('earth') && import('./earth'),
    hasLook('mothers') && import('./mothers'),
    hasLook('fathers') && import('./fathers'),
    hasLook('canada') && import('./canada'),
    hasLook('thanksgiving') && import('./thanksgiving'),
    hasLook('halloween') && import('./halloween'),
    hasLook('yalda') && import('./yalda'),
  ]);
  for (const scene of scenes) if (scene) scene.start();
}
