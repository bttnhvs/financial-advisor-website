import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../../../core/site';
import { Icon } from '../../../shared/icon/icon';
import { ABOUT } from '../home.content';

@Component({
  selector: 'app-home-about',
  imports: [NgOptimizedImage, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="rolam" class="section" aria-labelledby="rolam-cim">
      <div class="container split">
        <div class="portrait-wrap">
          <div class="portrait">
            <img ngSrc="images/babarczi-balazs-portre.webp" alt="Babarczi Balázs pénzügyi tanácsadó portréja" fill [priority]="asPage()"
              sizes="(max-width: 768px) 100vw, 40vw" />
          </div>
        </div>

        <div class="text">
          <span class="eyebrow">Rólam</span>
          @if (asPage()) {
            <h1 id="rolam-cim" class="h2">{{ about.title }}</h1>
          } @else {
            <h2 id="rolam-cim" class="h2">{{ about.title }}</h2>
          }
          <p class="lead about-lead">{{ about.text }}</p>

          <ul class="bullets" role="list">
            @for (b of about.bullets; track b) {
              <li><app-icon name="check" [size]="22" [strokeWidth]="2.2" class="check" />{{ b }}</li>
            }
          </ul>

          <div class="awards">
            <!-- A /rolam oldalon h1 alatt áll, ezért ott h2 (helyes címsor-sorrend). -->
            @if (asPage()) {
              <h2 class="awards__title"><app-icon name="graduation" [size]="22" class="awards__icon" />Szakmai vizsgák</h2>
            } @else {
              <h3 class="awards__title"><app-icon name="graduation" [size]="22" class="awards__icon" />Szakmai vizsgák</h3>
            }
            <ul class="awards__list" role="list">
              @for (a of about.awards; track $index) {
                <li class="award">
                  <span class="icon-box award__icon"><app-icon [name]="a.icon" /></span>
                  <span class="award__text">
                    <strong>{{ a.title }}</strong>
                    <span>{{ a.meta }}</span>
                  </span>
                </li>
              }
            </ul>
          </div>

          <div class="actions">
            @if (!asPage()) {
              <a class="act act--primary" routerLink="/rolam">Bővebben rólam</a>
            }
            @if (contact.businessCardUrl; as card) {
              <a class="act act--soft" [href]="card" target="_blank" rel="noopener">Digitális névjegykártya</a>
            }
            @if (contact.linkedinUrl; as linkedin) {
              <a class="act act--outline" [href]="linkedin" target="_blank" rel="noopener">
                <app-icon name="linkedin" [size]="18" />LinkedIn profil
              </a>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styleUrl: './about.scss',
})
export class HomeAbout {
  /** A /rolam oldal tetején: h1 cím, „Bővebben rólam” gomb nélkül. */
  readonly asPage = input(false);
  protected readonly about = ABOUT;
  protected readonly contact = CONTACT;
}
