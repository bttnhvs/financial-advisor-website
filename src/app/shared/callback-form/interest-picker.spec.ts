import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { InterestPicker } from './interest-picker';

@Component({
  imports: [InterestPicker],
  template: `<label id="cimke" for="mezo">Terület</label>
    <app-interest-picker inputId="mezo" labelId="cimke" [(value)]="value" />
    <button id="kint">kint</button>`,
})
class Host {
  readonly value = signal<string | null>(null);
}

describe('InterestPicker', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('#mezo')!;
    const panel = el.querySelector<HTMLElement>('[role=listbox]')!;
    const key = async (k: string) => {
      toggle.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
      await fixture.whenStable();
    };
    return { fixture, el, toggle, panel, key, host: fixture.componentInstance };
  }

  it('is a labelled, collapsed combobox with a placeholder', async () => {
    const { toggle, panel } = await setup();
    expect(toggle.getAttribute('role')).toBe('combobox');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-labelledby')).toBe('cimke mezo');
    expect(toggle.textContent?.trim()).toBe('Válasszon területet (nem kötelező)');
    expect(panel.hidden).toBe(true);
  });

  it('shows the options in the header-style columns', async () => {
    const { fixture, toggle, el } = await setup();
    toggle.click();
    await fixture.whenStable();
    const headings = [...el.querySelectorAll('.picker__heading')].map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Magánszemélyeknek', 'Vállalkozásoknak', 'Egyéb']);
    expect(el.querySelectorAll('[role=option]').length).toBe(13);
  });

  it('selects with the mouse and closes', async () => {
    const { fixture, toggle, el, host } = await setup();
    toggle.click();
    await fixture.whenStable();
    el.querySelector<HTMLElement>('[role=option][id$="-hitel"]')!.click();
    await fixture.whenStable();
    expect(host.value()).toBe('hitel');
    expect(toggle.textContent?.trim()).toBe('Bankszámla, hitel');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('works with the keyboard: arrows, Enter, Escape, End', async () => {
    const { toggle, key, host } = await setup();
    await key('ArrowDown');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-activedescendant')).toBe('terulet-lista-lakas');

    await key('ArrowDown');
    expect(toggle.getAttribute('aria-activedescendant')).toBe('terulet-lista-auto');
    await key('Enter');
    expect(host.value()).toBe('auto');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    await key('End');
    expect(toggle.getAttribute('aria-activedescendant')).toBe('terulet-lista-egyeb');
    await key('Escape');
    expect(host.value()).toBe('auto');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('jumps to an option by its first letter', async () => {
    const { key, host } = await setup();
    await key('t');
    expect(host.value()).toBe('tarsashaz');
  });

  it('closes when clicking outside', async () => {
    const { fixture, toggle, el } = await setup();
    toggle.click();
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('#kint')!.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});
