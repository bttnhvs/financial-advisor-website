import { routes } from '../../app.routes';
import { MAIN_NAV } from '../../core/site';
import { BLOG_POSTS } from './blog.content';

describe('BLOG_POSTS', () => {
  it('has unique slugs, newest first, and a route for each post', () => {
    const slugs = BLOG_POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const dates = BLOG_POSTS.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    const paths = routes.map((r) => r.path);
    expect(paths).toContain('blog');
    for (const slug of slugs) expect(paths).toContain(`blog/${slug}`);
  });

  it('is linked from the header', () => {
    expect(MAIN_NAV.map((n) => n.link)).toContain('/blog');
  });

  it('follows the content rules (CLAUDE.md)', () => {
    const text = JSON.stringify(BLOG_POSTS).toLowerCase();
    for (const banned of ['ovb', 'alkusz', 'független', 'garantáltan olcsóbb', '24 órán belül']) {
      expect(text).not.toContain(banned);
    }
    expect(text).not.toMatch(/\d+ év (tapasztalat|óta)/);
  });
});
