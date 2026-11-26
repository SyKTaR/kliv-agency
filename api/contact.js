// Formulaire de contact : écrit le lead dans Notion (« Leads & prospects ») et,
// si AIRTABLE_TOKEN est défini, dans Airtable en parallèle. Voir api/README.md.
export default async function handler(req, res) {
  // Import dynamique : un import statique d'un .mjs provoque ERR_REQUIRE_ESM sur Vercel.
  const { deliverContact } = await import('./contact-data.mjs')
  const { status, json } = await deliverContact({ method: req.method, body: req.body, env: process.env })
  return res.status(status).json(json)
}
