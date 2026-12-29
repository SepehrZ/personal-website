import type { Metadata } from 'next';
import { siteFonts } from '@/fonts/site';
import { searchable } from '@/lib/metadata';
import '@/styles/sitebar.css';
import '@/styles/hotel.css';

export const metadata: Metadata = { ...searchable('/hotel-front-desk/'), title: 'Hotel front desk - Sepehr' };

export default function HotelLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={siteFonts}>
      <body>{children}</body>
    </html>
  );
}
