import type { Metadata } from 'next';
import { siteFonts } from '@/fonts/site';
import { searchable } from '@/lib/metadata';
import '@/styles/sitebar.css';
import '@/styles/date-converter.css';

export const metadata: Metadata = { ...searchable('/date-converter/'), title: 'Date & Time Converter - Sepehr' };

export default function DateConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={siteFonts}>
      <body>{children}</body>
    </html>
  );
}
