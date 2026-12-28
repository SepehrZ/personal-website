import initSqlJs from 'sql.js';
import { open } from './db';

/* Starts SQLite (compiled to WebAssembly) in the browser and fills it with the sample data. */
export async function openHotel() {
  const file = new URL('sql.js/dist/sql-wasm-browser.wasm', import.meta.url).href;
  return open(await initSqlJs({ locateFile: () => file }));
}
