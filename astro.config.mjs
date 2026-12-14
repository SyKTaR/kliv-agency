// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';
import contact from './api/contact.js';
import booking from './api/booking.js';
import slots from './api/booking/slots.js';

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
    // En tête de pile : sinon la règle `trailingSlash` d’Astro répond 404 à /api/contact.
    return () => { server.middlewares.stack.unshift({ route: '', handle }); };
  },
};

// Site statique. Le formulaire et la réservation passent par les fonctions Vercel
// du dossier api/ (voir api/README.md) : aucun adaptateur n’est nécessaire.
export default defineConfig({
  site: 'https://kliv-agency.fr',
  trailingSlash: 'always',
  integrations: [sitemap()],
  vite: { plugins: [devApi] },
  build: { inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
