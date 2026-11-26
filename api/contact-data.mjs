const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const AIRTABLE_URL = 'https://api.airtable.com/v0/appQiGvTkB5xty0ev/tblI15PkGslM3g5jW'
export const NOTION_PAGES_URL = 'https://api.notion.com/v1/pages'
export const NOTION_VERSION = '2022-06-28'
export const DEFAULT_NOTION_DATABASE_ID = '4249aba6b56c819b8145e4c96268a910'
export const NOTION_TEXT_LIMIT = 2000
export const DEFAULT_TIMEOUT_MS = 8000

export const MESSAGES = {
  method: 'Méthode non autorisée',
  invalid: 'Données invalides',
  fields: 'Vérifiez les champs requis et leur longueur',
  failure: 'Envoi impossible pour le moment',
}

// Options de la propriété select « Type de projet » de la base Notion « Leads & prospects ».
export const NOTION_TYPE_OPTIONS = ['Site vitrine', 'E-commerce', 'Outil interne / CRM', 'Automatisation', 'Branding', 'Autre']

// Valeurs réelles des <select name="type_projet"> du site → option Notion.
// Home (src/pages/index.html) puis page /contact (src/pages/contact.html).
const TYPE_PROJET_TO_NOTION = {
  'Site vitrine': 'Site vitrine',
  'Landing page': 'Site vitrine',
  'Site e-commerce': 'E-commerce',
  'Branding': 'Branding',
  'Refonte de site': 'Site vitrine',
  'Autre': 'Autre',
  'Site web': 'Site vitrine',
  'Identité de marque': 'Branding',
  'Outil métier': 'Outil interne / CRM',
  'CRM et tableau de bord': 'Outil interne / CRM',
  'Accompagnement': 'Autre',
}

const SOURCE_KEYS = ['source_url', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']

export function mapTypeProjet(value) {
  if (!value) return { option: null, known: true }
  if (Object.hasOwn(TYPE_PROJET_TO_NOTION, value)) return { option: TYPE_PROJET_TO_NOTION[value], known: true }
  return { option: 'Autre', known: false }
}

export function prepareContact(body, { now = new Date() } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: MESSAGES.invalid }
  const value = (key, max) => typeof body[key] === 'string' ? body[key].trim().slice(0, max + 1) : ''
  if (value('website', 200)) return { spam: true }
  const nom = value('nom', 120)
  const email = value('email', 254)
  const societe = value('societe', 120)
  const telephone = value('telephone', 50)
  const typeProjet = value('type_projet', 100)
  const message = value('message', 5000)
  if (!nom || nom.length > 120 || !emailPattern.test(email) || email.length > 254 ||
      !message || message.length > 5000 || societe.length > 120 ||
      telephone.length > 50 || typeProjet.length > 100) {
    return { error: MESSAGES.fields }
  }
  const source = SOURCE_KEYS
    .map(key => [key, value(key, 500)])
    .filter(([, entry]) => entry && entry.length <= 500)
    .map(([key, entry]) => `${key}: ${entry.replace(/[\r\n]+/g, ' ')}`)
  const receivedAt = now.toISOString()
  const fields = {
    'Nom complet': nom,
    'Email': email,
    'Projet': source.length ? `${message}\n\nProvenance\n${source.join('\n')}` : message,
    'Date de réception': receivedAt,
    'Statut lead': 'Nouveau',
  }
  if (societe) fields['Société'] = societe
  if (telephone) fields['Téléphone'] = telephone
  if (typeProjet) fields['Type de projet'] = typeProjet
  const data = { nom, email, societe, telephone, typeProjet, message, source, receivedAt }
  return { fields, data }
}

// Découpe un texte en objets rich_text de 2000 unités UTF-16 au plus (limite Notion),
// sans couper un caractère sur deux segments. Rien n'est tronqué.
export function toRichText(text) {
  const parts = []
  let current = ''
  for (const char of text) {
    if (current.length + char.length > NOTION_TEXT_LIMIT) {
      parts.push(current)
      current = ''
    }
    current += char
  }
  if (current) parts.push(current)
  return parts.map(content => ({ type: 'text', text: { content } }))
}

