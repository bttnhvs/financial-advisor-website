// Build után fut (npm run build, build:demo): a közös stíluslapot beágyazza minden előrenderelt oldalba.
// Így a stílus és a betűtípusok már az első kirajzolásnál megvannak. Külön (utólag érkező) stíluslapnál
// a böngésző mobilon többször számolná újra a teljes oldal elrendezését.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'dist/babarczi-balazs/browser';
const LINK = /<link rel="stylesheet" href="(styles-[\w-]+\.css)"[^>]*>/g;

let pages = 0;
for (const entry of readdirSync(root, { recursive: true })) {
  const file = String(entry);
  if (!file.endsWith('.html')) continue;
  const path = join(root, file);
  const html = readFileSync(path, 'utf8');
  if ([...html.matchAll(LINK)].length !== 1) throw new Error(`Pontosan egy stíluslap-hivatkozást vártam: ${file}`);
  const inlined = html.replace(LINK, (_, name) => {
    const css = readFileSync(join(root, name), 'utf8').trim();
    // A relatív url() a <base href="/"> miatt az oldal gyökeréhez igazodna – ezért csak abszolút út lehet benne.
    if (/url\(\s*["']?(?!["']?(\/|data:|#))/.test(css)) throw new Error('Relatív url() a közös stíluslapban');
    if (/<\/style/i.test(css)) throw new Error('A stíluslap nem ágyazható be');
    return `<style>${css}</style>`;
  });
  writeFileSync(path, inlined);
  pages++;
}
if (!pages) throw new Error(`Nincs HTML itt: ${root}`);
console.log(`stíluslap beágyazva: ${pages} oldal`);
