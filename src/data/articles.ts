import desk from '../generated/articles-desktop.json';
import mob from '../generated/articles-mobile.json';
import figures from '../generated/figures.json';

export type Fig = { w: number; h: number; html: string };
export const FIGS = figures as Record<string, Fig>;

export type Block =
  | { t: 'p'; x: string }
  | { t: 'h2'; x: string; n?: number }
  | { t: 'quote'; x: string }
  | { t: 'callout'; h: string; x: string }
  | { t: 'list' | 'check'; items: string[] }
  | { t: 'cards'; items: { n: string; h: string; x: string }[] }
  | { t: 'fig'; d: string; m: string; cap: string };

export type Article = {
  slug: string; cat: string; read: string; title: string; lead: string; excerpt: string;
  date: string; dateLabel: string; cover: { d: string; m: string }; mini: string;
  toc: string[]; blocks: Block[]; cta: { title: string; text: string };
};

const META = [
  { slug: 'votre-logo-nest-pas-votre-marque', mini: 'logo', excerpt: 'Une marque, c’est tout ce que vos clients retiennent de vous. Le logo n’en est qu’une petite partie.' },
  { slug: '6-details-qui-font-fuir-vos-visiteurs', mini: 'site', excerpt: 'Ce n’est pas un gros problème qui fait partir vos visiteurs, mais une accumulation de petits détails.' },
  { slug: 'votre-signature-mail-est-une-vitrine', mini: 'signature', excerpt: 'C’est sans doute le support de marque que vous envoyez le plus souvent. Elle mérite qu’on la soigne.' },
];

export const ARTICLES: Article[] = (desk as any[]).map((a, i) => {
  const m = (mob as any[])[i];
  const blocks: Block[] = a.blocks.map((b: any, j: number) => {
    if (b.t === 'fig') return { t: 'fig', d: b.f, m: m.blocks[j].f, cap: b.cap } as Block;
    return b as Block;
  });
  return {
    ...META[i], cat: a.cat, read: a.read, title: a.title, lead: a.lead,
    date: '2026-12-01', dateLabel: 'Décembre 2026',
    cover: { d: a.cover, m: m.cover }, toc: a.toc, blocks, cta: a.cta,
  };
});

export const bySlug = (s: string) => ARTICLES.find(a => a.slug === s)!;
/** identifiant d’ancre stable pour les intertitres */
export const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
