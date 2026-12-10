import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LEGAL_CONTENT } from './legal.content';

/** Jogi oldalak sablonja – design/canvas-source/Impresszum.dc.html alapján. */
@Component({
  selector: 'app-legal-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="legal">
      <div class="container inner">
        <header class="head">
          <span class="eyebrow">Jogi információk</span>
          <h1 class="title">{{ heading() }}</h1>
          @if (content()?.lead; as lead) {
            <p class="lead">{{ lead }}</p>
          }
        </header>

        @for (s of content()?.sections ?? []; track s.title) {
          <section class="card" [attr.aria-labelledby]="'jogi-' + $index">
            <h2 [id]="'jogi-' + $index" class="card__title">{{ s.title }}</h2>
            @for (p of s.paragraphs ?? []; track p) {
              <p class="text">{{ p }}</p>
            }
            @if (s.bullets?.length) {
              <ul class="bullets">
                @for (b of s.bullets; track b) {
                  <li>{{ b }}</li>
                }
              </ul>
            }
            @if (s.rows?.length) {
              <dl class="rows">
                @for (r of s.rows; track r.label) {
                  <div class="row">
                    <dt>{{ r.label }}</dt>
                    <dd>
                      @if (r.href) {
                        <a [href]="r.href" [attr.target]="r.href.startsWith('http') ? '_blank' : null"
                          [attr.rel]="r.href.startsWith('http') ? 'noopener' : null">{{ r.value }}</a>
                      } @else {
                        {{ r.value }}
                      }
                    </dd>
                  </div>
                }
              </dl>
            }
          </section>
        }
      </div>
    </div>
  `,
  styles: `
    .legal {
      background: var(--bg-light);
    }
    .inner {
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding-top: clamp(40px, 6vw, 64px);
      padding-bottom: clamp(56px, 8vw, 96px);
    }
    .head {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 8px;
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
    .card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: clamp(20px, 3vw, 28px) clamp(20px, 3.5vw, 32px);
      border: 1px solid var(--border);
      border-radius: 20px;
      background: var(--white);
    }
    .card__title {
      margin-bottom: 8px;
      font-size: 22px;
    }
    .text,
    .bullets {
      margin: 0 0 8px;
      color: var(--navy);
      font-size: 16px;
      line-height: 1.6;
    }
    .bullets {
      padding-left: 22px;
    }
    .rows {
      margin: 0;
    }
    .row {
      display: grid;
      grid-template-columns: minmax(0, 220px) minmax(0, 1fr);
      gap: 16px;
      padding: 14px 0;
      border-top: 1px solid var(--border);

      @media (max-width: 560px) {
        grid-template-columns: 1fr;
        gap: 4px;
      }

      dt {
        font-weight: 600;
        color: var(--muted);
        font-size: 15px;
      }
      dd {
        margin: 0;
        color: var(--navy);
        font-size: 16px;
        line-height: 1.6;
        overflow-wrap: anywhere;
      }
      a {
        color: var(--primary);
      }
    }
  `,
})
export class LegalPage {
  readonly slug = input.required<string>();
  readonly heading = input.required<string>();
  protected readonly content = computed(() => LEGAL_CONTENT[this.slug()]);
}
