import type { Metadata } from 'next';
import { siteFonts } from '@/fonts/site';
import { siteMetadata } from '@/lib/metadata';
import '@/styles/vault.css';

export const metadata: Metadata = { ...siteMetadata, title: 'Private area - Sepehr' };

export default function VaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={siteFonts}>
      <body><main>{children}</main></body>
    </html>
  );
}
