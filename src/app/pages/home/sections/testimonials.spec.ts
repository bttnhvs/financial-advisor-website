import { Testimonial } from '../home.content';
import { visibleTestimonials } from './testimonials';

const t = (name: string, sample: boolean): Testimonial => ({ quote: 'q', name, initials: 'XX', meta: 'm', sample });

describe('visibleTestimonials', () => {
  const all = [t('Minta', true), t('Valódi', false)];

  it('never shows sample testimonials in production', () => {
    expect(visibleTestimonials(all, false).map((x) => x.name)).toEqual(['Valódi']);
    expect(visibleTestimonials([t('Minta', true)], false)).toEqual([]);
  });

  it('shows samples in dev mode for layout work', () => {
    expect(visibleTestimonials(all, true).length).toBe(2);
  });
});
