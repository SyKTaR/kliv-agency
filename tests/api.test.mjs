// Contrat des routes /api, avec un fetch simulé : aucun appel réseau, aucune écriture Notion.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKING_ACTION, DEFAULT_NOTION_DATABASE_ID, LOOKBACK_DAYS, MESSAGES, SLOTS, buildContactPage, deliverBooking, deliverContact,
  deliverSlots, freeSlots, mapProjet, parisDateTime, prepareContact, toHandler, toRichText,
} from '../api/_lib/leads.js';
import { holidays, isHoliday } from '../api/_lib/holidays.js';

globalThis.fetch = () => { throw new Error('Appel réseau interdit dans les tests'); };

const now = new Date('2026-12-10T09:00:00Z'); // jeudi, 10:00 à Paris
const env = { NOTION_TOKEN: 'jeton-de-test' };
const silent = { error() {} };
const form = {
  nom: 'Camille Test', email: 'camille@example.test', telephone: '06 00 00 00 00', entreprise: 'Atelier Test',
  budget: 'Entre 3 000 et 8 000 €', projet: 'Site sur mesure', message: 'Bonjour', site_web: '',
};
const booking = { date: '2026-12-14', time: '09:30', nom: 'Camille Test', email: 'camille@example.test' };

const json = (body, status = 200) => ({ ok: status < 300, status, json: async () => body });
const appointment = (start, end) => ({ properties: { 'Date prochaine action': { date: { start, end } } } });
function fakeNotion({ appointments = [], createStatus = 200 } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    if (url.endsWith('/query')) return json({ results: appointments, has_more: false });
    return json(createStatus < 300 ? { id: 'x' } : { code: 'validation_error', message: form.email }, createStatus);
  };
  return { calls, fetchImpl };
}
const call = (deliver, options) => deliver({ env, now, logger: silent, ...options });

test('validation du formulaire', () => {
  for (const patch of [{ nom: '' }, { email: 'pas-un-email' }, { message: '  ' }, { message: 'a'.repeat(5001) }, { nom: 'a'.repeat(121) }]) {
    assert.equal(prepareContact({ ...form, ...patch }).error, MESSAGES.fields, JSON.stringify(Object.keys(patch)));
  }
  assert.equal(prepareContact(null).error, MESSAGES.invalid);
  assert.equal(prepareContact([]).error, MESSAGES.invalid);
});

test('correspondance « Votre projet » → « Type de projet »', () => {
  assert.equal(mapProjet('Site sur mesure'), 'Site vitrine');
  assert.equal(mapProjet('Automatisations & IA'), 'Automatisation');
  for (const other of ['Design d’interface', 'SEO & GEO', 'Autre', 'toString']) assert.equal(mapProjet(other), 'Autre');
  assert.equal(mapProjet(''), null);
});

test('message : corps Notion conforme au schéma', async () => {
  const notion = fakeNotion();
  const result = await call(deliverContact, {
    method: 'POST', fetchImpl: notion.fetchImpl,
    body: { ...form, source_url: 'https://kliv-agency.fr/', referrer: 'https://example.test/\nx', utm_source: 'google' },
  });
  assert.deepEqual(result, { status: 200, json: { success: true } });
  assert.equal(notion.calls.length, 1);
  const [{ url, headers, body }] = notion.calls;
  assert.equal(url, 'https://api.notion.com/v1/pages');
  assert.equal(headers['Notion-Version'], '2022-06-28');
  assert.equal(body.parent.database_id, DEFAULT_NOTION_DATABASE_ID);
  const rich = content => ({ rich_text: [{ type: 'text', text: { content } }] });
  assert.deepEqual(body.properties, {
    'Nom': { title: rich('Camille Test').rich_text },
    'Email': { email: 'camille@example.test' },
    'Téléphone': { phone_number: '06 00 00 00 00' },
    'Société': rich('Atelier Test'),
    'Message / besoin': rich('Bonjour\n\nBudget estimé : Entre 3 000 et 8 000 €\n\nType de projet indiqué sur le formulaire : Site sur mesure'),
    'Type de projet': { select: { name: 'Site vitrine' } },
    'Origine': { select: { name: 'Formulaire site' } },
    'Statut': { status: { name: 'Nouveau' } },
    'Date de réception': { date: { start: now.toISOString() } },
    'Provenance': rich('source_url: https://kliv-agency.fr/\nreferrer: https://example.test/ x\nutm_source: google'),
  });
});

