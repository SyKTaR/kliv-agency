import accompagnement from './accompagnement.json' with { type: 'json' };

/* ==========================================================================
   Pages services (gabarit A) : /services/<slug>
   Tout ce qui est entre crochets est à compléter par Lucas. Une page reste
   « draft » (non indexée, hors sitemap, bandeau « en préparation ») tant que
   draft vaut true.
   ========================================================================== */
export type Icon = 'ecran' | 'donnees' | 'lien' | 'acces' | 'robot' | 'valide' | 'graphe' | 'contact' | 'mobile' | 'recherche' | 'plume' | 'palette' | 'fichier' | 'cadenas' | 'fleche' | 'chrono';
type SectionHeading = { label: string; title: string[]; intro: string | null };
type FeatureSection = SectionHeading & { cards: { title: string; text: string }[] };

export type ServicePage = {
  slug: string; draft: boolean; crumb: string; menu: string; short: string;
  metaTitle: string; metaDesc: string; fullTitle?: string; dateModified?: string;
  h1: string; blue: string; chapo: string; tags?: string[]; updated?: string;
  actions?: { label: string; href: string }[];
  preview?: typeof accompagnement.preview;
  audience?: FeatureSection;
  examples?: FeatureSection;
  gain?: typeof accompagnement.gain;
  reperes?: [string, string, string][];
  problem?: { title: string; p: string[]; signsTitle: string; signs: string[] };
  deliver?: { intro: string; title?: string; accent?: string; label?: string; items: [Icon, string, string][] };
  case?: { title: string; meta: string; did: string; result: string };
  steps?: [string, string, string?][];
  stepsHeading?: SectionHeading;
  tiers?: [string, string, string][];
  price?: { variant: 'from' | 'range'; amount: string; factors: string[] };
  know?: [string, string][];
  faq?: [string, string][];
  faqHead?: typeof accompagnement.faqHead;
  related?: typeof accompagnement.related;
  articles?: string[];
  contactBand?: false;
};

const REP_48: [string, string, string] = ['Réactivité', '48 h', 'Pour répondre à votre demande'];
const REP_1: [string, string, string] = ['Interlocuteur', '1', 'Seul interlocuteur, du début à la fin'];
const ART_ALL = ['6-details-qui-font-fuir-vos-visiteurs', 'votre-logo-nest-pas-votre-marque', 'votre-signature-mail-est-une-vitrine'];

const { delivery, method, faq, metaTitle, ...publishedCopy } = accompagnement;

export const ACCOMPAGNEMENT: ServicePage = {
  ...publishedCopy,
  slug: 'accompagnement', draft: false, menu: accompagnement.h1.slice(0, -1), short: accompagnement.chapo,
  metaTitle, fullTitle: metaTitle, contactBand: false,
  deliver: {
    title: delivery.title[0], accent: delivery.title[1], label: delivery.label, intro: delivery.intro,
    items: delivery.cards.map(({ title, text }, i) => {
      const icons: Icon[] = ['valide', 'lien', 'graphe', 'contact'];
      return [icons[i], title, text];
    }),
  },
  stepsHeading: method,
  steps: method.cards.map(({ title, text }) => [title, text]),
  faq: faq.map(([q, a]) => [q, a]),
};

