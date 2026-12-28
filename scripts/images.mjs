// Képoptimalizálás: assets/images (eredetik) → public/images/<név>-<szélesség>.webp + og-image.jpg,
// és src/app/core/image-manifest.ts (melyik képből milyen szélesség készült).
// Futtatás képcsere után: npm run images
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';

const SRC = 'assets/images';
const OUT = 'public/images';
const WIDTHS = [400, 800, 1200, 1600];
const QUALITY = 78;
/** Kis méretben is használt képek (kerek avatar 40–72 px, 2× kijelzőn is élesen). */
const EXTRA_WIDTHS = { 'babarczi-balazs-portre': [160] };

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const manifest = {};
for (const file of readdirSync(SRC).sort()) {
  const name = basename(file, extname(file));
  const input = sharp(join(SRC, file));
  const { width } = await input.metadata();
  const widths = [...(EXTRA_WIDTHS[name] ?? []), ...WIDTHS].filter((w) => w < width);
  widths.push(Math.min(width, WIDTHS.at(-1)));
  const unique = [...new Set(widths)].sort((a, b) => a - b);
  for (const w of unique) {
    await sharp(join(SRC, file)).resize({ width: w }).webp({ quality: QUALITY }).toFile(join(OUT, `${name}-${w}.webp`));
  }
  // Az oldal saját megosztási képe (core/seo-title-strategy.ts: ogImageUrl) – ugyanaz a 1200 px-es feltétel.
  if (width >= 1200) {
    await sharp(join(SRC, file)).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 78, mozjpeg: true }).toFile(join(OUT, `og-${name}.jpg`));
  }
  manifest[name] = unique;
  console.log(`${file}: ${unique.join(', ')} px`);
}

// Megosztási kép (Facebook, LinkedIn, Messenger): 1200×630, JPEG a legszélesebb támogatásért.
await sharp(join(SRC, 'hero-kezfogas.jpg')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(join(OUT, 'og-image.jpg'));

writeFileSync(
  'src/app/core/image-manifest.ts',
  `// GENERÁLT FÁJL – ne szerkeszd kézzel. Forrás: scripts/images.mjs (npm run images).\n` +
    `export const IMAGE_WIDTHS: Readonly<Record<string, readonly number[]>> = ${JSON.stringify(manifest, null, 2)};\n`,
);
console.log('kész: public/images, src/app/core/image-manifest.ts');
