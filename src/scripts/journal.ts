import { gsap } from 'gsap';
import { SITE } from '../data/site';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Aperçu hébergé (fichiers relatifs, pas d’historique) : <html data-root>
const ROOT = document.documentElement.dataset.root || '/';
const PREVIEW = ROOT !== '/';
const articleUrl = (slug: string) => PREVIEW ? `${ROOT}journal/${slug}/index.html` : `/journal/${slug}`;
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
  const scrollSource = scroller ?? window;
  scrollSource.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  links.forEach((a) => a.addEventListener('click', (e) => {
    const h = root.querySelector<HTMLElement>(decodeURIComponent(a.hash)); if (!h) return;
    e.preventDefault();
    if (scroller) {
      const top = scroller.scrollTop + h.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 24;
      scroller.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    }
    else h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));
  root.querySelector<HTMLButtonElement>('[data-copy-link]')?.addEventListener('click', async (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    try {
      await navigator.clipboard.writeText(`${SITE.url}/journal/${root.dataset.article}`);
      b.classList.add('is-done'); b.textContent = '✓'; b.setAttribute('aria-label', 'Lien copié');
      setTimeout(() => { b.classList.remove('is-done'); b.textContent = 'Lien'; b.setAttribute('aria-label', 'Copier le lien'); }, 1600);
    } catch { /* */ }
  });
  return () => scrollSource.removeEventListener('scroll', onScroll);
}

export function initArticlePage() {
  const art = document.querySelector<HTMLElement>('.page-article [data-article]');
  if (!art) return;
  enhanceArticle(art, undefined, document.querySelector<HTMLElement>('[data-page-progress]') ?? undefined);
}

