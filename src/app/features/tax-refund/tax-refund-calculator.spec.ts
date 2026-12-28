import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TaxRefundCalculator } from './tax-refund-calculator';
import { RULES } from '../../core/rules';
import { yearWithInessive } from '../../core/format';

const nb = (s: string | null | undefined) => (s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

describe('TaxRefundCalculator', () => {
  async function render() {
    await TestBed.configureTestingModule({ imports: [TaxRefundCalculator], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(TaxRefundCalculator);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('shows the design defaults for 10 000 Ft a month', async () => {
    const { el } = await render();
    expect(nb(el.querySelector<HTMLInputElement>('#havi-befizetes')?.value)).toBe('10 000');
    const values = [...el.querySelectorAll('.stat strong')].map((s) => nb(s.textContent));
    expect(values).toEqual(['120 000 Ft', '24 000 Ft', '240 000 Ft']);
    expect(nb(el.querySelector('.cap__text')?.textContent)).toBe(
      'A keret 16%-át használja ki. Havi 52 500 Ft-tal többel a teljes 150 000 Ft-ot visszakaphatná.',
    );
    expect(el.querySelector('[aria-pressed="true"]')?.textContent).toContain('10');
    expect(el.textContent).toContain(`a ${yearWithInessive(RULES.validForYear)} érvényes szabályok szerint`);
  });

  it('updates from a preset and explains the cap above the maximum', async () => {
    const { fixture, el } = await render();
    const max = [...el.querySelectorAll<HTMLButtonElement>('.preset')].find((b) => b.textContent?.includes('Maximum'))!;
    max.click();
    await fixture.whenStable();
    expect(nb(el.querySelector('.cap__text')?.textContent)).toBe('Kihasználja a teljes, évi 150 000 Ft-os keretet.');

    const slider = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    slider.value = '80000';
    slider.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(nb(el.querySelector('.cap__text')?.textContent)).toContain('A havi 62 500 Ft feletti rész után már nem jár visszatérítés.');
    expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
  });

  it('accepts an exact amount typed into the number field', async () => {
    const { fixture, el } = await render();
    const field = el.querySelector<HTMLInputElement>('#havi-befizetes')!;
    field.value = '37 250';
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const values = [...el.querySelectorAll('.stat strong')].map((s) => nb(s.textContent));
    expect(values).toEqual(['447 000 Ft', '89 400 Ft', '894 000 Ft']);

    field.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(nb(field.value)).toBe('37 250');
  });

  it('explains the calculation with the current numbers', async () => {
    const { el } = await render();
    const text = nb(el.querySelector('details.behind')?.textContent);
    expect(text).toContain('Mi van a számok mögött?');
    expect(text).toContain('10 000 Ft × 12 = 120 000 Ft');
    expect(text).toContain('120 000 Ft × 20% = 24 000 Ft');
    expect(text).toContain('Szja tv.');
  });

  it('links to the contact form with the pension interest preselected', async () => {
    const { el } = await render();
    expect(el.querySelector('a.cta')?.getAttribute('href')).toBe('/kapcsolat?erdeklodes=nyugdij');
  });
});
