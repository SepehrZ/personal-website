import type { Hotel } from '@/lib/hotel/db';

export type View = 'desk' | 'reservations' | 'guests' | 'rooms' | 'reports' | 'database';

/* What the visitor typed or chose on the screens. */
export type Choices = {
  today: string; /* the desk date */
  start: string; /* first day on the calendar */
  month: boolean; /* month view, or two weeks */
  jump: number; /* a new number scrolls the calendar back to the desk date */
  room: string; id: string; guest: string; from: string; to: string; /* reservation search */
  findGuest: string;
  night: string; checkInFrom: string; checkInTo: string; lastName: string; /* reports */
};

/* Which record is open in the dialog. Without an id it is a new one. */
export type FormRequest =
  | { kind: 'guest'; id?: number; stepped?: boolean }
  | { kind: 'type'; id?: number }
  | { kind: 'room'; id?: number }
  | { kind: 'reservation'; id?: number; room?: number; date?: string };

export type ScreenProps<Data> = {
  data: Data;
  choices: Choices;
  choose: (changes: Partial<Choices>) => void;
  open: (form: FormRequest) => void;
  reset: () => void;
};

export type FormProps = {
  db: Hotel;
  today: string;
  /* make a change in the database, then draw the screen again and show the message. Throws when a rule blocks the change */
  change: (run: () => void, message: string) => void;
  open: (form: FormRequest) => void;
  close: () => void;
};
