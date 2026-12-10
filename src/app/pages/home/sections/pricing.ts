import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../../shared/icon/icon';
import { PRICING_POINTS } from '../home.content';

@Component({
  selector: 'app-home-pricing',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="mennyibe-kerul" class="section pricing" aria-labelledby="mennyibe-cim">
      <div class="container">
        <div class="panel">
          <div class="panel__left">
            <span class="eyebrow eyebrow--on-dark">Átláthatóság</span>
            <h2 id="mennyibe-cim" class="h2">Mennyibe kerül a tanácsadás?</h2>
            <p class="panel__lead">
              Önnek a tanácsadás <strong>ingyenes</strong>. Nem kérek díjat a beszélgetésért, az összehasonlításért
              vagy az ügyintézésért.
            </p>
            <div class="price">
              <strong class="price__value">0 Ft</strong>
              <span>tanácsadási díj</span>
            </div>
          </div>

          <div class="panel__right">
            <h3 class="panel__subtitle">Akkor miből élek?</h3>
            <ul class="points" role="list">
              @for (p of points; track p.strong) {
                <li>
                  <app-icon name="check" [size]="22" [strokeWidth]="2.2" class="points__icon" />
                  <span><strong>{{ p.strong }}</strong> {{ p.text }}</span>
                </li>
              }
            </ul>
            <a class="btn btn--bordo panel__cta" routerLink="/kapcsolat">Kérek egy ingyenes beszélgetést</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .pricing {
      padding-block: clamp(56px, 8vw, 88px);
    }
    .panel {
      display: flex;
      flex-wrap: wrap;
      gap: 40px;
      align-items: center;
      padding: clamp(32px, 5vw, 56px);
      border-radius: 28px;
      background: var(--navy);
      color: var(--on-dark);
    }
    .panel__left,
    .panel__right {
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .panel__left {
      flex: 1 1 320px;
      gap: 16px;
    }
    .panel__right {
      flex: 1 1 380px;
      gap: 18px;
    }
    .h2 {
      color: var(--white);
      font-size: clamp(30px, 3.8vw, 40px);
    }
    .panel__lead {
      margin: 0;
      font-size: 17px;
      line-height: 1.6;
    }
    strong {
      color: var(--white);
    }
    .price {
      align-self: flex-start;
      display: inline-flex;
      align-items: baseline;
      gap: 10px;
      padding: 14px 20px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.08);
      font-size: 15px;
    }
    .price__value {
      font-family: var(--font-heading);
      font-size: 44px;
      color: var(--bordo-on-dark);
    }
    .panel__subtitle {
      font-size: 20px;
      color: var(--white);
    }
    .points {
      display: flex;
      flex-direction: column;
      gap: 14px;
      list-style: none;
      margin: 0;
      padding: 0;
      font-size: 16px;
      line-height: 1.55;

      li {
        display: flex;
        gap: 12px;
        align-items: flex-start;
      }
    }
    .points__icon {
      color: var(--on-dark-accent);
    }
    .panel__cta {
      align-self: flex-start;
      font-weight: 700;
    }
  `,
})
export class HomePricing {
  protected readonly points = PRICING_POINTS;
}
