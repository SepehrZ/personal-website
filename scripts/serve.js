/* Shows the built website on your own computer: http://localhost:8000
   Run "npm run build" first. Only for testing. Render and Vercel do not use this file. */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'public');
const port = Number(process.env.PORT) || 8000;
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'
};

if (!fs.existsSync(root)) {
  console.error('There is no "public" folder yet. Run: npm run build');
  process.exit(1);
}

http.createServer((req, res) => {
  const send = (status, file) => {
    res.writeHead(status, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  };
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { url = '/404.html'; }
  let file = path.join(root, url);
  const inside = file.startsWith(root + path.sep) && !url.includes('\0'); // never leave the public folder
  if (inside && fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!url.endsWith('/')) { res.writeHead(302, { Location: url.replace(/^\/+/, '/') + '/' }); return res.end(); }
    file = path.join(file, 'index.html');
  }
  if (inside && fs.existsSync(file)) return send(200, file);
  send(404, path.join(root, '404.html'));
}).listen(port, '127.0.0.1', () => console.log('Website: http://localhost:' + port));
