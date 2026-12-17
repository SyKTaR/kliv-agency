# API — formulaire de contact et rendez-vous

Fonctions Vercel. Toute la logique est dans `_lib/leads.js` (le préfixe `_` évite qu’elle devienne une route).
Tout part dans la base Notion « Leads & prospects ». Aucun email n’est envoyé.

## Routes

| Route | Fichier | Rôle | Réponses |
| --- | --- | --- | --- |
| `POST /api/contact` | `contact.js` | Crée une fiche à partir du formulaire | `200 {success}`, `400`, `405`, `500` |
| `GET /api/booking/slots?date=AAAA-MM-JJ` | `booking/slots.js` | Créneaux libres du jour | `200 {slots}`, `400`, `405`, `500` |
| `POST /api/booking` | `booking.js` | Réserve un créneau | `200 {success, start, end}`, `400`, `405`, `409`, `500` |

Les erreurs répondent `{ error: "message en français" }`.

- Contact, champs JSON : `nom`, `email`, `message` (obligatoires), `telephone`, `entreprise`, `budget`, `projet`,
  `site_web` (pot de miel), `source_url`, `referrer`, `utm_*`.
- Rendez-vous : `date`, `time`, `nom`, `email` (obligatoires), `telephone`, `message`, `site_web`.
- Pot de miel rempli : `200 {success}` sans rien écrire.

## Créneaux

- Du lundi au vendredi : 09:30, 10:30, 11:00, 14:00, 15:30, 17:00, heure de Paris, 30 min.
- Un créneau disparaît s’il est passé, ou s’il chevauche une fiche au Statut `RDV` via `Date prochaine action`
  (sans heure de fin : 30 min).
- Week-ends et jours fériés (France métropolitaine, `api/_lib/holidays.js`) : jamais proposés ni acceptés.
- **Bloquer une plage** (congé, jour férié) : créer une fiche au Statut `RDV` avec une heure de début et de fin. Une plage de plus de 60 jours doit être coupée en plusieurs fiches.
- Au-delà de 100 jours, aucun créneau n'est proposé ni accepté.
  Une date sans heure ne bloque rien.
- **Changer le Statut d’un rendez-vous à venir libère son créneau.**
- Les jours fériés ne sont pas exclus automatiquement.
- Si Notion ne répond pas, la route renvoie une erreur, jamais de créneaux inventés.
- Deux réservations envoyées exactement en même temps pourraient passer toutes les deux.

## Limite anti-abus

- Par adresse IP et par instance de fonction (`LIMITS` dans `_lib/leads.js`) : 5 messages / 10 min, 3 réservations / heure, 60 lectures de créneaux / min. Au-delà : 429.
- `/api/booking/slots` est mis en cache 60 s par le CDN Vercel ; la réservation revérifie toujours le créneau dans Notion.
- Pour une limite globale stricte, ajouter une règle « Rate limit » sur `/api/*` dans le pare-feu Vercel (tableau de bord du projet).

## Variables d’environnement

| Variable | Requise | Rôle |
| --- | --- | --- |
| `NOTION_TOKEN` | oui | Clé de l’intégration Notion, connectée à la base, avec les droits **lire** et **insérer** le contenu |
| `NOTION_LEADS_DATABASE_ID` | non | Id de la base, par défaut `4249aba6b56c819b8145e4c96268a910` |

Notion-Version `2022-06-28`, timeout 8 s par appel. Les journaux ne contiennent que la route, le statut HTTP et le
code d’erreur Notion : ni email, ni message, ni clé.

## Propriétés Notion utilisées

| Propriété | Type | Contact | Rendez-vous |
| --- | --- | --- | --- |
| `Nom` | title | oui | oui |
| `Email` | email | oui | oui |
| `Téléphone` | phone_number | si donné | si donné |
| `Société` | rich_text | si donnée | — |
| `Message / besoin` | rich_text | message, budget, projet choisi | si envoyé (le site n’en demande pas) |
| `Type de projet` | select | voir ci-dessous | — |
| `Provenance` | rich_text | page, référent, UTM | — |
| `Origine` | select | « Formulaire site » | « Formulaire site » |
| `Statut` | status | « Nouveau » | « RDV » |
| `Date de réception` | date | oui | oui |
| `Date prochaine action` | date | — | début et fin du créneau |
| `Prochaine action` | rich_text | — | « Appel découverte 30 min réservé sur le site » |

« Votre projet » → `Type de projet` : Site sur mesure → Site vitrine, Automatisations & IA → Automatisation,
le reste → Autre. Quand les deux libellés diffèrent, le choix du visiteur est ajouté au message.

## En local et tests

`npm run dev` sert les mêmes fonctions (middleware dans `astro.config.mjs`). Sans `NOTION_TOKEN`, les routes
répondent `500`. **Avec un token dans l’environnement local, les envois écrivent dans la vraie base.**
Après une modification de `api/`, redémarrer le serveur de dev.

`npm test` : contrat des trois routes avec un `fetch` simulé, sans réseau.
