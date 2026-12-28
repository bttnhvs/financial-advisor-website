import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Analytics } from './core/analytics';
import { DEV_NOTICE } from './core/site';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';
import { MobileBar } from './layout/mobile-bar/mobile-bar';
import { ScrollEffects } from './layout/scroll-effects/scroll-effects';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, MobileBar, ScrollEffects],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly devNotice = DEV_NOTICE;

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    // Az Angular horgonygörgetése nem veszi figyelembe a CSS scroll-margin-topot (styles.scss) – ugyanaz a 88 px itt is kell.
    inject(ViewportScroller).setOffset([0, 88]);

    const analytics = inject(Analytics);
    afterNextRender(() => analytics.start());
  }

  /** A `<base href="/">` miatt a sima `#main` link a főoldalra vinne – ezért kézzel fókuszálunk. */
  protected skipToMain(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}
