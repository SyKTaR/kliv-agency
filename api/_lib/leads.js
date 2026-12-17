// Logique partagée par les fonctions Vercel (api/) et le serveur de dev Astro.
// Base Notion « Leads & prospects ». Voir api/README.md.

import { isHoliday } from './holidays.js';

export const NOTION_API = 'https://api.notion.com/v1';
export const NOTION_VERSION = '2022-06-28';
export const DEFAULT_NOTION_DATABASE_ID = '4249aba6b56c819b8145e4c96268a910';
export const NOTION_TEXT_LIMIT = 2000;
export const DEFAULT_TIMEOUT_MS = 8000;

export const SLOTS = ['09:30', '10:30', '11:00', '14:00', '15:30', '17:00'];
export const SLOT_MINUTES = 30;
// Une plage bloquée (congés) peut commencer jusqu'à 60 jours avant la date demandée.
export const LOOKBACK_DAYS = 60;
// Le calendrier du site s'arrête à deux mois : au-delà, aucun créneau n'est proposé.
export const MAX_DAYS_AHEAD = 100;
export const BOOKING_ACTION = 'Appel découverte 30 min réservé sur le site';

export const MESSAGES = {
  method: 'Méthode non autorisée',
  invalid: 'Données invalides',
  fields: 'Vérifiez les champs requis et leur longueur',
  date: 'Date invalide',
  slot: 'Ce créneau n’est pas disponible',
  taken: 'Ce créneau n’est plus disponible. Choisissez-en un autre.',
  failure: 'Envoi impossible pour le moment',
  slotsFailure: 'Créneaux indisponibles pour le moment',
  tooMany: 'Trop de demandes. Réessayez dans quelques minutes',
};

// Valeurs des boutons « Votre projet » → options du select Notion « Type de projet ».
const PROJET_TO_NOTION = {
  'Site sur mesure': 'Site vitrine',
  'Automatisations & IA': 'Automatisation',
};

const SOURCE_KEYS = ['source_url', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function mapProjet(value) {
  if (!value) return null;
  return Object.hasOwn(PROJET_TO_NOTION, value) ? PROJET_TO_NOTION[value] : 'Autre';
}

const isObject = body => !!body && typeof body === 'object' && !Array.isArray(body);
// Garde un caractère de plus que la limite pour que le dépassement reste détectable.
const reader = body => (key, max) => typeof body[key] === 'string' ? body[key].trim().slice(0, max + 1) : '';

export function prepareContact(body, { now = new Date() } = {}) {
  if (!isObject(body)) return { error: MESSAGES.invalid };
  const value = reader(body);
  if (value('site_web', 200)) return { spam: true };
  const data = {
    nom: value('nom', 120),
    email: value('email', 254),
    telephone: value('telephone', 50),
    entreprise: value('entreprise', 120),
    budget: value('budget', 100),
    projet: value('projet', 100),
    message: value('message', 5000),
  };
  if (!data.nom || data.nom.length > 120 || !emailPattern.test(data.email) || data.email.length > 254 ||
      !data.message || data.message.length > 5000 || data.entreprise.length > 120 ||
      data.telephone.length > 50 || data.budget.length > 100 || data.projet.length > 100) {
    return { error: MESSAGES.fields };
  }
  data.source = SOURCE_KEYS
    .map(key => [key, value(key, 500)])
    .filter(([, entry]) => entry && entry.length <= 500)
    .map(([key, entry]) => `${key}: ${entry.replace(/[\r\n]+/g, ' ')}`);
  data.receivedAt = now.toISOString();
  return { data };
}

// Découpe un texte en objets rich_text de 2000 unités UTF-16 au plus (limite Notion),
// sans couper un caractère sur deux segments. Rien n'est tronqué.
export function toRichText(text) {
  const parts = [];
  let current = '';
  for (const char of text) {
    if (current.length + char.length > NOTION_TEXT_LIMIT) {
      parts.push(current);
      current = '';
    }
    current += char;
  }
  if (current) parts.push(current);
  return parts.map(content => ({ type: 'text', text: { content } }));
}

function baseProperties(data) {
  const properties = {
    'Nom': { title: toRichText(data.nom) },
    'Email': { email: data.email },
    'Date de réception': { date: { start: data.receivedAt } },
    'Origine': { select: { name: 'Formulaire site' } },
  };
  if (data.telephone) properties['Téléphone'] = { phone_number: data.telephone };
  return properties;
}

export function buildContactPage(data, databaseId) {
  const option = mapProjet(data.projet);
  let message = data.message;
  if (data.budget) message += `\n\nBudget estimé : ${data.budget}`;
  // Dès que l'option Notion diffère du choix du visiteur, on recopie le choix brut.
  if (option && option !== data.projet) message += `\n\nType de projet indiqué sur le formulaire : ${data.projet}`;
  const properties = {
    ...baseProperties(data),
    'Statut': { status: { name: 'Nouveau' } },
    'Message / besoin': { rich_text: toRichText(message) },
  };
  if (data.entreprise) properties['Société'] = { rich_text: toRichText(data.entreprise) };
  if (option) properties['Type de projet'] = { select: { name: option } };
  if (data.source.length) properties['Provenance'] = { rich_text: toRichText(data.source.join('\n')) };
  return { parent: { database_id: databaseId }, properties };
}

/* ---------- dates à l'heure de Paris ---------- */

const parisFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
});

