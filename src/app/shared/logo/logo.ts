import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type LogoVariant = 'light' | 'dark' | 'white';

/** Színek változatonként: [pajzs kitöltés, pajzs keret, hátsó B, első B]. */
const COLORS: Record<LogoVariant, [string, string, string, string]> = {
  light: ['#ffffff', '#0B1F3A', '#A3244A', '#0B1F3A'], // fehér háttérre (fejléc)
  dark: ['transparent', '#8DB4FF', '#F4B6C7', '#ffffff'], // navy háttérre (lábléc)
  white: ['transparent', '#ffffff', '#ffffff', '#ffffff'], // vízjel a hero-ban
};

/**
 * Pajzs logó két egymásba csúszó „B”-vel (assets/logo.svg).
 * Díszítő elem: a mellette álló név szövege hordozza a jelentést.
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path
        d="M50 5 88 17v29c0 24-16 40-38 49C28 86 12 70 12 46V17Z"
        [attr.fill]="c()[0]"
        [attr.stroke]="c()[1]"
        stroke-width="7"
        stroke-linejoin="round"
      />
      <text x="54" y="66" text-anchor="middle" font-family="'Manrope Variable', Manrope, sans-serif" font-weight="800" font-size="50"
        [attr.fill]="c()[2]">B</text>
      <text x="42" y="62" text-anchor="middle" font-family="'Manrope Variable', Manrope, sans-serif" font-weight="800" font-size="50"
        [attr.fill]="c()[3]">B</text>
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
    }
  `,
})
export class Logo {
  readonly variant = input<LogoVariant>('light');
  readonly size = input(44);
  protected readonly c = computed(() => COLORS[this.variant()]);
}
