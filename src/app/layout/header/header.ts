import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { filter } from 'rxjs';
import { CONTACT, MAIN_NAV, NavItem } from '../../core/site';
import { Icon } from '../../shared/icon/icon';
import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Logo, Icon],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeAndFocusToggle()',
  },
})
export class Header {
  protected readonly contact = CONTACT;
  protected readonly nav = MAIN_NAV;
  protected readonly menuOpen = signal(false);

  private readonly toggleButton = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');

  constructor() {
    // Navigáció után a mobil menü bezárul.
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

  /** A horgonyos link (Szolgáltatások) csak a saját horgonyán aktív. */
  protected activeOptions(item: NavItem): IsActiveMatchOptions | { exact: boolean } {
    return item.fragment
      ? { paths: 'exact', fragment: 'exact', queryParams: 'ignored', matrixParams: 'ignored' }
      : { exact: false };
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeAndFocusToggle(): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    this.toggleButton().nativeElement.focus();
  }
}
