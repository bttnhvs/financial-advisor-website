import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUSINESS_ITEMS } from '../home.content';

@Component({
  selector: 'app-home-business',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="vallalkozasok" class="section section--navy" aria-labelledby="vallalkozasok-cim">
      <div class="container split">
        <div class="split__text">
          <span class="eyebrow eyebrow--on-dark">Vállalati ügyfeleknek</span>
          <h2 id="vallalkozasok-cim" class="h2">Pénzügyi háttér, amire a vállalkozása építhet</h2>
          <p class="lead lead--on-dark">
            Kis- és középvállalkozásoknak, társasházaknak: egy tanácsadó, aki átlátja a teljes képet.
          </p>
          <ul class="items" role="list">
            @for (b of items; track b.title) {
              <li class="item lift-card lift-card--dark">
                <h3 class="item__title">{{ b.title }}</h3>
                <p class="item__text">{{ b.text }}</p>
                <a class="item__link" [routerLink]="b.link"
                  >Részletek →<span class="visually-hidden"> – {{ b.title }}</span></a
                >
              </li>
            }
          </ul>
        </div>

        <div class="split__media" data-reveal>
          <div class="photo">
            <img ngSrc="images/vallalkozasok-csapat.jpg" alt="Csapatmegbeszélés laptopokkal" fill
              sizes="(max-width: 768px) 100vw, 45vw" />
          </div>
          <div class="badge">
            <img ngSrc="images/kezfogas-oltony.jpg" alt="" width="56" height="56" class="badge__img" />
            <div>
              <strong class="badge__title">Egy kapcsolattartó mindenre</strong>
              <div class="badge__text">Bankszámla, hitel és biztosítás egy helyen</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .split {
      display: flex;
      flex-wrap: wrap;
      gap: 56px;
      align-items: center;
    }
    .split__text {
      flex: 1 1 420px;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .lead--on-dark {
      color: var(--on-dark);
    }
    .items {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
      gap: 16px;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .item {
      padding: 20px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.06);
    }
    .item__title {
      margin-bottom: 6px;
      font-size: 18px;
      color: var(--white);
    }
    .item__text {
      margin: 0;
      color: var(--on-dark);
      font-size: 14px;
      line-height: 1.55;
    }
    .item__link {
      display: inline-block;
      margin-top: 8px;
      font-weight: 700;
      color: var(--on-dark-accent);

      &:hover {
        text-decoration: underline;
      }
    }
    .split__media {
      flex: 1 1 380px;
      min-width: 0;
      position: relative;
    }
    .photo {
      position: relative;
      height: clamp(320px, 40vw, 460px);
      border-radius: 20px;
      overflow: hidden;

      img {
        object-fit: cover;
        transition: scale 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
      }
    }
    @media (hover: hover) and (prefers-reduced-motion: no-preference) {
      .split__media:hover .photo img {
        scale: 1.04;
      }
    }
    .badge {
      position: absolute;
      left: 20px;
      right: 20px;
      bottom: 20px;
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 18px 20px;
      border-radius: 14px;
      background: var(--white);
      color: var(--navy);
    }
    .badge__img {
      flex: 0 0 auto;
      border-radius: 10px;
      object-fit: cover;
    }
    .badge__title {
      font-family: var(--font-heading);
      font-size: 16px;
    }
    .badge__text {
      font-size: 14px;
      color: var(--muted);
    }
  `,
})
export class HomeBusiness {
  protected readonly items = BUSINESS_ITEMS;
}
