/* ==========================================================================
   Réalisations (gabarits C1 et C2) : /realisations et /realisations/<slug>
   Chaque cas demande l’accord écrit du client (décision 4 de Lucas).
   Sans accord : pas de nom, pas de visuel, pas de chiffre ; le cas n’apparaît pas.
   Les cas « exemple » ci-dessous montrent la mise en page : ils sont non indexés
   et doivent être remplacés par de vrais cas validés.
   ========================================================================== */
export type Cat = 'Site web' | 'Identité' | 'Outil métier' | 'CRM' | 'Agents IA';
export type Case = {
  slug: string; draft: boolean; example?: boolean;
  cat: Cat; service: string; client: string; place: string; date: string; result: string;
  metaTitle: string; metaDesc: string;
  h1: string; blue: string; chapo: string;
  fiche: [string, string, boolean?][];
  mainCaption: string;
  problem: { lead: string; text: string };
  stepsIntro: string; steps: [string, string, string][];
  outcome: { title: string; figures: [string, string, string][]; quote?: string; author?: string };
  images: string[];
};

export const FILTERS: ('Tous' | Cat)[] = ['Tous', 'Site web', 'Identité', 'Outil métier', 'CRM', 'Agents IA'];
/** Les filtres s’affichent à partir de ce nombre de cas (décision à valider par Lucas). */
export const FILTER_MIN = 6;

const example = (slug: string, cat: Cat): Case => ({
  slug, draft: true, example: true, cat, service: '/services/crm-dashboard',
  client: '[Client à confirmer]', place: '[Commune]', date: '[mois année]', result: '[Résultat mesuré, si disponible] en une phrase.',
  metaTitle: 'Un CRM pour [client] qui remplace [n] fichiers Excel', metaDesc: '[Résumé du projet en une phrase.]',
  h1: 'Un CRM pour [client] qui remplace [n] fichiers Excel', blue: 'CRM',
  chapo: '[Résumé du projet en 2 phrases : qui est le client, ce qui n’allait pas, ce qui a changé.]',
  fiche: [['Client', '[Client à confirmer]'], ['Prestation', 'CRM sur mesure'], ['Commune', '[Commune à confirmer]'], ['Mois', '[mois année]'], ['Durée', '[x semaines]'], ['Site', '[lien, s’il est en ligne]', true]],
  mainCaption: '[Légende : l’écran principal du CRM, avec l’accord du client]',
  problem: { lead: '[Ce que vivait le client avant le projet, en 2 ou 3 phrases : les fichiers, les ressaisies, ce qui coinçait au quotidien.]', text: '[Un paragraphe de contexte : la taille de l’équipe, les outils déjà en place, ce que le client voulait obtenir.]' },
  stepsIntro: '[Durée totale] en [n] étapes, chacune validée avec le client.',
  steps: [['Observation des fichiers et des usages', '[Une ou deux lignes sur ce qui a été fait à cette étape.]', '[durée]'],
    ['Maquettes validées avec l’équipe', '[Une ou deux lignes sur ce qui a été fait à cette étape.]', '[durée]'],
    ['Développement et reprise des données', '[Une ou deux lignes sur ce qui a été fait à cette étape.]', '[durée]'],
    ['Mise en service et formation', '[Une ou deux lignes sur ce qui a été fait à cette étape.]', '[durée]']],
  outcome: { title: '[Ce qui a changé pour le client, en une phrase]',
    figures: [['[Chiffre]', '[Ce que mesure le chiffre]', '[Source : mesuré par le client sur 3 mois]'], ['[Chiffre]', '[Ce que mesure le chiffre]', '[Source]'], ['[Chiffre]', '[Ce que mesure le chiffre]', '[Source]']],
    quote: '[Citation du client, avec son accord, sur ce que le projet a changé.]', author: '[Prénom Nom], [fonction], [entreprise]' },
  images: ['[Légende du visuel 1]', '[Légende du visuel 2]', '[Légende du visuel 3]', '[Légende du visuel 4]'],
});

/** Une seule fiche d’exemple est générée ; les autres cartes d’exemple y renvoient. */
export const CASES: Case[] = [example('exemple', 'CRM')];
export const LIST: { c: Case; cat: Cat }[] = (['Outil métier', 'Site web', 'Identité', 'CRM', 'Agents IA', 'Site web'] as Cat[]).map((cat) => ({ c: CASES[0], cat }));
