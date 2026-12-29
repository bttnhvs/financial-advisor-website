import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Icon } from '../../shared/icon/icon';

/**
 * Ezek az elemek úsznak be görgetéskor (csak a <main>-en belül), minden oldalon.
 * Az általános szabályok (a tartalomoszlop blokkjai, a közvetlen listák/rácsok elemei, a GYIK kérdései)
 * miatt minden szekció mozog; egymásba ágyazott jelöltek közül csak a legbelső úszik be.
 */
const REVEAL_SELECTOR = [
  '.section-head',
  '.card',
  '.situation',
  '.feature__card',
  '.quote',
  '.lift-card',
  '[data-reveal]',
  '.container > :not(ul, ol, .grid, app-faq)',
  '.container > :is(ul, ol, .grid) > *',
  '.watch__list > li',
  'app-faq details',
].join(',');

/** Ezeken a kártyákon követi az egeret a fényfolt. */
const GLOW_SELECTOR = '.card, .situation, .lift-card';

/** Hányadik az elem a saját sorában (a vele egy magasságban kezdődő, előtte álló testvérek száma). */
function positionInRow(el: HTMLElement): number {
  const top = el.offsetTop;
  let position = 0;
  for (let prev = el.previousElementSibling; prev; prev = prev.previousElementSibling) {
    if ((prev as HTMLElement).offsetTop !== top) break;
    position++;
  }
  return position;
}

/** Ennyi görgetés után kap árnyékot a fejléc. */
const SCROLLED_AT = 8;
/** Ennyi görgetés után jelenik meg a „vissza a tetejére” gomb. */
const BACK_TO_TOP_AT = 600;

/**
 * Görgetéshez kötött apró effektek az egész oldalon:
 * görgetési sáv, „vissza a tetejére” gomb, fejléc-árnyék (`html.is-scrolled`),
 * beúszó szekciók/kártyák és a kártyák egérkövető fényfoltja.
 *
 * Minden csak a böngészőben fut (`afterNextRender`), az előrenderelt HTML-ben semmi nincs elrejtve.
 * `prefers-reduced-motion: reduce` esetén nincs beúszás és fényfolt, a görgetés azonnali.
 */
