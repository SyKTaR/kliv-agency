# API — formulaire de contact

`POST /api/contact` (`api/contact.js`) valide la demande (`api/contact-data.mjs`) puis l'écrit :

- dans Notion, base « Leads & prospects » (écriture principale) ;
- dans Airtable (`appQiGvTkB5xty0ev/tblI15PkGslM3g5jW`) si `AIRTABLE_TOKEN` est défini (transition).

Les deux écritures partent en parallèle, chacune avec un timeout de 8 s. La réponse est `200 { success: true }` dès qu'au moins une réussit ; `500 { error: 'Envoi impossible pour le moment' }` si toutes échouent. Chaque échec est journalisé (`console.error`) avec la cible, le statut HTTP et le code d'erreur de l'API uniquement, jamais l'e-mail, le message ni la clé. Le honeypot `website` renvoie un faux succès sans aucune écriture.

Le serveur de dev Vite (`vite.config.js`) appelle la même fonction `deliverContact`, avec les variables lues par `loadEnv`.

## Variables d'environnement

| Variable | Requise | Rôle |
| --- | --- | --- |
| `NOTION_TOKEN` | oui | Clé de l'intégration Notion. L'intégration doit être connectée à la base « Leads & prospects ». Absente : l'écriture Notion est ignorée et journalisée. |
| `NOTION_LEADS_DATABASE_ID` | non | Id de la base. Par défaut `4249aba6b56c819b8145e4c96268a910`. |
| `AIRTABLE_TOKEN` | transition | Absente : pas d'écriture Airtable. |

## Correspondance « Type de projet »

Les valeurs des deux `<select name="type_projet">` (home et `/contact`) sont converties vers les options Notion par `TYPE_PROJET_TO_NOTION` dans `contact-data.mjs`. Une valeur inconnue devient `Autre`. Quand l'option Notion diffère de la valeur choisie, celle-ci est ajoutée à la fin du message (« Type de projet indiqué sur le formulaire : … »). Airtable reçoit toujours la valeur brute. Si un `<select>` change, mettre la table à jour : `npm test` échoue sur toute valeur sans correspondance.

## Retirer Airtable plus tard

1. Vérifier dans Notion que les demandes arrivent bien depuis quelques semaines.
2. Supprimer `AIRTABLE_TOKEN` des variables Vercel (et du `.env` local) : le code n'écrit plus dans Airtable, aucun changement de code nécessaire.
3. Nettoyage du code (facultatif) : retirer le bloc `AIRTABLE_TOKEN` de `deliverContact`, `AIRTABLE_URL`, et la construction de `fields` dans `prepareContact`, puis adapter les tests Airtable de `tests/contact-contract.mjs`.
4. Retirer la mention d'Airtable dans `src/pages/mentions-legales.html` (section Données personnelles).

## Tests

`npm test` (`tests/contact-contract.mjs`) : page, contrôleur navigateur dans un double de DOM, mapping Notion, découpage à 2000 caractères, handler avec `fetch` simulé (Notion seul, Airtable seul, double échec, timeout). Aucun appel réseau réel.