/** Lecteur intégré au journal de la landing : l’article s’ouvre à la place des cartes, avec sa propre URL. */
export function initJournal(fit: (root: ParentNode) => (() => void) | void) {
  const grid = document.querySelector<HTMLElement>('[data-jgrid]');
  if (!grid) return;
  const journal = grid.closest<HTMLElement>('[data-journal]')!;
  const title = journal.querySelector<HTMLElement>('#journal-title')!;
  const allArticles = journal.querySelector<HTMLElement>('.journal__all')!;
  const cards = [...grid.querySelectorAll<HTMLElement>('.jcard')];
  const reader = grid.querySelector<HTMLElement>('[data-reader]')!;
  const closeButton = reader.querySelector<HTMLElement>('.reader__close')!;
  const inner = reader.querySelector<HTMLElement>('[data-reader-inner]')!;
  const scroller = reader.querySelector<HTMLElement>('[data-reader-scroll]')!;
  const progress = reader.querySelector<HTMLElement>('[data-reader-progress]')!;
  const cache = new Map<string, Promise<string>>();
  let open: string | null = null; let opener: HTMLElement | null = null;
  let cleanupFigures: (() => void) | undefined;
  let cleanupArticle: (() => void) | undefined;
  let request = 0;
  let switchTween: gsap.core.Timeline | undefined;
  let animationFrame = 0;
  let panelProgress = 0;
  const easePanel = gsap.parseEase('sine.inOut');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  const contact = document.getElementById('contact');
  const pageTitle = document.title;
  let pathname = location.pathname;

  function fitReader() {
    const remaining = journal.getBoundingClientRect().bottom - grid.getBoundingClientRect().top;
    reader.style.setProperty('--reader-space', `${remaining - 16}px`);
  }
  addEventListener('resize', () => { if (!reader.hidden) fitReader(); });

  function animatePanel(show: boolean, finish?: () => void, scrollPage = desktop()) {
    cancelAnimationFrame(animationFrame);
    const startY = scrollY;
    const startProgress = panelProgress;
    const wide = desktop();
    const target = show ? grid : title;
    const gap = (nav?.getBoundingClientRect().height ?? 86) + (wide ? 28 : 8);
    const distance = scrollPage ? target.getBoundingClientRect().top - gap : 0;
    const endProgress = show ? 1 : 0;
    const render = (fraction: number) => {
      panelProgress = startProgress + (endProgress - startProgress) * fraction;
      journal.style.setProperty('--journal-reading', String(panelProgress));
      if (scrollPage) window.scrollTo({ top: startY + distance * fraction, behavior: 'instant' });
    };
    if (reduce || (startProgress === endProgress && Math.abs(distance) < 1)) {
      render(1);
      finish?.();
      return;
    }
    // Avec l’accélération de la courbe, 1,75 ms/px garde une marge sous 60 px par 60 ms.
    const duration = show && wide ? Math.min(1150, Math.max(700, Math.abs(distance) * 1.75)) : wide ? 700 : 600;
    let elapsed = 0;
    let previousFrame = performance.now();
    const tick = (now: number) => {
      // Une image retardée ne doit pas faire avancer le lecteur et la page d’un seul coup.
      elapsed = Math.min(duration, elapsed + Math.max(0, Math.min(now - previousFrame, 32)));
      previousFrame = now;
      render(easePanel(elapsed / duration));
      if (elapsed < duration) animationFrame = requestAnimationFrame(tick);
      else if (show) finish?.();
      else if (finish) animationFrame = requestAnimationFrame(finish);
    };
    animationFrame = requestAnimationFrame(tick);
  }

  function cleanArticle() {
    cleanupFigures?.();
    cleanupArticle?.();
    cleanupFigures = cleanupArticle = undefined;
  }

  const fetchArticle = (slug: string) => {
    if (!cache.has(slug)) cache.set(slug, fetch(articleUrl(slug)).then((r) => r.text()).then((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return doc.querySelector('[data-article]')!.outerHTML;
    }));
    return cache.get(slug)!;
  };
  // préchargement au survol
  cards.forEach((a) => a.addEventListener('pointerenter', () => {
    const slug = a.dataset.articleLink!;
    const prefetch = fetchArticle(slug);
    prefetch.catch(() => { if (cache.get(slug) === prefetch) cache.delete(slug); });
  }, { once: true }));

  async function openArticle(slug: string, push = true) {
    const currentRequest = ++request;
    const html = await fetchArticle(slug).catch(() => null);
    if (currentRequest !== request) return;
    if (!html) { location.href = articleUrl(slug); return; }
    switchTween?.kill();

    const showArticle = () => {
      cleanArticle();
      inner.innerHTML = html;
      const art = inner.querySelector<HTMLElement>('[data-article]')!;
      // liens de l’article vers la landing → ancres locales ; autres liens relatifs recalés
      inner.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
        const h = a.getAttribute('href')!;
        const home = h.match(/^(?:\/|(?:\.\.\/)+index\.html)(#.+)$/); if (home) { a.setAttribute('href', home[1]); return; }
        if (PREVIEW && h.startsWith('../../')) a.setAttribute('href', ROOT + h.slice(6));
      });
      reader.querySelector('[data-reader-cat]')!.textContent = art.dataset.cat!;
      reader.querySelector('[data-reader-read]')!.textContent = art.dataset.read ? `${art.dataset.read} de lecture` : '';
      scroller.scrollTo({ top: 0, behavior: 'instant' });
      cleanupFigures = fit(inner) || undefined;
      cleanupArticle = enhanceArticle(art, scroller, progress);
      open = slug;
      if (push && !PREVIEW) {
        history.scrollRestoration = 'manual';
        history.pushState({ article: slug }, '', articleUrl(slug));
        pathname = location.pathname;
      }
      document.title = art.dataset.metaTitle ?? `${art.dataset.title} | Kliv Agency`;
      closeButton.focus({ preventScroll: true });
    };

    if (open) {
      if (desktop() && !journal.classList.contains('is-transitioning')) {
        animatePanel(true);
      }
      if (reduce) showArticle();
      else {
        switchTween = gsap.timeline()
          .to(scroller, { opacity: 0, duration: 0.15, ease: 'power2.in' })
          .call(() => { if (currentRequest === request) showArticle(); })
          .to(scroller, { opacity: 1, duration: 0.28, ease: 'power2.out', clearProps: 'opacity' });
      }
      return;
    }

    fitReader();
    reader.hidden = false;
    reader.inert = false;
    journal.classList.add('is-reading', 'is-transitioning');
    document.body.classList.add('has-journal-reader');
    cards.forEach((card) => { card.inert = true; });
    allArticles.inert = true;
    gsap.set(scroller, { clearProps: 'opacity' });
    showArticle();
    animatePanel(true, () => journal.classList.remove('is-transitioning'));
  }

  function closeArticle(push = true, destination?: HTMLElement | null) {
    request++;
    if (!open) return;
    switchTween?.kill();
    gsap.set(scroller, { clearProps: 'opacity' });
    open = null;
    document.title = pageTitle;
    if (push && !PREVIEW) {
      history.pushState({}, '', destination ? '/#contact' : '/#journal');
      pathname = location.pathname;
    }
    const bounds = reader.getBoundingClientRect();
    const visible = bounds.bottom > 0 && bounds.top < innerHeight;
    journal.classList.add('is-transitioning');
    reader.inert = true;
    cards.forEach((card) => { card.inert = false; });
    allArticles.inert = false;
    const finish = () => {
      reader.hidden = true;
      journal.classList.remove('is-reading', 'is-transitioning');
      journal.style.removeProperty('--journal-reading');
      document.body.classList.remove('has-journal-reader');
      cleanArticle();
      inner.replaceChildren();
      if (destination) {
        queueMicrotask(() => {
          destination.querySelector<HTMLElement>('[data-tab][aria-selected="true"]')?.focus({ preventScroll: true });
          destination.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
        });
      } else if (document.activeElement === document.body) {
        opener?.focus({ preventScroll: true });
      }
    };
    if (visible) animatePanel(false, finish, !destination);
    else {
      cancelAnimationFrame(animationFrame);
      panelProgress = 0;
      finish();
    }
  }

  document.addEventListener('click', (e) => {
    if (!open || !contact || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!(e.target as HTMLElement).closest('a[href="#contact"], a[href="/#contact"]')) return;
    e.preventDefault();
    closeArticle(true, contact);
  });
  grid.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-article-link]');
    if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (a.matches('.jcard')) opener = a;
    openArticle(a.dataset.articleLink!);
  });
  reader.querySelectorAll('[data-reader-close]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); closeArticle(); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeArticle(); });
  addEventListener('popstate', () => {
    if (pathname === location.pathname) return;
    pathname = location.pathname;
    const m = pathname.match(/^\/journal\/([^/]+)\/?$/);
    if (m) openArticle(m[1], false);
    else closeArticle(false, location.hash === '#contact' ? contact : null);
  });
}
