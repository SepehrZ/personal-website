import type { Metadata } from 'next';
import { monitorFonts } from '@/fonts/monitor';
import { searchable } from '@/lib/metadata';
import '@/styles/sitebar.css';
import '@/styles/monitor.css';

export const metadata: Metadata = { ...searchable('/monitor/'), title: 'Full monitor check - Sepehr' };

export default function MonitorLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={monitorFonts}>
      <body>{children}</body>
    </html>
  );
}
