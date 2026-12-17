import assert from 'node:assert/strict';
import { glob, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import test, { after, before } from 'node:test';
import { build } from 'astro';
import { parse } from 'parse5';
import { CASES, LIST } from '../src/data/cases.ts';
import { LOCAL_PAGES } from '../src/data/locales.ts';
import { SERVICE_PAGES } from '../src/data/services-seo.ts';
import { SITE } from '../src/data/site.ts';
import { checkLegacyUrls, readMainRoutes } from '../tools/check-legacy-urls.mjs';
import { htmlPage, readHead } from '../tools/llms.mjs';
import guides from '../src/data/guides.json' with { type: 'json' };

let outDir;
let outUrl;
let sitemap;
const publishedPaths = [
  '/services/site-web', '/services/refonte-site-web', '/services/identite-marque',
  '/services/outil-metier', '/services/crm-dashboard',
  '/agence-web-roissy-en-brie', '/agence-web-seine-et-marne',
];
const draftPaths = ['/services/agents-ia', '/agence-web-pontault-combault', '/realisations', '/realisations/exemple'];
before(async () => {
  outDir = await mkdtemp(join(tmpdir(), 'kliv-seo-'));
  outUrl = pathToFileURL(outDir + sep);
  await build({ outDir, logLevel: 'silent' });
  sitemap = await readFile(join(outDir, 'sitemap-0.xml'), 'utf8');
});
after(async () => {
  if (outDir) await rm(outDir, { recursive: true, force: true });
});

test('Les pages SEO en préparation portent noindex et restent hors sitemap', async () => {
  const locations = new Set(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), ([, url]) => url));
  const pages = new Map([
    ...SERVICE_PAGES.map(({ slug, draft }) => [`/services/${slug}`, draft]),
    ...LOCAL_PAGES.map(({ slug, draft }) => [`/${slug}`, draft]),
    ...CASES.map(({ slug, draft }) => [`/realisations/${slug}`, draft]),
    ['/realisations', LIST.some(({ c }) => c.draft)],
    ...publishedPaths.map((path) => [path, false]),
    ...draftPaths.map((path) => [path, true]),
  ]);

  for (const [path, draft] of pages) {
    const html = await readFile(join(outDir, path, 'index.html'), 'utf8');
    assert.equal(/<meta name="robots" content="noindex, follow"\s*\/?>/.test(html), draft, path);
    assert.equal(locations.has(SITE.url + path), !draft, path);
  }
});

function documentText(node) {
  if (['script', 'style', 'template'].includes(node.nodeName)) return '';
  if (node.nodeName === '#text') return node.value;
  return node.childNodes?.map(documentText).join('') ?? '';
}

test('Le HTML des pages indexables ne contient aucun crochet de remplissage', async () => {
  const violations = [];
  for await (const file of glob('**/*.html', { cwd: outDir })) {
    const html = await readFile(join(outDir, file), 'utf8');
    if (readHead(html).noindex) continue;
    for (const [placeholder, content] of documentText(parse(html)).matchAll(/\[([^\[\]]+)\]/gu)) {
      if (content.trim()) violations.push(`${file} — ${placeholder}`);
    }
  }
  assert.deepEqual(violations, [], 'Crochets de remplissage dans le texte du build');
});

test('Les 16 adresses de main et leurs alias aboutissent directement à une page construite', async () => {
  const legacy = process.env.KLIV_MAIN_SOURCE ? await readMainRoutes(process.env.KLIV_MAIN_SOURCE) : undefined;
  const results = await checkLegacyUrls(outUrl, { legacy });
  assert.equal(results.filter(({ group }) => group === 'Page publiée').length, 16);
});

test('Le sitemap date les reprises et llms.txt réutilise les métadonnées des seules pages indexables', async () => {
  const newPaths = ['/a-propos', '/services/accompagnement', '/journal', ...guides.map(({ slug }) => `/journal/${slug}`)];
  const locations = new Map(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?/g), ([, url, date]) => [url, date]));
  assert.equal(locations.size, 20);
  for (const path of publishedPaths) {
    assert.match(locations.get(SITE.url + path), /^2026-12-17T/, path);
  }
  for (const path of newPaths) {
    assert.ok(/^\d{4}-\d{2}-\d{2}T/.test(locations.get(SITE.url + path)), path);
    const { canonical, noindex } = readHead(await htmlPage(path, outUrl));
    assert.equal(canonical, SITE.url + path);
    assert.equal(noindex, false);
  }
  const llms = await readFile(join(outDir, 'llms.txt'), 'utf8');
  const entries = Array.from(llms.matchAll(/^- \[.*\]\((https:\/\/[^)]+)\): (.+)$/gm), ([, url, description]) => [url, description]);
  assert.deepEqual(entries.map(([url]) => url).sort(), [...locations.keys()].sort());
  for (const [url, description] of entries) {
    const head = readHead(await htmlPage(new URL(url).pathname, outUrl));
    assert.equal(head.description, description, url);
    assert.equal(head.noindex, false, url);
  }
});
