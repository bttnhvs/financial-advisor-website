import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LeadService } from '../../core/lead.service';
import { TURNSTILE_SITE_KEY } from '../../shared/turnstile/turnstile';
import { Footer } from './footer';

describe('Footer', () => {
  let subscribe: ReturnType<typeof vi.fn>;

  async function setup() {
    subscribe = vi.fn().mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [
        provideRouter([]),
        { provide: LeadService, useValue: { subscribe } },
        { provide: TURNSTILE_SITE_KEY, useValue: null },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(Footer);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('lists the 9 service links and 5 legal links', async () => {
    const { el } = await setup();
    expect(el.querySelectorAll('nav[aria-labelledby="lablec-szolgaltatasok"] a').length).toBe(9);
    expect(el.querySelectorAll('nav[aria-label="Jogi információk"] a').length).toBe(5);
  });

  it('shows no validation errors before the first submit', async () => {
    const { el } = await setup();
    expect(el.querySelectorAll('.newsletter__error').length).toBe(0);
  });

  it('requires a valid e-mail and the consent checkbox', async () => {
    const { fixture, el } = await setup();
    const form = el.querySelector('form')!;
    const email = el.querySelector<HTMLInputElement>('#hirlevel-email')!;
    const consent = el.querySelector<HTMLInputElement>('input[type="checkbox"]')!;

    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el.querySelectorAll('.newsletter__error').length).toBe(2);

    email.value = 'nem-email';
    email.dispatchEvent(new Event('input'));
    consent.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('.newsletter__error').length).toBe(1);

    email.value = 'teszt@example.com';
    email.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.querySelectorAll('.newsletter__error').length).toBe(0);
  });

  it('hides the LinkedIn link while no URL is configured', async () => {
    const { el } = await setup();
    const labels = [...el.querySelectorAll('a')].map((a) => a.textContent?.trim());
    expect(labels).not.toContain('LinkedIn');
  });

  it('subscribes to the newsletter and asks for confirmation', async () => {
    const { fixture, el } = await setup();
    const email = el.querySelector<HTMLInputElement>('#hirlevel-email')!;
    email.value = 'anna@pelda.hu';
    email.dispatchEvent(new Event('input'));
    el.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(subscribe).toHaveBeenCalledWith(expect.objectContaining({ type: 'newsletter', email: 'anna@pelda.hu' }));
    expect(el.querySelector('.newsletter__done')?.textContent).toContain('megerősítő e-mailt');
  });
});
