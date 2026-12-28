import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../../shared/icon/icon';
import { LIFE_SITUATIONS } from '../home.content';

@Component({
  selector: 'app-home-life-situations',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="elethelyzetek" class="section" aria-labelledby="elethelyzetek-cim">
      <div class="container stack">
        <div class="section-head">
          <span class="eyebrow">Élethelyzetek</span>
          <h2 id="elethelyzetek-cim" class="h2">Mi történik most az életében?</h2>
          <p class="lead">
            Nem kell tudnia, milyen termék kell. Válassza ki a helyzetét, és megmutatom, mire érdemes figyelni.
          </p>
        </div>
        <ul class="grid situations" role="list">
          @for (s of items; track s.title) {
            <li class="situation">
              <span class="icon-box"><app-icon [name]="s.icon" [size]="26" /></span>
              <h3 class="situation__title">{{ s.title }}</h3>
              <p class="situation__text">{{ s.text }}</p>
              <div class="situation__links">
                @for (l of s.links; track l.label) {
                  <a class="pill-link" [routerLink]="l.link" [fragment]="l.fragment">{{ l.label }} →</a>
                }
              </div>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .section {
      padding-block: clamp(64px, 8vw, 88px);
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 36px;
    }
    .situations {
      --grid-min: 300px;
      --grid-max-cols: 3;
      gap: 20px;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .situation {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 24px;
      border: 1px solid var(--border);
      border-radius: 20px;
      background: var(--white);
      box-shadow: 0 10px 30px rgba(11, 31, 58, 0.05);
    }
    .situation__title {
      font-size: 20px;
    }
    .situation__text {
      margin: 0;
      color: var(--muted);
      font-size: 15px;
      line-height: 1.6;
    }
    .situation__links {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: auto;
    }
    .pill-link {
      display: inline-flex;
      align-items: center;
      min-height: 32px;
      padding: 6px 12px;
      border: 1px solid var(--border-blue);
      border-radius: 999px;
      background: var(--bg-light);
      color: var(--primary);
      font-weight: 600;
      font-size: 13px;

      &:hover {
        border-color: var(--primary);
      }
    }
  `,
})
export class HomeLifeSituations {
  protected readonly items = LIFE_SITUATIONS;
}
