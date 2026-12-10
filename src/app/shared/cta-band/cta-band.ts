import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { CONTACT } from '../../core/site';

/** Sötét „Beszéljük át személyesen” sáv a szolgáltatás- és a Rólam oldal alján. */
@Component({
  selector: 'app-cta-band',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cta" aria-labelledby="cta-cim">
      <div class="container cta__inner">
        <div class="cta__text">
          <img ngSrc="images/babarczi-balazs-portre.webp" alt="Babarczi Balázs" width="72" height="72" class="cta__avatar" />
          <div>
            <h2 id="cta-cim" class="cta__title">Beszéljük át személyesen</h2>
            <p class="cta__lead">Kötelezettség nélkül, Szegeden vagy online.</p>
          </div>
        </div>
        <div class="cta__actions">
          <a class="btn btn--bordo" routerLink="/kapcsolat" [queryParams]="queryParams()">Kérek ajánlatot</a>
          <a class="btn btn--outline-light" [href]="contact.phoneHref">{{ contact.phoneDisplay }}</a>
        </div>
      </div>
    </section>
  `,
  styleUrl: './cta-band.scss',
})
export class CtaBand {
  /** Pl. `{ erdeklodes: 'lakas' }` – az űrlap chipjét előválasztja. */
  readonly queryParams = input<Params | null>(null);
  protected readonly contact = CONTACT;
}
