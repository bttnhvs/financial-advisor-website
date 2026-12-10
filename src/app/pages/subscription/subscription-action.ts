import { ChangeDetectionStrategy, Component, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatDateHu } from '../../core/format';
import { LeadError, LeadService, SEND_ERROR_TEXT } from '../../core/lead.service';
import { parseIsoDate } from '../../features/kgfb-reminder/kgfb.calc';
import { Icon } from '../../shared/icon/icon';

type Mode = 'confirm' | 'unsubscribe';
type State = 'idle' | 'working' | 'done' | 'not-found' | 'error';

const TEXT: Record<Mode, { eyebrow: string; title: string; lead: string; button: string }> = {
  confirm: {
    eyebrow: 'Feliratkozás',
    title: 'Feliratkozás megerősítése',
    lead: 'Egy kattintás, és kész: a gombbal megerősíti, hogy Ön kérte a leveleket.',
    button: 'Megerősítem',
  },
  unsubscribe: {
    eyebrow: 'Leiratkozás',
    title: 'Leiratkozás',
    lead: 'Ha nem szeretne több levelet kapni tőlem, kattintson a gombra. Az e-mail-címét és a megadott adatait töröljük.',
    button: 'Leiratkozom',
  },
};

/**
 * A levelekben lévő linkek oldala: /megerosites?token=… és /leiratkozas?token=…
 * Csak gombnyomásra hív API-t – a levelezők linkellenőrzői megnyitják a linkeket, és ezzel nem szabad
 * helyettük megerősíteni vagy leiratkozni.
 */
@Component({
  selector: 'app-subscription-action',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="container inner">
        <header class="head">
          <span class="eyebrow">{{ text().eyebrow }}</span>
          <h1 class="title">{{ text().title }}</h1>
        </header>

        <section class="card" aria-live="polite">
          @switch (state()) {
            @case ('done') {
              <div class="success" role="status">
                <app-icon name="check" [size]="24" [strokeWidth]="2.4" class="success__icon" />
                <p>{{ doneText() }}</p>
              </div>
              <a routerLink="/" class="link">Vissza a főoldalra</a>
            }
            @case ('not-found') {
              <p class="text" role="alert">
                Ez a link már nem érvényes: vagy lejárt (a megerősítésre 7 nap van), vagy már leiratkozott.
                @if (mode() === 'confirm') {
                  Kérjük, iratkozzon fel újra.
                }
              </p>
              <a routerLink="/" class="link">Vissza a főoldalra</a>
            }
            @default {
              @if (ready() && !token()) {
                <p class="text" role="alert">
                  A linkből hiányzik az azonosító. Kérjük, a levélben kapott linket nyissa meg (vagy másolja be teljes egészében).
                </p>
              } @else {
                <p class="text">{{ text().lead }}</p>
                @if (state() === 'error') {
                  <p class="error" role="alert">{{ errorText }}</p>
                }
                <button type="button" class="submit" [class.submit--muted]="mode() === 'unsubscribe'"
                  [disabled]="!ready() || state() === 'working'" (click)="run()">
                  {{ state() === 'working' ? 'Folyamatban…' : text().button }}
                </button>
              }
            }
          }
        </section>
      </div>
    </div>
  `,
  styles: `
    @use 'form-fields';

    .page {
      background: var(--bg-light);
    }
    .inner {
      display: flex;
      flex-direction: column;
      gap: 24px;
      max-width: 720px;
      padding-top: clamp(40px, 6vw, 64px);
      padding-bottom: clamp(56px, 8vw, 96px);
    }
    .head {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .title {
      font-size: clamp(34px, 5vw, 48px);
      line-height: 1.1;
    }
    .card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 18px;
      padding: clamp(20px, 3vw, 28px) clamp(20px, 3.5vw, 32px);
      border: 1px solid var(--border);
      border-radius: 20px;
      background: var(--white);
    }
    .text {
      margin: 0;
      color: var(--navy);
      font-size: 17px;
      line-height: 1.6;
    }
    .error {
      margin: 0;
    }
    .submit {
      background: var(--bordo);

      &:hover {
        background: var(--bordo-hover);
      }
      &:disabled {
        opacity: 0.7;
        cursor: progress;
      }
    }
    .submit--muted {
      background: var(--navy);

      &:hover {
        background: var(--primary-hover);
      }
    }
    .success {
      display: flex;
      gap: 14px;
      align-items: flex-start;
      padding: 16px 18px;
      border-radius: 14px;
      background: var(--success-soft);
      color: var(--success-text);

      p {
        margin: 0;
        font-size: 16px;
        line-height: 1.5;
      }
    }
    .success__icon {
      flex: 0 0 auto;
      color: var(--success);
    }
    .link {
      font-weight: 600;
    }
  `,
})
export class SubscriptionActionPage {
  /** Route data. */
  readonly mode = input<Mode>('confirm');
  /** Query param (?token=…). */
  readonly token = input<string | undefined>();

  private readonly lead = inject(LeadService);
  protected readonly text = computed(() => TEXT[this.mode()]);
  protected readonly state = signal<State>('idle');
  protected readonly doneText = signal('');
  protected readonly errorText = SEND_ERROR_TEXT;

  /** Előrendereléskor nincs token: a „hiányzó link” üzenet csak a böngészőben jelenhet meg. */
  protected readonly ready = signal(false);

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }

  protected async run(): Promise<void> {
    const token = this.token();
    if (!token || this.state() === 'working') return;
    this.state.set('working');
    try {
      if (this.mode() === 'unsubscribe') {
        await this.lead.unsubscribe(token);
        this.doneText.set('Sikeresen leiratkozott, az adatait töröltük. Több levelet nem küldök.');
      } else {
        const result = await this.lead.confirm(token);
        const remindOn = result.remindOn ? parseIsoDate(result.remindOn) : null;
        this.doneText.set(
          result.kind === 'kgfb'
            ? `Az emlékeztető beállítva! ${remindOn ? formatDateHu(remindOn) + ' körül' : 'Az évforduló előtt'} e-mailben jelentkezem.`
            : 'Köszönöm, a feliratkozás megerősítve! A levelek alján bármikor leiratkozhat.',
        );
      }
      this.state.set('done');
    } catch (error) {
      this.state.set(error instanceof LeadError && error.reason === 'not-found' ? 'not-found' : 'error');
    }
  }
}
