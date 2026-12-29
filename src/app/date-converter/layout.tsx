import type { Metadata } from 'next';
import { siteFonts } from '@/fonts/site';
import { searchable } from '@/lib/metadata';
import '@/styles/sitebar.css';
import '@/styles/date-converter.css';

export const metadata: Metadata = {
  ...searchable('/date-converter/'),
  title: 'Date & Time Converter - Sepehr',
  description:
    'Change a date between 13 calendars, compare the time in different cities, or count how long is left until a date. Free, and it runs in your browser.',
};

export default function DateConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={siteFonts}>
      <body>{children}</body>
    </html>
  );
}
