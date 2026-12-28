import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationSkipped, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { CONTACT, MAIN_NAV, SERVICE_GROUPS, SERVICES } from '../../core/site';
import { Icon } from '../../shared/icon/icon';
import { Logo } from '../../shared/logo/logo';

const SERVICE_PATHS = new Set(SERVICES.map((s) => '/' + s.path));

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Logo, Icon],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class Header {
  protected readonly contact = CONTACT;
  protected readonly nav = MAIN_NAV;
  protected readonly serviceGroups = SERVICE_GROUPS;

  /** Mobil (hamburger) menü. */
  protected readonly menuOpen = signal(false);
  /** Asztali „Szolgáltatások” lenyíló panel. */
  protected readonly servicesOpen = signal(false);
  /** A mobil menüben a „Szolgáltatások” alista. */
  protected readonly mobileServicesOpen = signal(false);
  /** Szolgáltatásoldalon vagyunk-e (a „Szolgáltatások” gomb kiemeléséhez). */
  protected readonly onServicePage = signal(false);

  private mouseOver = false;

  private readonly toggleButton = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');
  private readonly servicesButton = viewChild.required<ElementRef<HTMLButtonElement>>('servicesButton');
  private readonly servicesWrap = viewChild.required<ElementRef<HTMLElement>>('servicesWrap');

  constructor() {
    const router = inject(Router);
    // Ugyanarra a menüpontra újra kattintva nincs navigáció, de a menünek akkor is be kell zárulnia.
    router.events
      .pipe(
        filter((e) => e instanceof NavigationSkipped),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.menuOpen.set(false);
        this.servicesOpen.set(false);
      });
    router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        // Navigáció után minden menü bezárul.
        this.menuOpen.set(false);
        this.servicesOpen.set(false);
        const path = e.urlAfterRedirects.split(/[?#]/)[0];
        this.onServicePage.set(SERVICE_PATHS.has(path));
        this.mobileServicesOpen.set(SERVICE_PATHS.has(path));
      });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected toggleServices(): void {
    // Egérrel már a rámutatás kinyitotta – a kattintás ne csukja vissza.
    if (this.mouseOver) this.servicesOpen.set(true);
    else this.servicesOpen.update((open) => !open);
  }

  protected toggleMobileServices(): void {
    this.mobileServicesOpen.update((open) => !open);
  }

  /** Egérrel rámutatva is kinyílik, elhagyva bezárul (érintésre csak a kattintás számít). */
  protected hoverServices(event: PointerEvent, open: boolean): void {
    if (event.pointerType !== 'mouse') return;
    this.mouseOver = open;
    this.servicesOpen.set(open);
  }

  /** Ha a fókusz kikerül a lenyíló menüből (Tab), bezárul. */
  protected onServicesFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.mouseOver) return;
    if (!next || !this.servicesWrap().nativeElement.contains(next)) this.servicesOpen.set(false);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.servicesOpen() && !this.servicesWrap().nativeElement.contains(event.target as Node)) {
      this.servicesOpen.set(false);
    }
  }

  protected onEscape(): void {
    if (this.servicesOpen()) {
      this.servicesOpen.set(false);
      this.servicesButton().nativeElement.focus();
      return;
    }
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      this.toggleButton().nativeElement.focus();
    }
  }
}
