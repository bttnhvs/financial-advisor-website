import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CtaBand } from '../../shared/cta-band/cta-band';
import { HomeAbout } from '../home/sections/about';
import { HomeSteps } from '../home/sections/steps';

/** „Így dolgozom” kártyák. Az utolsó helyőrző: Balázs saját értéke (CLAUDE.md – hiányzó adatok). */
export const VALUES: readonly { title: string; text: string }[] = [
  { title: 'Érthetően', text: 'Szakzsargon nélkül magyarázok, hogy tudja, mit ír alá.' },
  { title: 'Személyesen', text: 'Szegeden személyesen, vagy online – ahogy Önnek kényelmes.' },
  { title: 'Hosszú távon', text: 'Nem egy szerződés a cél, hanem hogy évek múlva is számíthasson rám.' },
  { title: '[Balázs saját értéke]', text: '[Rövid leírás]' },
];

/** Rólam – referencia: design/pages/11-rolam.html */
@Component({
  selector: 'app-about-page',
  imports: [HomeAbout, HomeSteps, CtaBand],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-home-about [asPage]="true" />

    <section class="section section--light values" aria-labelledby="ertekek-cim">
      <div class="container stack">
        <span class="eyebrow">Ami fontos nekem</span>
        <h2 id="ertekek-cim" class="title">Így dolgozom</h2>
        <ul class="grid list" role="list">
          @for (v of values; track v.title) {
            <li class="card value">
              <h3>{{ v.title }}</h3>
              <p>{{ v.text }}</p>
            </li>
          }
        </ul>
      </div>
    </section>

    <app-home-steps />
    <app-cta-band />
  `,
  styles: `
    .values {
      padding-block: clamp(56px, 7vw, 88px);
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .title {
      font-size: clamp(28px, 3.6vw, 38px);
      line-height: 1.15;
    }
    .list {
      --grid-min: 230px;
      list-style: none;
      margin: 0;
      padding: 0;
      gap: 20px;
    }
    .value {
      padding: 24px;

      h3 {
        margin: 0 0 6px;
        font-size: 19px;
      }
      p {
        margin: 0;
        color: var(--muted);
        font-size: 15px;
        line-height: 1.6;
      }
    }
  `,
})
export class AboutPage {
  protected readonly values = VALUES;
}
