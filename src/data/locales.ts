/* ==========================================================================
   Pages locales (gabarit B) : /agence-web-<lieu>
   Les communes et temps de trajet viennent de Lucas, une par une : ne jamais
   générer de liste. Adresse : la même que sur la fiche Google, partout.
   /agence-web-roissy-en-brie est classée 1re sur Google : la remplacer
   seulement une fois ses textes validés.
   ========================================================================== */
import { SITE } from './site.ts';

export type LocalPage = {
  slug: string; draft: boolean; place: string; crumb: string;
  metaTitle: string; metaDesc: string; h1: [string, string]; chapo: string; updated: string;
  heroCard: { title: string; rows: [string, string][] };
  reperes: [string, string, string][];
  reasons: [string, string, string][]; quote: string;
  projectsIntro: string;
  communes: string[]; travel: string;
  faqTitle: string; faq: [string, string][];
};

export const ADDRESS = '[Adresse complète, identique à la fiche Google], 77680 Roissy-en-Brie';
export const HOURS = '[à confirmer]';
export const GOOGLE_PROFILE = '[lien de la fiche Google]';

const communes = (n: number) => Array.from({ length: n }, (_, i) => `[Commune ${i + 1}]`);

export const LOCAL_PAGES: LocalPage[] = [
  {
    slug: 'agence-web-roissy-en-brie', draft: true, place: 'Roissy-en-Brie', crumb: 'Roissy-en-Brie',
    metaTitle: 'Agence web à Roissy-en-Brie (77680)',
    metaDesc: 'Kliv Agency, studio web installé à Roissy-en-Brie : sites, identités de marque et outils métier sur mesure pour les entreprises de la commune et des alentours.',
    h1: ['Agence web à', 'Roissy-en-Brie'],
    chapo: `Kliv Agency est un studio web installé à Roissy-en-Brie (77680). Lucas Dos Santos conçoit des sites, des identités de marque et des outils métier sur mesure pour les entreprises de la commune et des alentours. Un seul interlocuteur, joignable au ${SITE.phone}, et sur place sur rendez-vous.`,
    updated: '[date]',
    heroCard: { title: 'Kliv Agency · Roissy-en-Brie', rows: [['Adresse', '[Adresse complète], 77680 Roissy-en-Brie'], ['Horaires', HOURS], ['Rendez-vous', 'Sur place ou dans vos locaux']] },
    reperes: [['Adresse', '77680', 'Roissy-en-Brie, Seine-et-Marne'], ['Réactivité', '48 h', 'Pour répondre à votre demande'], ['Interlocuteur', '1', 'Seul interlocuteur, du début à la fin']],
    reasons: [['route', 'On se déplace', 'Rendez-vous dans vos locaux à Roissy-en-Brie et aux alentours. [Conditions à confirmer par Lucas.]'],
      ['user', 'Un interlocuteur unique', 'Lucas suit votre projet du premier appel à la mise en ligne. Pas de commercial, pas d’intermédiaire.'],
      ['shop', 'On connaît le tissu local', 'Commerces, artisans, PME des zones d’activité : [exemples de clients du secteur, avec leur accord].']],
    quote: '[Citation courte de Lucas, écrite par lui, sur sa façon de travailler avec les entreprises d’ici.]',
    projectsIntro: 'Des entreprises du secteur, avec leur accord. Chaque fiche montre ce qu’on a fait et ce que ça a changé.',
    communes: communes(8), travel: 'Trajet depuis Roissy-en-Brie : [à confirmer par Lucas]',
    faqTitle: 'Vos questions, ici',
    faq: [['Pouvez-vous venir dans mes locaux à Roissy-en-Brie ?', 'Oui, sur rendez-vous, dans vos locaux à Roissy-en-Brie et dans les communes voisines. [Jours et conditions à confirmer par Lucas.]'],
      ['Peut-on se rencontrer avant de commencer ?', 'Oui. Le premier échange peut se faire sur place, par téléphone ou en visio, comme vous préférez.'],
      ['Quels délais pour un site ou un outil ?', '[Délais indicatifs validés par Lucas.] Chaque page service détaille les étapes et les durées.'],
      ['Travaillez-vous avec des entreprises du secteur ?', '[Réponse de Lucas, avec des exemples de clients qui ont donné leur accord.]'],
      ['Intervenez-vous à Pontault-Combault et ailleurs en Seine-et-Marne ?', 'Oui. On travaille avec des entreprises de toute la Seine-et-Marne, et à distance ailleurs.']],
  },
  {
    slug: 'agence-web-seine-et-marne', draft: true, place: 'Seine-et-Marne', crumb: 'Seine-et-Marne',
    metaTitle: 'Agence web en Seine-et-Marne (77)',
    metaDesc: 'Kliv Agency, studio web basé à Roissy-en-Brie : sites, refontes, identités de marque et outils sur mesure pour les entreprises de Seine-et-Marne.',
    h1: ['Agence web en', 'Seine-et-Marne'],
    chapo: `Kliv Agency est un studio web basé à Roissy-en-Brie, en Seine-et-Marne. Lucas Dos Santos conçoit des sites, des refontes, des identités de marque et des outils métier sur mesure pour les entreprises du département. Un seul interlocuteur, joignable au ${SITE.phone}.`,
    updated: '[date]',
    heroCard: { title: 'Kliv Agency · Seine-et-Marne', rows: [['Studio', '[Adresse complète], 77680 Roissy-en-Brie'], ['Zone', 'Seine-et-Marne et Île-de-France, à distance ailleurs'], ['Rendez-vous', 'Sur place, dans vos locaux ou en visio']] },
    reperes: [['Département', '77', 'Studio basé à Roissy-en-Brie'], ['Réactivité', '48 h', 'Pour répondre à votre demande'], ['Interlocuteur', '1', 'Seul interlocuteur, du début à la fin']],
    reasons: [['route', 'On vient jusqu’à vous', 'Rendez-vous dans vos locaux en Seine-et-Marne. [Zone et conditions à confirmer par Lucas.]'],
      ['user', 'Un interlocuteur unique', 'Lucas suit votre projet du premier appel à la mise en ligne. Pas de commercial, pas d’intermédiaire.'],
      ['shop', 'Le département, on le connaît', 'Commerces, artisans, PME et indépendants : [exemples de clients du 77, avec leur accord].']],
    quote: '[Citation courte de Lucas, écrite par lui, sur les entreprises de Seine-et-Marne.]',
    projectsIntro: 'Des entreprises de Seine-et-Marne, avec leur accord. Chaque fiche montre ce qu’on a fait et ce que ça a changé.',
    communes: communes(8), travel: 'Déplacements depuis Roissy-en-Brie : [zone à confirmer par Lucas]',
    faqTitle: 'Vos questions, en Seine-et-Marne',
    faq: [['Vous déplacez-vous partout en Seine-et-Marne ?', '[Zone de déplacement à confirmer par Lucas.] Ailleurs, on travaille en visio sans difficulté.'],
      ['Peut-on se rencontrer avant de commencer ?', 'Oui. Le premier échange peut se faire sur place, par téléphone ou en visio.'],
      ['Faites-vous aussi des refontes de site ?', 'Oui. Une refonte se prépare avec un audit et un plan de redirections pour garder votre référencement.'],
      ['Travaillez-vous avec des entreprises du 77 ?', '[Réponse de Lucas, avec des exemples de clients qui ont donné leur accord.]'],
      ['Quels délais pour un site ou un outil ?', '[Délais indicatifs validés par Lucas.] Chaque page service détaille les étapes et les durées.']],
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
    communes: communes(8), travel: 'Trajet depuis Roissy-en-Brie : [à confirmer par Lucas]',
    faqTitle: 'Vos questions, à Pontault-Combault',
    faq: [['Pouvez-vous venir dans mes locaux à Pontault-Combault ?', 'Oui, sur rendez-vous. Le studio est à Roissy-en-Brie, juste à côté. [Conditions à confirmer par Lucas.]'],
      ['Peut-on se rencontrer avant de commencer ?', 'Oui. Le premier échange peut se faire sur place, par téléphone ou en visio.'],
      ['Quels délais pour un site ou un outil ?', '[Délais indicatifs validés par Lucas.] Chaque page service détaille les étapes et les durées.'],
      ['Travaillez-vous avec des entreprises de Pontault-Combault ?', '[Réponse de Lucas, avec des exemples de clients qui ont donné leur accord.]'],
      ['Intervenez-vous ailleurs en Seine-et-Marne ?', 'Oui. On travaille avec des entreprises de toute la Seine-et-Marne, et à distance ailleurs.']],
  },
];
