// serve.ts — server lokal kecil untuk playtest.
// Menyajikan folder game sebagai berkas statis di port lokal.
// Menolak path yang keluar dari folder game.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const gameDir = join(root, 'game');
const port = Number(process.env.PORT || 8901);

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8'
};

const server = createServer((req, res) => {
  const rawPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const safePath = rawPath === '/' ? '/index.html' : rawPath;
  const full = resolve(join(gameDir, safePath));
  if (!full.startsWith(gameDir + '/') && full !== gameDir) {
    res.writeHead(403, { 'content-type': 'text/plain' });
    res.end('forbidden');
    return;
  }
  if (!existsSync(full) || !statSync(full).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(full)] || 'application/octet-stream' });
  createReadStream(full).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log('serving game on http://localhost:' + port + '/');
});
