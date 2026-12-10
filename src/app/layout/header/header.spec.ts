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
    expect(el.querySelector('a[href="tel:+36303311106"]')).not.toBeNull();
    expect(el.querySelector('a[href="https://wa.me/36303311106"]')).not.toBeNull();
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
});
