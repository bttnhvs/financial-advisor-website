import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatDateHu } from '../../core/format';
import { BLOG_POSTS } from './blog.content';

/** /blog – a bejegyzések listája, legújabb elöl. */
@Component({
  selector: 'app-blog-list',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="blog" aria-labelledby="blog-cim">
      <div class="container inner">
        <header class="head">
          <span class="eyebrow">Blog</span>
          <h1 id="blog-cim" class="title">Hasznos tudnivalók pénzügyekről</h1>
          <p class="lead">
            Rövid, érthető írások biztosításról, megtakarításról és határidőkről – hogy tudja, mire figyeljen, mielőtt dönt.
          </p>
        </header>

        <ul class="grid" role="list">
          @for (p of posts; track p.slug; let first = $first) {
            <li>
              <a class="card" [routerLink]="'/blog/' + p.slug">
                <span class="card__img">
                  <img [ngSrc]="p.image.src" alt="" fill [priority]="first" sizes="(max-width: 768px) 100vw, 50vw" />
                </span>
                <span class="card__body">
                  <span class="card__meta">
                    <span class="tag">{{ p.category }}</span>
                    <time [attr.datetime]="p.date">{{ date(p.date) }}</time> · {{ p.readingMinutes }} perc
                  </span>
                  <h2 class="card__title">{{ p.title }}</h2>
                  <p class="card__text">{{ p.excerpt }}</p>
                  <span class="card__more">Tovább olvasom <span aria-hidden="true">→</span></span>
                </span>
              </a>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .blog {
      background: var(--bg-light);
    }
    .inner {
      display: flex;
      flex-direction: column;
      gap: 40px;
      padding-top: clamp(40px, 6vw, 64px);
      padding-bottom: clamp(56px, 8vw, 96px);
    }
    .head {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .title {
      font-size: clamp(34px, 5vw, 48px);
      line-height: 1.1;
    }
    .lead {
      margin: 0;
      max-width: 720px;
      color: var(--muted);
      font-size: 17px;
      line-height: 1.6;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
      gap: 24px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
    }
    .card {
      display: flex;
      flex-direction: column;
      width: 100%;
      overflow: hidden;
      border: 1px solid var(--border);
      border-radius: 20px;
      background: var(--white);
      color: inherit;
      text-decoration: none;
      transition:
        transform 0.25s ease,
        box-shadow 0.25s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 18px 40px rgba(11, 31, 58, 0.12);
      }
      &:hover .card__more {
        gap: 10px;
      }
      &:focus-visible {
        outline: 3px solid var(--primary);
        outline-offset: 3px;
      }
    }
    .card__img {
      position: relative;
      aspect-ratio: 16 / 9;
      img {
        object-fit: cover;
      }
    }
    .card__body {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 12px;
      padding: 24px clamp(20px, 3vw, 28px) 28px;
    }
    .card__meta {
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
    .card__title {
      font-size: clamp(20px, 2.2vw, 24px);
      line-height: 1.25;
    }
    .card__text {
      margin: 0;
      color: var(--muted);
      font-size: 16px;
      line-height: 1.6;
    }
    .card__more {
      display: inline-flex;
      gap: 6px;
      margin-top: auto;
      padding-top: 4px;
      color: var(--primary);
      font-weight: 600;
      transition: gap 0.2s ease;
    }
  `,
})
export class BlogListPage {
  protected readonly posts = BLOG_POSTS;
  protected date(iso: string): string {
    return formatDateHu(new Date(`${iso}T12:00:00`));
  }
}
