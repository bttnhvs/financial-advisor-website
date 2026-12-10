import { ImageLoaderConfig } from '@angular/common';
import { IMAGE_WIDTHS } from './image-manifest';

/** Az NgOptimizedImage srcset-töréspontjai – a scripts/images.mjs által készített szélességek. */
export const IMAGE_BREAKPOINTS = [160, 400, 800, 1200, 1600];

/**
 * `images/hero-kezfogas.jpg` + kért szélesség → `images/hero-kezfogas-800.webp`.
 * A legkisebb elkészült változatot adja, ami legalább akkora, mint a kért szélesség.
 * Ismeretlen kép esetén az eredeti útvonal marad.
 */
export function webpImageLoader({ src, width }: ImageLoaderConfig): string {
  const match = /^(.*\/)?([^/]+)\.(jpe?g|png|webp)$/i.exec(src);
  const widths = match ? IMAGE_WIDTHS[match[2]] : undefined;
  if (!match || !widths?.length) return src;
  const pick = (width && widths.find((w) => w >= width)) || widths[widths.length - 1];
  return `${match[1] ?? ''}${match[2]}-${pick}.webp`;
}
