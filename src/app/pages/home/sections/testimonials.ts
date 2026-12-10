import { ChangeDetectionStrategy, Component, isDevMode } from '@angular/core';
import { IS_DEMO_BUILD } from '../../../core/build';
import { GOOGLE_REVIEWS_URL } from '../../../core/site';
import { Icon } from '../../../shared/icon/icon';
import { Testimonial, TESTIMONIALS } from '../home.content';

/**
 * Ügyfélvélemények. A MINTA véleményeket csak fejlesztői módban és a bemutató buildben mutatja –
 * élesben (production build) csak valódi, engedéllyel közölt vélemény jelenik meg,
 * ha egy sincs, a szekció kimarad.
 */
export function visibleTestimonials(all: readonly Testimonial[], devMode: boolean): Testimonial[] {
  return all.filter((t) => !t.sample || devMode);
}

@Component({
  selector: 'app-home-testimonials',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items.length) {
      <section id="velemenyek" class="section section--mid" aria-labelledby="velemenyek-cim">
        <div class="container stack">
          <div class="head">
            <div class="section-head">
              <span class="eyebrow">Ügyfeleim mondták</span>
              <h2 id="velemenyek-cim" class="h2">Akik már rám bízták a pénzügyeiket</h2>
            </div>
            @if (reviewsUrl) {
              <a class="arrow-link" [href]="reviewsUrl" target="_blank" rel="noopener">Összes értékelés a Google-ön →</a>
            }
          </div>
          <div class="grid list">
            @for (t of items; track t.name) {
              <figure class="card quote">
                <div class="quote__top">
                  <app-icon name="quote" [size]="34" class="quote__mark" />
                  <span class="stars" role="img" aria-label="5 csillagból 5">
                    @for (s of stars; track $index) {
                      <app-icon name="star" [size]="18" />
                    }
                  </span>
                </div>
                <blockquote>„{{ t.quote }}”</blockquote>
                <figcaption>
                  <span class="avatar" aria-hidden="true">{{ t.initials }}</span>
                  <span class="who">
                    <strong>
                      {{ t.name }}
                      @if (t.sample) {
                        <span class="sample-tag">MINTA</span>
                      }
                    </strong>
                    <span>{{ t.meta }}</span>
                  </span>
                </figcaption>
              </figure>
            }
          </div>
        </div>
      </section>
    }
  `,
  styleUrl: './testimonials.scss',
})
export class HomeTestimonials {
  protected readonly items = visibleTestimonials(TESTIMONIALS, isDevMode() || IS_DEMO_BUILD);
  protected readonly reviewsUrl = GOOGLE_REVIEWS_URL;
  protected readonly stars = [1, 2, 3, 4, 5];
}
