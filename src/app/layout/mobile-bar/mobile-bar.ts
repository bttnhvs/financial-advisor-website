import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CONTACT } from '../../core/site';
import { Icon } from '../../shared/icon/icon';

/** Rögzített hívás + WhatsApp sáv a képernyő alján (≤ 768 px). */
@Component({
  selector: 'app-mobile-bar',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="bar-btn bar-btn--call" [href]="contact.phoneHref">
      <app-icon name="phone" [strokeWidth]="2.2" />Hívás
    </a>
    <a class="bar-btn bar-btn--whatsapp" [href]="contact.whatsappUrl" target="_blank" rel="noopener">
      <app-icon name="whatsapp" [strokeWidth]="2.2" />WhatsApp
    </a>
  `,
  styleUrl: './mobile-bar.scss',
})
export class MobileBar {
  protected readonly contact = CONTACT;
}
