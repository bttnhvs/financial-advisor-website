import { routes } from '../app.routes';
import { ogImageUrl } from './seo-title-strategy';

describe('SEO', () => {
  const indexed = routes.filter((r) => r.title && !r.data?.['noindex']);
  const main = indexed.filter((r) => !['impresszum', 'adatkezeles', 'panaszkezeles', 'sutik', 'kozvetitoi-tajekoztato'].includes(r.path!));

  it('gives every page its own title and description', () => {
    for (const key of [indexed.map((r) => r.title), indexed.map((r) => r.data?.['description'])]) {
      expect(new Set(key).size).toBe(indexed.length);
    }
  });

  it.each(main.map((r) => [r.path || '/', r] as const))('%s fits the search result', (_path, r) => {
    expect((r.title as string).length).toBeLessThanOrEqual(65);
    const description: string = r.data?.['description'];
    expect(description.length).toBeGreaterThanOrEqual(100);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description.toLowerCase()).not.toMatch(/ovb|alkusz|24 órán/);
  });

  it('uses the page photo for sharing, or the common one', () => {
    expect(ogImageUrl()).toBe('https://babarczibalazs.hu/images/og-image.jpg');
    expect(ogImageUrl('images/nincs-ilyen.jpg')).toBe('https://babarczibalazs.hu/images/og-image.jpg');
    expect(ogImageUrl('images/tarsashaz.jpg')).toBe('https://babarczibalazs.hu/images/og-tarsashaz.jpg');
  });
});
