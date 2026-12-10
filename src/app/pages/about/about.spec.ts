import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AboutPage } from './about';

describe('AboutPage', () => {
  it('has a single h1 and no link back to itself', async () => {
    await TestBed.configureTestingModule({ imports: [AboutPage], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(AboutPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.querySelector('h1')?.textContent).toContain('Babarczi Balázs vagyok');
    expect(el.textContent).not.toContain('Bővebben rólam');
    expect(el.textContent).toContain('Így dolgozom');
    expect(el.textContent).toContain('Így dolgozunk együtt');
    expect(el.textContent).toContain('Beszéljük át személyesen');
  });
});
