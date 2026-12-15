export const SITE = {
  name: 'Kliv Agency',
  url: 'https://www.kliv-agency.fr',
  email: 'lucas@kliv-agency.fr',
  phone: '06 29 47 06 21',
  phoneE164: '+33629470621',
  description: 'Studio en Seine-et-Marne, Kliv Agency conçoit des interfaces, crée des sites web sur mesure et vous accompagne en référencement et en automatisation.',
  area: 'Seine-et-Marne, Île-de-France',
  linkedin: 'https://www.linkedin.com/company/136166063/',
  instagram: 'https://www.instagram.com/kliv_agency/',
};

export const ENTITY_IDS = {
  organisation: `${SITE.url}/#organisation`,
  site: `${SITE.url}/#site`,
  lucas: `${SITE.url}/#lucas`,
};

export const SERVICES = [
  { n: '01', id: 'design', menu: 'Design d’interfaces', menuDesc: 'Apps, outils métier, SaaS et logiciels', title: 'Des interfaces claires pour vos apps et logiciels',
    text: 'Applications, outils métier, SaaS ou logiciels : on conçoit des interfaces simples à utiliser, du parcours utilisateur jusqu’au design system. Le développement peut suivre si vous le souhaitez.',
    textMobile: 'Applications, outils métier, SaaS ou logiciels : on conçoit des interfaces simples à utiliser, du parcours utilisateur jusqu’au design system.',
    points: ['Parcours UX et maquettes interactives', 'Interfaces UI et design system', 'Prototypes testés avant le développement'],
    scene: '811:700', sceneM: '861:1356' },
  { n: '02', id: 'site', menu: 'Site sur mesure', menuDesc: 'Vitrine ou boutique en ligne', title: 'Un site sur mesure',
    text: 'Un site vitrine ou une boutique en ligne dessinés pour votre activité, rapides et pensés d’abord pour le mobile.',
    points: ['Design unique, jamais un modèle recyclé', 'Textes et parcours pensés pour convertir', 'Contenu modifiable en autonomie'],
    scene: '811:809', sceneM: '861:1498' },
  { n: '03', id: 'seo', menu: 'SEO & GEO', menuDesc: 'Être trouvé sur Google et par les IA', title: 'Être trouvé sur Google et par les IA',
    text: 'Un référencement travaillé dès la conception, puis suivi chaque mois, pour apparaître sur Google et dans les réponses des IA.',
    points: ['Structure et contenus optimisés', 'Fiche Google et signaux locaux', 'Suivi des positions et ajustements'],
    scene: '812:647', sceneM: '861:1622' },
  { n: '04', id: 'ia', menu: 'Automatisations & IA', menuDesc: 'Agents IA et outils connectés', title: 'Des automatisations et agents IA',
    text: 'On relie vos outils et on installe des agents qui préparent le travail répétitif. Vous gardez toujours la décision finale.',
    points: ['Formulaires, agenda et CRM connectés', 'Agents qui trient et préparent', 'Validation humaine à chaque étape'],
    scene: '812:783', sceneM: '861:1733' },
] as const;

export const STEPS = [
  ['01', 'Échange', 'On écoute votre besoin et on vous envoie un devis clair.'],
  ['02', 'Conception', 'Maquettes et textes, validés avec vous avant de produire.'],
  ['03', 'Production', 'Développement, contenus et référencement, dans les délais.'],
  ['04', 'Suivi', 'Mise en ligne, mesures et améliorations dans la durée.'],
] as const;

export const FAQ = [
  ['Combien coûte un site ?', 'Chaque projet est chiffré sur mesure après un premier échange. Le devis est clair et détaillé, sans surprise.'],
  ['Combien de temps faut-il ?', 'Ça dépend du projet. Le planning est fixé avec le devis, étape par étape, et vous savez toujours où on en est.'],
  ['Pourrai-je modifier mon site moi-même ?', 'Oui. Les textes, les images et les articles se modifient depuis un espace simple, et on vous montre comment faire à la livraison.'],
  ['À qui appartient le site ?', 'À vous. Le nom de domaine, les contenus et le site vous appartiennent une fois le projet réglé.'],
] as const;

export const REPERES = [
  ['48 h', 'Réactivité', 'Pour répondre à votre demande'],
  ['1', 'Interlocuteur', 'Seul interlocuteur, du début à la fin'],
  ['100 %', 'Sur mesure', 'Sur mesure, sans modèle recyclé'],
] as const;
