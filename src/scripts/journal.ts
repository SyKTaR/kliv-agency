import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(Flip);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Aperçu hébergé (fichiers relatifs, pas d’historique) : <html data-root>
const ROOT = document.documentElement.dataset.root || '/';
const PREVIEW = ROOT !== '/';
const articleUrl = (slug: string) => PREVIEW ? `${ROOT}journal/${slug}/index.html` : `/journal/${slug}/`;
const desktop = () => matchMedia('(min-width: 900px)').matches;

/** Comportements d’un article (sommaire actif, copie du lien) — page ou lecteur. */
function enhanceArticle(root: HTMLElement, scroller?: HTMLElement, progress?: HTMLElement) {
  const links = [...root.querySelectorAll<HTMLAnchorElement>('[data-toc]')];
  const heads = links.map((a) => root.querySelector<HTMLElement>(decodeURIComponent(a.hash))).filter(Boolean) as HTMLElement[];
  const sc = scroller ?? document.documentElement;
  const onScroll = () => {
    const top = scroller ? scroller.getBoundingClientRect().top : 0;
    let idx = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top - top < 160) idx = i; });
    links.forEach((a, i) => a.classList.toggle('is-active', i === idx));
    if (progress) { const p = sc.scrollTop / Math.max(1, sc.scrollHeight - sc.clientHeight); progress.style.transform = `scaleX(${p})`; }
  };
  (scroller ?? window).addEventListener('scroll', onScroll, { passive: true }); onScroll();
  links.forEach((a) => a.addEventListener('click', (e) => {
    const h = root.querySelector<HTMLElement>(decodeURIComponent(a.hash)); if (!h) return;
    e.preventDefault();
    if (scroller) scroller.scrollTo({ top: h.offsetTop - 24, behavior: reduce ? 'auto' : 'smooth' });
    else h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));
  root.querySelector<HTMLButtonElement>('[data-copy-link]')?.addEventListener('click', async (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    try { await navigator.clipboard.writeText(`${location.origin}/journal/${root.dataset.article}/`); b.classList.add('is-done'); b.textContent = 'Copié'; setTimeout(() => { b.classList.remove('is-done'); b.textContent = 'Lien'; }, 1600); } catch { /* */ }
  });
}

export function initArticlePage() {
  const art = document.querySelector<HTMLElement>('.page-article [data-article]');
  if (!art) return;
  enhanceArticle(art, undefined, document.querySelector<HTMLElement>('[data-page-progress]') ?? undefined);
}

