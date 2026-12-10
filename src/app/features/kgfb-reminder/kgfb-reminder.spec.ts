import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { formatDateHu } from '../../core/format';
import { calcKgfbDates } from './kgfb.calc';
import { LeadService } from '../../core/lead.service';
import { TURNSTILE_SITE_KEY } from '../../shared/turnstile/turnstile';
import { KgfbReminder } from './kgfb-reminder';

describe('KgfbReminder', () => {
  let subscribe: ReturnType<typeof vi.fn>;

  async function render() {
    subscribe = vi.fn().mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [KgfbReminder],
      providers: [
        provideRouter([]),
        { provide: LeadService, useValue: { subscribe } },
        { provide: TURNSTILE_SITE_KEY, useValue: null },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(KgfbReminder);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const type = async (selector: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    return { fixture, el, type };
  }

  it('shows placeholders until a start date is given', async () => {
    const { el } = await render();
    expect([...el.querySelectorAll('.stat strong')].map((s) => s.textContent?.trim())).toEqual(['–', '–', '–']);
    expect(el.querySelector('.submit')?.textContent?.trim()).toBe('Kérem az emlékeztetőt');
  });

  it('computes the dates from the entered start date', async () => {
    const { el, type } = await render();
    await type('#kgfb-kezdet', '2020-03-14');
    const expected = calcKgfbDates(new Date(2020, 2, 14), new Date());
    const values = [...el.querySelectorAll('.stat strong')].map((s) => s.textContent?.trim());
    expect(values).toEqual([formatDateHu(expected.anniversary), formatDateHu(expected.deadline), `${expected.daysLeft} nap`]);
    expect(el.querySelector('.submit')?.textContent).toContain(formatDateHu(expected.remindOn));
  });

  it('validates the form and shows the confirmation after a valid submit', async () => {
    const { fixture, el, type } = await render();
    el.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('.error').length).toBe(4);
    expect(subscribe).not.toHaveBeenCalled();
    expect(el.querySelector('.success')).toBeNull();

    await type('#kgfb-kezdet', '2020-03-14');
    await type('#kgfb-nev', 'Kovács Anna');
    await type('#kgfb-email', 'anna@pelda.hu');
    el.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();

    expect(subscribe).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'kgfb',
        email: 'anna@pelda.hu',
        name: 'Kovács Anna',
        kgfb: expect.objectContaining({ start: '2020-03-14' }),
      }),
    );
    expect(el.querySelector('.success')?.textContent).toContain('Beállítva!');
    expect(el.querySelector('#kgfb-nev')).toBeNull();
  });
});
