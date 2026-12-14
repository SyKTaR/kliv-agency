// Jours fériés de France métropolitaine, partagés par l'API et le calendrier du site.

const pad = n => String(n).padStart(2, '0');
const key = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

// Dimanche de Pâques (algorithme grégorien anonyme), en UTC.
function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(year, month - 1, day);
}

const cache = new Map();

/** Dates « AAAA-MM-JJ » des jours fériés de l'année. */
export function holidays(year) {
  if (cache.has(year)) return cache.get(year);
  const fromEaster = days => new Date(easter(year) + days * 86400000).toISOString().slice(0, 10);
  const set = new Set([
    key(year, 1, 1), fromEaster(1), key(year, 5, 1), key(year, 5, 8), fromEaster(39), fromEaster(50),
    key(year, 7, 14), key(year, 8, 15), key(year, 11, 1), key(year, 11, 11), key(year, 12, 25),
  ]);
  cache.set(year, set);
  return set;
}

/** Vrai si la date « AAAA-MM-JJ » est un jour férié. */
export const isHoliday = date => holidays(Number(date.slice(0, 4))).has(date);
