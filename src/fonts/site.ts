import localFont from 'next/font/local';

/* Fonts are stored on this site, so no other company is contacted when a page opens. Licenses are in public/licenses. */
const workbench = localFont({ src: './workbench-latin-400-normal.woff2', weight: '400', variable: '--font-workbench', adjustFontFallback: false });
const jetbrains = localFont({
  src: [
    { path: './jetbrains-mono-latin-400-normal.woff2', weight: '400' },
    { path: './jetbrains-mono-latin-500-normal.woff2', weight: '500' },
  ],
  variable: '--font-jetbrains',
  adjustFontFallback: false,
});
const inter = localFont({
  src: [
    { path: './inter-latin-300-normal.woff2', weight: '300' },
    { path: './inter-latin-400-normal.woff2', weight: '400' },
    { path: './inter-latin-500-normal.woff2', weight: '500' },
  ],
  variable: '--font-inter',
  adjustFontFallback: false,
});

export const siteFonts = `${workbench.variable} ${jetbrains.variable} ${inter.variable}`;
