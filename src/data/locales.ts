/* ==========================================================================
   Pages locales (gabarit B) : /agence-web-<lieu>
   Les communes et temps de trajet viennent de Lucas, une par une.
   ========================================================================== */
import { SITE } from './site.ts';

export type LocalPage = {
  slug: string; draft: boolean; place: string; crumb: string;
  metaTitle: string; metaDesc: string; h1: [string, string]; chapo: string; updated: string; dateModified?: string;
  heroCard: { title: string; rows: [string, string][] };
  reperes?: [string, string, string][];
  reasons?: [string, string, string][]; quote?: string;
  projectsIntro?: string;
  communes?: string[]; travel?: string; travelTime?: string;
  address?: string; hours?: string; googleProfile?: string;
  faqTitle: string; faq?: [string, string][];
};

const ADDRESS = 'Roissy-en-Brie (77680)';
const TRAVEL = "Les rendez-vous sur place se font en priorité dans l'Est du département et les communes proches de Roissy-en-Brie. Pour les autres secteurs de Seine-et-Marne et d'Île-de-France, le travail se fait à distance, avec les mêmes étapes et le même interlocuteur. Nous décidons ensemble de ce qui se fait en présentiel.";
const ROISSY_VISIT = "Oui, quand c'est utile au projet. Pour comprendre un poste de travail, un atelier ou un point de vente, un rendez-vous sur place est souvent plus efficace qu'un long échange de messages. Nous décidons ensemble au premier échange de ce qui se fait sur place et de ce qui se fait à distance.";

const communes = (n: number) => Array.from({ length: n }, (_, i) => `[Commune ${i + 1}]`);

