// Contrat du formulaire de contact : page, contrôleur navigateur (double de DOM),
// préparation des données, payload Notion et handler API avec fetch simulé.
// Aucun appel réseau réel : globalThis.fetch est remplacé avant tout appel.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import vm from 'node:vm'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const {
  prepareContact, buildNotionPage, mapTypeProjet, toRichText,
  NOTION_TYPE_OPTIONS, DEFAULT_NOTION_DATABASE_ID,
} = await import(pathToFileURL(`${root}api/contact-data.mjs`))

const fixture = { nom: 'Recette locale', email: 'recette@example.test', societe: 'Test local', telephone: '01 23 45 67 89', type_projet: 'Site vitrine', message: 'Vérification locale sans envoi réel.', website: '' }
const checks = []
const check = async (name, fn) => { await fn(); checks.push(name) }
const textOf = richText => richText.map(part => part.text.content).join('')

// --- Page HTML -------------------------------------------------------------
const contactPage = await fs.readFile(`${root}src/pages/contact.html`, 'utf8')
const homePage = await fs.readFile(`${root}src/pages/index.html`, 'utf8')
const selectValues = html => {
  const select = html.match(/<select id="type_projet"[^>]*>([\s\S]*?)<\/select>/)[1]
  return [...select.matchAll(/<option(?: value="([^"]*)")?>([^<]*)<\/option>/g)]
    .map(([, value, label]) => value ?? label)
    .filter(Boolean)
}

await check('La page contact conserve les champs et la destination API', () => {
  assert.match(contactPage, /<form[^>]+id="contact-form"[^>]+action="\/api\/contact"[^>]+method="post"/)
  for (const name of ['nom', 'email', 'societe', 'telephone', 'type_projet', 'message', 'website']) {
    assert.match(contactPage, new RegExp(`name="${name}"`))
  }
  assert.match(contactPage, /id="nom"[^>]+required/)
  assert.match(contactPage, /id="email"[^>]+required/)
  assert.match(contactPage, /id="message"[^>]+required/)
})

// --- Correspondance des types de projet ------------------------------------
await check('Chaque valeur réelle des deux <select> a une correspondance Notion explicite', () => {
  const values = [...selectValues(homePage), ...selectValues(contactPage)]
  assert.ok(values.length >= 12, `valeurs lues : ${values.join(', ')}`)
  for (const value of values) {
    const mapped = mapTypeProjet(value)
    assert.equal(mapped.known, true, `valeur sans correspondance : ${value}`)
    assert.ok(NOTION_TYPE_OPTIONS.includes(mapped.option), `${value} → ${mapped.option}`)
  }
})
await check('Table de correspondance : valeurs attendues', () => {
  const expected = {
    'Site vitrine': 'Site vitrine', 'Landing page': 'Site vitrine', 'Site e-commerce': 'E-commerce',
    'Branding': 'Branding', 'Refonte de site': 'Site vitrine', 'Autre': 'Autre',
    'Site web': 'Site vitrine', 'Identité de marque': 'Branding', 'Outil métier': 'Outil interne / CRM',
    'CRM et tableau de bord': 'Outil interne / CRM', 'Accompagnement': 'Autre',
  }
  for (const [value, option] of Object.entries(expected)) assert.equal(mapTypeProjet(value).option, option, value)
  assert.deepEqual(mapTypeProjet(''), { option: null, known: true })
})

// --- Préparation (contrat Airtable inchangé) -------------------------------
await check('Le contrat accepte tous les champs de la home (champs Airtable inchangés)', () => {
  const result = prepareContact(fixture)
  assert.equal(result.error, undefined)
  assert.equal(result.fields['Nom complet'], fixture.nom)
  assert.equal(result.fields['Société'], fixture.societe)
  assert.equal(result.fields['Téléphone'], fixture.telephone)
  assert.equal(result.fields['Type de projet'], fixture.type_projet)
  assert.equal(result.fields['Statut lead'], 'Nouveau')
})
await check('Les six types de projet de la home restent transmis bruts à Airtable', () => {
  for (const type_projet of ['Site vitrine', 'Landing page', 'Site e-commerce', 'Branding', 'Refonte de site', 'Autre']) {
    assert.equal(prepareContact({ ...fixture, type_projet }).fields['Type de projet'], type_projet)
  }
})
await check('Les champs facultatifs absents restent valides', () => assert.ok(prepareContact({ nom: fixture.nom, email: fixture.email, message: fixture.message }).fields))
await check('Le honeypot neutralise le spam', () => assert.equal(prepareContact({ ...fixture, website: 'spam' }).spam, true))
await check('Les champs requis, email et limites restent validés', () => {
  for (const patch of [{ nom: '' }, { email: 'invalide' }, { message: '' }, { message: 'x'.repeat(5001) }, { societe: 'x'.repeat(121) }]) assert.ok(prepareContact({ ...fixture, ...patch }).error)
  assert.equal(prepareContact(null).error, 'Données invalides')
})
await check('La provenance est conservée côté Airtable', () => assert.match(prepareContact({ ...fixture, utm_source: 'recette', source_url: 'https://example.test/#contact' }).fields.Projet, /utm_source: recette/))

// --- Payload Notion --------------------------------------------------------
const receivedAt = '2026-11-26T10:15:00.000Z'
const fullInput = {
  ...fixture, type_projet: 'Site e-commerce',
  source_url: 'https://www.kliv-agency.fr/contact?utm_source=recette', referrer: 'https://www.google.com/',
  utm_source: 'recette', utm_medium: 'cpc', utm_campaign: 'hiver', utm_content: 'annonce-a', utm_term: 'agence web',
}

await check('Mapping Notion complet : noms et types de propriétés exacts', () => {
  const prepared = prepareContact(fullInput, { now: new Date(receivedAt) })
  const page = buildNotionPage(prepared.data, 'db-test')
  assert.deepEqual(page.parent, { database_id: 'db-test' })
  const p = page.properties
  assert.deepEqual(Object.keys(p).sort(), ['Date de réception', 'Email', 'Message / besoin', 'Nom', 'Origine', 'Provenance', 'Société', 'Statut', 'Type de projet', 'Téléphone'].sort())
  assert.deepEqual(p['Nom'], { title: [{ type: 'text', text: { content: fixture.nom } }] })
  assert.deepEqual(p['Société'], { rich_text: [{ type: 'text', text: { content: fixture.societe } }] })
  assert.deepEqual(p['Email'], { email: fixture.email })
  assert.deepEqual(p['Téléphone'], { phone_number: fixture.telephone })
  assert.deepEqual(p['Type de projet'], { select: { name: 'E-commerce' } })
  assert.deepEqual(p['Message / besoin'], { rich_text: [{ type: 'text', text: { content: `${fixture.message}\n\nType de projet indiqué sur le formulaire : Site e-commerce` } }] })
  assert.equal(textOf(p['Provenance'].rich_text), [
    'source_url: https://www.kliv-agency.fr/contact?utm_source=recette', 'referrer: https://www.google.com/',
    'utm_source: recette', 'utm_medium: cpc', 'utm_campaign: hiver', 'utm_content: annonce-a', 'utm_term: agence web',
  ].join('\n'))
  assert.deepEqual(p['Date de réception'], { date: { start: receivedAt } })
  assert.deepEqual(p['Origine'], { select: { name: 'Formulaire site' } })
  assert.deepEqual(p['Statut'], { status: { name: 'Nouveau' } })
})
await check('Même date de réception pour Airtable et Notion', () => {
  const prepared = prepareContact(fixture, { now: new Date(receivedAt) })
  assert.equal(prepared.fields['Date de réception'], receivedAt)
  assert.equal(buildNotionPage(prepared.data, 'db').properties['Date de réception'].date.start, receivedAt)
})
await check('Valeur identique à l’option Notion : message inchangé', () => {
  const { data } = prepareContact(fixture)
  assert.equal(textOf(buildNotionPage(data, 'db').properties['Message / besoin'].rich_text), fixture.message)
})
await check('Champs facultatifs vides : propriétés omises, pas de valeur vide envoyée', () => {
  const { data } = prepareContact({ nom: fixture.nom, email: fixture.email, message: fixture.message })
  const p = buildNotionPage(data, 'db').properties
  for (const key of ['Société', 'Téléphone', 'Type de projet', 'Provenance']) assert.equal(key in p, false, key)
  assert.equal(textOf(p['Message / besoin'].rich_text), fixture.message)
})
await check('Type de projet inconnu → Autre, valeur brute recopiée dans le message', () => {
  const { data } = prepareContact({ ...fixture, type_projet: 'Application mobile' })
  const p = buildNotionPage(data, 'db').properties
  assert.deepEqual(p['Type de projet'], { select: { name: 'Autre' } })
  assert.match(textOf(p['Message / besoin'].rich_text), /Type de projet indiqué sur le formulaire : Application mobile$/)
})
await check('Message > 2000 caractères : découpé en segments ≤ 2000, rien de tronqué', () => {
  const message = `${'a'.repeat(1999)}é${'b'.repeat(2500)}😀${'c'.repeat(499)}`
  assert.equal(message.length, 5001) // 1999 + 1 + 2500 + 2 (emoji) + 499
  const { data } = prepareContact({ ...fixture, message: message.slice(0, 5000) })
  assert.ok(data, 'message de 5000 caractères accepté')
  const parts = buildNotionPage(data, 'db').properties['Message / besoin'].rich_text
  assert.ok(parts.length >= 3)
  for (const part of parts) assert.ok(part.text.content.length <= 2000, `segment de ${part.text.content.length}`)
  assert.equal(textOf(parts), message.slice(0, 5000))
})
await check('Découpage : aucune paire de substitution coupée (emoji en limite de segment)', () => {
  const parts = toRichText(`${'x'.repeat(1999)}😀y`)
  assert.deepEqual(parts.map(part => part.text.content.length), [1999, 3])
  assert.equal(textOf(parts), `${'x'.repeat(1999)}😀y`)
})
await check('Provenance longue (7 × 500 caractères) découpée sans perte', () => {
  const long = Object.fromEntries(['source_url', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].map(key => [key, 'v'.repeat(500)]))
  const { data } = prepareContact({ ...fixture, ...long })
  const parts = buildNotionPage(data, 'db').properties['Provenance'].rich_text
  assert.ok(parts.length > 1)
  for (const part of parts) assert.ok(part.text.content.length <= 2000)
  assert.equal(textOf(parts).split('\n').length, 7)
})

// --- Contrôleur navigateur (double de DOM, inchangé) -----------------------
const script = await fs.readFile(`${root}src/js/contact.js`, 'utf8')
async function exercise({ ok = true, valid = true, path = '/pages/index.html?utm_source=recette#contact', throwNetwork = false } = {}) {
  let submit, request, replaced, focused = false
  const button = { disabled: false }
  const error = { hidden: true }; const success = { hidden: true, focus() { focused = true } }
  const attributes = new Map()
  const form = { hidden: false, reportValidity: () => valid, querySelector: () => button, addEventListener: (event, fn) => { if (event === 'submit') submit = fn }, setAttribute: (k, v) => attributes.set(k, v), removeAttribute: k => attributes.delete(k) }
  const location = new URL(path, 'https://example.test')
  const context = vm.createContext({
    document: { getElementById: id => ({ 'contact-form': form, 'contact-success': success, 'contact-error': error }[id]), referrer: 'https://example.test/referrer' },
    window: {}, location, history: { replaceState: (_a, _b, url) => replaced = String(url) }, URL, URLSearchParams,
    FormData: class { *[Symbol.iterator]() { yield* Object.entries(fixture) } },
    fetch: async (url, options) => { request = { url, ...options }; if (throwNetwork) throw new Error('Network test'); return { ok, status: ok ? 200 : 500 } },
  })
  vm.runInContext(script, context)
  await submit({ preventDefault() {} })
  return { request, replaced, form, error, success, button, attributes, focused }
}
let state = await exercise()
await check('Le contrôleur réel émet un POST JSON vers /api/contact', () => {
  assert.equal(state.request.url, '/api/contact'); assert.equal(state.request.method, 'POST')
  const payload = JSON.parse(state.request.body)
  assert.equal(payload.nom, fixture.nom); assert.equal(payload.utm_source, 'recette')
})
await check('Succès : formulaire masqué, message affiché', () => { assert.equal(state.form.hidden, true); assert.equal(state.success.hidden, false); assert.equal(state.focused, true) })
state = await exercise({ ok: false })
await check('Erreur HTTP : erreur visible et nouvelle tentative possible', () => { assert.equal(state.error.hidden, false); assert.equal(state.button.disabled, false) })

// --- Handler API avec fetch simulé -----------------------------------------
const { default: handler } = await import(pathToFileURL(`${root}api/contact.js`))
const NOTION_URL = 'https://api.notion.com/v1/pages'
const AIRTABLE_PREFIX = 'https://api.airtable.com/v0/'
const originalFetch = globalThis.fetch
const originalError = console.error
const envKeys = ['NOTION_TOKEN', 'NOTION_LEADS_DATABASE_ID', 'AIRTABLE_TOKEN']
const originalEnv = Object.fromEntries(envKeys.map(key => [key, process.env[key]]))

async function call({ env = {}, body = fixture, method = 'POST', notion = 'ok', airtable = 'ok' } = {}) {
  for (const key of envKeys) delete process.env[key]
  Object.assign(process.env, env)
  const requests = []
  const logs = []
  const reply = mode => {
    if (mode === 'ok') return { ok: true, status: 200, json: async () => ({ id: 'x' }) }
    if (mode === 'throw') throw new Error('réseau simulé')
    return { ok: false, status: mode, json: async () => ({ code: 'validation_error', message: `contient ${fixture.email}` }) }
  }
  globalThis.fetch = async (url, options) => {
    requests.push({ url, headers: options.headers, body: JSON.parse(options.body), signal: options.signal })
    return reply(url === NOTION_URL ? notion : airtable)
  }
  console.error = (...args) => logs.push(args.map(String).join(' '))
  const response = { code: null, body: null, status(code) { this.code = code; return this }, json(payload) { this.body = payload; return this } }
  try { await handler({ method, body }, response) } finally { console.error = originalError }
  return { response, requests, logs, notionReq: requests.find(r => r.url === NOTION_URL), airtableReq: requests.find(r => r.url.startsWith(AIRTABLE_PREFIX)) }
}
const bothEnv = { NOTION_TOKEN: 'notion-test-token', AIRTABLE_TOKEN: 'airtable-test-token' }
const assertNoPersonalData = logs => {
  for (const line of logs) {
    assert.doesNotMatch(line, /recette@example\.test/, 'e-mail dans les logs')
    assert.doesNotMatch(line, /Vérification locale/, 'message dans les logs')
    assert.doesNotMatch(line, /test-token/, 'secret dans les logs')
  }
}

try {
  let r = await call({ env: bothEnv })
  await check('Double écriture : Notion et Airtable appelés, 200 { success: true }', () => {
    assert.equal(r.response.code, 200); assert.deepEqual(r.response.body, { success: true })
    assert.equal(r.requests.length, 2)
    assert.equal(r.notionReq.headers.Authorization, 'Bearer notion-test-token')
    assert.equal(r.notionReq.headers['Notion-Version'], '2022-06-28')
    assert.deepEqual(r.notionReq.body.parent, { database_id: DEFAULT_NOTION_DATABASE_ID })
    assert.equal(DEFAULT_NOTION_DATABASE_ID, '4249aba6b56c819b8145e4c96268a910')
    assert.equal(r.notionReq.body.properties['Statut'].status.name, 'Nouveau')
    assert.equal(r.airtableReq.url, 'https://api.airtable.com/v0/appQiGvTkB5xty0ev/tblI15PkGslM3g5jW')
    assert.equal(r.airtableReq.body.typecast, true)
    assert.equal(r.airtableReq.body.fields['Société'], fixture.societe)
    assert.ok(r.notionReq.signal instanceof AbortSignal && r.airtableReq.signal instanceof AbortSignal, 'timeout via AbortSignal')
    assert.equal(r.logs.length, 0)
  })
  r = await call({ env: { ...bothEnv, NOTION_LEADS_DATABASE_ID: 'db-surcharge' } })
  await check('NOTION_LEADS_DATABASE_ID surcharge l’id par défaut', () => assert.deepEqual(r.notionReq.body.parent, { database_id: 'db-surcharge' }))
  r = await call({ env: bothEnv, body: { ...fixture, website: 'spam' } })
  await check('Honeypot : faux succès, aucun appel Notion ni Airtable', () => { assert.equal(r.response.code, 200); assert.deepEqual(r.response.body, { success: true }); assert.equal(r.requests.length, 0) })
  r = await call({ env: bothEnv, body: { ...fixture, email: 'invalide' } })
  await check('Validation : 400 avec le message actuel, aucun appel', () => { assert.equal(r.response.code, 400); assert.deepEqual(r.response.body, { error: 'Vérifiez les champs requis et leur longueur' }); assert.equal(r.requests.length, 0) })
  r = await call({ env: bothEnv, method: 'GET' })
  await check('Méthode autre que POST : 405 avec le message actuel', () => { assert.equal(r.response.code, 405); assert.deepEqual(r.response.body, { error: 'Méthode non autorisée' }) })
  r = await call({ env: { NOTION_TOKEN: 'notion-test-token' } })
  await check('Notion seul (AIRTABLE_TOKEN absent) : Airtable non appelé, 200', () => { assert.equal(r.response.code, 200); assert.equal(r.requests.length, 1); assert.ok(r.notionReq); assert.equal(r.logs.length, 0) })
  r = await call({ env: bothEnv, airtable: 503 })
  await check('Notion réussit, Airtable échoue : 200 et échec Airtable journalisé', () => { assert.equal(r.response.code, 200); assert.equal(r.logs.length, 1); assert.match(r.logs[0], /Airtable/); assertNoPersonalData(r.logs) })
  r = await call({ env: { AIRTABLE_TOKEN: 'airtable-test-token' } })
  await check('Airtable seul (NOTION_TOKEN absent) : 200, absence de clé Notion journalisée', () => { assert.equal(r.response.code, 200); assert.equal(r.requests.length, 1); assert.ok(r.airtableReq); assert.match(r.logs.join('\n'), /NOTION_TOKEN/); assertNoPersonalData(r.logs) })
  r = await call({ env: bothEnv, notion: 400 })
  await check('Notion échoue, Airtable réussit : 200 et échec Notion journalisé sans données personnelles', () => { assert.equal(r.response.code, 200); assert.equal(r.logs.length, 1); assert.match(r.logs[0], /Notion.*400.*validation_error/); assertNoPersonalData(r.logs) })
  r = await call({ env: bothEnv, notion: 'throw', airtable: 500 })
  await check('Double échec : 500 avec le message actuel, deux échecs journalisés', () => { assert.equal(r.response.code, 500); assert.deepEqual(r.response.body, { error: 'Envoi impossible pour le moment' }); assert.equal(r.logs.length, 2); assertNoPersonalData(r.logs) })
  r = await call({ env: {} })
  await check('Aucune clé configurée : 500, aucun appel réseau', () => { assert.equal(r.response.code, 500); assert.equal(r.requests.length, 0); assertNoPersonalData(r.logs) })
  // Timeout : un fetch qui ne répond jamais doit être interrompu par l'AbortSignal.
  const { deliverContact } = await import(pathToFileURL(`${root}api/contact-data.mjs`))
  const hanging = (_url, { signal }) => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
  console.error = () => {}
  const started = Date.now()
  const timed = await deliverContact({ method: 'POST', body: fixture, env: bothEnv, fetchImpl: hanging, timeoutMs: 50 }).finally(() => { console.error = originalError })
  await check('Timeout : appels bloqués interrompus, 500 rapide', () => { assert.equal(timed.status, 500); assert.ok(Date.now() - started < 1000) })
} finally {
  globalThis.fetch = originalFetch
  console.error = originalError
  for (const key of envKeys) { if (originalEnv[key] === undefined) delete process.env[key]; else process.env[key] = originalEnv[key] }
}

// --- Mentions légales ------------------------------------------------------
const legal = await fs.readFile(`${root}src/pages/mentions-legales.html`, 'utf8')
await check('Mentions légales : Notion (Notion Labs, Inc.) et Airtable cités', () => { assert.match(legal, /Notion Labs, Inc\./); assert.match(legal, /Airtable/) })

console.log(checks.map((name, i) => `ok ${i + 1} - ${name}`).join('\n'))
console.log(`PASS — ${checks.length} contrôles du contrat contact. Aucun appel réseau réel.`)
