/**
 * Moteur de « Smart Animate » : rejoue dans le navigateur les variantes Figma
 * (composants animés exportés en JSON) avec GSAP.
 * Chaque calque est apparié d’un état à l’autre par son chemin de noms, comme
 * le Smart Animate de Figma : position, taille, opacité, couleurs, rayons…
 */
import { gsap } from 'gsap';

type Tx = { c: string; f?: string; st?: string; wt?: number; s: number; lh?: number; ls?: number; col?: string; al?: string; up?: number; nw?: number };
type Bd = { c: string; w: number | { t: number; r: number; b: number; l: number }; al: string };
type SNode = { n: string; t: 'F' | 'T' | 'E' | 'V'; x?: number; y?: number; w: number; h: number; op?: number; bg?: string; bd?: Bd; r?: number | string | number[]; fx?: { sh?: string; blur?: number; bblur?: number }; rot?: number; svg?: string; tx?: Tx; clip?: number; k?: SNode[] };
type State = { re: { to: number; dur: number; ease?: string }[]; tree?: SNode; ch?: Record<string, any>; add?: { p: string; parent: number | string; node: SNode }[]; rem?: (number | string)[] };
export type Scene = { name?: string; states: State[]; choreo?: boolean; still?: number };

// courbes Figma → GSAP
const EASE: Record<string, string> = { EASE_IN_AND_OUT: 'power2.inOut', EASE_OUT: 'power2.out', EASE_IN: 'power2.in', LINEAR: 'none', GENTLE: 'power3.out', QUICK: 'power3.out', BOUNCY: 'back.out(1.6)', SLOW: 'power3.inOut', EASE_IN_AND_OUT_BACK: 'back.inOut(1.4)', EASE_OUT_BACK: 'back.out(1.6)', EASE_IN_BACK: 'back.in(1.4)' };
const WEIGHT: Record<string, number> = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };
const CURSOR = (c: string) => `<svg viewBox="0 0 16 22" fill="none"><path d="M0.75 0.75V18.75L5.55 14.15L8.75 21.25L11.55 20.05L8.45 13.15H14.75L0.75 0.75Z" fill="${c}" stroke-width="1.5" stroke-linejoin="round" stroke="white"/></svg>`;
const CHECK = `<svg viewBox="0 0 12 10" fill="none"><path d="M0.9 4.9L4.4 8.4L10.9 0.9" stroke-width="1.8" stroke-linecap="round" stroke="white"/></svg>`;

type Props = Omit<SNode, 'k' | 'n'> & { hidden?: boolean };

function flatten(node: SNode, path: string, map: Map<string, SNode>, order: string[], parents: Map<string, string | null>, parent: string | null) {
  map.set(path, node); order.push(path); parents.set(path, parent);
  if (!node.k) return;
  const seen: Record<string, number> = {};
  for (const c of node.k) {
    seen[c.n] = (seen[c.n] || 0) + 1;
    const key = seen[c.n] > 1 ? `${c.n}#${seen[c.n]}` : c.n;
    flatten(c, `${path}/${key}`, map, order, parents, path);
  }
}
const own = (n: SNode): Props => { const { k, n: _n, ...rest } = n; return { ...rest, tx: n.tx ? { ...n.tx } : undefined }; };

function shadowOf(p: Props) {
  const out: string[] = [];
  if (p.bd) {
    const { c, w, al } = p.bd;
    if (typeof w === 'number') { if (w > 0) out.push(al === 'O' ? `0 0 0 ${w}px ${c}` : `inset 0 0 0 ${w}px ${c}`); }
    else {
      if (w.t) out.push(`inset 0 ${w.t}px 0 0 ${c}`); if (w.b) out.push(`inset 0 -${w.b}px 0 0 ${c}`);
      if (w.l) out.push(`inset ${w.l}px 0 0 0 ${c}`); if (w.r) out.push(`inset -${w.r}px 0 0 0 ${c}`);
    }
  }
  if (p.fx?.sh && (p.bg || p.t === 'E')) out.push(p.fx.sh);
  return out.join(',') || 'none';
}
const radius = (r: Props['r']) => r === undefined ? '0px' : typeof r === 'string' ? r : Array.isArray(r) ? r.map(v => v + 'px').join(' ') : r + 'px';
const isGrad = (b?: string) => !!b && b.includes('gradient');

