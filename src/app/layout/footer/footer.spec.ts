import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LeadService } from '../../core/lead.service';
import { Footer } from './footer';

describe('Footer', () => {
  let subscribe: ReturnType<typeof vi.fn>;

  async function setup() {
    subscribe = vi.fn().mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [
        provideRouter([]),
        { provide: LeadService, useValue: { subscribeNewsletter: subscribe } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(Footer);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('lists the 13 service links and 5 legal links', async () => {
    const { el } = await setup();
    expect(el.querySelectorAll('nav[aria-labelledby="lablec-szolgaltatasok"] a').length).toBe(13);
    expect(el.querySelectorAll('nav[aria-label="Jogi információk"] a').length).toBe(5);
  });

  it('hides the LinkedIn link while no URL is configured', async () => {
    const { el } = await setup();
    const labels = [...el.querySelectorAll('a')].map((a) => a.textContent?.trim());
    expect(labels).not.toContain('LinkedIn');
  });
});
