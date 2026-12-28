import { createContext, useContext } from 'react';
import type { Order } from '@/lib/date/calendars.ts';

/* Shared by the three tabs: the date order, and a way to read a short message to screen readers. */
type Shared = { order: Order; setOrder: (order: Order) => void; say: (message: string) => void };
export const ConverterContext = createContext<Shared | null>(null);
export const useConverter = () => useContext(ConverterContext)!;
