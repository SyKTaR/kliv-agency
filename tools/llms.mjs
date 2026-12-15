import { readFile, writeFile } from 'node:fs/promises';
import { parse } from 'parse5';

export function htmlPage(pathname, outDir) {
  const relativePath = pathname === '/' ? 'index.html' : `${pathname.slice(1)}/index.html`;
  return readFile(new URL(relativePath, outDir), 'utf8');
}

export function readHead(html) {
  const doc = parse(html.slice(0, html.indexOf('</head>') + '</head>'.length));
  const head = doc.childNodes.find(({ nodeName }) => nodeName === 'html').childNodes.find(({ nodeName }) => nodeName === 'head');
  const attr = (node, name) => node?.attrs.find((a) => a.name === name)?.value;
  const meta = (name) => attr(head.childNodes.find((node) => node.nodeName === 'meta' && attr(node, 'name') === name), 'content');
  return {
    title: head.childNodes.find(({ nodeName }) => nodeName === 'title')?.childNodes[0]?.value,
    description: meta('description'),
    noindex: /\bnoindex\b/i.test(meta('robots') ?? ''),
    canonical: attr(head.childNodes.find((node) => node.nodeName === 'link' && attr(node, 'rel') === 'canonical'), 'href'),
  };
}

const groups = {
  Services: (path) => path.startsWith('/services/'),
  Agence: (path) => !/^\/(?:services\/|journal(?:\/|$)|mentions-legales$|confidentialite$|cookies$)/.test(path),
  Journal: (path) => path === '/journal' || path.startsWith('/journal/'),
  'Pages légales': (path) => ['/mentions-legales', '/confidentialite', '/cookies'].includes(path),
};
const escapeLabel = (label) => label.replace(/[\\[\]]/g, '\\$&');
const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

export function llms(site, isIndexable) {
  let config;
  return {
    name: 'kliv-llms',
    hooks: {
      'astro:config:done': ({ config: resolved }) => { config = resolved; },
      'astro:build:done': async ({ dir, pages, logger }) => {
        const paths = [...new Set(pages.map(({ pathname }) => `/${pathname.replace(/^\/|\/$/g, '')}`))].sort();
        const entries = [];
        for (const path of paths.filter(isIndexable)) {
          const head = readHead(await htmlPage(path, dir));
          if (head.noindex) continue;
          if (!head.title || !head.description || head.canonical !== `${site.url}${path}`) {
            throw new Error(`Métadonnées incomplètes ou canonical incorrect pour ${path}`);
          }
          entries.push({ ...head, path });
        }
        const lines = [`# ${site.name}`, '', `> ${site.description}`];
        for (const [group, includes] of Object.entries(groups)) {
          lines.push('', `## ${group}`, '');
          lines.push(...entries.filter(({ path }) => includes(path)).map(({ title, canonical, description }) =>
            `- [${escapeLabel(oneLine(title))}](${canonical}): ${oneLine(description)}`));
        }
        const content = lines.join('\n') + '\n';
        await writeFile(new URL('llms.txt', dir), content);
        if (dir.href === new URL('dist/', config.root).href) {
          await writeFile(new URL('llms.txt', config.publicDir), content);
        }
        logger.info(`llms.txt généré pour ${entries.length} pages indexables`);
      },
    },
  };
}
