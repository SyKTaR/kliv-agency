import { gsap } from 'gsap';
import { SITE } from '../data/site';
import { trackLead } from './consent';
import { isHoliday } from '../../api/_lib/holidays.js';

/**
 * Bloc contact : formulaire + prise de rendez-vous.
 *
 * Tout passe par les fonctions Vercel du dossier `api/` (écriture dans Notion, voir api/README.md).
 * Aucun succès n’est affiché sans réponse 2xx du serveur.
 */
const MONTHS_S = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isOpenDay = (d: Date) => d.getDay() !== 0 && d.getDay() !== 6 && !isHoliday(iso(d));
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Appel JSON à l’API. `status` vaut 0 si le réseau ou le délai de 25 s a lâché. */
async function api(url: string, payload?: unknown): Promise<{ ok: boolean; status: number; data: any }> {
  try {
    const r = await fetch(url, {
      method: payload ? 'POST' : 'GET',
      headers: { accept: 'application/json', ...(payload ? { 'content-type': 'application/json' } : {}) },
      body: payload ? JSON.stringify(payload) : undefined,
      signal: AbortSignal.timeout(25_000),
    });
    const data = await r.json().catch(() => null);
    return { ok: r.ok && !!data, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/** Message d’erreur suivi du lien email de secours. */
function showError(el: HTMLElement, text: string) {
  const link = document.createElement('a');
  link.href = `mailto:${SITE.email}`; link.textContent = SITE.email;
  el.replaceChildren(`${text} Vous pouvez aussi écrire à `, link, '.');
  el.hidden = false;
}

/** Surligne les champs requis manquants et place le focus sur le premier. */
function validate(form: HTMLFormElement) {
  let ok = true;
  form.querySelectorAll<HTMLInputElement>('[required]').forEach((f) => {
    const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
    f.closest('.field')!.classList.toggle('is-invalid', bad);
    f.setAttribute('aria-invalid', String(bad));
    if (bad && ok) { f.focus(); ok = false; }
  });
  return ok;
}

function busy(btn: HTMLButtonElement, on: boolean) {
  btn.disabled = on; btn.classList.toggle('is-loading', on); btn.setAttribute('aria-busy', String(on));
}

/** Provenance de la demande : page, référent et paramètres UTM s’il y en a. */
function provenance() {
  const params = new URLSearchParams(location.search);
  const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
    .flatMap((k) => (params.get(k) ? [[k, params.get(k)!]] : []));
  return { source_url: location.origin + location.pathname, referrer: document.referrer, ...Object.fromEntries(utm) };
}

export function initContact() {
  const box = document.querySelector<HTMLElement>('[data-contact]');
  if (!box) return;
  const panels = [...box.querySelectorAll<HTMLElement>('[data-panel]')];
  const tabs = [...box.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  const thumb = box.querySelector<HTMLElement>('.seg__thumb')!;
  const noteMsg = box.querySelector<HTMLElement>('[data-note-msg]')!, noteRdv = box.querySelector<HTMLElement>('[data-note-rdv]')!;
  let current = 'form';

  /* Sur petit écran, un panneau plus court peut laisser le bloc au-dessus de la fenêtre. */
  const reveal = () => { if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' }); };

  const show = (name: string, focus = false) => {
    if (name === current) return;
    const from = panels.find((p) => p.dataset.panel === current)!, to = panels.find((p) => p.dataset.panel === name)!;
    const mode = name === 'form' || name === 'sent' ? 'msg' : 'rdv';
    gsap.killTweensOf(to); gsap.set(to, { clearProps: 'opacity,transform' });
    box.dataset.mode = mode;
    tabs.forEach((t, i) => {
      const on = t.dataset.tab === mode; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (on) { thumb.style.width = t.offsetWidth + 'px'; thumb.style.transform = `translateX(${t.offsetLeft - 4}px)`; }
    });
    noteMsg.hidden = mode !== 'msg'; noteRdv.hidden = mode !== 'rdv';
    current = name;
    if (reduce) { from.hidden = true; to.hidden = false; reveal(); }
    else {
      gsap.to(from, { opacity: 0, y: -8, duration: 0.2, ease: 'power2.in', onComplete: () => { if (current !== from.dataset.panel) from.hidden = true; gsap.set(from, { clearProps: 'all' }); reveal(); } });
      to.hidden = false;
      gsap.fromTo(to, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, delay: 0.18, ease: 'power3.out', clearProps: 'all' });
      gsap.from(to.querySelectorAll('.done__ic'), { scale: 0.4, opacity: 0, duration: 0.6, delay: 0.3, ease: 'back.out(2)' });
    }
    if (focus) (to.querySelector<HTMLElement>('h3, input, [data-cal-grid] button')) ?.focus({ preventScroll: true });
    if (name === 'rdv') renderCal();
  };
  const placeThumb = () => { const t = tabs.find((x) => x.getAttribute('aria-selected') === 'true')!; thumb.style.width = t.offsetWidth + 'px'; thumb.style.transform = `translateX(${t.offsetLeft - 4}px)`; };
  placeThumb(); new ResizeObserver(placeThumb).observe(box);

  tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.tab === 'msg' ? 'form' : 'rdv')));
  box.querySelector('[role=tablist]')!.addEventListener('keydown', (e: Event) => {
    const k = (e as KeyboardEvent).key; if (k !== 'ArrowLeft' && k !== 'ArrowRight') return;
    const next = box.dataset.mode === 'msg' ? 'rdv' : 'form'; show(next); tabs.find((t) => t.getAttribute('aria-selected') === 'true')!.focus();
  });
  box.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => show(b.dataset.go!, true)));

  /* ---------- formulaire ---------- */
  const form = box.querySelector<HTMLFormElement>('[data-contact-form]')!;
  const err = form.querySelector<HTMLElement>('[data-form-err]')!;
  const sel = form.querySelector<HTMLSelectElement>('select')!;
  sel.classList.toggle('is-set', false); sel.addEventListener('change', () => sel.classList.toggle('is-set', sel.value !== ''));
  box.addEventListener('input', (e) => {
    const f = e.target as HTMLElement;
    f.closest('.field')?.classList.remove('is-invalid'); f.removeAttribute('aria-invalid');
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate(form)) { err.hidden = false; err.textContent = 'Merci de compléter votre nom, un email valide et votre message.'; return; }
    err.hidden = true;
    const btn = form.querySelector<HTMLButtonElement>('[data-submit]')!; busy(btn, true);
    const r = await api(form.action, { ...Object.fromEntries(new FormData(form)), ...provenance() });
    busy(btn, false);
    if (!r.ok) {
      btn.focus();
      showError(err, r.status === 400 || r.status === 429 ? `${r.data?.error ?? 'Données invalides'}.` : 'Votre message n’a pas pu être envoyé. Réessayez dans un instant.');
      return;
    }
    trackLead('formulaire');
    form.reset(); sel.classList.remove('is-set');
    show('sent', true);
  });

  /* ---------- calendrier ---------- */
  const grid = box.querySelector<HTMLElement>('[data-cal-grid]')!;
  const monthEl = box.querySelector<HTMLElement>('[data-cal-month]')!;
  const prev = box.querySelector<HTMLButtonElement>('[data-cal-prev]')!, next = box.querySelector<HTMLButtonElement>('[data-cal-next]')!;
  const slotsEl = box.querySelector<HTMLElement>('[data-slots]')!, dayEl = box.querySelector<HTMLElement>('[data-slots-day]')!;
  const recap = box.querySelector<HTMLElement>('[data-recap]')!, confirm = box.querySelector<HTMLButtonElement>('[data-confirm]')!;
  const slotErr = box.querySelector<HTMLElement>('[data-slot-err]')!;
  const booking = box.querySelector<HTMLFormElement>('[data-booking-form]')!;
  const bookingErr = booking.querySelector<HTMLElement>('[data-form-err]')!;
  let request = 0;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  let selDay: Date | null = null, selSlot: string | null = null;
  const firstOpen = () => { const d = new Date(today); d.setDate(d.getDate() + 1); while (!isOpenDay(d)) d.setDate(d.getDate() + 1); return d; };

  function renderCal() {
    monthEl.textContent = `${MONTHS[view.getMonth()]} ${view.getFullYear()}`;
    prev.disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
    next.disabled = view >= new Date(today.getFullYear(), today.getMonth() + 2, 1);
    const start = (view.getDay() + 6) % 7; const nDays = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    let html = '';
    for (let i = 0; i < start; i++) html += '<span></span>';
    for (let d = 1; d <= nDays; d++) {
      const date = new Date(view.getFullYear(), view.getMonth(), d);
      const free = date > today && isOpenDay(date);
      const cls = ['day', free ? 'day--free' : '', +date === +today ? 'day--today' : '', selDay && +date === +selDay ? 'is-sel' : ''].join(' ');
      html += free
        ? `<button type="button" class="${cls}" data-day="${iso(date)}" aria-label="${DAYS[date.getDay()]} ${d} ${MONTHS[date.getMonth()]}" aria-pressed="${!!selDay && +date === +selDay}">${d}</button>`
        : `<span class="${cls}" aria-hidden="true">${d}</span>`;
    }
    grid.innerHTML = html;
    if (!selDay) pickDay(firstOpen(), false);
  }
  async function pickDay(d: Date, anim = true) {
    selDay = d; selSlot = null; slotErr.hidden = true; updateRecap();
    const mine = ++request;
    if (d.getMonth() !== view.getMonth()) { view = new Date(d.getFullYear(), d.getMonth(), 1); renderCal(); }
    grid.querySelectorAll<HTMLElement>('button.day').forEach((b) => { const on = b.dataset.day === iso(d); b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', String(on)); });
    dayEl.textContent = `${cap(DAYS[d.getDay()])} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    slotsEl.removeAttribute('role'); // « listbox » seulement quand il contient des créneaux
    slotsEl.innerHTML = '<p class="slots__empty">Chargement des créneaux…</p>';
    const r = await api(`/api/booking/slots?date=${iso(d)}`);
    if (mine !== request) return; // un autre jour a été choisi entre-temps
    if (!r.ok || !Array.isArray(r.data.slots)) {
      slotsEl.innerHTML = `<div class="slots__empty"><p role="alert">Les créneaux ne se chargent pas. Réessayez, ou écrivez à <a class="cform__mail" href="mailto:${SITE.email}">${SITE.email}</a>.</p><button type="button" class="link" data-retry>Réessayer</button></div>`;
      return;
    }
    const slots: string[] = r.data.slots;
    if (slots.length) slotsEl.setAttribute('role', 'listbox');
    slotsEl.innerHTML = slots.length ? slots.map((s) => `<button type="button" class="slot" role="option" aria-selected="false" data-slot="${s}">${s}</button>`).join('') : '<p class="slots__empty">Aucun créneau libre ce jour-là.</p>';
    if (anim && !reduce) gsap.from(slotsEl.children, { opacity: 0, y: 8, duration: 0.35, stagger: 0.04, ease: 'power2.out' });
  }
  function updateRecap() {
    const ready = !!(selDay && selSlot);
    recap.classList.toggle('is-set', ready);
    if (ready) {
      const [h, m] = selSlot!.split(':').map(Number); const end = `${String(h + (m + 30 >= 60 ? 1 : 0)).padStart(2, '0')}:${String((m + 30) % 60).padStart(2, '0')}`;
      recap.textContent = `${cap(DAYS[selDay!.getDay()])} ${selDay!.getDate()} ${MONTHS_S[selDay!.getMonth()]}, ${selSlot} à ${end}`;
    } else recap.textContent = 'Choisissez un créneau';
    confirm.disabled = !ready; confirm.classList.toggle('btn--off', !ready);
  }
  grid.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-day]'); if (b) { const [y, m, d] = b.dataset.day!.split('-').map(Number); pickDay(new Date(y, m - 1, d)); } });
  slotsEl.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-retry]')) { pickDay(selDay!); return; }
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-slot]'); if (!b) return;
    slotErr.hidden = true;
    selSlot = b.dataset.slot!; slotsEl.querySelectorAll('[data-slot]').forEach((s) => s.setAttribute('aria-selected', String(s === b))); updateRecap();
  });
  prev.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(); });
  next.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(); });
  const slotLabel = () => `${cap(DAYS[selDay!.getDay()])} ${selDay!.getDate()} ${MONTHS[selDay!.getMonth()]} à ${selSlot}`;
  confirm.addEventListener('click', () => {
    if (!selDay || !selSlot) return;
    booking.querySelector('[data-booking-recap]')!.textContent = `${slotLabel()} (heure de Paris), 30 min en visio.`;
    bookingErr.hidden = true;
    show('details');
    booking.querySelector<HTMLInputElement>('[name="nom"]')!.focus({ preventScroll: true });
  });
  booking.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selDay || !selSlot) { show('rdv'); return; }
    if (!validate(booking)) { bookingErr.hidden = false; bookingErr.textContent = 'Merci d’indiquer votre nom et un email valide.'; return; }
    bookingErr.hidden = true;
    const btn = booking.querySelector<HTMLButtonElement>('[data-submit]')!; busy(btn, true);
    const day = selDay, time = selSlot, label = slotLabel();
    const r = await api(booking.action, { ...Object.fromEntries(new FormData(booking)), date: iso(day), time });
    busy(btn, false);
    if (r.status === 409) {
      show('rdv');
      await pickDay(day, false);
      showError(slotErr, r.data?.error ?? 'Ce créneau n’est plus disponible.');
      return;
    }
    if (!r.ok) {
      btn.focus();
      showError(bookingErr, r.status === 400 || r.status === 429 ? `${r.data?.error ?? 'Données invalides'}.` : 'La réservation n’a pas abouti. Réessayez dans un instant.');
      return;
    }
    trackLead('rendez-vous');
    box.querySelector('[data-confirm-text]')!.textContent = `${label} (heure de Paris), 30 min en visio. Lucas vous confirme le rendez-vous par email.`;
    // liens agenda
    // Les instants viennent du serveur (heure de Paris), quel que soit le fuseau du visiteur.
    const [h, m] = time.split(':').map(Number);
    const startD = r.data.start ? new Date(r.data.start) : new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    const endD = r.data.end ? new Date(r.data.end) : new Date(+startD + 30 * 60000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const title = 'Appel découverte — Kliv Agency';
    box.querySelector<HTMLAnchorElement>('[data-gcal]')!.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${fmt(startD)}/${fmt(endD)}&details=${encodeURIComponent('Appel de 30 min avec Lucas (Google Meet).')}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kliv Agency//FR', 'BEGIN:VEVENT', `UID:${Date.now()}@kliv-agency.fr`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(startD)}`, `DTEND:${fmt(endD)}`, `SUMMARY:${title}`, 'DESCRIPTION:Appel de 30 min avec Lucas (Google Meet).', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    box.querySelector<HTMLAnchorElement>('[data-ics]')!.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    booking.reset();
    show('confirmed', true);
    pickDay(day, false); // le créneau réservé disparaît de la liste
  });

  /* Ouvertures demandées avant ou pendant le chargement (autre page, lien « Réserver un appel ») :
     traitées en dernier, une fois le calendrier prêt. */
  window.addEventListener('kliv:contact', (e) => show((e as CustomEvent).detail === 'rdv' ? 'rdv' : 'form'));
  const early = (window as any).__klivContact; if (early) show(early === 'rdv' ? 'rdv' : 'form');
  const pending = sessionStorage.getItem('kliv-contact');
  if (pending) { sessionStorage.removeItem('kliv-contact'); show(pending === 'rdv' ? 'rdv' : 'form'); }
}
