import type { Metadata } from 'next';

/* The link preview needs a full address. Vercel gives the main domain of the project. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/* Search engines may not list a page, unless it uses searchable() below. */
export const siteMetadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'https://sepehr.tech'),
  robots: { index: false, follow: false, noarchive: true },
  referrer: 'no-referrer',
  /* favicon.ico is the same icon in the old format, for search engines and older browsers. Keep both addresses: Google wants an icon that does not move */
  icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/img/icon.svg', type: 'image/svg+xml' }] },
};

/* For the pages that Google may list. They also need a line in searchPages (next.config.ts) and in public/sitemap.xml.
   The canonical address tells Google which address to show when a page opens at more than one. */
export const searchable = (path: string): Metadata => ({
  ...siteMetadata,
  robots: { index: true, follow: true },
  alternates: { canonical: path },
});
