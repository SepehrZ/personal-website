import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV === 'development';

/* Next.js puts small inline scripts in every page, so 'unsafe-inline' is needed for scripts.
   'wasm-unsafe-eval' lets the hotel page start its SQLite database. */
const csp = [
  "default-src 'none'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ''}`,
  `style-src 'self'${dev ? " 'unsafe-inline'" : ''}`,
  "font-src 'self'",
  "img-src 'self' data:",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  "form-action 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  ...(dev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = {
  'Content-Security-Policy': csp,
  'Strict-Transport-Security': 'max-age=63072000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy':
    'accelerometer=(), autoplay=(), camera=(), clipboard-read=(), display-capture=(), geolocation=(), gyroscope=(), hid=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(), serial=(), usb=(), xr-spatial-tracking=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

/* Bait: addresses that attackers and bots try first show a fake file from public/vault.
   Each kind sets its own cookie. A browser with two different ones is sent to /gone/. */
const bait = [
  { cookie: 'va', file: 'env.txt', paths: ['.env', '.env.local', '.env.production', '.env.backup', '.env.old'] },
  { cookie: 'va', file: 'api.txt', paths: ['config.json', 'secrets.json', 'openapi.json', 'swagger.json', 'api/openapi.json'] },
  { cookie: 'vb', file: 'config.txt', paths: ['.git/config/', '.aws/credentials/'] },
  { cookie: 'vc', file: 'db.txt', paths: ['backup.sql', 'db.sql', 'dump.sql', 'database.sql'] },
];
const baitCookies = ['va', 'vb', 'vc', 'vd'];
const cookiePairs = baitCookies.flatMap((a, i) => baitCookies.slice(i + 1).map(b => [a, b]));
/* The only pages that search engines may list. Everything else keeps the noindex header above, also the bait. */
const searchPages = ['/', '/monitor/', '/hotel-front-desk/', '/date-converter/'];
/* Google shows the icon next to the search result, so the icon files must not have noindex either */
const icons = ['/favicon.ico', '/img/icon.svg', '/img/icon-180.png'];
/* pages with personal details on them */
const personal = ['/', '/christmas/', '/newyear/', '/hotel-front-desk/', '/img/preview.png'];

const anyOf = (paths: string[]) => `/(${paths.map(p => p.replace(/\./g, '\\.')).join('|')})`;
const headerList = (headers: Record<string, string>) => Object.entries(headers).map(([key, value]) => ({ key, value }));
const setCookie = (name: string) => headerList({ 'Set-Cookie': `${name}=1; Path=/; Max-Age=604800; SameSite=Lax; Secure` });

/* Addresses of pages end with a slash (trailingSlash), so page rules need the slash too. */
const hosting: NextConfig = {
  headers: async () => [
    { source: '/:path*', headers: headerList(securityHeaders) },
    /* a later rule replaces the same header from an earlier one */
    ...[...searchPages, ...icons].map(source => ({ source, headers: headerList({ 'X-Robots-Tag': 'all' }) })),
    { source: '/img/:path*', headers: headerList({ 'Cache-Control': 'public, max-age=604800' }) },
    ...bait.map(b => ({ source: anyOf([...b.paths, `vault/${b.file}`]), headers: setCookie(b.cookie) })),
    { source: '/vault/records/:path*', headers: setCookie('vd') },
  ],
  redirects: async () => [
    ...personal.flatMap(source =>
      cookiePairs.map(pair => ({
        source,
        has: pair.map(key => ({ type: 'cookie' as const, key, value: '1' })),
        destination: '/gone/',
        permanent: false,
      })),
    ),
    /* addresses of the old HTML files */
    { source: '/gone.html', destination: '/gone/', permanent: true },
    { source: '/:path*/index.html', destination: '/:path*/', permanent: true },
  ],
  rewrites: async () => [
    { source: '/(christmas|newyear)/', destination: '/' },
    ...bait.map(b => ({ source: anyOf(b.paths), destination: `/vault/${b.file}` })),
    { source: '/(admin|administrator|api|backup|console|dashboard|internal|login|phpmyadmin|portal|private|secrets|wp-admin)/', destination: '/vault/' },
    { source: '/wp-login.php', destination: '/vault/' },
    { source: '/vault/records/', destination: '/vault/records/001.html' },
  ],
};

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  /* every section has its own root layout, so the 404 page needs its own file: src/app/global-not-found.tsx */
  experimental: { globalNotFound: true, agentUpgrade: false },
  agentRules: false, /* "next dev" must not write an AGENTS.md file */
  ...hosting,
};

export default nextConfig;
