import { TestBed } from '@angular/core/testing';
import { ANALYTICS_CONFIG, Analytics, AnalyticsConfig } from './analytics';

describe('Analytics', () => {
  const track = vi.fn();
  const scripts = () => document.querySelectorAll<HTMLScriptElement>('script[data-website-id]');

  function setup(config: AnalyticsConfig | null): Analytics {
    TestBed.configureTestingModule({ providers: [{ provide: ANALYTICS_CONFIG, useValue: config }] });
    (window as unknown as { umami: unknown }).umami = { track };
    return TestBed.inject(Analytics);
  }

  function click(href: string): void {
    const a = document.createElement('a');
    a.href = href;
    a.addEventListener('click', (e) => e.preventDefault());
    a.append(document.createElement('span'));
    document.body.append(a);
    a.querySelector('span')!.click();
    a.remove();
  }

  afterEach(() => {
    track.mockReset();
    scripts().forEach((s) => s.remove());
    delete (window as unknown as { umami?: unknown }).umami;
  });

  it('loads and sends nothing without a website id', () => {
    const analytics = setup(null);
    analytics.start();
    analytics.track('visszahivas');
    expect(scripts().length).toBe(0);
    expect(track).not.toHaveBeenCalled();
  });

  it('loads the tracker without query strings and counts contact clicks by name only', () => {
    setup({ scriptUrl: 'https://meres.test/script.js', websiteId: 'abc' }).start();
    expect(scripts()[0].dataset).toMatchObject({ websiteId: 'abc', domains: 'babarczibalazs.hu', excludeSearch: 'true' });

    click('tel:+36301234567');
    click('https://wa.me/36301234567');
    click('/kapcsolat');
    expect(track.mock.calls).toEqual([['telefon'], ['whatsapp']]);
  });
});
