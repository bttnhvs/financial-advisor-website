import { ChangeDetectionStrategy, Component } from '@angular/core';
import { faqJsonLd, useStructuredData } from '../../core/structured-data';
import { FAQ } from './home.content';
import { HomeAbout } from './sections/about';
import { HomeBusiness } from './sections/business';
import { HomeContact } from './sections/contact-section';
import { HomeFaq } from './sections/faq-section';
import { HomeHero } from './sections/hero';
import { HomeLifeSituations } from './sections/life-situations';
import { HomePricing } from './sections/pricing';
import { HomePrivateServices } from './sections/private-services';
import { HomeSeasonal } from './sections/seasonal';
import { HomeSteps } from './sections/steps';
import { HomeTestimonials } from './sections/testimonials';

/** Főoldal – referencia: design/pages/01-fooldal.html */
@Component({
  selector: 'app-home-page',
  imports: [
    HomeHero,
    HomeLifeSituations,
    HomePrivateServices,
    HomeBusiness,
    HomeAbout,
    HomeSteps,
    HomePricing,
    HomeTestimonials,
    HomeSeasonal,
    HomeFaq,
    HomeContact,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-home-hero />
    <app-home-life-situations />
    <app-home-private-services />
    <app-home-business />
    <app-home-about />
    <app-home-steps />
    <app-home-pricing />
    <app-home-testimonials />
    <app-home-seasonal />
    <app-home-faq />
    <app-home-contact />
  `,
})
export class HomePage {
  constructor() {
    useStructuredData('faq', () => faqJsonLd(FAQ));
  }
}