export const LOCAL_PAGES: LocalPage[] = [
  {
    slug: 'agence-web-roissy-en-brie', draft: false, place: 'Roissy-en-Brie', crumb: 'Roissy-en-Brie',
    metaTitle: 'Agence web à Roissy-en-Brie (77680)',
    metaDesc: 'Kliv Agency, studio web installé à Roissy-en-Brie : sites, identités de marque et outils métier sur mesure pour les entreprises de la commune et des alentours.',
    h1: ['Agence web à', 'Roissy-en-Brie'],
    chapo: `Kliv Agency est un studio web installé à Roissy-en-Brie (77680). Lucas Dos Santos conçoit des sites, des identités de marque et des outils métier sur mesure pour les entreprises de la commune et des alentours. Un seul interlocuteur, joignable au ${SITE.phone}, et sur place sur rendez-vous.`,
    updated: '17 décembre 2026', dateModified: '2026-12-17',
    heroCard: { title: 'Kliv Agency · Roissy-en-Brie', rows: [['Adresse', ADDRESS], ['Réponse', 'Sous 48 h'], ['Rendez-vous', 'Sur place ou dans vos locaux']] },
    reperes: [['Adresse', '77680', 'Roissy-en-Brie, Seine-et-Marne'], ['Réactivité', '48 h', 'Pour répondre à votre demande'], ['Interlocuteur', '1', 'Seul interlocuteur, du début à la fin']],
    reasons: [['route', 'On se déplace', "Le rendez-vous sur place est utile au démarrage d'un projet d'outil métier, pour un atelier de cadrage ou pour une identité de marque (voir les lieux, les supports, l'environnement)."],
      ['user', 'Un interlocuteur unique', 'Lucas suit votre projet du premier appel à la mise en ligne. Pas de commercial, pas d’intermédiaire.']],
    address: ADDRESS, travel: TRAVEL,
    faqTitle: 'Vos questions, ici',
    faq: [['Pouvez-vous venir dans mes locaux à Roissy-en-Brie ?', ROISSY_VISIT],
      ['Peut-on se rencontrer avant de commencer ?', 'Oui. Le premier échange peut se faire sur place, par téléphone ou en visio, comme vous préférez.'],
      ['Intervenez-vous à Pontault-Combault et ailleurs en Seine-et-Marne ?', 'Oui. On travaille avec des entreprises de toute la Seine-et-Marne, et à distance ailleurs.']],
  },
  {
    slug: 'agence-web-seine-et-marne', draft: false, place: 'Seine-et-Marne', crumb: 'Seine-et-Marne',
    metaTitle: 'Agence web en Seine-et-Marne (77)',
    metaDesc: 'Kliv Agency, studio web basé à Roissy-en-Brie : sites, refontes, identités de marque et outils sur mesure pour les entreprises de Seine-et-Marne.',
    h1: ['Agence web en', 'Seine-et-Marne'],
    chapo: `Kliv Agency est un studio web basé à Roissy-en-Brie, en Seine-et-Marne. Lucas Dos Santos conçoit des sites, des refontes, des identités de marque et des outils métier sur mesure pour les entreprises du département. Un seul interlocuteur, joignable au ${SITE.phone}.`,
    updated: '17 décembre 2026', dateModified: '2026-12-17',
    heroCard: { title: 'Kliv Agency · Seine-et-Marne', rows: [['Adresse', ADDRESS], ['Zone', 'Seine-et-Marne et Île-de-France, à distance ailleurs'], ['Rendez-vous', 'Sur place, dans vos locaux ou en visio']] },
    reperes: [['Département', '77', 'Studio basé à Roissy-en-Brie'], ['Réactivité', '48 h', 'Pour répondre à votre demande'], ['Interlocuteur', '1', 'Seul interlocuteur, du début à la fin']],
    reasons: [['route', 'On vient jusqu’à vous', "Au démarrage, un rendez-vous sur place est proposé quand il apporte quelque chose : voir un poste de travail, un atelier, un point de vente."],
      ['user', 'Un interlocuteur unique', 'Lucas suit votre projet du premier appel à la mise en ligne. Pas de commercial, pas d’intermédiaire.']],
    address: ADDRESS, travel: TRAVEL,
    faqTitle: 'Vos questions, en Seine-et-Marne',
    faq: [['Vous déplacez-vous partout en Seine-et-Marne ?', 'Les rendez-vous sur place se font dans la zone proche.'],
      ['Peut-on se rencontrer avant de commencer ?', 'Oui. Le premier échange peut se faire sur place, par téléphone ou en visio.'],
      ['Faites-vous aussi des refontes de site ?', 'Oui. Une refonte se prépare avec un audit et un plan de redirections pour garder votre référencement.']],
  },
  {
    slug: 'agence-web-pontault-combault', draft: true, place: 'Pontault-Combault', crumb: 'Pontault-Combault',
    metaTitle: 'Agence web à Pontault-Combault',
    metaDesc: 'Kliv Agency, studio web voisin de Pontault-Combault, installé à Roissy-en-Brie : sites, identités de marque et outils métier sur mesure.',
    h1: ['Agence web à', 'Pontault-Combault'],
    chapo: `Kliv Agency est un studio web installé à Roissy-en-Brie, à [x] minutes de Pontault-Combault. Lucas Dos Santos conçoit des sites, des identités de marque et des outils métier sur mesure pour les entreprises de Pontault-Combault et des alentours. Un seul interlocuteur, joignable au ${SITE.phone}.`,
    updated: '[date]',
    heroCard: { title: 'Kliv Agency · à côté de Pontault-Combault', rows: [['Studio', '[Adresse complète], 77680 Roissy-en-Brie'], ['Trajet', '[x] min jusqu’à Pontault-Combault [à confirmer]'], ['Rendez-vous', 'Sur place ou dans vos locaux']] },
    reperes: [['Trajet', '[x] min', 'Depuis le studio de Roissy-en-Brie'], ['Réactivité', '48 h', 'Pour répondre à votre demande'], ['Interlocuteur', '1', 'Seul interlocuteur, du début à la fin']],
    reasons: [['route', 'Un studio voisin', 'Le studio est à Roissy-en-Brie : on vient vous voir à Pontault-Combault. [Conditions à confirmer par Lucas.]'],
      ['user', 'Un interlocuteur unique', 'Lucas suit votre projet du premier appel à la mise en ligne. Pas de commercial, pas d’intermédiaire.'],
      ['shop', 'On connaît le secteur', 'Commerces du centre, artisans, PME des zones d’activité : [exemples, avec l’accord des clients].']],
    quote: '[Citation courte de Lucas, écrite par lui, sur les entreprises de Pontault-Combault.]',
    projectsIntro: 'Des entreprises de Pontault-Combault et des alentours, avec leur accord.',
    communes: communes(8), travelTime: 'Trajet depuis Roissy-en-Brie : [à confirmer par Lucas]',
    faqTitle: 'Vos questions, à Pontault-Combault',
    faq: [['Pouvez-vous venir dans mes locaux à Pontault-Combault ?', 'Oui, sur rendez-vous. Le studio est à Roissy-en-Brie, juste à côté. [Conditions à confirmer par Lucas.]'],
      ['Peut-on se rencontrer avant de commencer ?', 'Oui. Le premier échange peut se faire sur place, par téléphone ou en visio.'],
      ['Quels délais pour un site ou un outil ?', '[Délais indicatifs validés par Lucas.] Chaque page service détaille les étapes et les durées.'],
      ['Travaillez-vous avec des entreprises de Pontault-Combault ?', '[Réponse de Lucas, avec des exemples de clients qui ont donné leur accord.]'],
      ['Intervenez-vous ailleurs en Seine-et-Marne ?', 'Oui. On travaille avec des entreprises de toute la Seine-et-Marne, et à distance ailleurs.']],
  },
];
