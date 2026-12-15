/* Consentement cookies : aucune mesure d’audience avant un accord explicite. */
const KEY = 'kliv_consent';
const VERSION = 2; // à incrémenter si les finalités changent : le choix est alors redemandé (v2 : ajout de Google Analytics)
const MONTHS = 6;
const GTM_ID = 'GTM-W69346G5'; // conteneur Google Tag Manager → Google Analytics (G-CX7VRVVPJ8)
const CLARITY_ID = 'yj8rdkb7ei'; // Microsoft Clarity, même projet que le site actuel
const GA_COOKIE_SECONDS = 365 * 24 * 60 * 60; // 12 mois

type Choice = { v: number; date: string; audience: boolean };

let memory: Choice | null = null; // repli si le stockage est bloqué
let analyticsLoaded = false;

function canMeasure() {
  const { hostname } = location;
  return (hostname === 'www.kliv-agency.fr' || hostname === 'kliv-agency.fr') && read()?.audience === true;
}

export function trackLead(leadType: 'formulaire' | 'rendez-vous') {
  if (!canMeasure()) return;
  const w = window as Window & { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push({ event: 'generate_lead', lead_type: leadType });
}

function read(): Choice | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Choice | null;
    if (!c || c.v !== VERSION || typeof c.audience !== 'boolean') return memory;
    const end = new Date(c.date);
    end.setMonth(end.getMonth() + MONTHS);
    return end.getTime() > Date.now() ? c : null;
  } catch {
    return memory;
  }
}

function addScript(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.append(s);
}

/** Seul point d’entrée de la mesure d’audience : Microsoft Clarity et Google Analytics (via GTM). */
function loadAnalytics() {
  if (analyticsLoaded || !canMeasure()) return;
  analyticsLoaded = true;
  const w = window as any;
  // Clarity : file d’attente posée avant le script, comme dans le code officiel
  w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
  addScript(`https://www.clarity.ms/tag/${CLARITY_ID}`);
  // Google Tag Manager, qui charge Google Analytics
  w.dataLayer = w.dataLayer || [];
  // durée des cookies Google Analytics : 12 mois (décision Lucas 10/12/2026), au lieu de 2 ans par défaut
  w.gtag = w.gtag || function () { w.dataLayer.push(arguments); };
  w.gtag('set', { cookie_expires: GA_COOKIE_SECONDS });
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  addScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
}

/* Cookies de mesure propres au site : Clarity et Google Analytics. */
function clearAnalyticsCookies() {
  const names = document.cookie.split(';').map((c) => c.split('=')[0].trim())
    .filter((n) => /^(_clck|_clsk|_ga|_ga_.+|_gid)$/.test(n));
  const parts = location.hostname.split('.');
  const domains = ['', ...parts.slice(0, -1).map((_, i) => `; domain=.${parts.slice(i).join('.')}`)];
  names.forEach((n) => domains.forEach((d) => { document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`; }));
}

const banner = document.querySelector<HTMLElement>('[data-ck-banner]')!;
const dialog = document.querySelector<HTMLDialogElement>('[data-ck-dialog]')!;
const status = document.querySelector<HTMLElement>('[data-ck-status]')!;
const switches = () => document.querySelectorAll<HTMLButtonElement>('[data-ck-audience]');
const showSwitches = (on: boolean) => switches().forEach((s) => s.setAttribute('aria-checked', String(on)));
let opener: HTMLElement | null = null;
let toastTimer: ReturnType<typeof setTimeout> | undefined;

function save(audience: boolean) {
  memory = { v: VERSION, date: new Date().toISOString(), audience };
  try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* stockage bloqué */ }
  showSwitches(audience);
  banner.hidden = true;
  if (dialog.open) dialog.close();
  status.textContent = 'Vos choix sont enregistrés.';
  status.classList.add('is-on'); // confirmation visible quelques secondes
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => status.classList.remove('is-on'), 3000);
  if (audience) return loadAnalytics();
  clearAnalyticsCookies();
  // Retrait après chargement : on recharge pour arrêter les scripts déjà lancés.
  if (analyticsLoaded) location.reload();
}

function openPreferences(from: HTMLElement) {
  // depuis le bandeau, le bouton disparaît après enregistrement : le focus ira au contenu
  opener = from;
  showSwitches(read()?.audience ?? false);
  dialog.showModal();
  document.documentElement.style.overflow = 'hidden';
}

dialog.addEventListener('close', () => {
  document.documentElement.style.overflow = '';
  showSwitches(read()?.audience ?? false); // abandonne les changements non enregistrés
  const target = opener?.offsetParent ? opener : document.querySelector<HTMLElement>('#contenu');
  if (target && target.id === 'contenu') target.tabIndex = -1;
  target?.focus({ preventScroll: true });
});

// piège de focus
dialog.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const items = [...dialog.querySelectorAll<HTMLElement>('button, a[href]')].filter((el) => el.offsetParent);
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const open = t.closest<HTMLElement>('[data-cookie-open]');
  if (open) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // ouverture dans un nouvel onglet
    e.preventDefault();
    return openPreferences(open);
  }
  if (t === dialog || t.closest('[data-ck-close]')) return dialog.close();
  const sw = t.closest<HTMLElement>('[data-ck-audience]');
  if (sw) return sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
  const action = t.closest<HTMLElement>('[data-ck]');
  if (!action) return;
  const choices = action.closest('[data-ck-choices]');
  const wasBanner = banner.contains(action);
  save(action.dataset.ck === 'save'
    ? choices?.querySelector('[data-ck-audience]')?.getAttribute('aria-checked') === 'true'
    : action.dataset.ck === 'accept');
  if (wasBanner) {
    const main = document.querySelector<HTMLElement>('#contenu')!;
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
  }
});

// choix modifié dans un autre onglet
addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  const c = read();
  banner.hidden = !!c;
  showSwitches(c?.audience ?? false);
  if (c?.audience) loadAnalytics();
  else if (analyticsLoaded) { clearAnalyticsCookies(); location.reload(); }
});

const choice = read();
showSwitches(choice?.audience ?? false);
banner.hidden = !!choice;
if (choice?.audience) loadAnalytics();
else clearAnalyticsCookies();