@Component({
  selector: 'app-scroll-effects',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="progress" aria-hidden="true">
      <div class="progress__bar" [style.transform]="'scaleX(' + progress() + ')'"></div>
    </div>
    <button
      type="button"
      class="to-top"
      [class.to-top--visible]="showToTop()"
      [attr.tabindex]="showToTop() ? null : -1"
      [attr.aria-hidden]="showToTop() ? null : 'true'"
      aria-label="Vissza az oldal tetejére"
      (click)="scrollToTop()"
    >
      <app-icon name="arrow-up" [size]="22" />
    </button>
  `,
  styleUrl: './scroll-effects.scss',
})
export class ScrollEffects {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly progress = signal(0);
  protected readonly showToTop = signal(false);

  private reduceMotion = false;
  private revealObserver?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win) return;
      this.reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this.settleSections(win);
      this.listenToScroll(win);
      this.listenToPointer(win);

      // Az első betöltéskor és minden oldalváltás után újra összegyűjtjük a beúszó elemeket.
      this.setUpReveal(win);
      this.router.events
        .pipe(
          filter((e) => e instanceof NavigationEnd),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(() => win.requestAnimationFrame(() => this.setUpReveal(win)));

      this.destroyRef.onDestroy(() => this.revealObserver?.disconnect());
    });
  }

  protected scrollToTop(): void {
    const win = this.document.defaultView;
    win?.scrollTo({ top: 0, behavior: this.reduceMotion ? 'auto' : 'smooth' });
    // A billentyűzetes felhasználó fókusza is kerüljön vissza a lap tetejére (logó link).
    this.document
      .querySelector<HTMLElement>('app-header a')
      ?.focus({ preventScroll: true });
  }

  /**
   * Mobilon betöltéskor a képernyőn kívüli szekciók elrendezése kimarad (styles.scss, `is-settled`).
   * Itt pótoljuk: üresjáratban egyesével, vagy azonnal, amint a látogató az oldalhoz ér – így a horgonyok pontosak.
   */
  private settleSections(win: Window): void {
    const root = this.document.documentElement;
    const events = ['pointerdown', 'touchstart', 'click', 'keydown', 'wheel', 'scroll'] as const;
    const queue = [...this.document.querySelectorAll<HTMLElement>('main section, app-footer > footer')];
    const pending = new Set(queue);
    const whenIdle = (fn: () => void) =>
      'requestIdleCallback' in win ? win.requestIdleCallback(fn, { timeout: 1000 }) : (win as Window).setTimeout(fn, 50);

    const settle = () => {
      root.classList.add('is-settled');
      for (const el of queue) el.style.removeProperty('content-visibility');
      for (const event of events) win.removeEventListener(event, settle, true);
      pending.clear();
    };
    const next = () => {
      if (root.classList.contains('is-settled')) return;
      const [el] = pending;
      if (!el) return settle();
      pending.delete(el);
      el.style.setProperty('content-visibility', 'visible');
      win.requestAnimationFrame(() => whenIdle(next));
    };

    for (const event of events) win.addEventListener(event, settle, { capture: true, passive: true });
    this.destroyRef.onDestroy(settle);
    whenIdle(next);
  }

  private listenToScroll(win: Window): void {
    const root = this.document.documentElement;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = win.scrollY;
      const max = root.scrollHeight - win.innerHeight;
      this.progress.set(max > 0 ? Math.min(1, y / max) : 0);
      this.showToTop.set(y > BACK_TO_TOP_AT);
      root.classList.toggle('is-scrolled', y > SCROLLED_AT);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        win.requestAnimationFrame(update);
      }
    };

    win.addEventListener('scroll', onScroll, { passive: true });
    win.addEventListener('resize', onScroll, { passive: true });
    this.destroyRef.onDestroy(() => {
      win.removeEventListener('scroll', onScroll);
      win.removeEventListener('resize', onScroll);
    });
    onScroll();
  }

  /** Egy delegált figyelő: a kártya kapja meg az egér helyét (--mx, --my), a CSS rajzolja a foltot. */
  private listenToPointer(win: Window): void {
    if (this.reduceMotion || !win.matchMedia('(pointer: fine)').matches) return;

    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>(GLOW_SELECTOR);
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    this.document.addEventListener('pointermove', onMove, { passive: true });
    this.destroyRef.onDestroy(() => this.document.removeEventListener('pointermove', onMove));
  }

  private setUpReveal(win: Window): void {
    this.revealObserver?.disconnect();
    if (this.reduceMotion || !('IntersectionObserver' in win)) return;

    const candidates = [...this.document.querySelectorAll<HTMLElement>(`main :is(${REVEAL_SELECTOR})`)];
    const outer = new Set<Element>();
    for (const el of candidates) {
      for (let p = el.parentElement; p && !outer.has(p); p = p.parentElement) outer.add(p);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        // Előbb minden mérés, csak utána a módosítás: felváltva elemenként újraszámolódna az elrendezés.
        const hide: HTMLElement[] = [];
        const show: { el: HTMLElement; position: number }[] = [];
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (el.classList.contains('reveal')) {
            if (entry.isIntersecting) show.push({ el, position: positionInRow(el) });
            continue;
          }
          // Első jelzés: ami már most látszik (vagy fölöttünk van), azt nem rejtjük el – nincs villanás.
          // Aminek nincs mérete, az egy még ki nem rajzolt, képernyőn kívüli szekcióban van.
          const { top, height } = entry.boundingClientRect;
          const visible = entry.isIntersecting || (height > 0 && top < win.innerHeight);
          // Aminek saját belépő animációja van (aloldalak teteje), az sem úszik be.
          if (visible || win.getComputedStyle(el).animationName !== 'none') observer.unobserve(el);
          else hide.push(el);
        }
        for (const el of hide) el.classList.add('reveal');
        for (const { el, position } of show) {
          // Egy sorban lévő testvérkártyák balról jobbra, kicsit egymás után érkeznek
          // (a sorban elfoglalt hely számít, így 3, 4 vagy bármennyi oszlopnál jó a sorrend).
          el.style.setProperty('--reveal-delay', `${Math.min(position, 5) * 80}ms`);
          el.classList.add('is-revealed');
          observer.unobserve(el);
        }
      },
      // A nagy felső margó miatt az is „látszik”, amit gyors görgetéskor vagy horgonyra ugráskor átléptünk.
      { threshold: 0.08, rootMargin: '100000px 0px -24px 0px' },
    );
    this.revealObserver = observer;

    for (const el of candidates) {
      // Csak a legbelső jelölt úszik be: a kártyákat tartalmazó blokk helyett maguk a kártyák.
      if (!outer.has(el) && !el.classList.contains('is-revealed')) observer.observe(el);
    }
  }
}
