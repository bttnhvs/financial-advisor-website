import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatDateHu } from '../../core/format';
import { webpImageLoader } from '../../core/image-loader';
import { blogPostingJsonLd, breadcrumbJsonLd, useStructuredData } from '../../core/structured-data';
import { CtaBand } from '../../shared/cta-band/cta-band';
import { BLOG_POSTS, blogPostBySlug } from './blog.content';

/** /blog/:slug – egy bejegyzés. A `slug` a route `data`-jából érkezik (withComponentInputBinding). */
@Component({
  selector: 'app-blog-post',
  imports: [NgOptimizedImage, RouterLink, CtaBand],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (post(); as p) {
      <article aria-labelledby="bejegyzes-cim">
        <header class="hero">
          <div class="container hero__inner">
            <nav aria-label="Morzsamenü">
              <ol class="crumbs">
                <li><a routerLink="/">Főoldal</a></li>
                <li><a routerLink="/blog">Blog</a></li>
                <li aria-current="page">{{ p.title }}</li>
              </ol>
            </nav>
            <div class="hero__text">
              <span class="meta">
                <span class="tag">{{ p.category }}</span>
                <time [attr.datetime]="p.date">{{ date() }}</time> · {{ p.readingMinutes }} perc olvasás
              </span>
              <h1 id="bejegyzes-cim" class="title">{{ p.title }}</h1>
              <p class="lead">{{ p.excerpt }}</p>
            </div>
            <div class="hero__media">
              <img [ngSrc]="p.image.src" [alt]="p.image.alt" fill priority sizes="(max-width: 1208px) 100vw, 1080px" />
            </div>
          </div>
        </header>

        <div class="container body">
          @for (s of p.sections; track $index) {
            <section class="part">
              @if (s.heading) {
                <h2 class="part__title">{{ s.heading }}</h2>
              }
              @for (para of s.paragraphs ?? []; track $index) {
                <p>{{ para }}</p>
              }
              @if (s.bullets?.length) {
                <ul>
                  @for (b of s.bullets; track $index) {
                    <li>{{ b }}</li>
                  }
                </ul>
              }
            </section>
          }

          <aside class="next" aria-label="Kapcsolódó szolgáltatás">
            <p class="next__label">Kapcsolódó szolgáltatás</p>
            <a class="next__link" [routerLink]="'/' + p.service.path">{{ p.service.label }} <span aria-hidden="true">→</span></a>
          </aside>

          <p class="note">
            A bejegyzés általános tájékoztatás, nem minősül egyedi ajánlatnak vagy adótanácsadásnak. A pontos feltételek
            szolgáltatónként és szerződésenként eltérhetnek.
          </p>

          @if (others().length) {
            <section class="more" aria-labelledby="tovabbi-cim">
              <h2 id="tovabbi-cim" class="more__title">További bejegyzések</h2>
              <ul role="list">
                @for (o of others(); track o.slug) {
                  <li><a [routerLink]="'/blog/' + o.slug">{{ o.title }}</a></li>
                }
              </ul>
            </section>
          }
        </div>
      </article>

      <app-cta-band [queryParams]="{ erdeklodes: p.service.interest }" />
    }
  `,
  styles: `
    .hero {
      background: var(--bg-light);
    }
    .hero__inner {
      display: flex;
      flex-direction: column;
      gap: 28px;
      padding-top: 32px;
      padding-bottom: clamp(40px, 6vw, 64px);
    }
    .crumbs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: 14px;
      color: var(--muted);

      li + li::before {
        content: '›';
        margin-right: 8px;
      }
      a {
        color: var(--primary);
      }
      [aria-current='page'] {
        color: var(--navy);
        font-weight: 600;
      }
    }
    .hero__text {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 820px;
    }
    .meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 10px;
      color: var(--muted);
      font-size: 14px;
    }
    .tag {
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--bordo-soft);
      color: #7a1534;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }
    .title {
      font-weight: 800;
      font-size: clamp(32px, 4.5vw, 50px);
      line-height: 1.1;
    }
    .lead {
      margin: 0;
      color: var(--muted);
      font-size: clamp(17px, 1.8vw, 19px);
      line-height: 1.6;
    }
    .hero__media {
      position: relative;
      aspect-ratio: 21 / 9;
      overflow: hidden;
      border-radius: 22px;
      img {
        object-fit: cover;
      }
      @media (max-width: 640px) {
        aspect-ratio: 16 / 10;
      }
    }

    // A folyószöveg kényelmes sorhosszon – a cím és a kép a teljes tartalomszélességet használja.
    .body {
      display: flex;
      flex-direction: column;
      gap: 32px;
      padding-top: clamp(40px, 6vw, 64px);
      padding-bottom: clamp(56px, 8vw, 88px);
      > * {
        width: 100%;
        max-width: 760px;
      }
    }
    .part {
      display: flex;
      flex-direction: column;
      gap: 14px;
      color: var(--text);
      font-size: 17px;
      line-height: 1.7;
      p,
      ul {
        margin: 0;
      }
      ul {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding-left: 22px;
      }
      li::marker {
        color: var(--bordo);
      }
    }
    .part__title {
      font-size: clamp(22px, 2.6vw, 28px);
      line-height: 1.25;
    }
    .next {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 24px;
      padding: 22px 28px;
      border: 1px solid var(--border);
      border-radius: 18px;
      background: var(--bg-light);
    }
    .next__label {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .next__link {
      color: var(--primary);
      font-size: 18px;
      font-weight: 700;
      text-decoration: none;
      &:hover {
        text-decoration: underline;
      }
    }
    .note {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
      line-height: 1.6;
    }
    .more {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-top: 28px;
      border-top: 1px solid var(--border);
      ul {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      a {
        color: var(--primary);
        font-weight: 600;
        line-height: 1.45;
      }
    }
    .more__title {
      font-size: 20px;
    }
  `,
})
export class BlogPostPage {
  readonly slug = input.required<string>();
  protected readonly post = computed(() => blogPostBySlug(this.slug()));
  protected readonly date = computed(() => {
    const p = this.post();
    return p ? formatDateHu(new Date(`${p.date}T12:00:00`)) : '';
  });
  protected readonly others = computed(() => BLOG_POSTS.filter((p) => p.slug !== this.slug()).slice(0, 3));

  constructor() {
    useStructuredData('morzsa', () => {
      const p = this.post();
      return p ? breadcrumbJsonLd([['Blog', '/blog'], [p.title, `/blog/${p.slug}`]]) : null;
    });
    useStructuredData('bejegyzes', () => {
      const p = this.post();
      return p ? blogPostingJsonLd({ ...p, imagePath: '/' + webpImageLoader({ src: p.image.src, width: 1200 }) }) : null;
    });
  }
}
