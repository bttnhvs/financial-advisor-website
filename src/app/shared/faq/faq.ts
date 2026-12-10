import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface FaqItem {
  q: string;
  a: string;
}

/** Lenyíló GYIK-lista natív `<details>` elemekkel (billentyűzettel is kezelhető). */
@Component({
  selector: 'app-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (item of items(); track item.q) {
      <details class="faq">
        <summary>{{ item.q }}</summary>
        <p>{{ item.a }}</p>
      </details>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .faq {
      padding: 18px 22px;
      border: 1px solid var(--border);
      border-radius: 14px;
      background: var(--white);
    }
    summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 28px;
      cursor: pointer;
      list-style: none;
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 17px;
      color: var(--navy);

      &::-webkit-details-marker {
        display: none;
      }

      &::after {
        content: '+';
        flex: 0 0 auto;
        font-size: 22px;
        font-weight: 600;
        color: var(--primary);
        transition: transform 0.15s;
      }
    }
    .faq[open] summary::after {
      transform: rotate(45deg);
    }
    p {
      margin: 12px 0 0;
      color: var(--muted);
      font-size: 15px;
      line-height: 1.65;
    }
  `,
})
export class Faq {
  readonly items = input.required<readonly FaqItem[]>();
}
