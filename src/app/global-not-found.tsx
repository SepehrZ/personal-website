import type { Metadata } from 'next';
import { siteFonts } from '@/fonts/site';
import { siteMetadata } from '@/lib/metadata';
import '@/styles/message.css';

export const metadata: Metadata = { ...siteMetadata, title: 'Page not found - Sepehr' };

export default function NotFound() {
  return (
    <html lang="en" className={siteFonts}>
      <body>
        <main>
          <h1>Page not found</h1>
          <p>That address does not exist. It may have a typo, or the page may have moved.</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load leaves the error page behind */}
          <a className="go" href="/">Back to website</a>
        </main>
      </body>
    </html>
  );
}