function staticStyle(el: HTMLElement, p: Props, isRoot: boolean) {
  const s = el.style;
  if (!isRoot) { s.left = (p.x ?? 0) + 'px'; s.top = (p.y ?? 0) + 'px'; }
  s.width = p.w + 'px';
  if (p.t !== 'T') s.height = p.h + 'px';
  s.opacity = String(p.hidden ? 0 : (p.op ?? 1));
  if (p.t !== 'T' && p.t !== 'V') {
    if (isGrad(p.bg)) { s.background = p.bg!; } else { s.background = ''; s.backgroundColor = p.bg || 'transparent'; }
    s.borderRadius = radius(p.r);
    s.boxShadow = shadowOf(p);
    s.overflow = p.clip ? 'hidden' : 'visible';
  }
  // ombre portée d’un cadre sans fond : Figma ombre le contenu → drop-shadow
  const dropOnly = p.fx?.sh && !p.bg && p.t === 'F' ? p.fx.sh.split(/,(?![^(]*\))/).map((x) => { const m = x.trim().split(/\s+(?![^(]*\))/); return `drop-shadow(${m[0]} ${m[1]} ${parseFloat(m[2]) / 2}px ${m.slice(4).join(' ')})`; }).join(' ') : '';
  s.filter = [p.fx?.blur ? `blur(${p.fx.blur}px)` : '', dropOnly].filter(Boolean).join(' ');
  (s as any).backdropFilter = p.fx?.bblur ? `blur(${p.fx.bblur}px)` : '';
  (s as any).webkitBackdropFilter = (s as any).backdropFilter;
  s.transform = p.rot ? `rotate(${p.rot}deg)` : '';
  if (p.t === 'T' && p.tx) textStyle(el, p.tx);
  if (p.t === 'V') setSvg(el, p.svg);
}
function textStyle(el: HTMLElement, tx: Tx) {
  const s = el.style;
  if (el.textContent !== tx.c) el.textContent = tx.c;
  s.fontFamily = tx.f === 'Bebas Neue' ? 'var(--display)' : 'var(--font)';
  s.fontWeight = String(tx.wt ?? WEIGHT[tx.st || 'Regular'] ?? 400);
  s.fontSize = tx.s + 'px';
  s.lineHeight = tx.lh ? tx.lh + 'px' : 'normal';
  s.letterSpacing = tx.ls ? tx.ls + 'px' : 'normal';
  s.color = tx.col || '#161616';
  s.textAlign = tx.al || 'left';
  s.textTransform = tx.up ? 'uppercase' : 'none';
  s.whiteSpace = tx.nw ? 'pre' : 'pre-wrap';
}
function setSvg(el: HTMLElement, svg?: string) {
  if (!svg || svg === 'ERR') return;
  const html = svg.startsWith('CURSOR:') ? CURSOR(svg.slice(7)) : svg === 'CHECK' ? CHECK : svg;
  if ((el as any)._svg === html) return;
  (el as any)._svg = html; el.innerHTML = html;
  const sv = el.firstElementChild as SVGElement | null;
  if (sv) { sv.setAttribute('width', '100%'); sv.setAttribute('height', '100%'); sv.style.display = 'block'; sv.style.overflow = 'visible'; }
}

export class SceneRunner {
  el: HTMLElement; stage: HTMLElement; tl?: gsap.core.Timeline; scene: Scene; W: number; H: number;
  els = new Map<string, HTMLElement>(); parents = new Map<string, string | null>(); states: Map<string, Props>[] = []; ro?: ResizeObserver; io?: IntersectionObserver;

  constructor(host: HTMLElement, scene: Scene, opts: { animate?: boolean } = {}) {
    this.el = host; this.scene = scene;
    const base = scene.states[0].tree!;
    this.W = base.w; this.H = base.h;
    host.style.aspectRatio = `${this.W} / ${this.H}`;
    this.stage = document.createElement('div');
    this.stage.className = 'scene__stage';
    this.stage.style.cssText = `position:absolute;left:0;top:0;width:${this.W}px;height:${this.H}px;transform-origin:0 0`;
    host.appendChild(this.stage);
    this.build();
    this.fit();
    this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(host);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (opts.animate === false || reduce || scene.states.length < 2) {
      this.apply(reduce ? (this.scene.still ?? this.states.length - 1) : 0);
    } else {
      this.timeline();
      this.io = new IntersectionObserver(([e]) => { e.isIntersecting ? this.tl?.play() : this.tl?.pause(); }, { rootMargin: '80px' });
      this.io.observe(host);
    }
    host.classList.add('is-ready');
  }

  fit() { const k = this.el.clientWidth / this.W; this.stage.style.transform = `scale(${k})`; }

