import { SceneRunner, type Scene } from './scene';

// Chargés à la demande (fichiers séparés), uniquement quand la section approche.
const loaders: Record<string, () => Promise<any>> = {
  hero: () => import('../scenes/hero-desktop.json'),
  'hero-m': () => import('../scenes/hero-mobile.json'),
  svc: () => import('../scenes/services-desktop.json'),
  svcm: () => import('../scenes/services-mobile.json'),
  ag: () => import('../scenes/agence.json'),
};
const cache = new Map<string, Promise<any>>();
async function getScene(key: string): Promise<Scene> {
  const i = key.indexOf(':'); const file = i < 0 ? key : key.slice(0, i); const id = i < 0 ? '' : key.slice(i + 1);
  if (!cache.has(file)) cache.set(file, loaders[file]().then((m) => m.default ?? m));
  const data = await cache.get(file)!;
  return id ? data[id] : data;
}

export function initScenes() {
  const mq = matchMedia('(max-width: 767px)');
  const hosts = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
  const runners = new Map<HTMLElement, SceneRunner>();

  const mount = async (host: HTMLElement) => {
    const key = (mq.matches && host.dataset.sceneM) || host.dataset.scene!;
    if (host.dataset.mounted === key) return;
    runners.get(host)?.destroy();
    host.dataset.mounted = key;
    const scene = await getScene(key);
    if (host.dataset.mounted !== key) return;
    runners.set(host, new SceneRunner(host, scene));
  };

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { mount(e.target as HTMLElement); io.unobserve(e.target); }
  }, { rootMargin: '400px 0px' });
  hosts.forEach((h) => {
    // réserve la place avant le chargement (pas de saut de mise en page)
    const sync = () => { h.style.aspectRatio = h.dataset.scene!.startsWith('ag:') ? '333/240' : mq.matches && h.dataset.sceneM ? (h.dataset.sceneM.startsWith('hero') ? '358/460' : '358/260') : (h.dataset.scene!.startsWith('hero') ? '1120/680' : '552/400'); };
    sync(); mq.addEventListener('change', sync);
    io.observe(h);
  });
  mq.addEventListener('change', () => hosts.forEach((h) => { if (h.dataset.mounted) mount(h); }));
}
