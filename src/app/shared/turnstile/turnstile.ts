import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  InjectionToken,
  afterNextRender,
  inject,
  input,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { INTEGRATIONS, isConfigured } from '../../core/integrations';

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * A használt site key: a valódi, ha be van állítva; fejlesztéskor a Cloudflare teszt-kulcsa;
 * különben null (nincs widget, a token nem kötelező – élesben ilyenkor a küldés úgyis hibát ad).
 */
export const TURNSTILE_SITE_KEY = new InjectionToken<string | null>('TURNSTILE_SITE_KEY', {
  factory: () => {
    const { siteKey, devTestSiteKey } = INTEGRATIONS.turnstile;
    if (isConfigured(siteKey)) return siteKey;
    return isDevMode() ? devTestSiteKey : null;
  },
});

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(doc: Document): Promise<TurnstileApi> {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = doc.createElement('script');
    script.src = INTEGRATIONS.turnstile.scriptUrl;
    script.async = true;
    script.defer = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('turnstile'));
    };
    doc.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Cloudflare Turnstile spamvédelem. `interaction-only` módban fut: általában láthatatlan,
 * csak gyanús esetben kér kattintást, így a dizájnt nem változtatja meg.
 */
@Component({
  selector: 'app-turnstile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #box></div>`,
})
export class Turnstile {
  /** A Cloudflare-statisztikában megjelenő művelet neve, pl. `visszahivas`. */
  readonly action = input<string>('urlap');

  private readonly siteKey = inject(TURNSTILE_SITE_KEY);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private widgetId: string | null = null;
  private api: TurnstileApi | null = null;

  /** Bekapcsolt állapotban a beküldéshez token kell. */
  readonly enabled = this.siteKey !== null;
  readonly token = signal<string | null>(null);

  constructor() {
    afterNextRender(() => {
      if (!this.siteKey) return;
      loadTurnstile(document)
        .then((api) => {
          this.api = api;
          this.widgetId = api.render(this.box().nativeElement, {
            sitekey: this.siteKey,
            action: this.action(),
            language: 'hu',
            appearance: 'interaction-only',
            callback: (token: string) => this.token.set(token),
            'expired-callback': () => this.token.set(null),
            'error-callback': () => this.token.set(null),
          });
        })
        .catch(() => this.token.set(null));
    });

    inject(DestroyRef).onDestroy(() => {
      if (this.api && this.widgetId) this.api.remove(this.widgetId);
    });
  }

  /** Beküldés után új token kell (egy token csak egyszer használható). */
  reset(): void {
    this.token.set(null);
    if (this.api && this.widgetId) this.api.reset(this.widgetId);
  }

  /** A beküldéshez használható token, vagy null, ha nincs bekapcsolva. */
  currentToken(): string | null {
    return this.enabled ? this.token() : null;
  }

  /** Bekapcsolt widgetnél még nincs token (betöltés vagy ellenőrzés folyamatban). */
  isPending(): boolean {
    return this.enabled && !this.token();
  }
}

/** Közös üzenet, ha a beküldéskor még nincs Turnstile-token. */
export const TURNSTILE_PENDING_TEXT =
  'A biztonsági ellenőrzés még folyamatban van. Kérjük, várjon pár másodpercet, majd próbálja újra.';
