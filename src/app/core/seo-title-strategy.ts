import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { IMAGE_WIDTHS } from './image-manifest';
import { SITE_NAME, SITE_URL } from './site';

/**
 * Közösségi megosztáskor megjelenő kép, 1200×630 (scripts/images.mjs készíti): az oldal saját képe,
 * ennek hiányában (vagy ha az eredeti 1200 px-nél keskenyebb) a közös kép.
 */
export function ogImageUrl(src?: string): string {
  const name = src?.replace(/^.*\//, '').replace(/\.\w+$/, '') ?? '';
  const own = (IMAGE_WIDTHS[name]?.at(-1) ?? 0) >= 1200;
  return `${SITE_URL}/images/${own ? `og-${name}` : 'og-image'}.jpg`;
}

/**
 * A route `title`-je mellett a `data.description` alapján beállítja a meta description-t,
 * az og:* címkéket és a canonical linket. Előrendereléskor is lefut, így a statikus HTML-ben benne vannak.
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? SITE_NAME;
    let leaf = snapshot.root;
    while (leaf.firstChild) leaf = leaf.firstChild;
    const description: string = leaf.data['description'] ?? '';
    const published: string | undefined = leaf.data['published'];
    const path = snapshot.url.split(/[?#]/)[0];
    const url = SITE_URL + (path === '/' ? '/' : path);

    this.title.setTitle(title);
    if (leaf.data['noindex']) this.meta.updateTag({ name: 'robots', content: 'noindex' });
    else this.meta.removeTag('name="robots"');
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:type', content: published ? 'article' : 'website' });
    if (published) this.meta.updateTag({ property: 'article:published_time', content: published });
    else this.meta.removeTag('property="article:published_time"');
    this.meta.updateTag({ property: 'og:locale', content: 'hu_HU' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: ogImageUrl(leaf.data['image']) });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });

    let canonical = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.doc.createElement('link');
      canonical.rel = 'canonical';
      this.doc.head.appendChild(canonical);
    }
    canonical.href = url;
  }
}
