import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../../core/site';
import { breadcrumbJsonLd, faqJsonLd, useStructuredData } from '../../core/structured-data';
import { KgfbReminder } from '../../features/kgfb-reminder/kgfb-reminder';
import { TaxRefundCalculator } from '../../features/tax-refund/tax-refund-calculator';
import { CtaBand } from '../../shared/cta-band/cta-band';
import { INTEREST_QUERY_PARAM } from '../../shared/callback-form/callback-form';
import { Faq } from '../../shared/faq/faq';
import { Icon } from '../../shared/icon/icon';
import { SERVICE_CONTENT } from './service.content';
import { GROUP_LABEL, ServiceContent } from './service.model';

export function findService(slug: string): ServiceContent | undefined {
  return SERVICE_CONTENT.find((s) => s.slug === slug);
}

/** A sablon közös szövegei (minden szolgáltatásoldalon azonosak a dizájnban). */
const STEPS = [
  { title: 'Felmérjük az igényeit', text: 'Átbeszéljük a helyzetét és a céljait.' },
  { title: 'Összehasonlítok', text: 'Több ajánlatot vetek össze, érthetően.' },
  { title: 'Segítek végig', text: 'A szerződéskötésben és később is.' },
];

/**
 * Adatvezérelt szolgáltatásoldal-sablon (design/pages/02–10).
 * A `slug` a route `data`-jából érkezik (withComponentInputBinding).
 */
@Component({
  selector: 'app-service-page',
  imports: [NgOptimizedImage, RouterLink, CtaBand, Faq, Icon, KgfbReminder, TaxRefundCalculator],
  templateUrl: './service-page.html',
  styleUrl: './service-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicePage {
  readonly slug = input.required<string>();

  protected readonly content = computed(() => findService(this.slug()));
  protected readonly groupLabel = computed(() => {
    const c = this.content();
    return c ? GROUP_LABEL[c.group] : '';
  });
  protected readonly related = computed(
    () => this.content()?.related.map(findService).filter((s): s is ServiceContent => !!s) ?? [],
  );
  protected readonly offerQuery = computed(() => ({ [INTEREST_QUERY_PARAM]: this.content()?.interestId }));

  protected readonly steps = STEPS;
  protected readonly contact = CONTACT;

  constructor() {
    useStructuredData('faq', () => faqJsonLd(this.content()?.faq ?? []));
    useStructuredData('morzsa', () => {
      const c = this.content();
      return c ? breadcrumbJsonLd([[c.title, `/${c.slug}`]]) : null;
    });
  }
}
