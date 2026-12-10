// Helyi kiszolgáló az éles buildhez, a CloudFronthoz hasonlóan: brotli/gzip tömörítés,
// tiszta URL-ek (/hitel → hitel/index.html), és az éles (CloudFront/S3) gyorsítótár-szabályok közelítve.
// Helyi futtatás: npm run local  (= npm run build && node scripts/serve-dist.mjs)  →  http://localhost:4300
//
// A /api/* kéréseket a helyi API szolgálja ki (server/local/dev-api.ts): ugyanazok a kezelők, mint a Lambdákban,
// de memóriában tárol, és a leveleket nem küldi el, hanem ide, a konzolra írja. API nélkül: API=off.
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const ROOT = process.env.ROOT ?? 'dist/babarczi-balazs/browser'; // bemutató build: ROOT=dist/demo/browser API=off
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

async function loadDevApi() {
  if (process.env.API === 'off') return null;
  const outfile = 'node_modules/.cache/babarczi/dev-api.mjs';
  await build({ entryPoints: ['server/local/dev-api.ts'], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error' });
  const { createDevApi } = await import(pathToFileURL(outfile).href + '?t=' + Date.now());
  return createDevApi(`http://localhost:${PORT}`);
}

const devApi = await loadDevApi();

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    if (!devApi) return res.writeHead(404).end();
    const result = await devApi({
      method: req.method ?? 'GET',
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      headers: Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, String(v)])),
      body: await readBody(req),
    });
    console.log(`${req.method} ${url.pathname} → ${result.statusCode}`);
    return res.writeHead(result.statusCode ?? 200, result.headers).end(result.body);
  }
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
}).listen(PORT, () => console.log(`http://localhost:${PORT}${devApi ? '  (helyi API: a levelek itt, a konzolon jelennek meg)' : ''}`));
