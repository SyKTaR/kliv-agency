import { gsap } from 'gsap';

/**
 * Bloc contact : formulaire + prise de rendez-vous.
 *
 * Backend : le formulaire poste vers `/api/contact/` et la réservation vers
 * `/api/booking/`. Tant que ces routes n’existent pas (site 100 % statique),
 * on bascule en mode démonstration : l’interface se comporte normalement.
 * Pour brancher l’agenda réel de Lucas, remplacer `getSlots()` par un appel
 * à l’API (Google Calendar, Cal.com…) — voir README.
 */
const SLOTS = ['09:30', '10:30', '11:00', '14:00', '15:30', '17:00'];
const MONTHS_S = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Disponibilités (démo) : jours ouvrés, quelques créneaux déjà pris. */
let apiOff = false;
export async function getSlots(date: Date): Promise<string[]> {
  if (!apiOff) try {
    const r = await fetch(`/api/booking/slots/?date=${iso(date)}`, { headers: { accept: 'application/json' } });
    if (r.ok && r.headers.get('content-type')?.includes('json')) return (await r.json()).slots;
    apiOff = true;
  } catch { apiOff = true; /* site statique : démo */ }
  const seed = date.getDate() * 7 + date.getMonth() * 13;
  return SLOTS.filter((_, i) => (seed + i * 5) % 7 !== 0);
}
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isOpenDay = (d: Date) => d.getDay() !== 0 && d.getDay() !== 6;

