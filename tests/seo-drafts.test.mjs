import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { build } from 'astro';
import { CASES, LIST } from '../src/data/cases.ts';
import { LOCAL_PAGES } from '../src/data/locales.ts';
import { SERVICE_PAGES } from '../src/data/services-seo.ts';
import { SITE } from '../src/data/site.ts';

test('Les pages SEO en préparation portent noindex et restent hors sitemap', async (t) => {
  const outDir = await mkdtemp(join(tmpdir(), 'kliv-seo-drafts-'));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  await build({ outDir, logLevel: 'silent' });

  const sitemap = await readFile(join(outDir, 'sitemap-0.xml'), 'utf8');
  const locations = new Set(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), ([, url]) => url));
  const pages = [
    ...SERVICE_PAGES.map(({ slug, draft }) => [`/services/${slug}`, draft]),
    ...LOCAL_PAGES.map(({ slug, draft }) => [`/${slug}`, draft]),
    ...CASES.map(({ slug, draft }) => [`/realisations/${slug}`, draft]),
    ['/realisations', LIST.some(({ c }) => c.draft)],
  ];

  for (const [path, draft] of pages) {
    const html = await readFile(join(outDir, path, 'index.html'), 'utf8');
    assert.equal(/<meta name="robots" content="noindex, follow"\s*\/?>/.test(html), draft, path);
    assert.equal(locations.has(SITE.url + path), !draft, path);
  }
});
