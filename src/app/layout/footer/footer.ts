import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CONTACT, CREDIT_URL, LEGAL_PAGES, SERVICES } from '../../core/site';
import { LeadService, SEND_ERROR_TEXT } from '../../core/lead.service';
import { Icon } from '../../shared/icon/icon';
import { Turnstile, TURNSTILE_PENDING_TEXT } from '../../shared/turnstile/turnstile';
import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-footer',
  imports: [ReactiveFormsModule, RouterLink, NgTemplateOutlet, Logo, Icon, Turnstile],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Footer {
  protected readonly contact = CONTACT;
  protected readonly services = SERVICES;
  protected readonly legalPages = LEGAL_PAGES;
  protected readonly creditUrl = CREDIT_URL;

  protected readonly newsletterForm = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    consent: [false, Validators.requiredTrue],
    /** Csapdamező a robotok ellen. */
    website: [''],
  });

  private readonly lead = inject(LeadService);
  private readonly turnstile = viewChild(Turnstile);
  protected readonly status = signal<'idle' | 'sending' | 'sent'>('idle');
  protected readonly errorText = signal('');

  /** A hibák csak az első beküldési kísérlet után jelennek meg. */
  protected readonly attempted = signal(false);

  protected async subscribe(): Promise<void> {
    this.attempted.set(true);
    this.errorText.set('');
    if (this.newsletterForm.invalid || this.status() === 'sending') return;

    const turnstile = this.turnstile();
    if (turnstile?.isPending()) {
      this.errorText.set(TURNSTILE_PENDING_TEXT);
      return;
    }

    const v = this.newsletterForm.getRawValue();
    this.status.set('sending');
    try {
      await this.lead.subscribe({
        type: 'newsletter',
        email: v.email.trim(),
        honeypot: v.website,
        turnstileToken: turnstile?.currentToken() ?? null,
      });
      this.status.set('sent');
    } catch {
      this.status.set('idle');
      this.errorText.set(SEND_ERROR_TEXT);
      turnstile?.reset();
    }
  }
}
