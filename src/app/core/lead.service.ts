import { Injectable, InjectionToken, inject, isDevMode } from '@angular/core';
import { Analytics } from './analytics';
import { CONTACT } from './site';
import { IS_DEMO_BUILD } from './build';
import { API } from './integrations';

export interface LeadConfig {
  api: typeof API;
  /**
   * Fejlesztéskor (ng serve) nincs backend: ilyenkor a küldés csak szimulált,
   * hogy az űrlapok végigpróbálhatók legyenek.
   */
  simulate: boolean;
}

export const LEAD_CONFIG = new InjectionToken<LeadConfig>('LEAD_CONFIG', {
  factory: () => ({ api: API, simulate: isDevMode() || IS_DEMO_BUILD }),
});

export interface CallbackRequest {
  name: string;
  phone: string;
  email: string;
  interestLabel: string;
  message: string;
  /** A rejtett csapdamező értéke – ha kitöltötték, robot küldte. */
  honeypot: string;
}

export interface NewsletterRequest {
  email: string;
  honeypot: string;
}

export interface KgfbRequest {
  name: string;
  email: string;
  /** A kockázatviselés kezdete, ÉÉÉÉ-HH-NN. A többi dátumot a szerver is kiszámolja. */
  start: string;
  honeypot: string;
}

export interface ConfirmResult {
  kind: 'newsletter' | 'kgfb';
  /** KGFB-nél az emlékeztető napja (ÉÉÉÉ-HH-NN). */
  remindOn?: string;
}

export type LeadErrorReason = 'invalid' | 'not-found' | 'rate-limited' | 'rejected' | 'network';

export class LeadError extends Error {
  constructor(readonly reason: LeadErrorReason) {
    super(reason);
  }
}

/** Közös hibaüzenet az űrlapokhoz. */
export const SEND_ERROR_TEXT = `Nem sikerült elküldeni. Kérjük, próbálja újra, vagy hívjon: ${CONTACT.phoneDisplay}.`;

/** Az űrlapok beküldése a saját backendre (server/, AWS Lambda). */
@Injectable({ providedIn: 'root' })
export class LeadService {
  private readonly config = inject(LEAD_CONFIG);
  private readonly analytics = inject(Analytics);

  async sendCallback(req: CallbackRequest): Promise<void> {
    if (req.honeypot) return; // robotnak „sikert” mutatunk, de nem küldünk semmit
    await this.post('visszahívás', this.config.api.contact, {
      name: req.name,
      phone: req.phone,
      email: req.email,
      interest: req.interestLabel,
      message: req.message,
      consent: true,
      website: req.honeypot,
    });
    this.analytics.track('visszahivas');
  }

  async subscribeNewsletter(req: NewsletterRequest): Promise<void> {
    if (req.honeypot) return;
    await this.post('hírlevél', this.config.api.subscribe, { email: req.email, consent: true, website: req.honeypot });
    this.analytics.track('hirlevel');
  }

  async requestKgfbReminder(req: KgfbRequest): Promise<void> {
    if (req.honeypot) return;
    await this.post('KGFB-emlékeztető', this.config.api.kgfb, {
      name: req.name,
      email: req.email,
      start: req.start,
      consent: true,
      website: req.honeypot,
    });
    this.analytics.track('kgfb-emlekezteto');
  }

  async confirm(token: string): Promise<ConfirmResult> {
    const body = await this.post('megerősítés', this.config.api.confirm, { token });
    return { kind: body['kind'] === 'kgfb' ? 'kgfb' : 'newsletter', remindOn: body['remindOn'] as string | undefined };
  }

  async unsubscribe(token: string): Promise<void> {
    await this.post('leiratkozás', this.config.api.unsubscribe, { token });
  }

  private async post(kind: string, url: string, body: object): Promise<Record<string, unknown>> {
    if (this.config.simulate) return this.simulated(kind, body);
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new LeadError('network');
    }
    const json = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (response.ok && json?.['ok'] === true) return json;
    const error = json?.['error'];
    throw new LeadError(error === 'invalid' || error === 'not-found' || error === 'rate-limited' ? error : 'rejected');
  }

  private async simulated(kind: string, body: object): Promise<Record<string, unknown>> {
    console.info(`[LeadService] Fejlesztői mód: a(z) ${kind} küldése szimulált, nem ment el.`, Object.keys(body));
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { ok: true, kind: 'newsletter' };
  }
}
