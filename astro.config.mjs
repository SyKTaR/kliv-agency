// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Site statique par défaut. Pour ajouter un backend (formulaire, réservation réelle,
// base de données), il suffit d'ajouter un adaptateur (Cloudflare, Vercel, Node…)
// et de passer les pages concernées en rendu serveur.
export default defineConfig({
  site: 'https://kliv-agency.fr',
  trailingSlash: 'always',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
