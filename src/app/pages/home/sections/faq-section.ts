import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Faq } from '../../../shared/faq/faq';
import { FAQ } from '../home.content';

@Component({
  selector: 'app-home-faq',
  imports: [Faq],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="gyik" class="section section--light" aria-labelledby="gyik-cim">
      <div class="container narrow">
        <span class="eyebrow">GYIK</span>
        <h2 id="gyik-cim" class="h2 title">Gyakori kérdések</h2>
        <app-faq [items]="faq" />
      </div>
    </section>
  `,
  styles: `
    // ugyanolyan széles, mint az oldal többi tartalma (.container)
    .narrow {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .title {
      margin-bottom: 12px;
    }
  `,
})
export class HomeFaq {
  protected readonly faq = FAQ;
}
