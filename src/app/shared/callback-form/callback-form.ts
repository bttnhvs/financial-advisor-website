import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, Injector, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { buildCallbackMessage, DEFAULT_INTEREST_ID, findInterest, INTERESTS } from '../../core/interests';
import { LeadService, SEND_ERROR_TEXT } from '../../core/lead.service';
import { Icon } from '../icon/icon';
import { Turnstile, TURNSTILE_PENDING_TEXT } from '../turnstile/turnstile';

/** Query param, amivel a szolgáltatásoldalak előválasztják a chipet: `?erdeklodes=lakas`. */
export const INTEREST_QUERY_PARAM = 'erdeklodes';

/**
 * Visszahívás-kérő űrlap (főoldal, Kapcsolat oldal).
 * Az üzenet mező a név és a választott terület alapján előtöltődik,
 * amíg a felhasználó kézzel át nem írja.
 */
@Component({
  selector: 'app-callback-form',
  imports: [ReactiveFormsModule, RouterLink, Icon, Turnstile],
  templateUrl: './callback-form.html',
  styleUrl: './callback-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CallbackForm {
  /** A cím szintje: 3 egy h2-es szekción belül (főoldal), 2 a h1 alatt (Kapcsolat oldal). */
  readonly titleLevel = input<2 | 3>(3);
  protected readonly interests = INTERESTS;
  protected readonly interest = signal(DEFAULT_INTEREST_ID);
  /** A hibák csak az első beküldési kísérlet után jelennek meg. */
  protected readonly attempted = signal(false);
  private messageEditedByUser = false;

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9 ()\/-]{6,20}$/)]],
    email: ['', Validators.email],
    message: [''],
    consent: [false, Validators.requiredTrue],
    /** Csapdamező: ember nem látja, robot kitölti. */
    website: [''],
  });

  private readonly lead = inject(LeadService);
  private readonly injector = inject(Injector);
  private readonly turnstile = viewChild(Turnstile);
  private readonly doneTitle = viewChild<ElementRef<HTMLElement>>('doneTitle');

  protected readonly status = signal<'idle' | 'sending' | 'sent'>('idle');
  protected readonly errorText = signal('');
  /** A köszönő üzenetben megszólított név. */
  protected readonly sentName = signal('');

  constructor() {
    this.refreshMessage();

    this.form.controls.name.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.refreshMessage());

    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const fromUrl = findInterest(params.get(INTEREST_QUERY_PARAM));
        if (fromUrl) this.pickInterest(fromUrl.id);
      });
  }

  protected pickInterest(id: string): void {
    this.interest.set(id);
    this.refreshMessage();
  }

  protected onMessageInput(): void {
    this.messageEditedByUser = true;
  }

  protected showError(control: keyof typeof this.form.controls): boolean {
    return this.attempted() && this.form.controls[control].invalid;
  }

  protected async submit(): Promise<void> {
    this.attempted.set(true);
    this.errorText.set('');
    if (this.form.invalid || this.status() === 'sending') return;

    const turnstile = this.turnstile();
    if (turnstile?.isPending()) {
      this.errorText.set(TURNSTILE_PENDING_TEXT);
      return;
    }

    const v = this.form.getRawValue();
    this.status.set('sending');
    try {
      await this.lead.sendCallback({
        name: v.name.trim(),
        phone: v.phone.trim(),
        email: v.email.trim(),
        interestLabel: findInterest(this.interest())?.label ?? '',
        message: v.message.trim(),
        honeypot: v.website,
        turnstileToken: turnstile?.currentToken() ?? null,
      });
      this.sentName.set(v.name.trim());
      this.status.set('sent');
      afterNextRender(() => this.doneTitle()?.nativeElement.focus(), { injector: this.injector });
    } catch {
      this.status.set('idle');
      this.errorText.set(SEND_ERROR_TEXT);
      turnstile?.reset();
    }
  }

  /** „Új kérés”: üres űrlap, a választott terület megmarad. */
  protected restart(): void {
    this.form.reset();
    this.messageEditedByUser = false;
    this.refreshMessage();
    this.attempted.set(false);
    this.status.set('idle');
  }

  private refreshMessage(): void {
    if (this.messageEditedByUser) return;
    this.form.controls.message.setValue(buildCallbackMessage(this.form.controls.name.value, this.interest()));
  }
}
