import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { findInterest } from '../../core/interests';
import { SERVICES } from '../../core/site';
import { ServicePage } from './service-page';
import { SERVICE_CONTENT } from './service.content';

describe('Service content', () => {
  it('has content for exactly the routed service pages', () => {
    expect(SERVICE_CONTENT.map((s) => s.slug).sort()).toEqual(SERVICES.map((s) => s.path).sort());
  });

  it('uses a different photo on every service page', () => {
    const photos = SERVICE_CONTENT.map((s) => s.image.src);
    expect(new Set(photos).size).toBe(photos.length);
  });

  it.each(SERVICE_CONTENT.map((s) => [s.slug, s] as const))('%s follows the template shape', (_slug, s) => {
    // A Bankszámla, hitel oldal két témát fog össze, ezért hosszabb.
    const [audience, watchOut, faq] = s.slug === 'hitel' ? [6, 7, 5] : [4, 5, 3];
    expect(s.audience).toHaveLength(audience);
    expect(s.watchOut).toHaveLength(watchOut);
    expect(s.faq).toHaveLength(faq);
    expect(s.related).toHaveLength(3);
    expect(s.related).not.toContain(s.slug);
    for (const r of s.related) expect(SERVICE_CONTENT.some((x) => x.slug === r)).toBe(true);
    expect(findInterest(s.interestId)).toBeDefined();
    expect(s.image.alt.length).toBeGreaterThan(0);
  });
});

describe('ServicePage', () => {
  async function render(slug: string) {
    await TestBed.configureTestingModule({
      imports: [ServicePage],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(ServicePage);
    fixture.componentRef.setInput('slug', slug);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the page content and shared template texts', async () => {
    const el = await render('lakas-vagyonbiztositas');
    expect(el.querySelector('h1')?.textContent).toBe('Lakás- és vagyonbiztosítás');
    expect(el.querySelector('[aria-current="page"]')?.textContent).toBe('Lakás- és vagyonbiztosítás');
    expect(el.textContent).toContain('Magánszemélyeknek');
    expect(el.querySelectorAll('.audience__card').length).toBe(4);
    expect(el.querySelectorAll('.watch__list li').length).toBe(5);
    expect(el.querySelectorAll('details').length).toBe(3);
    expect(el.querySelectorAll('.step').length).toBe(3);
    expect(el.textContent).toContain('Beszéljük át személyesen');
  });

  it('links the offer buttons to the contact form with the matching interest', async () => {
    const el = await render('vallalkozasoknak');
    const offers = [...el.querySelectorAll<HTMLAnchorElement>('a')].filter((a) => a.textContent?.trim() === 'Kérek ajánlatot');
    expect(offers).toHaveLength(2);
    for (const a of offers) expect(a.getAttribute('href')).toBe('/kapcsolat?erdeklodes=vallalati');
    expect(el.textContent).toContain('Vállalati ügyfeleknek');
  });

  it('links the overview cards to the business topic pages', async () => {
    const el = await render('vallalkozasoknak');
    const topics = SERVICES.filter((s) => s.group === 'business' && !s.overview && s.path !== 'tarsashaz-biztositas');
    expect(topics).toHaveLength(5);
    const links = [...el.querySelectorAll('.offerings__card')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(topics.map((s) => '/' + s.path));
  });

  it('renders related cards with the target page title and link', async () => {
    const el = await render('hitel');
    const links = [...el.querySelectorAll<HTMLAnchorElement>('.related__card')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/lakas-vagyonbiztositas', '/elet-balesetbiztositas', '/megtakaritas']);
  });

  it('renders nothing for an unknown slug', async () => {
    const el = await render('nincs-ilyen');
    expect(el.querySelector('h1')).toBeNull();
  });
});
