import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, effect, inject } from '@angular/core';
import type { FaqItem } from '../shared/faq/faq';
import { SITE_NAME, SITE_URL } from './site';

export type JsonLd = Readonly<Record<string, unknown>>;

/** A szolgáltató azonosítója az index.html-ben lévő közös JSON-LD-ben. */
const PROVIDER_ID = `${SITE_URL}/#szolgaltato`;

/** Az oldalankénti JSON-LD-t a `<head>`-be írja; előrendereléskor is lefut, így a statikus HTML-ben benne van. */
@Injectable({ providedIn: 'root' })
export class StructuredData {
  private readonly doc = inject(DOCUMENT);

  /** `null` esetén törli az adott azonosítójú blokkot. */
  set(id: string, data: JsonLd | null): void {
    const existing = this.doc.head.querySelector(`script[data-ld="${id}"]`);
    if (!data) {
      existing?.remove();
      return;
    }
    const script = existing ?? this.doc.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('data-ld', id);
    // A „<” kódolva, hogy a szöveg ne zárhassa le a script elemet.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    if (!existing) this.doc.head.appendChild(script);
  }
}

/** Komponens konstruktorából/mezőjéből: követi a signalokat, és a komponenssel együtt törlődik. */
export function useStructuredData(id: string, data: () => JsonLd | null): void {
  const store = inject(StructuredData);
  effect(() => store.set(id, data()));
  inject(DestroyRef).onDestroy(() => store.set(id, null));
}

/** GYIK. A még megválaszolatlan („[Balázs adja meg.]”) kérdések kimaradnak. */
export function faqJsonLd(items: readonly FaqItem[]): JsonLd | null {
  const answered = items.filter((i) => !i.a.includes('['));
  if (!answered.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: answered.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  };
}

/** Morzsamenü. Az elemek: [felirat, útvonal], a főoldal nélkül. */
export function breadcrumbJsonLd(items: readonly (readonly [string, string])[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Főoldal', '/'] as const, ...items].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: SITE_URL + path,
    })),
  };
}

export interface ArticleData {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  /** A kész kép útja, pl. `/images/nev-1200.webp`. */
  imagePath: string;
}

export function blogPostingJsonLd(p: ArticleData): JsonLd {
  const url = `${SITE_URL}/blog/${p.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.excerpt,
    datePublished: p.date,
    articleSection: p.category,
    inLanguage: 'hu',
    url,
    mainEntityOfPage: url,
    image: SITE_URL + p.imagePath,
    author: { '@type': 'Person', name: SITE_NAME, url: `${SITE_URL}/rolam` },
    publisher: { '@id': PROVIDER_ID },
  };
}
