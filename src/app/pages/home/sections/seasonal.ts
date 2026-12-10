import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SEASONAL } from '../home.content';

@Component({
  selector: 'app-home-seasonal',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="aktualis" class="section seasonal" aria-labelledby="aktualis-cim">
      <div class="container stack">
        <div class="section-head">
          <span class="eyebrow">Aktuális</span>
          <h2 id="aktualis-cim" class="h2">Időszerű teendők – hogy ne maradjon le semmiről</h2>
        </div>
        <ul class="grid list" role="list">
          @for (s of items; track s.title) {
            <li class="card item">
              <span class="tag">{{ s.tag }}</span>
              <h3 class="item__title">{{ s.title }}</h3>
              <p class="item__text">{{ s.text }}</p>
              @if (s.cta; as cta) {
                <a class="item__cta" [routerLink]="cta.link" [fragment]="cta.fragment">{{ cta.label }} →</a>
              }
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .seasonal {
      padding-top: clamp(64px, 8vw, 96px);
      padding-bottom: 64px;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .item {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 28px;
    }
    .tag {
      align-self: flex-start;
      padding: 6px 12px;
      border-radius: 999px;
      background: var(--bordo-soft);
      color: var(--bordo-soft-text);
      font-size: 13px;
      font-weight: 600;
    }
    .item__title {
      font-size: 20px;
    }
    .item__text {
      margin: 0;
      color: var(--muted);
      font-size: 15px;
      line-height: 1.6;
    }
    .item__cta {
      margin-top: auto;
      font-weight: 700;
      color: var(--bordo);

      &:hover {
        text-decoration: underline;
      }
    }
  `,
})
export class HomeSeasonal {
  protected readonly items = SEASONAL;
}
