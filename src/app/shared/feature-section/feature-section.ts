import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon, IconName } from '../icon/icon';

/**
 * Interaktív szekció kerete (KGFB-emlékeztető, adó-visszatérítés kalkulátor):
 * bal oldalt címke, cím, bevezető és pipás lista, jobb oldalt a projektált kártya.
 */
@Component({
  selector: 'app-feature-section',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="feature" [id]="sectionId()" [attr.aria-labelledby]="sectionId() + '-cim'">
      <div class="container feature__inner">
        <div class="feature__intro">
          <span class="feature__pill">
            @if (pillIcon(); as icon) {
              <app-icon [name]="icon" [size]="16" />
            }
            {{ pill() }}
          </span>
          <h2 [id]="sectionId() + '-cim'" class="feature__title">{{ title() }}</h2>
          <p class="feature__lead">{{ lead() }}</p>
          <ul class="feature__points" role="list">
            @for (p of points(); track p) {
              <li><app-icon name="check" [size]="20" [strokeWidth]="2.2" class="feature__check" /><span>{{ p }}</span></li>
            }
          </ul>
        </div>
        <div class="feature__card">
          <ng-content />
        </div>
      </div>
    </section>
  `,
  styles: `
    .feature {
      background: var(--bg-mid);
    }
    .feature__inner {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 48px;
      padding-block: clamp(56px, 7vw, 88px);
    }
    .feature__intro {
      flex: 1 1 340px;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .feature__pill {
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border-radius: 999px;
      background: var(--white);
      color: var(--bordo);
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .feature__title {
      font-size: clamp(28px, 3.8vw, 40px);
      line-height: 1.15;
    }
    .feature__lead {
      margin: 0;
      color: var(--muted);
      font-size: 17px;
      line-height: 1.6;
    }
    .feature__points {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 0;
      padding: 0;
      list-style: none;
      color: var(--nav-link);
      font-size: 15px;
      line-height: 1.5;

      li {
        display: flex;
        gap: 10px;
        align-items: flex-start;
      }
    }
    .feature__check {
      flex: 0 0 auto;
      color: var(--primary);
    }
    .feature__card {
      flex: 1 1 460px;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: clamp(22px, 4vw, 32px);
      border-top: 5px solid var(--bordo);
      border-radius: 22px;
      background: var(--white);
      box-shadow: 0 20px 50px rgba(11, 31, 58, 0.08);
    }
  `,
})
export class FeatureSection {
  readonly sectionId = input.required<string>();
  readonly pill = input.required<string>();
  readonly pillIcon = input<IconName | null>(null);
  readonly title = input.required<string>();
  readonly lead = input.required<string>();
  readonly points = input<readonly string[]>([]);
}
