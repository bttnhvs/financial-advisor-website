import { TestBed } from '@angular/core/testing';
import { LEGAL_PAGES } from '../../core/site';
import { LegalPage } from './legal-page';
import { LEGAL_CONTENT } from './legal.content';

describe('LegalPage', () => {
  it('has content for every legal route', () => {
    for (const p of LEGAL_PAGES) expect(LEGAL_CONTENT[p.path]?.sections.length).toBeGreaterThan(0);
  });

  it('renders the impresszum cards with linked contact rows', async () => {
    await TestBed.configureTestingModule({ imports: [LegalPage] }).compileComponents();
    const fixture = TestBed.createComponent(LegalPage);
    fixture.componentRef.setInput('slug', 'impresszum');
    fixture.componentRef.setInput('heading', 'Impresszum');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('Impresszum');
    expect([...el.querySelectorAll('h2')].map((h) => h.textContent)).toEqual([
      'A szolgáltató adatai',
      'Biztosításközvetítői adatok',
      'Tárhelyszolgáltató',
      'Szerzői jogok',
    ]);
    expect(el.querySelector('a[href="tel:+3630xxxxxxx"]')).not.toBeNull();
    expect(el.querySelector('a[href="https://apps.mnb.hu/regiszter"]')?.getAttribute('rel')).toBe('noopener');
  });
});
