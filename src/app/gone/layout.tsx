import type { Metadata } from 'next';
import { siteFonts } from '@/fonts/site';
import { siteMetadata } from '@/lib/metadata';
import '@/styles/message.css';

export const metadata: Metadata = { ...siteMetadata, title: 'Page cleared' };

export default function GoneLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={siteFonts}>
      <body><main>{children}</main></body>
    </html>
  );
}
