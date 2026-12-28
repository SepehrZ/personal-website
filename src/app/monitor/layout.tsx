import type { Metadata } from 'next';
import { monitorFonts } from '@/fonts/monitor';
import { siteMetadata } from '@/lib/metadata';
import '@/styles/sitebar.css';
import '@/styles/monitor.css';

export const metadata: Metadata = { ...siteMetadata, title: 'Full monitor check - Sepehr' };

export default function MonitorLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={monitorFonts}>
      <body>{children}</body>
    </html>
  );
}
