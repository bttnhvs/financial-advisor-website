import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { formatDateHu, toIsoDate } from '../../core/format';
import { LeadService, SEND_ERROR_TEXT } from '../../core/lead.service';
import { RULES } from '../../core/rules';
import { FeatureSection } from '../../shared/feature-section/feature-section';
import { Icon } from '../../shared/icon/icon';
import { calcKgfbDates, parseIsoDate } from './kgfb.calc';

type Field = 'start' | 'name' | 'email' | 'consent';

/** KGFB-évforduló emlékeztető (/gepjarmu-biztositas#emlekezteto) – design/pages/03-gepjarmu-biztositas.html */
@Component({
  selector: 'app-kgfb-reminder',
  imports: [ReactiveFormsModule, RouterLink, FeatureSection, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './kgfb-reminder.html',
  styleUrl: './kgfb-reminder.scss',
})
export class KgfbReminder {
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly form = this.fb.group({
    start: ['', Validators.required],
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    consent: [false, Validators.requiredTrue],
    /** Csapdamező a robotok ellen. */
    website: [''],
  });

  private readonly lead = inject(LeadService);
  protected readonly sending = signal(false);
  protected readonly errorText = signal('');

  private readonly start = toSignal(this.form.controls.start.valueChanges, { initialValue: '' });

  /** A számítás csak böngészőben, a felhasználó dátumával fut – előrendereléskor üres a mező. */
  protected readonly dates = computed(() => {
    const start = parseIsoDate(this.start());
    return start ? calcKgfbDates(start, new Date()) : null;
  });

  protected readonly view = computed(() => {
    const d = this.dates();
    return {
      anniversary: d ? formatDateHu(d.anniversary) : '–',
      deadline: d ? formatDateHu(d.deadline) : '–',
      daysLeft: d ? `${d.daysLeft} nap` : '–',
      remindOn: d ? formatDateHu(d.remindOn) : null,
      note: d?.skippedToNextYear ? 'Az idei határidő már lejárt – a következő évfordulóra számoltam.' : '',
    };
  });

  protected readonly intro = {
    lead: `A kötelező biztosítást az évfordulón lehet váltani, de a felmondásnak legalább ${RULES.kgfb.noticeDays} nappal a biztosítási időszak utolsó napja előtt meg kell érkeznie a biztosítóhoz. Sokan ezért maradnak le róla. Adja meg a szerződése kezdetét, és kiszámolom a határidőt.`,
    points: [
      `${RULES.kgfb.reminderLeadDays} nappal az évforduló előtt e-mailben szólok`,
      'Kérésére több biztosító ajánlatát is összehasonlítom',
      'Ha marad a régi, az is rendben – nincs kötelezettség',
    ],
  };

  protected readonly attempted = signal(false);
  protected readonly sent = signal(false);
  /** A sikeres beállításkor rögzített emlékeztető-dátum (a visszajelzéshez). */
  protected readonly sentRemindOn = signal('');

  protected showError(field: Field): boolean {
    return this.attempted() && this.form.controls[field].invalid;
  }

  protected async submit(): Promise<void> {
    this.attempted.set(true);
    this.errorText.set('');
    const start = parseIsoDate(this.form.controls.start.value);
    if (!start) this.form.controls.start.setErrors({ date: true });
    const dates = this.dates();
    if (this.form.invalid || !start || !dates || this.sending()) return;

    const v = this.form.getRawValue();
    this.sending.set(true);
    try {
      await this.lead.requestKgfbReminder({
        name: v.name.trim(),
        email: v.email.trim(),
        start: toIsoDate(start),
        honeypot: v.website,
      });
      this.sentRemindOn.set(formatDateHu(dates.remindOn));
      this.sent.set(true);
    } catch {
      this.errorText.set(SEND_ERROR_TEXT);
    } finally {
      this.sending.set(false);
    }
  }

}