test('choix « Autre » non répété, champs facultatifs omis, base surchargeable', () => {
  const { data } = prepareContact({ ...form, projet: 'Autre', budget: '', telephone: '', entreprise: '' }, { now });
  const page = buildContactPage(data, 'autre-base');
  assert.equal(page.parent.database_id, 'autre-base');
  assert.equal(page.properties['Message / besoin'].rich_text[0].text.content, 'Bonjour');
  for (const key of ['Téléphone', 'Société', 'Provenance']) assert.equal(page.properties[key], undefined);
});

test('découpage rich_text à 2000 sans couper un caractère', () => {
  const text = `${'a'.repeat(1999)}😀${'b'.repeat(2500)}`;
  const parts = toRichText(text);
  assert.ok(parts.every(p => p.text.content.length <= 2000));
  assert.equal(parts.map(p => p.text.content).join(''), text);
  assert.equal(parts[0].text.content.length, 1999);
});

test('pot de miel : réponse 200 sans aucun appel', async () => {
  const notion = fakeNotion();
  for (const [deliver, body] of [[deliverContact, form], [deliverBooking, booking]]) {
    const result = await call(deliver, { method: 'POST', body: { ...body, site_web: 'spam' }, fetchImpl: notion.fetchImpl });
    assert.equal(result.status, 200);
  }
  assert.equal(notion.calls.length, 0);
});

test('méthodes refusées', async () => {
  assert.equal((await call(deliverContact, { method: 'GET' })).status, 405);
  assert.equal((await call(deliverBooking, { method: 'GET' })).status, 405);
  assert.equal((await call(deliverSlots, { method: 'POST' })).status, 405);
});

test('échec Notion → 500, journal sans donnée personnelle', async () => {
  const logs = [];
  const logger = { error: line => logs.push(line) };
  const notion = fakeNotion({ createStatus: 400 });
  const a = await call(deliverContact, { method: 'POST', body: form, fetchImpl: notion.fetchImpl, logger });
  const b = await call(deliverBooking, { method: 'POST', body: booking, fetchImpl: notion.fetchImpl, logger });
  const c = await call(deliverSlots, { method: 'GET', query: { date: booking.date }, logger, fetchImpl: async () => json({}, 500) });
  assert.deepEqual([a.status, b.status, c.status], [500, 500, 500]);
  assert.equal(c.json.slots, undefined);
  assert.equal(logs.length, 3);
  assert.doesNotMatch(logs.join(), /camille|Bonjour|jeton-de-test|06 00/i);
});

test('sans NOTION_TOKEN : erreur propre, aucun appel', async () => {
  const notion = fakeNotion();
  const options = { env: {}, fetchImpl: notion.fetchImpl };
  assert.equal((await call(deliverContact, { ...options, method: 'POST', body: form })).status, 500);
  assert.equal((await call(deliverSlots, { ...options, method: 'GET', query: { date: booking.date } })).status, 500);
  assert.equal((await call(deliverBooking, { ...options, method: 'POST', body: booking })).status, 500);
  assert.equal(notion.calls.length, 0);
});

test('timeout → 500', async () => {
  const logs = [];
  const hang = (url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('abort'))));
  const result = await call(deliverContact, {
    method: 'POST', body: form, fetchImpl: hang, timeoutMs: 20, logger: { error: line => logs.push(line) },
  });
  assert.equal(result.status, 500);
  assert.match(logs[0], /timeout 20 ms/);
});

test('heure de Paris : hiver, été, jour du changement', () => {
  assert.equal(parisDateTime('2026-12-14', '09:30').iso, '2026-12-14T09:30:00+01:00');
  assert.equal(parisDateTime('2027-06-14', '09:30').iso, '2027-06-14T09:30:00+02:00');
  assert.equal(parisDateTime('2027-03-29', '09:30').iso, '2027-03-29T09:30:00+02:00');
});

