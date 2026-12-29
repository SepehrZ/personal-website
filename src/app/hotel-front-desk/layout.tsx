import type { Metadata } from 'next';
import { siteFonts } from '@/fonts/site';
import { searchable } from '@/lib/metadata';
import '@/styles/sitebar.css';
import '@/styles/hotel.css';

export const metadata: Metadata = {
  ...searchable('/hotel-front-desk/'),
  title: 'Hotel front desk - Sepehr',
  description:
    'Try a hotel front desk in your browser. Book rooms on a live calendar, manage guests and payments, run reports, and see the SQL behind each screen.',
};

export default function HotelLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={siteFonts}>
      <body>{children}</body>
    </html>
  );
}