export function initContact() {
  const box = document.querySelector<HTMLElement>('[data-contact]');
  if (!box) return;
  const panels = [...box.querySelectorAll<HTMLElement>('[data-panel]')];
  const tabs = [...box.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  const thumb = box.querySelector<HTMLElement>('.seg__thumb')!;
  const noteMsg = box.querySelector<HTMLElement>('[data-note-msg]')!, noteRdv = box.querySelector<HTMLElement>('[data-note-rdv]')!;
  let current = 'form';

  const show = (name: string, focus = false) => {
    if (name === current) return;
    const from = panels.find((p) => p.dataset.panel === current)!, to = panels.find((p) => p.dataset.panel === name)!;
    const mode = name === 'form' || name === 'sent' ? 'msg' : 'rdv';
    box.dataset.mode = mode;
    tabs.forEach((t, i) => {
      const on = t.dataset.tab === mode; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (on) { thumb.style.width = t.offsetWidth + 'px'; thumb.style.transform = `translateX(${t.offsetLeft - 4}px)`; }
    });
    noteMsg.hidden = mode !== 'msg'; noteRdv.hidden = mode !== 'rdv';
    current = name;
    if (reduce) { from.hidden = true; to.hidden = false; }
    else {
      gsap.to(from, { opacity: 0, y: -8, duration: 0.2, ease: 'power2.in', onComplete: () => { from.hidden = true; gsap.set(from, { clearProps: 'all' }); } });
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
  window.addEventListener('kliv:contact', (e) => show((e as CustomEvent).detail === 'rdv' ? 'rdv' : 'form'));
  const early = (window as any).__klivContact; if (early) show(early === 'rdv' ? 'rdv' : 'form');
  const pending = sessionStorage.getItem('kliv-contact');
  if (pending) { sessionStorage.removeItem('kliv-contact'); show(pending === 'rdv' ? 'rdv' : 'form'); }

  /* ---------- formulaire ---------- */
  const form = box.querySelector<HTMLFormElement>('[data-contact-form]')!;
  const err = form.querySelector<HTMLElement>('[data-form-err]')!;
  const sel = form.querySelector<HTMLSelectElement>('select')!;
  sel.classList.toggle('is-set', false); sel.addEventListener('change', () => sel.classList.add('is-set'));
  form.addEventListener('input', (e) => (e.target as HTMLElement).closest('.field')?.classList.remove('is-invalid'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll<HTMLInputElement>('[required]').forEach((f) => { const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value)); f.closest('.field')!.classList.toggle('is-invalid', bad); if (bad && ok) { f.focus(); ok = false; } });
    if (!ok) { err.hidden = false; err.textContent = 'Merci de compléter votre nom, un email valide et votre message.'; return; }
    err.hidden = true;
    const data = new FormData(form);
    if (data.get('site_web')) return; // pot de miel anti-spam
    const btn = form.querySelector<HTMLButtonElement>('[data-submit]')!; btn.classList.add('is-loading');
    try { await fetch(form.action, { method: 'POST', body: data, headers: { accept: 'application/json' } }); } catch { /* démo */ }
    btn.classList.remove('is-loading'); form.reset(); sel.classList.remove('is-set');
    show('sent', true);
  });

  /* ---------- calendrier ---------- */
  const grid = box.querySelector<HTMLElement>('[data-cal-grid]')!;
  const monthEl = box.querySelector<HTMLElement>('[data-cal-month]')!;
  const prev = box.querySelector<HTMLButtonElement>('[data-cal-prev]')!, next = box.querySelector<HTMLButtonElement>('[data-cal-next]')!;
  const slotsEl = box.querySelector<HTMLElement>('[data-slots]')!, dayEl = box.querySelector<HTMLElement>('[data-slots-day]')!;
  const recap = box.querySelector<HTMLElement>('[data-recap]')!, confirm = box.querySelector<HTMLButtonElement>('[data-confirm]')!;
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
    selDay = d; selSlot = null; updateRecap();
    if (d.getMonth() !== view.getMonth()) { view = new Date(d.getFullYear(), d.getMonth(), 1); renderCal(); }
    grid.querySelectorAll<HTMLElement>('.day').forEach((b) => { const on = b.dataset.day === iso(d); b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', String(on)); });
    dayEl.textContent = `${DAYS[d.getDay()][0].toUpperCase() + DAYS[d.getDay()].slice(1)} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    const slots = await getSlots(d);
    slotsEl.innerHTML = slots.length ? slots.map((s) => `<button type="button" class="slot" role="option" aria-selected="false" data-slot="${s}">${s}</button>`).join('') : '<p class="slots__empty">Aucun créneau libre ce jour-là.</p>';
    if (anim && !reduce) gsap.from(slotsEl.children, { opacity: 0, y: 8, duration: 0.35, stagger: 0.04, ease: 'power2.out' });
  }
  function updateRecap() {
    const ready = !!(selDay && selSlot);
    recap.classList.toggle('is-set', ready);
    if (ready) {
      const [h, m] = selSlot!.split(':').map(Number); const end = `${String(h + (m + 30 >= 60 ? 1 : 0)).padStart(2, '0')}:${String((m + 30) % 60).padStart(2, '0')}`;
      recap.textContent = `${DAYS[selDay!.getDay()][0].toUpperCase() + DAYS[selDay!.getDay()].slice(1)} ${selDay!.getDate()} ${MONTHS_S[selDay!.getMonth()]}, ${selSlot} à ${end}`;
    } else recap.textContent = 'Choisissez un créneau';
    confirm.disabled = !ready; confirm.classList.toggle('btn--off', !ready);
  }
  grid.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-day]'); if (b) { const [y, m, d] = b.dataset.day!.split('-').map(Number); pickDay(new Date(y, m - 1, d)); } });
  slotsEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-slot]'); if (!b) return;
    selSlot = b.dataset.slot!; slotsEl.querySelectorAll('[data-slot]').forEach((s) => s.setAttribute('aria-selected', String(s === b))); updateRecap();
  });
  prev.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(); });
  next.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(); });
  confirm.addEventListener('click', async () => {
    if (!selDay || !selSlot) return;
    confirm.classList.add('is-loading');
    try { await fetch('/api/booking/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ date: iso(selDay), time: selSlot }) }); } catch { /* démo */ }
    confirm.classList.remove('is-loading');
    const label = `${DAYS[selDay.getDay()][0].toUpperCase() + DAYS[selDay.getDay()].slice(1)} ${selDay.getDate()} ${MONTHS[selDay.getMonth()]} à ${selSlot}`;
    box.querySelector('[data-confirm-text]')!.textContent = `${label}, 30 min en visio. L’invitation vient de partir dans votre boîte mail et le créneau est bloqué dans l’agenda de Lucas.`;
    // liens agenda
    const [h, m] = selSlot.split(':').map(Number);
    const startD = new Date(selDay); startD.setHours(h, m); const endD = new Date(+startD + 30 * 60000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const title = 'Appel découverte — Kliv Agency';
    box.querySelector<HTMLAnchorElement>('[data-gcal]')!.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${fmt(startD)}/${fmt(endD)}&details=${encodeURIComponent('Appel de 30 min avec Lucas (Google Meet).')}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kliv Agency//FR', 'BEGIN:VEVENT', `UID:${Date.now()}@kliv-agency.fr`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(startD)}`, `DTEND:${fmt(endD)}`, `SUMMARY:${title}`, 'DESCRIPTION:Appel de 30 min avec Lucas (Google Meet).', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    box.querySelector<HTMLAnchorElement>('[data-ics]')!.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    show('confirmed', true);
  });
}