test('créneaux pris retirés (chevauchement, UTC, date seule)', async () => {
  const notion = fakeNotion({
    appointments: [
      appointment('2026-12-14T09:30:00.000+01:00', '2026-12-14T10:00:00.000+01:00'),
      appointment('2026-12-14T13:00:00.000Z'), // 14:00 à Paris, sans fin
      appointment('2026-12-14T15:00:00.000+01:00', '2026-12-14T17:15:00.000+01:00'), // saisi à la main
      appointment('2026-12-14'), // date sans heure : ne bloque rien
    ],
  });
  const result = await call(deliverSlots, { method: 'GET', query: { date: '2026-12-14' }, fetchImpl: notion.fetchImpl });
  assert.deepEqual(result.json, { slots: ['10:30', '11:00'] });
  assert.equal(notion.calls[0].url, `https://api.notion.com/v1/databases/${DEFAULT_NOTION_DATABASE_ID}/query`);
  assert.deepEqual(notion.calls[0].body.filter.and[0], { property: 'Statut', status: { equals: 'RDV' } });
  assert.deepEqual(freeSlots('2026-12-14', ['10:30'], [{ start: '2026-12-14T11:00:00+01:00' }]), ['10:30']);
});

test('créneaux : pagination, week-end, passé, date invalide', async () => {
  let page = 0;
  const fetchImpl = async () => json(++page === 1
    ? { results: [], has_more: true, next_cursor: 'c' }
    : { results: [appointment('2026-12-14T11:00:00+01:00')], has_more: false });
  const paged = await call(deliverSlots, { method: 'GET', query: { date: '2026-12-14' }, fetchImpl });
  assert.equal(page, 2);
  assert.ok(!paged.json.slots.includes('11:00'));

  const notion = fakeNotion();
  const get = date => call(deliverSlots, { method: 'GET', query: { date }, fetchImpl: notion.fetchImpl });
  assert.deepEqual((await get('2026-12-12')).json, { slots: [] }); // samedi
  assert.deepEqual((await get('2026-12-09')).json, { slots: [] }); // hier
  assert.equal(notion.calls.length, 0);
  assert.deepEqual((await get('2026-12-10')).json.slots, SLOTS.slice(1)); // 09:30 passé à 10:00
  for (const bad of ['2026-02-30', '14/12/2026', undefined]) assert.equal((await get(bad)).status, 400);
});

test('rendez-vous : corps Notion conforme au schéma', async () => {
  const notion = fakeNotion();
  const result = await call(deliverBooking, { method: 'POST', body: { ...booking, telephone: '06 00 00 00 00' }, fetchImpl: notion.fetchImpl });
  assert.deepEqual(result.json, { success: true, start: '2026-12-14T09:30:00+01:00', end: '2026-12-14T10:00:00+01:00' });
  assert.deepEqual(notion.calls.map(c => c.url.split('/').pop()), ['query', 'pages']);
  const p = notion.calls[1].body.properties;
  assert.deepEqual(Object.keys(p).sort(), ['Date de réception', 'Date prochaine action', 'Email', 'Nom', 'Origine', 'Prochaine action', 'Statut', 'Téléphone']);
  assert.deepEqual(p['Statut'], { status: { name: 'RDV' } });
  assert.deepEqual(p['Origine'], { select: { name: 'Formulaire site' } });
  assert.deepEqual(p['Date prochaine action'], { date: { start: '2026-12-14T09:30:00+01:00', end: '2026-12-14T10:00:00+01:00' } });
  assert.equal(p['Prochaine action'].rich_text[0].text.content, BOOKING_ACTION);
});

test('rendez-vous : 409 sur créneau pris ou passé, aucune création', async () => {
  const notion = fakeNotion({ appointments: [appointment('2026-12-14T09:30:00+01:00', '2026-12-14T10:00:00+01:00')] });
  const post = body => call(deliverBooking, { method: 'POST', body, fetchImpl: notion.fetchImpl });
  assert.deepEqual(await post(booking), { status: 409, json: { error: MESSAGES.taken } });
  assert.equal((await post({ ...booking, date: '2026-12-10' })).status, 409);
  assert.equal(notion.calls.filter(c => c.url.endsWith('/pages')).length, 0);
  assert.equal((await post({ ...booking, time: '12:00' })).status, 400);
  assert.equal((await post({ ...booking, date: '2026-12-13' })).status, 400);
  assert.equal((await post({ ...booking, email: 'x' })).status, 400);
});