  build() {
    const S = this.scene.states;
    const baseMap = new Map<string, SNode>(), order: string[] = [], parents = new Map<string, string | null>();
    flatten(S[0].tree!, 'root', baseMap, order, parents, null);
    const idx2path = order;
    const resolve = (k: string | number) => (typeof k === 'number' || /^\d+$/.test(String(k))) ? idx2path[Number(k)] : String(k);

    // union des calques (état de base + calques ajoutés dans d’autres états)
    const union = new Map(baseMap); const uParents = new Map(parents); const uOrder = [...order];
    S.forEach(st => st.add?.forEach(a => {
      const parentPath = resolve(a.parent);
      const m = new Map<string, SNode>(), o: string[] = [], pr = new Map<string, string | null>();
      flatten(a.node, a.p, m, o, pr, parentPath);
      o.forEach(p => { if (!union.has(p)) { union.set(p, m.get(p)!); uParents.set(p, pr.get(p)!); uOrder.push(p); } });
    }));

    // propriétés de chaque état
    S.forEach((st, i) => {
      const props = new Map<string, Props>();
      for (const p of uOrder) props.set(p, { ...own(union.get(p)!), hidden: !baseMap.has(p) });
      if (i > 0) {
        for (const [k, d] of Object.entries(st.ch || {})) {
          const path = resolve(k); const cur = props.get(path); if (!cur) continue;
          for (const [prop, v] of Object.entries(d as Record<string, any>)) {
            if (prop === 'tx') { const t = { ...(cur.tx as Tx) }; for (const [tk, tv] of Object.entries(v as object)) { if (tv === null) delete (t as any)[tk]; else (t as any)[tk] = tv; } if ((v as any).st && !(v as any).wt) delete t.wt; cur.tx = t; }
            else if (v === null) delete (cur as any)[prop]; else (cur as any)[prop] = v;
          }
        }
        for (const r of st.rem || []) { const path = resolve(r); for (const p of uOrder) if (p === path || p.startsWith(path + '/')) props.get(p)!.hidden = true; }
        for (const a of st.add || []) {
          const m = new Map<string, SNode>(), o: string[] = [], pr = new Map();
          flatten(a.node, a.p, m, o, pr, null);
          o.forEach(p => props.set(p, { ...own(m.get(p)!), hidden: false }));
        }
      }
      // un vecteur sans export (calque masqué) récupère son tracé d’un autre état
      this.states.push(props);
    });
    for (const p of uOrder) {
      const withSvg = this.states.map(s => s.get(p)!).find(q => q.t === 'V' && q.svg && q.svg !== 'ERR');
      if (withSvg) this.states.forEach(s => { const q = s.get(p)!; if (!q.svg || q.svg === 'ERR') { q.svg = withSvg.svg; } });
    }

    this.parents = uParents;
    // DOM
    for (const p of uOrder) {
      const nd = union.get(p)!;
      const el = p === 'root' ? this.stage : document.createElement('div');
      if (p !== 'root') { el.style.position = 'absolute'; el.style.boxSizing = 'border-box'; el.style.transformOrigin = '0 0'; }
      if (nd.t === 'T') el.setAttribute('aria-hidden', 'true');
      this.els.set(p, el);
      const parent = uParents.get(p);
      if (parent) this.els.get(parent)!.appendChild(el);
    }
    this.stage.setAttribute('aria-hidden', 'true');
    this.apply(0);
  }

  apply(i: number) { for (const [p, el] of this.els) staticStyle(el, this.states[i].get(p)!, p === 'root'); }

  timeline() {
    const S = this.scene.states; const n = S.length;
    const tl = gsap.timeline({ repeat: -1, paused: true });
    let t = 0;
    for (let i = 0; i < n; i++) {
      const hold = S[i].re[0]?.to ?? 1; const dur = S[i].re[0]?.dur ?? 0.6;
      t += hold;
      this.transition(tl, this.states[i], this.states[(i + 1) % n], t, dur, EASE[S[i].re[0]?.ease ?? ''] ?? 'power1.inOut');
      t += dur;
    }
    this.tl = tl;
  }

  /** ordonnée absolue d’un calque dans un état (pour échelonner les apparitions de haut en bas) */
  absTop(st: Map<string, Props>, p: string) { let y = 0; let q: string | null | undefined = p; while (q && q !== 'root') { y += st.get(q)?.y ?? 0; q = this.parents.get(q); } return y; }

