// Helyi kiszolgáló az éles buildhez, a CloudFronthoz hasonlóan: brotli/gzip tömörítés,
// tiszta URL-ek (/hitel → hitel/index.html), és az éles (CloudFront/S3) gyorsítótár-szabályok közelítve.
// Lighthouse-méréshez: npm run build && node scripts/serve-dist.mjs  →  http://localhost:4300
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const ROOT = 'dist/babarczi-balazs/browser';
const PORT = Number(process.env.PORT ?? 4300);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain',
  '.json': 'application/json',
};
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.xml', '.txt', '.json']);

function resolve(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^([/\\])+/, '');
  for (const candidate of [clean, join(clean, 'index.html'), `${clean}.html`]) {
    const full = join(ROOT, candidate);
    if (full.startsWith(normalize(ROOT)) && existsSync(full) && statSync(full).isFile()) return full;
  }
  return join(ROOT, 'index.html');
}

createServer((req, res) => {
  const file = resolve(req.url ?? '/');
  const ext = extname(file);
  let body = readFileSync(file);
  const headers = { 'Content-Type': TYPES[ext] ?? 'application/octet-stream' };
  if (/\.(js|css|woff2)$/.test(file)) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  else if (file.includes('images')) headers['Cache-Control'] = 'public, max-age=2592000';
  const accept = String(req.headers['accept-encoding'] ?? '');
  if (COMPRESSIBLE.has(ext)) {
    if (accept.includes('br')) [body, headers['Content-Encoding']] = [brotliCompressSync(body), 'br'];
    else if (accept.includes('gzip')) [body, headers['Content-Encoding']] = [gzipSync(body), 'gzip'];
  }
  res.writeHead(200, headers).end(body);
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
