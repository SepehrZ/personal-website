import type { Metadata } from 'next';
import { monitorFonts } from '@/fonts/monitor';
import { searchable } from '@/lib/metadata';
import '@/styles/sitebar.css';
import '@/styles/monitor.css';

export const metadata: Metadata = {
  ...searchable('/monitor/'),
  title: 'Full monitor check - Sepehr',
  description:
    'Free monitor test in your browser. Find dead pixels, uneven light and ghosting, measure your real refresh rate, and check if your cable is fast enough.',
};

export default function MonitorLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={monitorFonts}>
      <body>{children}</body>
    </html>
  );
}
