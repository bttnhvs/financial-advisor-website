import { Injectable, InjectionToken, inject, isDevMode } from '@angular/core';
import { CONTACT } from './site';
import { INTEGRATIONS, isConfigured } from './integrations';

export interface LeadConfig {
  web3formsEndpoint: string;
  /** null = nincs beállítva (helyőrző). */
  web3formsAccessKey: string | null;
  subscribeEndpoint: string;
  /**
   * Fejlesztéskor (ng serve) nincs Pages Function, és a kulcsok is helyőrzők:
   * ilyenkor a küldés csak szimulált, hogy az űrlapok végigpróbálhatók legyenek.
   */
  simulate: boolean;
}

export const LEAD_CONFIG = new InjectionToken<LeadConfig>('LEAD_CONFIG', {
  factory: () => ({
    web3formsEndpoint: INTEGRATIONS.web3forms.endpoint,
    web3formsAccessKey: isConfigured(INTEGRATIONS.web3forms.accessKey) ? INTEGRATIONS.web3forms.accessKey : null,
    subscribeEndpoint: INTEGRATIONS.subscribeEndpoint,
    simulate: isDevMode(),
  }),
});

export interface CallbackRequest {
  name: string;
  phone: string;
  email: string;
  interestLabel: string;
  message: string;
  /** A rejtett csapdamező értéke – ha kitöltötték, robot küldte. */
  honeypot: string;
  turnstileToken: string | null;
}

export interface SubscribeRequest {
  type: 'newsletter' | 'kgfb';
  email: string;
  name?: string;
  /** ÉÉÉÉ-HH-NN dátumok a KGFB-emlékeztetőhöz. */
  kgfb?: { start: string; anniversary: string; deadline: string; remindOn: string };
  honeypot: string;
  turnstileToken: string | null;
}

export class LeadError extends Error {
  constructor(readonly reason: 'not-configured' | 'rejected' | 'network') {
    super(reason);
  }
}

/** Közös hibaüzenet az űrlapokhoz. */
export const SEND_ERROR_TEXT = `Nem sikerült elküldeni. Kérjük, próbálja újra, vagy hívjon: ${CONTACT.phoneDisplay}.`;

/** Az űrlapok beküldése: visszahívás → Web3Forms, hírlevél és KGFB-emlékeztető → /api/subscribe (Brevo). */
@Injectable({ providedIn: 'root' })
export class LeadService {
  private readonly config = inject(LEAD_CONFIG);

  async sendCallback(req: CallbackRequest): Promise<void> {
    if (req.honeypot) return; // robotnak „sikert” mutatunk, de nem küldünk semmit
    if (this.config.simulate) return this.simulated('visszahívás', req);

    const accessKey = this.config.web3formsAccessKey;
    if (!accessKey) throw new LeadError('not-configured');

    await this.post(this.config.web3formsEndpoint, {
      access_key: accessKey,
      subject: `Visszahívás-kérés: ${req.interestLabel} – ${req.name}`,
      from_name: 'babarczibalazs.hu',
      name: req.name,
      phone: req.phone,
      ...(req.email ? { email: req.email } : {}),
      'Terület': req.interestLabel,
      message: req.message,
      botcheck: '',
      ...(req.turnstileToken ? { 'cf-turnstile-response': req.turnstileToken } : {}),
    });
  }

  async subscribe(req: SubscribeRequest): Promise<void> {
    if (req.honeypot) return;
    if (this.config.simulate) return this.simulated(req.type === 'kgfb' ? 'KGFB-emlékeztető' : 'hírlevél', req);

    const { honeypot: _honeypot, ...body } = req;
    await this.post(this.config.subscribeEndpoint, { ...body, consent: true });
  }

  private async post(url: string, body: unknown): Promise<void> {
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
    const json = (await response.json().catch(() => null)) as { success?: boolean; ok?: boolean } | null;
    if (!response.ok || !(json?.success ?? json?.ok)) throw new LeadError('rejected');
  }

  private async simulated(kind: string, req: object): Promise<void> {
    console.info(`[LeadService] Fejlesztői mód: a(z) ${kind} küldése szimulált, nem ment el.`, Object.keys(req));
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
}