// Construit le corps de POST /v1/pages pour la base « Leads & prospects ». Fonction pure.
export function buildNotionPage(data, databaseId) {
  // Valeur inconnue → « Autre » ; dès que l'option diffère de la valeur saisie,
  // la valeur brute est recopiée dans le message pour ne rien perdre.
  const { option } = mapTypeProjet(data.typeProjet)
  const message = option && option !== data.typeProjet
    ? `${data.message}\n\nType de projet indiqué sur le formulaire : ${data.typeProjet}`
    : data.message
  const properties = {
    'Nom': { title: toRichText(data.nom) },
    'Email': { email: data.email },
    'Message / besoin': { rich_text: toRichText(message) },
    'Date de réception': { date: { start: data.receivedAt } },
    'Origine': { select: { name: 'Formulaire site' } },
    'Statut': { status: { name: 'Nouveau' } },
  }
  if (data.societe) properties['Société'] = { rich_text: toRichText(data.societe) }
  if (data.telephone) properties['Téléphone'] = { phone_number: data.telephone }
  if (option) properties['Type de projet'] = { select: { name: option } }
  if (data.source.length) properties['Provenance'] = { rich_text: toRichText(data.source.join('\n')) }
  return { parent: { database_id: databaseId }, properties }
}

async function postJson(fetchImpl, url, headers, payload, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new Error(`timeout ${timeoutMs} ms`)), timeoutMs)
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    if (response.ok) return { ok: true }
    // Seuls le statut HTTP et le code d'erreur sont journalisés : le message d'erreur
    // des API peut reprendre des valeurs envoyées (e-mail, texte).
    let code = ''
    try {
      const body = await response.json()
      code = body?.code || body?.error?.type || (typeof body?.error === 'string' ? body.error : '')
    } catch { /* corps illisible : on garde le statut seul */ }
    return { ok: false, reason: `HTTP ${response.status}${code ? ` ${String(code).slice(0, 60)}` : ''}` }
  } catch (error) {
    const reason = controller.signal.aborted ? `timeout ${timeoutMs} ms` : `${error?.name || 'Error'}: ${String(error?.message || '').slice(0, 120)}`
    return { ok: false, reason }
  } finally {
    clearTimeout(timer)
  }
}

// Logique partagée par la fonction Vercel (api/contact.js) et le serveur de dev Vite.
// Retourne { status, json } : mêmes codes et messages que la version Airtable seule.
export async function deliverContact({ method, body, env, fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS, logger = console }) {
  if (method !== 'POST') return { status: 405, json: { error: MESSAGES.method } }
  const prepared = prepareContact(body)
  if (prepared.spam) return { status: 200, json: { success: true } }
  if (prepared.error) return { status: 400, json: { error: prepared.error } }

  const writes = []
  if (env.NOTION_TOKEN) {
    const databaseId = env.NOTION_LEADS_DATABASE_ID || DEFAULT_NOTION_DATABASE_ID
    writes.push(['Notion', postJson(fetchImpl, NOTION_PAGES_URL, {
      Authorization: `Bearer ${env.NOTION_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
    }, buildNotionPage(prepared.data, databaseId), timeoutMs)])
  } else {
    logger.error('Contact: écriture Notion ignorée (NOTION_TOKEN absent)')
  }
  if (env.AIRTABLE_TOKEN) {
    writes.push(['Airtable', postJson(fetchImpl, AIRTABLE_URL, {
      Authorization: `Bearer ${env.AIRTABLE_TOKEN}`,
    }, { fields: prepared.fields, typecast: true }, timeoutMs)])
  }

  const results = await Promise.all(writes.map(([, promise]) => promise))
  writes.forEach(([target], index) => {
    if (!results[index].ok) logger.error(`Contact: échec ${target} (${results[index].reason})`)
  })
  if (results.some(result => result.ok)) return { status: 200, json: { success: true } }
  return { status: 500, json: { error: MESSAGES.failure } }
}