/** Lecteur intégré au journal de la landing : l’article s’ouvre à la place des cartes, avec sa propre URL. */
export function initJournal(fit: (root: ParentNode) => void) {
  const grid = document.querySelector<HTMLElement>('[data-jgrid]');
  if (!grid) return;
  const reader = grid.querySelector<HTMLElement>('[data-reader]')!;
  const inner = reader.querySelector<HTMLElement>('[data-reader-inner]')!;
  const scroller = reader.querySelector<HTMLElement>('[data-reader-scroll]')!;
  const progress = reader.querySelector<HTMLElement>('[data-reader-progress]')!;
  const cache = new Map<string, Promise<string>>();
  let open: string | null = null; let opener: HTMLElement | null = null;

  const fetchArticle = (slug: string) => {
    if (!cache.has(slug)) cache.set(slug, fetch(articleUrl(slug)).then((r) => r.text()).then((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return doc.querySelector('[data-article]')!.outerHTML;
    }));
    return cache.get(slug)!;
  };
  // préchargement au survol
  grid.querySelectorAll<HTMLElement>('[data-article-link]').forEach((a) => a.addEventListener('pointerenter', () => fetchArticle(a.dataset.articleLink!), { once: true }));

  async function openArticle(slug: string, push = true) {
    const html = await fetchArticle(slug).catch(() => null);
    if (!html) { location.href = articleUrl(slug); return; }
    const cards = [...grid.querySelectorAll<HTMLElement>('.jcard')];
    const state = desktop() && !reduce ? Flip.getState(cards) : null;
    inner.innerHTML = html;
    const art = inner.querySelector<HTMLElement>('[data-article]')!;
    // liens de l’article vers la landing → ancres locales ; autres liens relatifs recalés
    inner.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
      const h = a.getAttribute('href')!;
      const home = h.match(/^(?:\/|(?:\.\.\/)+index\.html)(#.+)$/); if (home) { a.setAttribute('href', home[1]); return; }
      if (PREVIEW && h.startsWith('../../')) a.setAttribute('href', ROOT + h.slice(6));
    });
    reader.querySelector('[data-reader-cat]')!.textContent = art.dataset.cat!;
    reader.querySelector('[data-reader-read]')!.textContent = `${art.dataset.read} de lecture`;
    cards.forEach((c) => c.classList.toggle('is-current', c.dataset.articleLink === slug));
    reader.hidden = false; grid.classList.add('is-reading');
    scroller.scrollTop = 0;
    fit(inner); enhanceArticle(art, scroller, progress);
    // liens internes du lecteur (« À lire aussi »)
    inner.querySelectorAll<HTMLElement>('[data-article-link]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openArticle(a.dataset.articleLink!); }));
    open = slug;
    if (push && !PREVIEW) history.pushState({ article: slug }, '', `/journal/${slug}/`);
    document.title = `${art.dataset.title} | Kliv Agency`;
    if (desktop()) {
      if (state) Flip.from(state, { duration: 0.7, ease: 'expo.inOut', absolute: true, onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.4 }) });
      if (!reduce) gsap.fromTo(reader, { opacity: 0, y: 24, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'expo.out', clearProps: 'transform,opacity' });
      const top = grid.getBoundingClientRect().top + scrollY - 120;
      scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    } else {
      document.body.classList.add('is-reading-m');
      if (!reduce) gsap.fromTo(reader, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'expo.out', clearProps: 'transform' });
    }
    reader.querySelector<HTMLElement>('.reader__close')!.focus({ preventScroll: true });
    ScrollTrigger.refresh();
  }

  function closeArticle(push = true) {
    if (!open) return;
    const finish = () => {
      const cards = [...grid.querySelectorAll<HTMLElement>('.jcard')];
      const state = desktop() && !reduce ? Flip.getState(cards) : null;
      reader.hidden = true; grid.classList.remove('is-reading'); inner.innerHTML = '';
      cards.forEach((c) => c.classList.remove('is-current'));
      document.body.classList.remove('is-reading-m');
      if (state) Flip.from(state, { duration: 0.6, ease: 'expo.inOut', absolute: true });
      opener?.focus({ preventScroll: true });
      ScrollTrigger.refresh();
    };
    open = null; document.title = 'Kliv Agency — Design d’interfaces, sites web, SEO et IA';
    if (push && !PREVIEW) history.pushState({}, '', '/#journal');
    if (reduce) return finish();
    if (desktop()) gsap.to(reader, { opacity: 0, y: 16, duration: 0.3, ease: 'power2.in', onComplete: () => { gsap.set(reader, { clearProps: 'all' }); finish(); } });
    else gsap.to(reader, { yPercent: 100, duration: 0.45, ease: 'power3.in', onComplete: () => { gsap.set(reader, { clearProps: 'all' }); finish(); } });
  }

  grid.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('.jcard[data-article-link]');
    if (!a || (e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey) return;
    e.preventDefault(); opener = a; openArticle(a.dataset.articleLink!);
  });
  reader.querySelectorAll('[data-reader-close]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); closeArticle(); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) closeArticle(); });
  addEventListener('popstate', () => {
    const m = location.pathname.match(/^\/journal\/([^/]+)\/?$/);
    if (m) openArticle(m[1], false); else closeArticle(false);
  });
}
