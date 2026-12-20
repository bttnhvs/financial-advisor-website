import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../../../core/site';
import { Icon } from '../../../shared/icon/icon';
import { Logo } from '../../../shared/logo/logo';
import { HERO } from '../home.content';

@Component({
  selector: 'app-home-hero',
  imports: [NgOptimizedImage, RouterLink, Icon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="top" class="hero" aria-labelledby="hero-title">
      <img ngSrc="images/hero-kezfogas.jpg" alt="" fill priority class="hero__bg" sizes="100vw" />
      <div class="hero__overlay"></div>
      <div class="hero__orbit" aria-hidden="true">
        <span class="orbit__sweep"></span>
        <span class="orbit__ring orbit__ring--solid"></span>
        <span class="orbit__ring orbit__ring--dashed"></span>
        <span class="orbit__ring orbit__ring--dot"><i></i></span>
      </div>
      <app-logo class="hero__watermark" variant="white" [size]="440" />

      <div class="container hero__inner">
        <h1 id="hero-title" class="hero__title">{{ hero.title }}</h1>
        <p class="hero__lead">{{ hero.lead }}</p>
        <div class="hero__ctas">
          <a class="btn btn--bordo" routerLink="/" fragment="kapcsolat">Kérek egy ingyenes egyeztetést</a>
          <a class="btn hero__call" [href]="contact.phoneHref">
            <app-icon name="phone" />Hívjon most: {{ contact.phoneDisplay }}
          </a>
        </div>
        <dl class="hero__stats">
          @for (s of hero.stats; track s.label) {
            <div class="hero__stat">
              <dt>{{ s.value }}</dt>
              <dd>{{ s.label }}</dd>
            </div>
          }
        </dl>
      </div>
    </section>
  `,
  styleUrl: './hero.scss',
})
export class HomeHero {
  protected readonly hero = HERO;
  protected readonly contact = CONTACT;
}
