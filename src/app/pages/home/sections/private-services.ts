import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRIVATE_SERVICES } from '../home.content';

@Component({
  selector: 'app-home-private-services',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="maganszemelyek" class="section section--light" aria-labelledby="maganszemelyek-cim">
      <div class="container stack">
        <div class="section-head">
          <span class="eyebrow">Magánszemélyeknek</span>
          <h2 id="maganszemelyek-cim" class="h2">
            Otthon, autó, nyugdíj – minden, ami a családja biztonságát szolgálja
          </h2>
        </div>
        <ul class="grid" role="list">
          @for (s of items; track s.title) {
            <li class="card service">
              <div class="service__img">
                <img [ngSrc]="s.image" [alt]="s.alt" fill sizes="(max-width: 768px) 100vw, 33vw" />
              </div>
              <div class="service__body">
                <h3 class="service__title">{{ s.title }}</h3>
                <p class="service__text">{{ s.text }}</p>
                <span class="service__links">
                  @for (l of s.links; track l.link) {
                    <a class="arrow-link" [routerLink]="l.link"
                      >{{ l.label }} →<span class="visually-hidden"> – {{ s.title }}</span></a
                    >
                  }
                </span>
              </div>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .stack {
      display: flex;
      flex-direction: column;
      gap: 40px;
    }
    .grid {
      --grid-max-cols: 3;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .service {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .service__img {
      position: relative;
      height: 200px;

      img {
        object-fit: cover;
      }
    }
    .service__body {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 24px;
    }
    .service__title {
      font-size: 21px;
    }
    .service__text {
      margin: 0;
      color: var(--muted);
      font-size: 15px;
      line-height: 1.6;
    }
    .service__links {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }
  `,
})
export class HomePrivateServices {
  protected readonly items = PRIVATE_SERVICES;
}