test('adaptateur Vercel : JSON illisible → 400, pas de cache', async () => {
  const headers = {};
  const res = {
    setHeader: (k, v) => { headers[k] = v; },
    status(code) { this.code = code; return this; },
    json(value) { this.body = value; },
  };
  const req = { method: 'POST', get body() { throw new Error('Invalid JSON'); } };
  await toHandler(deliverContact)(req, res);
  assert.equal(res.code, 400);
  assert.equal(headers['Cache-Control'], 'no-store');
});

test('congés : une plage commencée avant la date bloque toute la journée', async () => {
  const notion = fakeNotion({ appointments: [appointment('2026-12-21T00:00:00+01:00', '2026-12-31T23:59:00+01:00')] });
  const result = await call(deliverSlots, { method: 'GET', query: { date: '2026-12-28' }, fetchImpl: notion.fetchImpl });
  assert.deepEqual(result.json, { slots: [] });
  const [, after, before] = notion.calls[0].body.filter.and;
  assert.equal(LOOKBACK_DAYS, 60);
  assert.deepEqual(after, { property: 'Date prochaine action', date: { on_or_after: '2026-10-29' } });
  assert.deepEqual(before, { property: 'Date prochaine action', date: { on_or_before: '2026-12-29' } });
});

test('date trop lointaine : aucun créneau, aucune réservation', async () => {
  const notion = fakeNotion();
  const far = await call(deliverSlots, { method: 'GET', query: { date: '2099-12-14' }, fetchImpl: notion.fetchImpl });
  assert.deepEqual(far.json, { slots: [] });
  const booked = await call(deliverBooking, { method: 'POST', body: { ...booking, date: '2099-12-14' }, fetchImpl: notion.fetchImpl });
  assert.equal(booked.status, 409);
  assert.equal(notion.calls.length, 0);
  const inRange = await call(deliverSlots, { method: 'GET', query: { date: '2027-02-26' }, fetchImpl: notion.fetchImpl });
  assert.equal(inRange.json.slots.length, SLOTS.length);
});

test('jours fériés : 11 par an, ni proposés ni réservables', async () => {
  assert.deepEqual([...holidays(2027)].sort(), [
    '2027-01-01', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-08', '2027-05-17',
    '2027-07-14', '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25',
  ]);
  assert.ok(isHoliday('2026-12-25') && !isHoliday('2026-12-24'));
  const notion = fakeNotion();
  assert.deepEqual((await call(deliverSlots, { method: 'GET', query: { date: '2026-12-25' }, fetchImpl: notion.fetchImpl })).json, { slots: [] });
  assert.equal((await call(deliverBooking, { method: 'POST', body: { ...booking, date: '2027-01-01' }, fetchImpl: notion.fetchImpl })).status, 400);
  assert.equal(notion.calls.length, 0);
});

test('limite anti-abus : 429 au-delà de la limite par IP, autres IP non touchées', async () => {
  const calls = [];
  const deliver = async () => { calls.push(1); return { status: 200, json: { success: true } }; };
  const handler = toHandler(deliver, { limit: { max: 2, windowMs: 60000 } });
  const run = async (ip) => {
    const headers = {};
    const res = { setHeader: (k, v) => { headers[k] = v; }, status(code) { this.code = code; return this; }, json(value) { this.body = value; } };
    await handler({ method: 'POST', body: {}, headers: { 'x-forwarded-for': `${ip}, 10.0.0.1` } }, res);
    return { res, headers };
  };
  assert.equal((await run('1.1.1.1')).res.code, 200);
  assert.equal((await run('1.1.1.1')).res.code, 200);
  const blocked = await run('1.1.1.1');
  assert.equal(blocked.res.code, 429);
  assert.equal(blocked.res.body.error, MESSAGES.tooMany);
  assert.ok(Number(blocked.headers['Retry-After']) > 0);
  assert.equal((await run('2.2.2.2')).res.code, 200);
  assert.equal(calls.length, 3);
});

test('créneaux : cache CDN seulement sur les réponses 200', async () => {
  const handlerFor = (status) => toHandler(async () => ({ status, json: {} }), { cache: 'public, s-maxage=60' });
  for (const [status, expected] of [[200, 'public, s-maxage=60'], [500, 'no-store']]) {
    const headers = {};
    const res = { setHeader: (k, v) => { headers[k] = v; }, status() { return this; }, json() {} };
    await handlerFor(status)({ method: 'GET', query: {}, headers: {} }, res);
    assert.equal(headers['Cache-Control'], expected);
  }
});
