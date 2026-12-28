import { DOCUMENT, Injectable, InjectionToken, inject, isDevMode } from '@angular/core';
import { IS_DEMO_BUILD } from './build';
import { ANALYTICS, SITE_URL } from './site';

export interface AnalyticsConfig {
  /** A követőkód címe, pontosan úgy, ahogy az Umami felülete megadja. */
  scriptUrl: string;
  websiteId: string;
}

/** Csak az éles oldalon mérünk: fejlesztéskor, a bemutatón és azonosító nélkül nem töltődik be semmi. */
export const ANALYTICS_CONFIG = new InjectionToken<AnalyticsConfig | null>('ANALYTICS_CONFIG', {
  factory: () => (isDevMode() || IS_DEMO_BUILD ? null : ANALYTICS),
});

export type AnalyticsEvent = 'telefon' | 'whatsapp' | 'email' | 'visszahivas' | 'hirlevel' | 'kgfb-emlekezteto';

type UmamiWindow = Window & { umami?: { track(event: string): unknown } };

const LINK_EVENTS: readonly (readonly [string, AnalyticsEvent])[] = [
  ['tel:', 'telefon'],
  ['https://wa.me/', 'whatsapp'],
  ['mailto:', 'email'],
];

/**
 * Sütimentes látogatottságmérés (Umami, ingyenes csomag). Az oldalmegtekintéseket a követőkód maga számolja,
 * innen csak az események mennek: hívás, WhatsApp, e-mail és a sikeres űrlapküldések.
 * Az eseményekhez SOHA nem adunk személyes adatot (név, telefonszám, e-mail-cím) – csak a nevüket küldjük.
 */
@Injectable({ providedIn: 'root' })
export class Analytics {
  private readonly config = inject(ANALYTICS_CONFIG);
  private readonly document = inject(DOCUMENT);

  /** Csak böngészőben hívandó (afterNextRender). */
  start(): void {
    if (!this.config) return;

    const script = this.document.createElement('script');
    script.defer = true;
    script.src = this.config.scriptUrl;
    script.dataset['websiteId'] = this.config.websiteId;
    script.dataset['domains'] = new URL(SITE_URL).hostname;
    // A levelekben lévő megerősítő linkek tokenje a címsorban van – a lekérdezés részt nem küldjük el.
    script.dataset['excludeSearch'] = 'true';
    script.dataset['excludeHash'] = 'true';
    script.dataset['doNotTrack'] = 'true';
    this.document.head.append(script);

    this.document.addEventListener('click', (e) => {
      const href = (e.target as Element | null)?.closest?.('a')?.getAttribute('href');
      const event = href && LINK_EVENTS.find(([prefix]) => href.startsWith(prefix))?.[1];
      if (event) this.track(event);
    });
  }

  track(event: AnalyticsEvent): void {
    if (!this.config) return;
    try {
      (this.document.defaultView as UmamiWindow | null)?.umami?.track(event);
    } catch {
      // A mérés hibája soha nem akadályozhatja a látogatót.
    }
  }
}
