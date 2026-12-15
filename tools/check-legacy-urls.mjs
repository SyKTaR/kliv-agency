import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve, basename, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { getTransformedRoutes } from '@vercel/routing-utils';
import next from '../vercel.json' with { type: 'json' };
import legacySnapshot from '../tests/fixtures/main-routes.json' with { type: 'json' };
import { htmlPage, readHead } from './llms.mjs';
import { SITE } from '../src/data/site.ts';

export async function readMainRoutes(root) {
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim();
  const { rewrites, redirects } = JSON.parse(await readFile(resolve(root, 'vercel.json'), 'utf8'));
  return {
    revision: git('rev-parse', 'HEAD'),
    rewrites,
    redirects,
    pages: git('ls-files', 'src/pages/*.html').split('\n').map((file) => file.slice('src'.length)),
  };
}

function expand(rules, paramTargets) {
  return rules.flatMap(({ source, destination }) =>
    source.includes(':slug')
      ? paramTargets.map((file) => basename(file, '.html')).map((slug) => ({
          source: source.replace(':slug', slug),
          destination: destination.replace(':slug', slug),
        }))
      : [{ source, destination }],
  );
}

function publishedPaths(legacy) {
  const legacyPaths = new Set(legacy.pages);
  const expanded = legacy.rewrites.flatMap((rule) => {
    const directory = rule.destination.split(':slug')[0];
    const files = legacy.pages.filter((file) => file.startsWith(directory));
    return expand([rule], files);
  });
  const clean = new Map();
  const aliases = new Set();
  for (const { source, destination } of expanded) {
    assert.ok(legacyPaths.has(destination), `Page source manquante : ${destination}`);
    if (clean.has(destination)) aliases.add(source);
    else clean.set(destination, source);
  }
  for (const rule of legacy.redirects) {
    const directory = rule.source.split(':slug')[0];
    const files = legacy.pages.filter((file) => file.startsWith(directory));
    for (const { source } of expand([rule], files)) aliases.add(source);
  }
  return { clean: [...clean.values()].sort(), aliases: [...aliases].sort() };
}

const compiled = getTransformedRoutes(next);
assert.equal(compiled.error, null);
const redirects = compiled.routes.filter((route) => route.headers?.Location && route.status)
  .map(({ src, status, headers }) => ({ pattern: new RegExp(src), status, location: headers.Location }));
const match = (path) => redirects.find(({ pattern }) => pattern.test(path));

export async function checkLegacyUrls(outDir, { legacy = legacySnapshot, origin } = {}) {
  const { clean, aliases } = publishedPaths(legacy);
  assert.equal(clean.length, 16, 'La liste des pages publiées a changé');
  const results = [];
  for (const source of [...clean, ...aliases]) {
    const redirect = match(source);
    const destination = redirect ? source.replace(redirect.pattern, redirect.location) : source;
    assert.ok(destination.startsWith('/') && !destination.startsWith('//'), `Destination externe : ${source}`);
    const url = new URL(destination, SITE.url);
    assert.ok(!match(url.pathname), `Chaîne de redirections : ${source} → ${destination}`);
    const html = await htmlPage(url.pathname, outDir);
    assert.equal(readHead(html).canonical, `${SITE.url}${url.pathname}`, `Canonical de ${destination}`);
    if (url.hash) assert.ok(html.includes(`id="${url.hash.slice(1)}"`), `Ancre manquante : ${destination}`);
    if (origin) {
      const http = await fetch(new URL(url.pathname, origin), { redirect: 'manual' });
      await http.body?.cancel();
      assert.equal(http.status, 200, `HTTP ${destination}`);
    }
    const status = redirect?.status ?? 200;
    assert.ok(status === 200 || status === 301, `Statut ${status} pour ${source}`);
    results.push({ source, status, destination, group: clean.includes(source) ? 'Page publiée' : 'Alias' });
  }
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [main, origin] = process.argv.slice(2);
  const legacy = main ? await readMainRoutes(main) : legacySnapshot;
  console.log(`Inventaire de main ${legacy.revision}`);
  const result = await checkLegacyUrls(pathToFileURL(resolve('dist') + sep), { legacy, origin });
  console.log('| Adresse source | Statut | Destination directe | Groupe |');
  console.log('| --- | --- | --- | --- |');
  for (const { source, status, destination, group } of result) {
    console.log(`| \`${source}\` | ${status} | \`${destination}\` (200) | ${group} |`);
  }
}
