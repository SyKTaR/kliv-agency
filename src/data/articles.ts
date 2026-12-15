import desk from '../generated/articles-desktop.json';
import mob from '../generated/articles-mobile.json';
import figures from '../generated/figures.json';
import dates from './article-dates.json';
import guides from './guides.json';

export type Fig = { w: number; h: number; html: string };
export const FIGS = figures as Record<string, Fig>;

export type Block =
  | { t: 'p'; x: string; html?: string }
  | { t: 'h2'; x: string; n?: number; id?: string }
  | { t: 'h3'; x: string }
  | { t: 'table'; label: string; headers: string[]; rows: string[][]; rowHeaders: boolean }
  | { t: 'faq'; items: { q: string; a: string; html: string }[] }
  | { t: 'quote'; x: string }
  | { t: 'callout'; h: string; x: string }
  | { t: 'list' | 'check'; items: string[]; html?: string[]; ordered?: boolean }
  | { t: 'cards'; items: { n: string; h: string; x: string }[] }
  | { t: 'fig'; d: string; m: string; cap: string };

export type Article = {
  slug: string; cat: string; read?: string; title: string; metaTitle?: string; heroAction?: string; lead: string; excerpt: string; description: string;
  datePublished: string; dateModified: string; dateLabel: string; cover?: { d: string; m: string }; mini: string;
  toc: string[]; tocLabel?: string; tocIds?: string[]; blocks: Block[];
  cta: { title: string; text: string; primaryLabel?: string; secondaryLabel?: string; secondaryHref?: string };
};

const META = [
  { slug: 'votre-logo-nest-pas-votre-marque', mini: 'logo', excerpt: 'Une marque, c’est tout ce que vos clients retiennent de vous. Le logo n’en est qu’une petite partie.',
    description: 'Une marque se construit au-delà du logo. Découvrez ce qui la rend reconnaissable et comment garder une identité cohérente au quotidien.' },
  { slug: '6-details-qui-font-fuir-vos-visiteurs', mini: 'site', excerpt: 'Ce n’est pas un gros problème qui fait partir vos visiteurs, mais une accumulation de petits détails.',
    description: 'Repérez six petits obstacles qui poussent vos visiteurs à quitter votre site web et découvrez comment les corriger pour simplifier leur parcours.' },
  { slug: 'votre-signature-mail-est-une-vitrine', mini: 'signature', excerpt: 'C’est sans doute le support de marque que vous envoyez le plus souvent. Elle mérite qu’on la soigne.',
    description: 'Votre signature mail représente votre marque à chaque envoi. Voyez quelles informations garder pour la rendre lisible, utile et cohérente.' },
] as const;

const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const LANDING_ARTICLES: Article[] = (desk as any[]).map((a, i) => {
  const m = (mob as any[])[i];
  const meta = META[i];
  const articleDates = dates[meta.slug];
  const month = monthFormat.format(new Date(articleDates.datePublished));
  const blocks: Block[] = a.blocks.map((b: any, j: number) => {
    if (b.t === 'fig') return { t: 'fig', d: b.f, m: m.blocks[j].f, cap: b.cap } as Block;
    return b as Block;
  });
  return {
    ...meta, cat: a.cat, read: a.read, title: a.title, lead: a.lead,
    ...articleDates, dateLabel: month[0].toUpperCase() + month.slice(1),
    cover: { d: a.cover, m: m.cover }, toc: a.toc, blocks, cta: a.cta,
  };
});

type DatedSlug = keyof typeof dates;

export const ARTICLES: Article[] = [
  ...LANDING_ARTICLES,
  ...guides.map((guide) => {
    const articleDates = dates[guide.slug as DatedSlug];
    const month = monthFormat.format(new Date(articleDates.datePublished));
    return { ...guide, ...articleDates, dateLabel: month[0].toUpperCase() + month.slice(1), blocks: guide.blocks as Block[] };
  }),
];

export const bySlug = (s: string) => ARTICLES.find(a => a.slug === s)!;
/** identifiant d’ancre stable pour les intertitres */
export const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
