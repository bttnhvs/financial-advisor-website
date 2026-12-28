import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { LeadError, LeadService } from '../../core/lead.service';
import { CallbackForm } from './callback-form';

describe('CallbackForm', () => {
  let query: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let sendCallback: ReturnType<typeof vi.fn>;

  async function setup(params: Record<string, string> = {}) {
    query = new BehaviorSubject(convertToParamMap(params));
    sendCallback = vi.fn().mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [CallbackForm],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { queryParamMap: query } },
        { provide: LeadService, useValue: { sendCallback } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(CallbackForm);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const message = el.querySelector<HTMLTextAreaElement>('#cb-uzenet')!;
    const name = el.querySelector<HTMLInputElement>('#cb-nev')!;
    const select = el.querySelector<HTMLButtonElement>('#cb-terulet')!;
    /** Terület kiválasztása a legördülőből: megnyitja, és rákattint az opcióra. */
    const pick = (id: string) => {
      select.click();
      fixture.detectChanges();
      el.querySelector<HTMLElement>(`[role=option][id$="-${id}"]`)!.click();
    };
    return { fixture, el, message, name, select, pick };
  }

  function type(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('prefills a general message with no area selected', async () => {
    const { message, select } = await setup();
    expect(message.value).toBe('Jó napot kívánok! Szeretnék tájékoztatást kérni. Kérem, hívjon vissza.');
    expect(select.textContent?.trim()).toBe('Válasszon területet (nem kötelező)');
  });

  it('updates the message when the name or the selected area changes', async () => {
    const { fixture, message, name, pick } = await setup();
    type(name, 'Anna');
    pick('hitel');
    await fixture.whenStable();
    expect(message.value).toBe('Jó napot kívánok! Anna vagyok. Szeretnék tájékoztatást kérni a lakossági bankszámlával vagy hitellel kapcsolatban. Kérem, hívjon vissza.');
  });

  it('stops overwriting the message once the user edits it', async () => {
    const { fixture, message, name, pick } = await setup();
    type(message, 'Saját szöveg');
    type(name, 'Anna');
    pick('auto');
    await fixture.whenStable();
    expect(message.value).toBe('Saját szöveg');
  });

  it('preselects the area from the ?erdeklodes= query param', async () => {
    const { fixture, message, select } = await setup({ erdeklodes: 'nyugdij' });
    await fixture.whenStable();
    expect(select.textContent?.trim()).toBe('Önkéntes nyugdíjpénztár');
    expect(message.value).toBe('Jó napot kívánok! Szeretnék tájékoztatást kérni az önkéntes nyugdíjpénztárral kapcsolatban. Kérem, hívjon vissza.');
  });

  it('ignores an unknown query param value', async () => {
    const { select, message } = await setup({ erdeklodes: 'kitalalt' });
    expect(select.textContent?.trim()).toBe('Válasszon területet (nem kötelező)');
    expect(message.value).toBe('Jó napot kívánok! Szeretnék tájékoztatást kérni. Kérem, hívjon vissza.');
  });

  it('shows required-field errors only after a submit attempt', async () => {
    const { fixture, el } = await setup();
    expect(el.querySelectorAll('.error').length).toBe(0);
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    // név, telefon, hozzájárulás (az e-mail nem kötelező)
    expect(el.querySelectorAll('.error').length).toBe(3);
  });

  async function fillValid(fixture: { whenStable(): Promise<unknown> }, el: HTMLElement) {
    type(el.querySelector<HTMLInputElement>('#cb-nev')!, 'Kovács Anna');
    type(el.querySelector<HTMLInputElement>('#cb-tel')!, '+36 30 123 4567');
    el.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('sends a valid request and thanks the visitor by name', async () => {
    const { fixture, el, pick } = await setup();
    pick('hitel');
    await fillValid(fixture, el);
    expect(sendCallback).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Kovács Anna', interestLabel: 'Bankszámla, hitel', honeypot: '' }),
    );
    expect(el.querySelector('.done__title')?.textContent).toBe('Köszönöm, Kovács Anna!');

    (el.querySelector('.done__again') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(el.querySelector<HTMLInputElement>('#cb-nev')?.value).toBe('');
  });

  it('keeps the form and shows an error when sending fails', async () => {
    const { fixture, el } = await setup();
    sendCallback.mockRejectedValue(new LeadError('network'));
    await fillValid(fixture, el);
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Nem sikerült elküldeni');
    expect(el.querySelector<HTMLInputElement>('#cb-nev')?.value).toBe('Kovács Anna');
  });
});