// Heure murale de Paris pour un instant donné, exprimée comme si elle était en UTC.
function parisWallClock(instant) {
  const p = Object.fromEntries(parisFormat.formatToParts(instant).map(x => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
}

// « 2026-12-14 » + « 09:30 » (heure de Paris) → instant (ms) et chaîne ISO avec décalage.
export function parisDateTime(date, time) {
  const wall = Date.parse(`${date}T${time}:00Z`);
  let instant = wall - (parisWallClock(wall) - wall);
  instant = wall - (parisWallClock(instant) - instant);
  const offset = Math.round((wall - instant) / 60000);
  const pad = n => String(n).padStart(2, '0');
  const sign = offset < 0 ? '-' : '+';
  return {
    ms: instant,
    iso: `${date}T${time}:00${sign}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`,
  };
}

function slotRange(date, time) {
  const start = parisDateTime(date, time);
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + SLOT_MINUTES;
  const pad = n => String(n).padStart(2, '0');
  const end = parisDateTime(date, `${pad(Math.floor(total / 60))}:${pad(total % 60)}`);
  return { start, end };
}

export function isValidDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(+parsed) && parsed.toISOString().slice(0, 10) === date;
}

// Jours ouvrés : ni week-end ni jour férié.
const isWeekday = date => ![0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay()) && !isHoliday(date);
const shiftDay = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

// Créneaux du jour encore à venir, avant prise en compte de Notion.
function upcomingSlots(date, now) {
  if (!isWeekday(date)) return [];
  if (Date.parse(`${date}T00:00:00Z`) > now.getTime() + MAX_DAYS_AHEAD * 86400000) return [];
  return SLOTS.filter(time => parisDateTime(date, time).ms > now.getTime());
}

// Instant d'une date Notion. Sans décalage explicite, on la lit à l'heure de Paris.
function notionInstant(value) {
  if (/(Z|[+-]\d{2}:?\d{2})$/.test(value)) return Date.parse(value);
  return parisDateTime(value.slice(0, 10), value.slice(11, 16)).ms;
}

// Retire les créneaux qui chevauchent un rendez-vous déjà noté. Une date sans heure ne bloque rien.
export function freeSlots(date, times, appointments) {
  const busy = appointments
    .filter(a => a?.start?.includes('T'))
    .map(a => {
      const start = notionInstant(a.start);
      const end = a.end?.includes('T') ? notionInstant(a.end) : start + SLOT_MINUTES * 60000;
      return [start, Math.max(end, start + 60000)];
    });
  return times.filter(time => {
    const { start, end } = slotRange(date, time);
    return !busy.some(([from, to]) => from < end.ms && to > start.ms);
  });
}

/* ---------- Notion ---------- */

class NotionError extends Error {}

async function notionPost(path, payload, { env, fetchImpl, timeoutMs }) {
  if (!env.NOTION_TOKEN) throw new NotionError('NOTION_TOKEN absent');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${NOTION_API}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.NOTION_TOKEN}`,
        'Notion-Version': NOTION_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (response.ok) return await response.json();
    // Seuls le statut HTTP et le code d'erreur sont journalisés : le message d'erreur
    // de Notion peut reprendre des valeurs envoyées (email, texte).
    let code = '';
    try { code = (await response.json())?.code || ''; } catch { /* corps illisible */ }
    throw new NotionError(`HTTP ${response.status}${code ? ` ${String(code).slice(0, 60)}` : ''}`);
  } catch (error) {
    if (error instanceof NotionError) throw error;
    throw new NotionError(controller.signal.aborted ? `timeout ${timeoutMs} ms` : error?.name || 'Error');
  } finally {
    clearTimeout(timer);
  }
}

const databaseId = env => env.NOTION_LEADS_DATABASE_ID || DEFAULT_NOTION_DATABASE_ID;

async function listAppointments(date, context) {
  const appointments = [];
  let cursor;
  for (let page = 0; page < 10; page++) {
    const result = await notionPost(`/databases/${databaseId(context.env)}/query`, {
      // Fenêtre large vers le passé pour attraper les plages commencées avant la date
      // (congés), un jour après : le tri exact se fait dans freeSlots().
      filter: {
        and: [
          { property: 'Statut', status: { equals: 'RDV' } },
          { property: 'Date prochaine action', date: { on_or_after: shiftDay(date, -LOOKBACK_DAYS) } },
          { property: 'Date prochaine action', date: { on_or_before: shiftDay(date, 1) } },
        ],
      },
      page_size: 100,
      ...(cursor ? { start_cursor: cursor } : {}),
    }, context);
    if (!Array.isArray(result?.results)) throw new NotionError('réponse inattendue');
    appointments.push(...result.results.map(r => r?.properties?.['Date prochaine action']?.date).filter(Boolean));
    if (!result.has_more) return appointments;
    cursor = result.next_cursor;
  }
  throw new NotionError('trop de résultats');
}

/* ---------- les trois routes ---------- */

const defaults = options => ({
  fetchImpl: globalThis.fetch,
  timeoutMs: DEFAULT_TIMEOUT_MS,
  logger: console,
  now: new Date(),
  ...options,
});
const reply = (status, json) => ({ status, json });

export async function deliverContact(options) {
  const context = defaults(options);
  const { method, body, now, logger } = context;
  if (method !== 'POST') return reply(405, { error: MESSAGES.method });
  const prepared = prepareContact(body, { now });
  if (prepared.spam) return reply(200, { success: true });
  if (prepared.error) return reply(400, { error: prepared.error });
  try {
    await notionPost('/pages', buildContactPage(prepared.data, databaseId(context.env)), context);
    return reply(200, { success: true });
  } catch (error) {
    logger.error(`Contact: échec Notion (${error.message})`);
    return reply(500, { error: MESSAGES.failure });
  }
}

export async function deliverSlots(options) {
  const context = defaults(options);
  const { method, query, now, logger } = context;
  if (method !== 'GET') return reply(405, { error: MESSAGES.method });
  const date = query?.date;
  if (!isValidDate(date)) return reply(400, { error: MESSAGES.date });
  const upcoming = upcomingSlots(date, now);
  if (!upcoming.length) return reply(200, { slots: [] });
  try {
    return reply(200, { slots: freeSlots(date, upcoming, await listAppointments(date, context)) });
  } catch (error) {
    logger.error(`Créneaux: échec Notion (${error.message})`);
    return reply(500, { error: MESSAGES.slotsFailure });
  }
}

export async function deliverBooking(options) {
  const context = defaults(options);
  const { method, body, now, logger } = context;
  if (method !== 'POST') return reply(405, { error: MESSAGES.method });
  if (!isObject(body)) return reply(400, { error: MESSAGES.invalid });
  const value = reader(body);
  if (value('site_web', 200)) return reply(200, { success: true });
  const date = value('date', 10);
  const time = value('time', 5);
  const data = {
    nom: value('nom', 120),
    email: value('email', 254),
    telephone: value('telephone', 50),
    message: value('message', 5000),
    receivedAt: now.toISOString(),
  };
  if (!data.nom || data.nom.length > 120 || !emailPattern.test(data.email) || data.email.length > 254 ||
      data.telephone.length > 50 || data.message.length > 5000) {
    return reply(400, { error: MESSAGES.fields });
  }
  if (!isValidDate(date) || !SLOTS.includes(time) || !isWeekday(date)) return reply(400, { error: MESSAGES.slot });
  if (!upcomingSlots(date, now).includes(time)) return reply(409, { error: MESSAGES.taken });

  const { start, end } = slotRange(date, time);
  try {
    if (!freeSlots(date, [time], await listAppointments(date, context)).length) {
      return reply(409, { error: MESSAGES.taken });
    }
    const properties = {
      ...baseProperties(data),
      'Statut': { status: { name: 'RDV' } },
      'Date prochaine action': { date: { start: start.iso, end: end.iso } },
      'Prochaine action': { rich_text: toRichText(BOOKING_ACTION) },
    };
    if (data.message) properties['Message / besoin'] = { rich_text: toRichText(data.message) };
    await notionPost('/pages', { parent: { database_id: databaseId(context.env) }, properties }, context);
    return reply(200, { success: true, start: start.iso, end: end.iso });
  } catch (error) {
    logger.error(`Rendez-vous: échec Notion (${error.message})`);
    return reply(500, { error: MESSAGES.failure });
  }
}

/* ---------- limite anti-abus ---------- */

// Limites par adresse IP, gardées en mémoire par instance de fonction : un garde-fou
// contre les scripts qui enchaînent les envois. Une limite globale stricte se règle
// en plus dans le pare-feu Vercel (voir api/README.md).
export const LIMITS = {
  contact: { max: 5, windowMs: 10 * 60000 },
  booking: { max: 3, windowMs: 60 * 60000 },
  slots: { max: 60, windowMs: 60000 },
};
const MAX_TRACKED = 5000;

export function createRateLimiter({ max, windowMs }) {
  const hits = new Map();
  return function allow(key, now = Date.now()) {
    const recent = (hits.get(key) || []).filter(t => now - t < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return { ok: false, retryAfter: Math.ceil((windowMs - (now - recent[0])) / 1000) };
    }
    recent.push(now);
    hits.delete(key);
    hits.set(key, recent);
    // Oublie les adresses les plus anciennes pour borner la mémoire.
    while (hits.size > MAX_TRACKED) hits.delete(hits.keys().next().value);
    return { ok: true };
  };
}

export function clientIp(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  const first = String(Array.isArray(forwarded) ? forwarded[0] : forwarded || '').split(',')[0].trim();
  return first || req?.headers?.['x-real-ip'] || req?.socket?.remoteAddress || 'inconnue';
}

// Adapte une fonction deliver* à la signature (req, res) de Vercel.
// limit : limite par IP ; cache : en-tête Cache-Control des réponses 200 (no-store par défaut).
export function toHandler(deliver, { limit, cache } = {}) {
  const allow = limit ? createRateLimiter(limit) : null;
  return async function handler(req, res) {
    if (allow) {
      const verdict = allow(clientIp(req));
      if (!verdict.ok) {
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Retry-After', String(verdict.retryAfter));
        res.status(429).json({ error: MESSAGES.tooMany });
        return;
      }
    }
    let body = null;
    // Vercel lève une erreur à la lecture de req.body si le JSON est illisible.
    try { body = req.body; } catch { /* body reste null → 400 */ }
    const { status, json } = await deliver({ method: req.method, body, query: req.query, env: process.env });
    res.setHeader('Cache-Control', status === 200 && cache ? cache : 'no-store');
    res.status(status).json(json);
  };
}
