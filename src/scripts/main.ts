import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initScenes } from './scenes';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesktop = () => matchMedia('(min-width: 1024px)').matches;

/* ---------- ajuste les figures (rendues à la taille Figma) à leur conteneur ---------- */
export function fitFigures(root: ParentNode = document) {
  const observers: ResizeObserver[] = [];
  root.querySelectorAll<HTMLElement>('[data-fit]').forEach((st) => {
    const w = Number(st.dataset.fit);
    const box = st.parentElement!;
    const set = () => { if (box.clientWidth) st.style.transform = `scale(${box.clientWidth / w})`; };
    set();
    const observer = new ResizeObserver(set);
    observer.observe(box);
    observers.push(observer);
  });
  return () => observers.forEach((observer) => observer.disconnect());
}

/* ---------- navigation ---------- */
function initNav() {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!nav) return;
  const burger = nav.querySelector<HTMLButtonElement>('[data-burger]')!;
  const panel = nav.querySelector<HTMLElement>('[data-mnav]')!;
  const setMenu = (open: boolean) => {
    nav.classList.toggle('is-menu', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) panel.hidden = false; else setTimeout(() => { if (!nav.classList.contains('is-menu')) panel.hidden = true; }, 450);
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-menu')));
  panel.querySelectorAll('[data-mnav-link]').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); setMega(false); } });

  // méga-menu (survol + clavier)
  const mega = nav.querySelector<HTMLElement>('[data-mega]');
  const trigger = nav.querySelector<HTMLElement>('[data-mega-trigger]');
  const megaPanel = nav.querySelector<HTMLElement>('[data-mega-panel]');
  let t: number | undefined;
  const setMega = (open: boolean) => {
    if (!mega) return;
    nav.classList.toggle('is-mega', open); mega.classList.toggle('is-open', open);
    trigger?.setAttribute('aria-expanded', String(open));
  };
  const enter = () => { clearTimeout(t); if (isDesktop()) setMega(true); };
  const leave = () => { t = window.setTimeout(() => setMega(false), 160); };
  [mega, megaPanel].forEach((el) => { el?.addEventListener('mouseenter', enter); el?.addEventListener('mouseleave', leave); });
  trigger?.addEventListener('focus', enter);
  megaPanel?.addEventListener('focusout', (e) => { if (!megaPanel.contains(e.relatedTarget as Node)) leave(); });
  megaPanel?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMega(false)));
}

/* ---------- titres : apparition mot par mot ---------- */
function splitTitles() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    if (el.dataset.splitDone) return;
    const words = el.textContent!.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent!.trim());
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
    el.dataset.splitDone = '1';
  });
}

function initReveals() {
  if (reduce) return;
  splitTitles();
  // titre du hero : joué au chargement
  const heroWords = document.querySelectorAll('.hero__title .w>span');
  if (heroWords.length) gsap.from(heroWords, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: 0.1 });
  const heroBits = document.querySelectorAll('.hero [data-reveal]');
  if (heroBits.length) gsap.to(heroBits, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.12, delay: 0.45 });

  document.querySelectorAll<HTMLElement>('[data-split]:not(.hero__title)').forEach((el) => {
    gsap.from(el.querySelectorAll('.w>span'), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  ScrollTrigger.batch('[data-reveal]:not(.hero [data-reveal])', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });
  // compteurs des repères
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const raw = el.dataset.count!; const n = parseFloat(raw); const suffix = raw.replace(/^[\d.]+/, '');
    if (!n || n < 2) return;
    const o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true }, onUpdate: () => { el.textContent = Math.round(o.v) + suffix; } });
  });
  // méthode : la ligne d’étape se colore au fil du scroll
  document.querySelectorAll<HTMLElement>('.step').forEach((s, i) => {
    if (i === 0) return;
    ScrollTrigger.create({ trigger: s, start: 'top 70%', onEnter: () => s.classList.add('is-on'), onLeaveBack: () => s.classList.remove('is-on') });
  });
}

/* ---------- halo du hero qui suit le curseur ---------- */
function initHalo() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const halo = hero?.querySelector<HTMLElement>('[data-halo]');
  if (!hero || !halo || reduce) return;
  const xTo = gsap.quickTo(halo, 'x', { duration: 1.4, ease: 'power3.out' });
  const yTo = gsap.quickTo(halo, 'y', { duration: 1.4, ease: 'power3.out' });
  if (matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height;
      xTo(nx * r.width * 0.62); yTo(Math.min(ny, 0.75) * 260);
    });
    hero.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  } else {
    // mobile : léger mouvement autonome
    gsap.to(halo, { x: 60, y: 40, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
}

/* ---------- FAQ : ouverture animée ---------- */
function initFaq() {
  document.querySelectorAll<HTMLDetailsElement>('[data-faq] details').forEach((d) => {
    const sum = d.querySelector('summary')!; const body = d.querySelector<HTMLElement>('.qa__a')!;
    sum.addEventListener('click', (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, duration: 0.35, ease: 'power2.inOut', onComplete: () => { d.open = false; body.style.height = ''; } });
        d.classList.remove('is-open');
      } else {
        d.open = true;
        gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.45, ease: 'power3.out', clearProps: 'height' });
      }
    });
  });
}

/* ---------- liens « contact » : choisissent l’onglet ---------- */
function initContactLinks() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-contact-mode]');
    if (!a) return;
    const mode = a.dataset.contactMode as 'msg' | 'rdv';
    (window as any).__klivContact = mode;
    if (document.getElementById('contact')) window.dispatchEvent(new CustomEvent('kliv:contact', { detail: mode }));
    else sessionStorage.setItem('kliv-contact', mode);
  });
}

/* ---------- état de la barre au scroll ---------- */
function initScrollState() {
  const bar = document.querySelector<HTMLElement>('.nav__bar');
  if (!bar) return;
  ScrollTrigger.create({ start: 40, onToggle: (s) => bar.classList.toggle('is-scrolled', s.isActive) });
}

initNav();
initContactLinks();
initReveals();
initHalo();
initFaq();
initScrollState();
fitFigures();
initScenes();

// modules chargés après l’affichage (allège le premier chargement)
const later = (window.requestIdleCallback || ((cb: () => void) => setTimeout(cb, 200))) as (cb: () => void) => void;
later(() => {
  if (document.querySelector('[data-contact]')) import('./contact').then((m) => m.initContact());
  if (document.querySelector('[data-jgrid], .page-article')) import('./journal').then((m) => { m.initJournal(fitFigures); m.initArticlePage(); });
});
