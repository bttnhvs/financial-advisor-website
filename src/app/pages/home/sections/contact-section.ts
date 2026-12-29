import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CONTACT } from '../../../core/site';
import { CallbackForm } from '../../../shared/callback-form/callback-form';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-home-contact',
  imports: [NgOptimizedImage, CallbackForm, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="kapcsolat" class="section section--mid" aria-labelledby="kapcsolat-cim">
      <div class="container split">
        <div class="info">
          <span class="pill">Kapcsolat</span>
          @if (asPage()) {
            <h1 id="kapcsolat-cim" class="h2">Kérjen ingyenes konzultációt</h1>
          } @else {
            <h2 id="kapcsolat-cim" class="h2">Kérjen ingyenes konzultációt</h2>
          }
          <p class="lead">Írja meg, mi érdekli – visszahívom, és együtt megkeressük az Önnek megfelelő megoldást.</p>

          <div class="photo">
            <img ngSrc="images/hitel-illusztracio.jpg" alt="Hitel és pénzügyek illusztráció kék háttéren" fill [priority]="asPage()"
              sizes="(max-width: 768px) 100vw, 40vw" />
            <div class="photo__badge">
              <img ngSrc="images/babarczi-balazs-portre.webp" alt="" width="40" height="40" class="photo__avatar" />
              <span class="photo__text">
                <strong>Babarczi Balázs</strong>
                <span>Személyesen hívom vissza</span>
              </span>
            </div>
          </div>

          <ul class="channels" role="list">
            <li>
              <a class="channel" [href]="contact.phoneHref">
                <span class="channel__icon"><app-icon name="phone" /></span>
                <span class="channel__text"><span>Telefon</span><strong>{{ contact.phoneDisplay }}</strong></span>
              </a>
            </li>
            <li>
              <a class="channel" [href]="'mailto:' + contact.email">
                <span class="channel__icon"><app-icon name="mail" /></span>
                <span class="channel__text"><span>E-mail</span><strong>{{ contact.email }}</strong></span>
              </a>
            </li>
            <li>
              <a class="channel" [href]="contact.whatsappUrl" target="_blank" rel="noopener">
                <span class="channel__icon channel__icon--wa"><app-icon name="whatsapp" /></span>
                <span class="channel__text"><span>WhatsApp</span><strong>Írjon üzenetet</strong></span>
              </a>
            </li>
            <li>
              <div class="channel">
                <span class="channel__icon"><app-icon name="pin" /></span>
                <span class="channel__text"><span>Helyszín</span><strong>Szeged · online is</strong></span>
              </div>
            </li>
          </ul>
        </div>

        <app-callback-form class="form" [titleLevel]="asPage() ? 2 : 3" />
      </div>
    </section>
  `,
  styleUrl: './contact-section.scss',
})
export class HomeContact {
  /** A /kapcsolat oldal tetején: h1 cím. */
  readonly asPage = input(false);
  protected readonly contact = CONTACT;
}
