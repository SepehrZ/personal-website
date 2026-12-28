import localFont from 'next/font/local';

const archivo = localFont({
  src: './archivo.woff2',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  variable: '--font-archivo',
  adjustFontFallback: false,
});
const jetbrains = localFont({ src: './jetbrains-mono-latin-400-normal.woff2', weight: '400', variable: '--font-jetbrains', adjustFontFallback: false });

export const monitorFonts = `${archivo.variable} ${jetbrains.variable}`;
