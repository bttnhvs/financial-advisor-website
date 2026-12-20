import { Routes } from '@angular/router';
import { LEGAL_PAGES, SERVICES, SITE_NAME, TITLE_SUFFIX } from './core/site';
import { HERO } from './pages/home/home.content';
import { SERVICE_CONTENT } from './pages/service/service.content';
import { BLOG_POSTS } from './pages/blog/blog.content';

const leadOf = (slug: string) => SERVICE_CONTENT.find((c) => c.slug === slug)?.lead ?? '';

export const routes: Routes = [
  {
    path: '',
    title: `${SITE_NAME} – pénzügyi tanácsadó, Szeged`,
    data: { description: HERO.lead },
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  // Szolgáltatásoldalak – mind ugyanazt az adatvezérelt sablont használják.
  ...SERVICES.map((s) => ({
    path: s.path,
    // A dizájn fülcímei a lábléc-feliratokat használják (pl. „Hitelek”, „Nyugdíjcélú megoldások”).
    title: `${s.footerLabel} – ${TITLE_SUFFIX}`,
    data: { slug: s.path, description: leadOf(s.path) },
    loadComponent: () => import('./pages/service/service-page').then((m) => m.ServicePage),
  })),
  {
    path: 'rolam',
    title: `Rólam – ${TITLE_SUFFIX}`,
    data: {
      description:
        'Babarczi Balázs szegedi pénzügyi tanácsadó: biztosítások, megtakarítások és hitelek – több szolgáltató ajánlatát hasonlítom össze, érthetően.',
    },
    loadComponent: () => import('./pages/about/about').then((m) => m.AboutPage),
  },
  {
    path: 'kapcsolat',
    title: `Kapcsolat – ${TITLE_SUFFIX}`,
    data: {
      description: 'Kérjen ingyenes konzultációt: írja meg, mi érdekli – visszahívom, és együtt megtaláljuk a legjobb megoldást.',
    },
    loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage),
  },
  {
    path: 'blog',
    title: `Blog – ${TITLE_SUFFIX}`,
    data: {
      description:
        'Rövid, érthető írások biztosításról, megtakarításról, nyugdíjpénztárról és határidőkről – Babarczi Balázs pénzügyi tanácsadó blogja.',
    },
    loadComponent: () => import('./pages/blog/blog-list').then((m) => m.BlogListPage),
  },
  // Bejegyzésenként külön útvonal, hogy paraméter nélkül előrenderelhető legyen.
  ...BLOG_POSTS.map((post) => ({
    path: `blog/${post.slug}`,
    title: `${post.title} – ${TITLE_SUFFIX}`,
    data: { slug: post.slug, description: post.excerpt },
    loadComponent: () => import('./pages/blog/blog-post').then((m) => m.BlogPostPage),
  })),
  ...LEGAL_PAGES.map((l) => ({
    path: l.path,
    title: `${l.title} – ${TITLE_SUFFIX}`,
    data: { slug: l.path, heading: l.title, description: `${l.title} – ${SITE_NAME} pénzügyi tanácsadó, Szeged.` },
    loadComponent: () => import('./pages/legal/legal-page').then((m) => m.LegalPage),
  })),
  // A levelekben lévő linkek oldalai – nem kerülnek a keresőbe és a sitemapbe.
  ...(['megerosites', 'leiratkozas'] as const).map((path) => ({
    path,
    title: `${path === 'megerosites' ? 'Feliratkozás megerősítése' : 'Leiratkozás'} – ${TITLE_SUFFIX}`,
    data: { mode: path === 'megerosites' ? 'confirm' : 'unsubscribe', noindex: true, description: '' },
    loadComponent: () => import('./pages/subscription/subscription-action').then((m) => m.SubscriptionActionPage),
  })),
  { path: '**', redirectTo: '' },
];