export const SERVICE_PAGES: ServicePage[] = [
  {
    slug: 'outil-metier', draft: true, crumb: 'Outil métier', menu: 'Outil métier sur mesure', short: 'Remplacer vos fichiers Excel par un logiciel simple.',
    metaTitle: 'Outil métier sur mesure : remplacer Excel par un logiciel simple',
    metaDesc: 'Kliv Agency conçoit des outils métier sur mesure pour les TPE et PME de Seine-et-Marne et d’Île-de-France : vos fichiers Excel remplacés par un logiciel web simple.',
    h1: 'Outil métier sur mesure : remplacer Excel par un logiciel simple', blue: 'simple',
    chapo: 'Un outil métier sur mesure remplace vos fichiers Excel, vos e-mails et vos carnets par un seul logiciel web, pensé pour votre façon de travailler. Kliv Agency le conçoit pour les TPE et PME de Seine-et-Marne et d’Île-de-France, et à distance ailleurs.',
    tags: ['Outil métier sur mesure', '[Délai indicatif]', 'Seine-et-Marne et à distance'], updated: '[date]',
    reperes: [REP_48, ['Délai indicatif', '[n] sem.', 'Pour un projet moyen, de l’échange à la mise en ligne'], REP_1],
    problem: {
      title: 'Quand Excel ne suit plus',
      p: ['Au départ, un tableur suffit. Puis l’activité grandit : un fichier pour les devis, un autre pour le planning, un troisième pour les clients. Chacun garde sa version, et personne ne sait plus laquelle est la bonne.',
        'Le temps passé à recopier, vérifier et chercher l’information finit par coûter plus cher qu’un outil fait pour vous.'],
      signsTitle: 'Les signes qui reviennent',
      signs: ['Vous ressaisissez les mêmes données dans plusieurs fichiers.', 'Deux personnes ne peuvent pas modifier le fichier en même temps.', 'Une formule cassée fausse tout le tableau, sans prévenir.', 'Retrouver l’historique d’un client prend plusieurs minutes.', 'Les équipes sur le terrain n’ont pas les données à jour.'],
    },
    deliver: { intro: 'Un outil web à votre nom, prêt à l’emploi. Voici ce que comprend chaque projet.', items: [
      ['ecran', 'Des écrans pensés pour vous', 'Seulement les champs et les vues dont votre équipe a besoin, rien de plus.'],
      ['donnees', 'Vos données reprises', 'Vos fichiers Excel importés, nettoyés et rangés au bon endroit.'],
      ['lien', 'Relié à vos outils', 'E-mail, agenda, facturation : l’outil échange avec ce que vous utilisez déjà.'],
      ['acces', 'Des accès par rôle', 'Chacun voit ce qui le concerne, sur ordinateur comme sur téléphone.']] },
    case: { title: '[Le problème du client en une phrase]', meta: '[Client à confirmer] · [Commune] · [mois année]', did: 'Ce qu’on a fait : [2 lignes sur la solution livrée, les écrans, les connexions].', result: '[Résultat mesuré, si disponible]' },
    steps: [['Comprendre votre façon de travailler', 'On observe vos fichiers et vos habitudes avant de dessiner quoi que ce soit.', '[1 semaine]'],
      ['Dessiner les écrans avec vous', 'Des maquettes cliquables, validées avec ceux qui utiliseront l’outil.', '[1 à 2 sem.]'],
      ['Construire et reprendre vos données', 'Développement par étapes, avec l’import de vos fichiers actuels.', '[3 à 6 sem.]'],
      ['Tester avec votre équipe', 'Une semaine d’essai sur de vrais cas, puis les derniers réglages.', '[1 semaine]'],
      ['Mettre en ligne et suivre', 'Formation courte, mise en service, puis évolutions au fil de vos besoins.', '[en continu]']],
    tiers: [['Projet simple', 'Un module, 3 à 5 écrans, une source de données', '[3 à 5 sem.]'], ['Projet moyen', 'Plusieurs modules, imports, 1 ou 2 connexions', '[6 à 10 sem.]'], ['Projet complet', 'Outil central, rôles, connexions multiples', '[10 sem. et +]']],
    price: { variant: 'from', amount: '[montant à fixer par Lucas]', factors: ['Le nombre d’écrans', 'Les imports de données', 'Les connexions à vos autres outils', 'Le nombre d’utilisateurs'] },
    know: [['Sur mesure ou logiciel du marché ?', 'Un logiciel du marché convient quand votre façon de travailler est standard. Dès que vous l’adaptez à coups de colonnes ajoutées et d’exports, un outil sur mesure devient plus simple à vivre.'],
      ['Que deviennent vos fichiers Excel ?', 'On les reprend : les données sont nettoyées, dédoublonnées puis importées dans l’outil. Vos fichiers restent disponibles le temps de vérifier que rien ne manque.'],
      ['Qui pourra utiliser l’outil ?', 'Toute votre équipe, chacun avec ses accès : un commercial voit ses clients, un responsable voit tout. L’outil fonctionne sur ordinateur, tablette et téléphone.'],
      ['Et si votre activité change ?', 'L’outil évolue avec vous : un écran, un champ ou une connexion s’ajoutent sans tout refaire.'],
      ['Où sont hébergées vos données ?', '[Hébergeur et lieu d’hébergement à confirmer par Lucas]. Vous restez propriétaire de vos données et pouvez les exporter à tout moment.'],
      ['Que coûte l’outil une fois en ligne ?', '[Coût mensuel d’hébergement et de maintenance à confirmer par Lucas]. Il est annoncé avant le début du projet.']],
    faq: [['Combien coûte un outil métier sur mesure ?', '[Réponse en 2 ou 3 phrases, avec le prix de départ validé par Lucas.] Le détail est dans le bloc « Prix indicatifs ».'],
      ['Combien de temps faut-il pour le mettre en place ?', '[Délai validé par Lucas.] Le planning est fixé avec le devis, étape par étape.'],
      ['Peut-on reprendre mes fichiers Excel ?', 'Oui. Vos fichiers sont nettoyés puis importés dans l’outil, et on vérifie avec vous que rien ne manque.'],
      ['L’outil fonctionne-t-il sur téléphone ?', 'Oui. Les écrans sont conçus pour l’ordinateur, la tablette et le téléphone.'],
      ['À qui appartiennent l’outil et les données ?', 'À vous. Les données vous appartiennent et peuvent être exportées à tout moment. [Conditions de propriété du code à confirmer par Lucas.]'],
      ['L’outil pourra-t-il évoluer avec mon entreprise ?', 'Oui. De nouveaux écrans, champs ou connexions peuvent s’ajouter au fil de vos besoins.']],
    articles: ART_ALL,
  },
  {
    slug: 'crm-dashboard', draft: true, crumb: 'CRM sur mesure', menu: 'CRM sur mesure', short: 'Un suivi client adapté à votre façon de vendre.',
    metaTitle: 'CRM sur mesure et tableau de bord pour TPE et PME',
    metaDesc: 'Un CRM sur mesure pour suivre vos clients, vos devis et vos chiffres au même endroit. Conçu par Kliv Agency pour les TPE et PME de Seine-et-Marne et d’Île-de-France.',
    h1: 'CRM sur mesure : vos clients et vos chiffres au même endroit', blue: 'même endroit',
    chapo: 'Un CRM sur mesure rassemble vos contacts, vos devis, vos relances et vos chiffres dans un seul outil, organisé comme vous vendez. Kliv Agency le conçoit pour les TPE et PME de Seine-et-Marne et d’Île-de-France, et à distance ailleurs.',
    tags: ['CRM sur mesure', '[Délai indicatif]', 'Seine-et-Marne et à distance'], updated: '[date]',
    reperes: [REP_48, ['Délai indicatif', '[n] sem.', 'Pour un projet moyen, de l’échange à la mise en ligne'], REP_1],
    problem: {
      title: 'Quand le suivi client s’éparpille',
      p: ['Les contacts sont dans le téléphone, les devis dans un dossier, les relances dans la tête de chacun. Tant que l’équipe est petite, ça tient. Dès qu’elle grandit, des opportunités se perdent.',
        'Les CRM du marché promettent de tout régler, mais demandent souvent de changer votre façon de vendre pour entrer dans leurs cases.'],
      signsTitle: 'Les signes qui reviennent',
      signs: ['Une relance oubliée vous a déjà coûté un client.', 'Personne ne sait où en est un devis sans demander.', 'Vos chiffres de vente se calculent à la main en fin de mois.', 'Votre CRM actuel est rempli à moitié, parce qu’il est trop lourd.', 'Un départ dans l’équipe emporte l’historique de ses clients.'],
    },
    deliver: { intro: 'Un CRM à votre nom, pensé autour de votre cycle de vente.', items: [
      ['contact', 'Vos clients en un coup d’œil', 'Fiche client, historique des échanges, devis et documents au même endroit.'],
      ['valide', 'Des relances qui ne s’oublient pas', 'Rappels automatiques et prochaines actions visibles pour chacun.'],
      ['graphe', 'Un tableau de bord clair', 'Chiffre d’affaires, devis en cours et taux de transformation, à jour en continu.'],
      ['lien', 'Relié à vos outils', 'E-mail, agenda, facturation et formulaire du site connectés au CRM.']] },
    case: { title: '[Le problème du client en une phrase]', meta: '[Client à confirmer] · [Commune] · [mois année]', did: 'Ce qu’on a fait : [2 lignes sur le CRM livré, les écrans, les connexions].', result: '[Résultat mesuré, si disponible]' },
    steps: [['Cartographier votre façon de vendre', 'Du premier contact à la facture : on met à plat votre cycle de vente.', '[1 semaine]'],
      ['Dessiner le CRM avec vous', 'Fiches, pipeline et tableau de bord en maquettes cliquables.', '[1 à 2 sem.]'],
      ['Construire et reprendre vos contacts', 'Développement par étapes et import de vos fichiers clients.', '[3 à 6 sem.]'],
      ['Tester avec l’équipe commerciale', 'Une période d’essai sur de vrais clients, puis les réglages.', '[1 semaine]'],
      ['Mettre en ligne et suivre', 'Formation, mise en service, puis évolutions au fil de vos besoins.', '[en continu]']],
    tiers: [['CRM simple', 'Contacts, devis et relances pour une petite équipe', '[3 à 5 sem.]'], ['CRM avec tableau de bord', 'Pipeline, indicateurs, 1 ou 2 connexions', '[6 à 10 sem.]'], ['CRM complet', 'Plusieurs équipes, rôles, connexions multiples', '[10 sem. et +]']],
    price: { variant: 'from', amount: '[montant à fixer par Lucas]', factors: ['Le nombre d’étapes de vente à suivre', 'La reprise de vos contacts existants', 'Les connexions à vos autres outils', 'Le nombre d’utilisateurs'] },
    know: [['CRM sur mesure ou CRM du marché ?', 'Un CRM du marché suffit quand votre vente suit un schéma classique. Si vous passez votre temps à le contourner, un CRM sur mesure fait gagner ce temps-là.'],
      ['Que deviennent vos contacts actuels ?', 'Vos fichiers et votre ancien outil sont repris : contacts nettoyés, doublons fusionnés, historique conservé quand c’est possible.'],
      ['Qui voit quoi ?', 'Chacun a ses accès : un commercial voit ses clients, un responsable voit l’ensemble et le tableau de bord.'],
      ['Le tableau de bord est-il à jour ?', 'Oui. Les indicateurs se calculent à partir des données saisies, sans export ni tableur.'],
      ['Où sont hébergées vos données ?', '[Hébergeur et lieu d’hébergement à confirmer par Lucas]. Vos données vous appartiennent et s’exportent à tout moment.'],
      ['Que coûte le CRM une fois en ligne ?', '[Coût mensuel d’hébergement et de maintenance à confirmer par Lucas]. Il est annoncé avant le début du projet.']],
    faq: [['Combien coûte un CRM sur mesure ?', '[Réponse en 2 ou 3 phrases, avec le prix de départ validé par Lucas.] Le détail est dans le bloc « Prix indicatifs ».'],
      ['Combien de temps faut-il pour le mettre en place ?', '[Délai validé par Lucas.] Le planning est fixé avec le devis, étape par étape.'],
      ['Peut-on reprendre les contacts de mon ancien outil ?', 'Oui. Les contacts sont repris, nettoyés et dédoublonnés avant l’import.'],
      ['Le CRM fonctionne-t-il sur téléphone ?', 'Oui. Il est conçu pour l’ordinateur, la tablette et le téléphone, pour les rendez-vous sur le terrain.'],
      ['Le CRM peut-il se relier à mon site ?', 'Oui. Les demandes du formulaire de contact peuvent arriver directement dans le CRM.'],
      ['À qui appartiennent le CRM et les données ?', 'À vous. Vos données s’exportent à tout moment. [Conditions de propriété du code à confirmer par Lucas.]']],
    articles: ART_ALL,
  },
  {
    slug: 'agents-ia', draft: true, crumb: 'Agents IA', menu: 'Agents IA pour PME', short: 'Des assistants qui préparent le travail répétitif, validé par vous.',
    metaTitle: 'Agents IA pour PME : déléguer le travail répétitif',
    metaDesc: 'Kliv Agency installe des agents IA qui trient, préparent et relancent à votre place, avec votre validation à chaque étape. Pour les TPE et PME de Seine-et-Marne et d’Île-de-France.',
    h1: 'Agents IA pour PME : déléguer le travail répétitif', blue: 'répétitif',
    chapo: 'Un agent IA prépare le travail répétitif à votre place : trier les demandes, rédiger des brouillons, remplir vos outils, relancer. Vous gardez la décision finale. Kliv Agency les installe et les relie à vos outils pour les TPE et PME de Seine-et-Marne et d’Île-de-France.',
    tags: ['Agents IA', '[Délai indicatif]', 'Seine-et-Marne et à distance'], updated: '[date]',
    reperes: [REP_48, ['Délai indicatif', '[n] sem.', 'Pour un premier agent, de l’échange à la mise en service'], REP_1],
    problem: {
      title: 'Quand les tâches répétitives prennent la journée',
      p: ['Trier les e-mails, recopier une demande dans le CRM, préparer un devis type, relancer un client : chaque tâche prend quelques minutes, mais elles reviennent sans arrêt.',
        'Ces minutes s’additionnent et laissent moins de temps pour ce qui demande vraiment votre attention.'],
      signsTitle: 'Les signes qui reviennent',
      signs: ['Vous recopiez les mêmes informations d’un outil à l’autre.', 'Les demandes entrantes attendent qu’on ait le temps de les trier.', 'Vos réponses types sont réécrites à la main à chaque fois.', 'Les relances dépendent de la mémoire de chacun.', 'Vous avez testé un outil d’IA, sans qu’il s’intègre à votre façon de travailler.'],
    },
    deliver: { intro: 'Des agents reliés à vos outils, qui préparent et vous laissent valider.', items: [
      ['robot', 'Des agents qui préparent', 'Tri des demandes, brouillons de réponse, fiches remplies, résumés.'],
      ['valide', 'Votre validation à chaque étape', 'Rien ne part sans votre accord : l’agent propose, vous décidez.'],
      ['lien', 'Reliés à vos outils', 'Messagerie, formulaire, agenda, CRM : l’agent travaille là où sont vos données.'],
      ['cadenas', 'Un cadre clair', 'Ce que l’agent peut lire, ce qu’il peut faire, et un journal de ses actions.']] },
    case: { title: '[Le problème du client en une phrase]', meta: '[Client à confirmer] · [Commune] · [mois année]', did: 'Ce qu’on a fait : [2 lignes sur l’agent installé et les outils reliés].', result: '[Résultat mesuré, si disponible]' },
    steps: [['Repérer les tâches à déléguer', 'On liste avec vous ce qui revient le plus et ce qui peut être préparé.', '[1 semaine]'],
      ['Définir le cadre', 'Ce que l’agent lit, ce qu’il prépare, ce que vous validez.', '[quelques jours]'],
      ['Installer et relier vos outils', 'Mise en place de l’agent et connexions à vos outils actuels.', '[2 à 4 sem.]'],
      ['Tester sur de vrais cas', 'Une période d’essai, avec vos retours, puis les réglages.', '[1 à 2 sem.]'],
      ['Mettre en service et suivre', 'Suivi des résultats et ajustements dans la durée.', '[en continu]']],
    tiers: [['Un premier agent', 'Une tâche, un ou deux outils reliés', '[2 à 4 sem.]'], ['Plusieurs agents', 'Plusieurs tâches, circuit de validation', '[4 à 8 sem.]'], ['Agents connectés à un outil sur mesure', 'Avec un CRM ou un outil métier', '[8 sem. et +]']],
    price: { variant: 'from', amount: '[montant à fixer par Lucas]', factors: ['Le nombre de tâches confiées', 'Les outils à relier', 'Le volume traité chaque mois', 'Le niveau de validation souhaité'] },
    know: [['L’IA remplace-t-elle mon équipe ?', 'Non. L’agent prépare le travail répétitif ; les décisions et les échanges importants restent humains.'],
      ['Mes données sont-elles en sécurité ?', '[Fournisseurs d’IA et lieu de traitement à confirmer par Lucas.] On définit ensemble ce que l’agent peut lire et ce qu’il ne voit pas.'],
      ['Et si l’agent se trompe ?', 'C’est pour ça que vous validez : l’agent propose un brouillon, vous corrigez ou acceptez avant que quoi que ce soit parte.'],
      ['Faut-il changer d’outils ?', 'Non. L’agent se branche sur vos outils actuels quand c’est possible.'],
      ['Combien de temps gagne-t-on ?', '[À mesurer sur votre cas : on fixe ensemble l’indicateur à suivre avant la mise en service.]'],
      ['Que coûte un agent une fois en service ?', '[Coût mensuel (abonnements IA, hébergement, suivi) à confirmer par Lucas]. Il est annoncé avant le début du projet.']],
    faq: [['Combien coûte un agent IA pour une PME ?', '[Réponse en 2 ou 3 phrases, avec le prix de départ validé par Lucas.] Le détail est dans le bloc « Prix indicatifs ».'],
      ['Combien de temps pour mettre en place un premier agent ?', '[Délai validé par Lucas.] Le planning est fixé avec le devis.'],
      ['Quelles tâches peut-on confier à un agent ?', 'Les tâches répétitives et bien définies : trier, résumer, préparer un brouillon, remplir une fiche, relancer.'],
      ['Qui valide ce que fait l’agent ?', 'Vous, ou la personne que vous désignez. Rien ne part sans validation humaine.'],
      ['L’agent fonctionne-t-il avec mes outils actuels ?', 'Dans la plupart des cas, oui : messagerie, agenda, formulaire et CRM. On le vérifie au premier échange.'],
      ['Peut-on arrêter ou modifier un agent ?', 'Oui. Un agent se met en pause, se règle ou s’arrête à tout moment.']],
    articles: ART_ALL,
  },
  {
    slug: 'site-web', draft: true, crumb: 'Site web', menu: 'Création de site web', short: 'Un site vitrine ou une boutique, dessiné pour votre activité.',
    metaTitle: 'Création de site web sur mesure pour TPE et PME',
    metaDesc: 'Kliv Agency crée des sites vitrines et des boutiques en ligne sur mesure, rapides et pensés pour le mobile, pour les entreprises de Seine-et-Marne et d’Île-de-France.',
    h1: 'Création de site web sur mesure pour TPE et PME', blue: 'sur mesure',
    chapo: 'Kliv Agency crée des sites vitrines et des boutiques en ligne sur mesure, dessinés pour votre activité, rapides et pensés d’abord pour le mobile. Un seul interlocuteur, du premier échange à la mise en ligne, pour les entreprises de Seine-et-Marne, d’Île-de-France et d’ailleurs.',
    tags: ['Site vitrine ou boutique', '[Délai indicatif]', 'Seine-et-Marne et à distance'], updated: '[date]',
    reperes: [REP_48, ['Délai indicatif', '[n] sem.', 'Pour un site vitrine, de l’échange à la mise en ligne'], ['Sur mesure', '100 %', 'Sur mesure, sans modèle recyclé']],
    problem: {
      title: 'Quand votre site ne vous ressemble plus',
      p: ['Un site fait à la va-vite, ou monté sur un modèle que tout le monde utilise, se remarque. Vos clients le voient, et Google aussi.',
        'Un bon site explique en quelques secondes ce que vous faites, rassure, et donne envie de vous contacter.'],
      signsTitle: 'Les signes qui reviennent',
      signs: ['Vous n’osez pas donner l’adresse de votre site.', 'Il s’affiche mal sur téléphone.', 'Personne ne vous contacte par le site.', 'Vous ne pouvez pas modifier un texte sans faire appel à quelqu’un.', 'Vous n’apparaissez pas quand on cherche votre métier près de chez vous.'],
    },
    deliver: { intro: 'Un site complet, prêt à être mis en ligne et facile à faire vivre.', items: [
      ['plume', 'Un design unique', 'Dessiné pour votre activité, jamais un modèle recyclé.'],
      ['mobile', 'Pensé pour le mobile', 'Rapide et lisible sur téléphone, là où vos clients vous cherchent.'],
      ['recherche', 'Prêt pour Google', 'Structure, textes et données techniques travaillés dès la conception.'],
      ['fichier', 'Modifiable par vous', 'Textes, images et articles se modifient depuis un espace simple.']] },
    case: { title: '[Le problème du client en une phrase]', meta: '[Client à confirmer] · [Commune] · [mois année]', did: 'Ce qu’on a fait : [2 lignes sur le site livré].', result: '[Résultat mesuré, si disponible]' },
    steps: [['Échange', 'On écoute votre besoin, vos clients et vos objectifs.', '[1 semaine]'],
      ['Conception', 'Arborescence, textes et maquettes validés avec vous.', '[1 à 3 sem.]'],
      ['Développement', 'Intégration, contenus et référencement technique.', '[2 à 4 sem.]'],
      ['Mise en ligne', 'Derniers tests, nom de domaine, mise en ligne et formation.', '[quelques jours]'],
      ['Suivi', 'Mesures, améliorations et accompagnement dans la durée.', '[en continu]']],
    tiers: [['Site vitrine simple', 'Quelques pages, un formulaire de contact', '[3 à 5 sem.]'], ['Site vitrine complet', 'Plus de pages, blog, prise de rendez-vous', '[5 à 8 sem.]'], ['Boutique en ligne', 'Catalogue, paiement, livraison', '[8 sem. et +]']],
    price: { variant: 'from', amount: '[montant à fixer par Lucas]', factors: ['Le nombre de pages', 'La rédaction des textes', 'Les fonctions (réservation, boutique, blog)', 'Les langues'] },
    know: [['Sur mesure ou modèle ?', 'Un modèle est rapide à monter mais ressemble à des milliers d’autres sites. Le sur mesure part de votre activité et de vos clients.'],
      ['Qui écrit les textes ?', 'On peut les écrire avec vous, ou partir des vôtres et les retravailler pour le web et le référencement.'],
      ['Le site sera-t-il bien référencé ?', 'Le référencement est travaillé dès la conception : structure, textes, vitesse et fiche Google. Les positions se construisent ensuite dans la durée.'],
      ['Pourrai-je modifier mon site moi-même ?', 'Oui. Les textes, les images et les articles se modifient depuis un espace simple, et on vous montre comment faire.'],
      ['À qui appartient le site ?', 'À vous. Le nom de domaine, les contenus et le site vous appartiennent une fois le projet réglé.'],
      ['Que coûte le site une fois en ligne ?', '[Coût annuel d’hébergement, de nom de domaine et de maintenance à confirmer par Lucas].']],
    faq: [['Combien coûte un site sur mesure ?', '[Réponse en 2 ou 3 phrases, avec le prix de départ validé par Lucas.] Le détail est dans le bloc « Prix indicatifs ».'],
      ['Combien de temps faut-il pour créer un site ?', '[Délai validé par Lucas.] Le planning est fixé avec le devis, étape par étape.'],
      ['Pourrai-je modifier mon site moi-même ?', 'Oui. Les textes, les images et les articles se modifient depuis un espace simple.'],
      ['Le site fonctionnera-t-il sur téléphone ?', 'Oui. Il est pensé d’abord pour le mobile, puis adapté à l’ordinateur.'],
      ['Vous occupez-vous du référencement ?', 'Oui. Le référencement de base est inclus dans la conception ; un suivi mensuel est possible ensuite.'],
      ['À qui appartient le site ?', 'À vous. Le nom de domaine, les contenus et le site vous appartiennent une fois le projet réglé.']],
    articles: ['6-details-qui-font-fuir-vos-visiteurs', 'votre-logo-nest-pas-votre-marque', 'votre-signature-mail-est-une-vitrine'],
  },
  {
    slug: 'refonte-site-web', draft: true, crumb: 'Refonte', menu: 'Refonte de site', short: 'Moderniser un site existant sans perdre son référencement.',
    metaTitle: 'Refonte de site web : moderniser sans perdre son référencement',
    metaDesc: 'Kliv Agency refait votre site web pour qu’il soit plus clair, plus rapide et mieux référencé, sans perdre les positions acquises sur Google. Seine-et-Marne et Île-de-France.',
    h1: 'Refonte de site web : moderniser sans perdre votre référencement', blue: 'référencement',
    chapo: 'Une refonte de site web modernise le design, les textes et la technique d’un site existant, tout en gardant les positions acquises sur Google. Kliv Agency mène les refontes pour les entreprises de Seine-et-Marne et d’Île-de-France, avec un plan de redirections page par page.',
    tags: ['Refonte de site', '[Délai indicatif]', 'Seine-et-Marne et à distance'], updated: '[date]',
    reperes: [REP_48, ['Délai indicatif', '[n] sem.', 'Pour une refonte moyenne, de l’audit à la mise en ligne'], REP_1],
    problem: {
      title: 'Quand le site a vieilli',
      p: ['Un site qui a quelques années finit par dater : design, lenteur, textes qui ne correspondent plus à ce que vous faites. Il continue pourtant d’attirer des visites, et c’est ce capital qu’il ne faut pas perdre.',
        'Une refonte mal préparée peut faire chuter le trafic du jour au lendemain. Une refonte bien menée le garde, puis l’améliore.'],
      signsTitle: 'Les signes qui reviennent',
      signs: ['Le design ne correspond plus à votre entreprise.', 'Le site est lent, surtout sur téléphone.', 'Ajouter une page ou modifier un texte est compliqué.', 'Le site attire des visites mais peu de demandes.', 'Vous craignez de perdre vos positions sur Google.'],
    },
    deliver: { intro: 'Un site neuf, qui garde ce que l’ancien avait gagné.', items: [
      ['recherche', 'Un audit de départ', 'Pages qui attirent des visites, mots-clés, liens : on sait ce qu’il faut garder.'],
      ['fleche', 'Un plan de redirections', 'Chaque ancienne adresse renvoie vers la bonne nouvelle page.'],
      ['plume', 'Un design et des textes revus', 'Plus clairs, plus actuels, pensés pour convertir.'],
      ['chrono', 'Un site plus rapide', 'Technique récente, images optimisées, pensé pour le mobile.']] },
    case: { title: '[Le problème du client en une phrase]', meta: '[Client à confirmer] · [Commune] · [mois année]', did: 'Ce qu’on a fait : [2 lignes sur la refonte].', result: '[Résultat mesuré, si disponible]' },
    steps: [['Auditer le site actuel', 'Trafic, positions, pages fortes et points faibles.', '[1 semaine]'],
      ['Concevoir la nouvelle version', 'Arborescence, textes et maquettes validés avec vous.', '[2 à 3 sem.]'],
      ['Développer et préparer les redirections', 'Intégration, contenus et plan de redirections page par page.', '[2 à 4 sem.]'],
      ['Mettre en ligne', 'Bascule, vérification des redirections et de l’indexation.', '[quelques jours]'],
      ['Surveiller et ajuster', 'Suivi des positions et du trafic les semaines suivantes.', '[en continu]']],
    tiers: [['Refonte légère', 'Design et textes revus, même structure', '[3 à 5 sem.]'], ['Refonte complète', 'Nouvelle structure, nouveaux contenus', '[6 à 10 sem.]'], ['Refonte et migration', 'Changement de technologie, boutique', '[10 sem. et +]']],
    price: { variant: 'from', amount: '[montant à fixer par Lucas]', factors: ['Le nombre de pages à reprendre', 'La réécriture des textes', 'La migration technique', 'Les fonctions à ajouter'] },
    know: [['Va-t-on perdre le référencement ?', 'Pas si la refonte est préparée : audit, conservation des contenus qui fonctionnent et redirections page par page.'],
      ['Faut-il tout réécrire ?', 'Non. On garde les contenus qui attirent des visites et on retravaille ceux qui ne convertissent pas.'],
      ['Peut-on garder le nom de domaine ?', 'Oui, et c’est recommandé : il porte l’historique du site.'],
      ['Combien de temps le site est-il coupé ?', 'Il ne l’est pas. La nouvelle version est préparée à côté, puis la bascule se fait en une fois.'],
      ['Que se passe-t-il après la mise en ligne ?', 'On surveille positions, trafic et erreurs les semaines suivantes, et on ajuste.'],
      ['Que coûte le site une fois en ligne ?', '[Coût annuel d’hébergement et de maintenance à confirmer par Lucas].']],
    faq: [['Combien coûte une refonte de site ?', '[Réponse en 2 ou 3 phrases, avec le prix de départ validé par Lucas.] Le détail est dans le bloc « Prix indicatifs ».'],
      ['Combien de temps dure une refonte ?', '[Délai validé par Lucas.] Le planning est fixé avec le devis.'],
      ['Vais-je perdre mes positions sur Google ?', 'Une refonte préparée avec un audit et un plan de redirections limite fortement ce risque.'],
      ['Peut-on garder certains contenus ?', 'Oui. Les pages qui fonctionnent sont conservées et améliorées.'],
      ['Le site restera-t-il en ligne pendant la refonte ?', 'Oui. La nouvelle version est préparée à côté, puis mise en ligne en une fois.'],
      ['Pourrai-je modifier le nouveau site moi-même ?', 'Oui. Les textes, les images et les articles se modifient depuis un espace simple.']],
    articles: ['6-details-qui-font-fuir-vos-visiteurs', 'votre-logo-nest-pas-votre-marque', 'votre-signature-mail-est-une-vitrine'],
  },
  {
    slug: 'identite-marque', draft: true, crumb: 'Identité de marque', menu: 'Identité de marque', short: 'Logo, couleurs, typographies et supports qui vont avec.',
    metaTitle: 'Identité de marque : logo, couleurs et supports sur mesure',
    metaDesc: 'Kliv Agency crée des identités de marque complètes (logo, couleurs, typographies, supports) pour les TPE et PME de Seine-et-Marne et d’Île-de-France.',
    h1: 'Identité de marque : une image qui vous ressemble', blue: 'ressemble',
    chapo: 'Une identité de marque, c’est votre logo, vos couleurs, vos typographies et la façon de les utiliser sur tous vos supports. Kliv Agency la crée avec vous pour les TPE et PME de Seine-et-Marne et d’Île-de-France, et vous livre un guide simple pour l’appliquer partout.',
    tags: ['Identité de marque', '[Délai indicatif]', 'Seine-et-Marne et à distance'], updated: '[date]',
    reperes: [REP_48, ['Délai indicatif', '[n] sem.', 'Pour une identité complète, de l’échange à la livraison'], REP_1],
    problem: {
      title: 'Quand votre image ne suit plus votre entreprise',
      p: ['Un logo fait rapidement au lancement, des couleurs différentes sur chaque support, une carte de visite qui ne ressemble pas au site : vos clients ne s’en rendent pas compte, mais ils le ressentent.',
        'Une identité cohérente vous rend reconnaissable, et fait paraître votre entreprise aussi sérieuse qu’elle l’est.'],
      signsTitle: 'Les signes qui reviennent',
      signs: ['Votre logo ne se lit pas en petit.', 'Chaque support utilise des couleurs différentes.', 'Vous avez un peu honte de votre carte de visite.', 'Votre image ne correspond plus à vos prix ni à vos clients.', 'Personne ne sait quels fichiers utiliser.'],
    },
    deliver: { intro: 'Une identité complète, et tout ce qu’il faut pour l’utiliser.', items: [
      ['palette', 'Logo et déclinaisons', 'Version principale, version courte, icône, en couleur et en noir et blanc.'],
      ['plume', 'Couleurs et typographies', 'Une palette et des polices choisies pour durer.'],
      ['fichier', 'Un guide d’utilisation', 'Les règles simples pour appliquer l’identité partout.'],
      ['ecran', 'Vos premiers supports', 'Carte de visite, signature mail, réseaux sociaux. [Liste à confirmer par Lucas.]']] },
    case: { title: '[Le problème du client en une phrase]', meta: '[Client à confirmer] · [Commune] · [mois année]', did: 'Ce qu’on a fait : [2 lignes sur l’identité livrée].', result: '[Résultat, si disponible]' },
    steps: [['Comprendre votre entreprise', 'Votre histoire, vos clients, vos concurrents et ce qui vous distingue.', '[1 semaine]'],
      ['Explorer des pistes', 'Plusieurs directions créatives présentées et discutées.', '[1 à 2 sem.]'],
      ['Affiner la piste retenue', 'Logo, couleurs et typographies mis au point avec vous.', '[1 à 2 sem.]'],
      ['Décliner sur vos supports', 'Carte de visite, signature, réseaux et premiers documents.', '[1 à 2 sem.]'],
      ['Livrer le guide et les fichiers', 'Tous les fichiers, rangés, et le guide d’utilisation.', '[quelques jours]']],
    tiers: [['Logo seul', 'Logo et ses déclinaisons', '[2 à 3 sem.]'], ['Identité complète', 'Logo, couleurs, typographies, guide', '[4 à 6 sem.]'], ['Identité et supports', 'Identité complète et supports imprimés ou web', '[6 sem. et +]']],
    price: { variant: 'from', amount: '[montant à fixer par Lucas]', factors: ['Le nombre de pistes explorées', 'Le nombre de supports à décliner', 'La reprise d’une identité existante', 'Les droits d’utilisation'] },
    know: [['Logo ou identité de marque ?', 'Le logo n’est qu’une partie. L’identité, c’est l’ensemble des règles qui rendent tous vos supports cohérents.'],
      ['Faut-il repartir de zéro ?', 'Pas forcément. On peut moderniser une identité existante en gardant ce qui est reconnu.'],
      ['Combien de pistes sont proposées ?', '[Nombre de pistes à confirmer par Lucas.] Chaque piste est présentée sur des exemples concrets.'],
      ['Quels fichiers recevez-vous ?', 'Tous les formats utiles, pour l’impression comme pour le web, rangés et nommés clairement.'],
      ['À qui appartient le logo ?', 'À vous, avec la cession des droits une fois le projet réglé.'],
      ['Et pour le site ?', 'L’identité peut servir de base à la création ou à la refonte de votre site.']],
    faq: [['Combien coûte une identité de marque ?', '[Réponse en 2 ou 3 phrases, avec le prix de départ validé par Lucas.] Le détail est dans le bloc « Prix indicatifs ».'],
      ['Combien de temps faut-il ?', '[Délai validé par Lucas.] Le planning est fixé avec le devis.'],
      ['Peut-on moderniser mon logo actuel ?', 'Oui. On peut faire évoluer une identité existante plutôt que de tout changer.'],
      ['Quels fichiers vais-je recevoir ?', 'Le logo et ses déclinaisons dans tous les formats utiles, et le guide d’utilisation.'],
      ['Les droits du logo me sont-ils cédés ?', 'Oui, une fois le projet réglé. [Conditions exactes à confirmer par Lucas.]'],
      ['Pouvez-vous aussi créer le site ?', 'Oui. L’identité et le site peuvent être conçus ensemble.']],
    articles: ['votre-logo-nest-pas-votre-marque', 'votre-signature-mail-est-une-vitrine', '6-details-qui-font-fuir-vos-visiteurs'],
  },
  ACCOMPAGNEMENT,
];

export const SERVICE_ORDER = ['site-web', 'refonte-site-web', 'identite-marque', 'outil-metier', 'crm-dashboard', 'agents-ia', ACCOMPAGNEMENT.slug];
export const SERVICE_LINKS = SERVICE_ORDER.map((s) => SERVICE_PAGES.find((p) => p.slug === s)!).map((p) => ({ href: `/services/${p.slug}`, title: p.menu, text: p.short }));
