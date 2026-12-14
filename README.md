# Kliv Agency — site web

Site vitrine de Kliv Agency, développé à partir des maquettes Figma « Kliv - Site V3 »
(fichier `KLIV`, landing desktop 1440 px et mobile 390 px).

## Stack

| Rôle | Outil |
|---|---|
| Framework | [Astro 7](https://astro.build) (HTML statique, zéro JS par défaut) + TypeScript |
| Animations | [GSAP](https://gsap.com) 3 (ScrollTrigger, Flip) — gratuit, usage commercial inclus |
| Polices | Geist (texte) et Bebas Neue (titres), auto-hébergées dans `public/fonts` |
| SEO | URL propre par article, sitemap, données structurées (ProfessionalService, FAQPage, BlogPosting, BreadcrumbList) |

## Commandes

```bash
npm install        # installer
npm run dev        # serveur local → http://localhost:4321
npm run build      # site de production dans dist/
npm run preview    # prévisualiser le build
```

## Structure

```
src/
  pages/                 index (landing), journal/ (liste + 1 page par article), mentions, confidentialité, 404
  components/            Navbar (pilule + méga-menu / menu mobile), Hero (halo interactif), Repères,
                         Services, Méthode, Journal (lecteur intégré), FAQ, Contact, Footer, ArticleBody…
  scripts/
    main.ts              navigation, apparitions au scroll, halo, FAQ…
    scene.ts             moteur « Smart Animate » : rejoue les composants animés Figma avec GSAP
    scenes.ts            chargement à la demande des animations (desktop / mobile)
    journal.ts           ouverture des articles dans la landing (URL mise à jour), sommaire, progression
    contact.ts           formulaire + prise de rendez-vous (calendrier, créneaux, confirmation, .ics)
  scenes/*.json          animations exportées de Figma (hero, services — versions desktop et mobile)
  generated/             figures et contenus des articles, générés depuis les scripts Figma
  data/                  textes du site (services, méthode, FAQ…) et articles
tools/                   scripts de génération (figures d’articles, export des animations Figma)
```

## Animations

* Les visuels animés (hero, 4 services) sont les composants Figma eux‑mêmes : chaque variante est exportée en JSON
  (`tools/figma-export/export-scene.js`) puis rejouée par `scene.ts`, qui apparie les calques d’un état à l’autre
  comme le Smart Animate de Figma. Sur mobile, ce sont les versions mobiles dessinées spécialement qui s’affichent.
* Les animations ne tournent que lorsqu’elles sont visibles, et respectent « réduire les animations » du système.

## Formulaire et rendez-vous

Les routes `/api/contact`, `/api/booking` et `/api/booking/slots` sont des fonctions Vercel (dossier `api/`)
qui écrivent dans Notion. `npm run dev` les sert aussi en local ; `npm test` vérifie leur contrat sans réseau.
Voir `api/README.md`.

## Journal

Les 3 articles vivent dans `src/generated/articles-*.json` (texte + figures). Chaque article a sa page
(`/journal/<slug>/`) pour le référencement ; depuis la landing, il s’ouvre à la place des cartes (desktop)
ou en plein écran (mobile), et l’URL change sans recharger la page.

## Mise en ligne

Build statique : déposer `dist/` sur Cloudflare Pages, Vercel ou Netlify (commande `npm run build`, dossier `dist`).
Penser à compléter `src/pages/mentions-legales.astro` (SIRET, adresse, hébergeur) et les liens LinkedIn / Instagram
dans `src/data/site.ts`.
