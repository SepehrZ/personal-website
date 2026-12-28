/* Makes the bait records: 240 small pages for bots to read. Nothing in them is real.
   It has its own number maker, so every build makes the same pages. */
const COUNT = 240;

const people = ['Okafor', 'Lindqvist', 'Marchetti', 'Yildiz', 'Brandvold', 'Castellan', 'Dvorska', 'Etxeberri', 'Falkenrath', 'Gorska', 'Halloran', 'Ishimori'];
const systems = ['login service', 'backup store', 'mail relay', 'key store', 'print queue', 'report builder', 'build machine', 'time sheet tool', 'door system', 'stock list', 'test database', 'file share'];
const rooms = ['north room', 'south room', 'cold room', 'lower store', 'upper store', 'bay 4', 'bay 9', 'old annex'];
const states = ['open', 'closed', 'waiting', 'handed over', 'on hold'];
const lines = [
  'The old key was still accepted after the change, so the change was done again by hand.',
  'Two copies did not match. The newer one was kept and the older one was moved to the archive.',
  'Access was cut for one hour while the list of names was checked.',
  'The nightly job stopped halfway. It was started again and finished before morning.',
  'A second person has to sign before this can be closed.',
  'The label on the box did not match the list, and the list was right.',
  'Nobody could say who asked for this account, so it was locked and left in place.',
  'The restore test worked, but it took three times longer than planned.',
  'The spare password was moved to the archive. See the linked records for the order.',
  'The log was full, so the first two days are missing.',
  'The same fault was seen before. The earlier record has the full story.',
  'The change was rolled back once and then went in without trouble.',
];

const pad = (n: number, length: number) => String(n).padStart(length, '0');

export type VaultRecord = { id: string; text: string; story: string; reader: string; seal: string; links: string[]; next: string };

function makeRecords() {
  let seed = 48611;
  const random = (n: number) => { seed = (seed * 7141 + 54773) % 259200; return Math.floor(seed * n / 259200); };
  const pick = (list: string[]) => list[random(list.length)];
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789';

  /* The order of the random numbers decides what is in every record, so do not move these lines. */
  return Array.from({ length: COUNT }, (_, i): VaultRecord => {
    const person = pick(people), system = pick(systems), room = pick(rooms), state = pick(states), reader = pick(people);
    const month = random(9) + 1, day = random(28) + 1, items = random(80) + 11;
    const seal = Array.from({ length: 16 }, () => letters[random(letters.length)]).join('');
    const first = random(lines.length), second = (first + 1 + random(lines.length - 1)) % lines.length;
    return {
      id: pad(i + 1, 3), reader, seal,
      text: `${person} checked the ${system} in the ${room} on 2026-${pad(month, 2)}-${pad(day, 2)} and counted ${items} items. State: ${state}.`,
      story: `${lines[first]} ${lines[second]}`,
      links: Array.from({ length: 6 }, () => pad(random(COUNT) + 1, 3)),
      next: pad((i + 1) % COUNT + 1, 3),
    };
  });
}
export const records = makeRecords();
