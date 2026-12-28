import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('.menu-toggle')!;
    const menu = el.querySelector<HTMLElement>('#mobil-menu')!;
    return { fixture, el, toggle, menu };
  }

  it('renders the phone and WhatsApp links', async () => {
    const { el } = await setup();
    expect(el.querySelector('a[href="tel:+3630xxxxxxx"]')).not.toBeNull();
    expect(el.querySelector('a[href="https://wa.me/3630xxxxxxx"]')).not.toBeNull();
  });

  it('opens and closes the mobile menu with the toggle', async () => {
    const { fixture, toggle, menu } = await setup();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hidden).toBe(true);

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hidden).toBe(false);

    toggle.click();
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);
  });

  it('closes the menu on Escape and returns focus to the toggle', async () => {
    const { fixture, toggle, menu } = await setup();
    toggle.click();
    await fixture.whenStable();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(toggle);
  });
  it('opens the services dropdown with every service link and closes it on Escape', async () => {
    const { fixture, el } = await setup();
    const button = el.querySelector<HTMLButtonElement>('.dropdown__toggle')!;
    const panel = el.querySelector<HTMLElement>('#szolgaltatasok-menu')!;
    expect(panel.hidden).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('false');

    button.click();
    await fixture.whenStable();
    expect(panel.hidden).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(panel.querySelectorAll('a').length).toBe(13);
    const business = [...panel.querySelectorAll('.dropdown__group:last-child a')].map((a) => a.getAttribute('href'));
    expect(business).toEqual([
      '/vallalati-bankszamla-hitel',
      '/vallalati-biztositas',
      '/csoportos-balesetbiztositas',
      '/biztositasi-szerzodes-audit',
      '/adokedvezmeny-allami-tamogatas',
      '/tarsashaz-biztositas',
    ]);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(panel.hidden).toBe(true);
    // (A fókusz visszakerül a gombra – a tesztkörnyezet keskeny nézetében az asztali menü rejtett, ezért ezt böngészőben ellenőriztük.)
  });

  it('closes the services dropdown on a click outside', async () => {
    const { fixture, el } = await setup();
    el.querySelector<HTMLButtonElement>('.dropdown__toggle')!.click();
    await fixture.whenStable();
    document.body.click();
    await fixture.whenStable();
    expect(el.querySelector<HTMLElement>('#szolgaltatasok-menu')!.hidden).toBe(true);
  });

  it('expands the services list inside the mobile menu', async () => {
    const { fixture, el } = await setup();
    const sub = el.querySelector<HTMLElement>('#mobil-szolgaltatasok')!;
    expect(sub.hidden).toBe(true);
    el.querySelector<HTMLButtonElement>('.mobile-menu__toggle')!.click();
    await fixture.whenStable();
    expect(sub.hidden).toBe(false);
    expect(sub.querySelectorAll('a').length).toBe(13);
  });
});
