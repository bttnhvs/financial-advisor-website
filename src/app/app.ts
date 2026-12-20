import { ChangeDetectionStrategy, Component, ElementRef, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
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
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  /** A `<base href="/">` miatt a sima `#main` link a főoldalra vinne – ezért kézzel fókuszálunk. */
  protected skipToMain(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}
