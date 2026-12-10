import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactPage } from './contact';

describe('ContactPage', () => {
  it('renders the form, the first-meeting steps and the FAQ under one h1', async () => {
    await TestBed.configureTestingModule({ imports: [ContactPage], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(ContactPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.querySelector('h1')?.textContent).toContain('Kérjen ingyenes konzultációt');
    expect(el.querySelector('form')).not.toBeNull();
    expect(el.querySelectorAll('#elso-beszelgetes .step').length).toBe(4);
    expect(el.querySelectorAll('#gyik details').length).toBe(6);
  });
});
