import type { Metadata } from 'next';

/* The link preview needs a full address. Vercel gives the main domain of the project. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteMetadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'https://sepehr-site.onrender.com'),
  robots: { index: false, follow: false, noarchive: true },
  referrer: 'no-referrer',
  icons: { icon: { url: '/img/icon.svg', type: 'image/svg+xml' } },
};
