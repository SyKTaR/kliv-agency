// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';
import contact from './api/contact.js';
import booking from './api/booking.js';
import slots from './api/booking/slots.js';
import articleDates from './src/data/article-dates.json' with { type: 'json' };
import { SERVICE_PAGES } from './src/data/services-seo.ts';
import { LOCAL_PAGES } from './src/data/locales.ts';
import { CASES, LIST } from './src/data/cases.ts';
import about from './src/data/about.json' with { type: 'json' };
import { SITE } from './src/data/site.ts';
import { llms } from './tools/llms.mjs';

const excludedPaths = new Set([
  '/404', '/404.html',
  ...SERVICE_PAGES.filter((page) => page.draft).map(({ slug }) => `/services/${slug}`),
  ...LOCAL_PAGES.filter((page) => page.draft).map(({ slug }) => `/${slug}`),
  ...CASES.filter((page) => page.draft).map(({ slug }) => `/realisations/${slug}`),
  ...(LIST.some(({ c }) => c.draft) ? ['/realisations'] : []),
]);

const isIndexable = (pathname) => !excludedPaths.has(pathname.replace(/\/$/, ''));

// Dates des derniers changements de contenu présents dans Git.
const lastModified = new Map([
  ['/', '2026-12-14'],
  ['/journal', '2026-12-14'],
  ['/mentions-legales', '2026-12-14'],
  ['/confidentialite', '2026-12-14'],
  ['/cookies', '2026-12-14'],
  ['/a-propos', about.dateModified],
  ...SERVICE_PAGES.filter((page) => page.dateModified).map(({ slug, dateModified }) => [`/services/${slug}`, dateModified]),
  ...LOCAL_PAGES.filter((page) => page.dateModified).map(({ slug, dateModified }) => [`/${slug}`, dateModified]),
  ...Object.entries(articleDates).map(([slug, dates]) => [`/journal/${slug}`, dates.dateModified]),
]);

// En local, `astro dev` répond sur /api/… avec les mêmes fonctions que Vercel.
const apiRoutes = { '/api/contact': contact, '/api/booking': booking, '/api/booking/slots': slots };
const devApi = {
  name: 'kliv-dev-api',
  enforce: 'post',
  configureServer(server) {
    // Seules les variables NOTION_* sont reprises du fichier d’environnement local, s’il existe.
    Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), 'NOTION_'));
    const handle = (req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://localhost');
      const handler = apiRoutes[url.pathname.replace(/\/$/, '')];
      if (!handler) return next();
      const response = Object.assign(res, {
        status(code) { res.statusCode = code; return response; },
        json(value) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(value)); },
      });
      const chunks = [];
      let size = 0;
      req.on('data', (chunk) => { size += chunk.length; if (size <= 100_000) chunks.push(chunk); });
      req.on('end', () => {
        let body = null;
        try { if (size <= 100_000) body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* 400 */ }
        handler({ method: req.method, body, query: Object.fromEntries(url.searchParams) }, response).catch(next);
      });
    };
    // Priorité aux fonctions API sur le routage des pages Astro.
    return () => { server.middlewares.stack.unshift({ route: '', handle }); };
  },
};

// Site statique. Le formulaire et la réservation passent par les fonctions Vercel
// du dossier api/ (voir api/README.md) : aucun adaptateur n’est nécessaire.
export default defineConfig({
  site: SITE.url,
  trailingSlash: 'never',
  integrations: [sitemap({
    filter: (url) => isIndexable(new URL(url).pathname),
    serialize: (item) => ({ ...item, lastmod: lastModified.get(new URL(item.url).pathname) }),
  }), llms(SITE, isIndexable)],
  vite: { plugins: [devApi] },
  build: { inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