  transition(tl: gsap.core.Timeline, A: Map<string, Props>, B: Map<string, Props>, at: number, dur: number, ease = 'power1.inOut') {
    const choreo = !!this.scene.choreo && dur > 0.2;
    const opOf = (q: Props) => q.hidden ? 0 : (q.op ?? 1);
    // chorégraphie : ce qui disparaît part d’abord, ce qui apparaît arrive ensuite, de haut en bas
    const timing = new Map<string, { at: number; dur: number; ease: string }>();
    if (choreo) {
      const ins: string[] = [], outs: string[] = [];
      let layoutMove = false;
      for (const p of this.els.keys()) {
        if (p === 'root') continue;
        const a = A.get(p)!, b = B.get(p)!;
        const moved = Math.hypot((b.x ?? 0) - (a.x ?? 0), (b.y ?? 0) - (a.y ?? 0));
        if (opOf(a) === 0 && opOf(b) > 0 && moved < 40) ins.push(p);
        else if (opOf(a) > 0 && opOf(b) === 0 && moved < 40) outs.push(p);
        else if (opOf(a) > 0 && opOf(b) > 0 && moved > 2 && !p.includes('Curseur')) layoutMove = true;
      }
      // un élément s’insère pendant que d’autres se décalent : il attend que la place soit libre
      const start = layoutMove ? dur * 0.6 : 0;
      outs.forEach((p) => timing.set(p, { at, dur: dur * (layoutMove ? 0.5 : 0.7), ease: 'power1.out' }));
      ins.sort((p, q) => this.absTop(B, p) - this.absTop(B, q) || (B.get(p)!.x ?? 0) - (B.get(q)!.x ?? 0));
      ins.forEach((p, i) => timing.set(p, { at: at + start + Math.min(i, 6) * 0.06, dur: Math.max(0.35, dur * 0.75), ease: 'power3.out' }));
    }
    for (const [p, el] of this.els) {
      const a = A.get(p)!, b = B.get(p)!; const root = p === 'root';
      const tm = timing.get(p) ?? { at, dur, ease };
      const to: gsap.TweenVars = {}; const set: Record<string, any> = {};
      const num = (k: string, va: any, vb: any, unit = 'px') => { if (va !== vb && vb !== undefined) (to as any)[k] = vb + unit; };
      if (!root) { num('left', a.x ?? 0, b.x ?? 0); num('top', a.y ?? 0, b.y ?? 0); }
      num('width', a.w, b.w); if (b.t !== 'T') num('height', a.h, b.h);
      const oa = opOf(a), ob = opOf(b);
      if (b.t === 'F' || b.t === 'E') {
        if (a.bg !== b.bg) { if (isGrad(a.bg) || isGrad(b.bg)) set.background = b.bg || 'transparent'; else to.backgroundColor = b.bg || 'rgba(255,255,255,0)'; }
        if (JSON.stringify(a.r) !== JSON.stringify(b.r)) to.borderRadius = radius(b.r);
        const sa = shadowOf(a), sb = shadowOf(b);
        if (sa !== sb) { if (sa.split(',').length === sb.split(',').length && sa !== 'none' && sb !== 'none') to.boxShadow = sb; else set.boxShadow = sb; }
      }
      if (b.t === 'T' && b.tx && a.tx) {
        if (a.tx.col !== b.tx.col) to.color = b.tx.col;
        if (a.tx.c !== b.tx.c || a.tx.wt !== b.tx.wt || a.tx.st !== b.tx.st || a.tx.s !== b.tx.s) tl.call(() => textStyle(el, { ...b.tx!, col: a.tx!.col !== b.tx!.col ? (el.style.color || b.tx!.col) : b.tx!.col }), [], at);
      }
      if (b.t === 'V' && a.svg !== b.svg) tl.call(() => setSvg(el, b.svg), [], at + dur / 2);
      if (Object.keys(set).length) tl.set(el, set, at);
      if (oa !== ob && timing.has(p) && ob === 0) {
        // disparition rapide, le déplacement éventuel garde la durée complète
        tl.to(el, { opacity: 0, duration: tm.dur, ease: tm.ease }, tm.at);
        if (Object.keys(to).length) tl.to(el, { ...to, duration: dur, ease }, at);
        continue;
      }
      if (oa !== ob) to.opacity = ob;
      if (Object.keys(to).length) tl.to(el, { ...to, duration: tm.dur, ease: tm.ease }, tm.at);
    }
  }

  destroy() { this.tl?.kill(); this.ro?.disconnect(); this.io?.disconnect(); this.stage.remove(); this.el.classList.remove('is-ready'); }
}
