import { DOCUMENT } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { blogPostingJsonLd, faqJsonLd, useStructuredData } from './structured-data';

describe('structured data', () => {
  it('leaves out questions that still wait for an answer', () => {
    const data = faqJsonLd([
      { q: 'Kész?', a: 'Igen.' },
      { q: 'Hiányzik?', a: '[Balázs adja meg.]' },
    ]);
    expect(JSON.stringify(data)).toContain('Kész?');
    expect(JSON.stringify(data)).not.toContain('Hiányzik?');
    expect(faqJsonLd([{ q: 'Hiányzik?', a: '[Balázs adja meg.]' }])).toBeNull();
  });

  it('describes a blog post with absolute urls', () => {
    const data = blogPostingJsonLd({ slug: 'a', title: 'T', excerpt: 'E', date: '2026-12-15', category: 'K', imagePath: '/images/a-1200.webp' });
    expect(data['url']).toBe('https://babarczibalazs.hu/blog/a');
    expect(data['image']).toBe('https://babarczibalazs.hu/images/a-1200.webp');
  });

  it('follows the page and disappears with it', async () => {
    const q = signal('Első?');
    @Component({ selector: 'app-ld-test', template: '' })
    class Host {
      constructor() {
        useStructuredData('proba', () => faqJsonLd([{ q: q(), a: '</script>' }]));
      }
    }
    const fixture = TestBed.createComponent(Host);
    const head = TestBed.inject(DOCUMENT).head;
    const blocks = () => head.querySelectorAll('script[data-ld="proba"]');
    await fixture.whenStable();
    q.set('Második?');
    await fixture.whenStable();
    expect(blocks()).toHaveLength(1);
    expect(blocks()[0].textContent).toContain('Második?');
    expect(blocks()[0].textContent).not.toContain('</script>');
    fixture.destroy();
    expect(blocks()).toHaveLength(0);
  });
});
