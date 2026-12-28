import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LeadService, SEND_ERROR_TEXT } from '../../core/lead.service';
import { Icon } from '../../shared/icon/icon';

/** Hírlevél-feliratkozás a lábléc tetején (külön, késleltetve betöltött komponens). */
@Component({
  selector: 'app-newsletter',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './newsletter.html',
  styleUrl: './newsletter.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Newsletter {
  protected readonly newsletterForm = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    consent: [false, Validators.requiredTrue],
    /** Csapdamező a robotok ellen. */
    website: [''],
  });

  private readonly lead = inject(LeadService);
  protected readonly status = signal<'idle' | 'sending' | 'sent'>('idle');
  protected readonly errorText = signal('');

  /** A hibák csak az első beküldési kísérlet után jelennek meg. */
  protected readonly attempted = signal(false);

  protected async subscribe(): Promise<void> {
    this.attempted.set(true);
    this.errorText.set('');
    if (this.newsletterForm.invalid || this.status() === 'sending') return;

    const v = this.newsletterForm.getRawValue();
    this.status.set('sending');
    try {
      await this.lead.subscribeNewsletter({ email: v.email.trim(), honeypot: v.website });
      this.status.set('sent');
    } catch {
      this.status.set('idle');
      this.errorText.set(SEND_ERROR_TEXT);
    }
  }
}
