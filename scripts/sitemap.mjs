// Build után fut (npm run build): az előrenderelt oldalakból sitemap.xml-t készít.
import { readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITE_URL = 'https://babarczibalazs.hu';
const root = process.argv[2] ?? 'dist/babarczi-balazs/browser';

/** Kihagyandó útvonalak (pl. ha egy oldal noindex lesz). */
const EXCLUDE = new Set(['megerosites', 'leiratkozas']);

function collect(dir) {
  const pages = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) pages.push(...collect(full));
    else if (name === 'index.html') pages.push(relative(root, dir).split(sep).join('/'));
  }
  return pages;
}

if (!existsSync(root)) {
  console.error(`sitemap: nincs ilyen mappa: ${root}`);
  process.exit(1);
}

const legal = new Set(['impresszum', 'adatkezeles', 'panaszkezeles', 'sutik', 'kozvetitoi-tajekoztato']);
const today = new Date().toISOString().slice(0, 10);
const urls = collect(root)
  .filter((p) => !EXCLUDE.has(p))
  .sort()
  .map((p) => {
    const loc = p ? `${SITE_URL}/${p}` : `${SITE_URL}/`;
    const priority = p === '' ? '1.0' : legal.has(p) ? '0.3' : '0.8';
    return `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><priority>${priority}</priority></url>`;
  });

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
writeFileSync(join(root, 'sitemap.xml'), xml);
console.log(`sitemap: ${urls.length} URL → ${join(root, 'sitemap.xml')}`);
