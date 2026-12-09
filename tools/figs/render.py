"""Render article figures/covers from the Figma builder scripts into static HTML,
and export the article content as JSON.  Usage: python3 tools/figs/render.py"""
import json, re, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
FIG = pathlib.Path(__file__).resolve().parent
OUT = ROOT / 'src' / 'generated'
OUT.mkdir(parents=True, exist_ok=True)
fonts = ROOT / 'node_modules' / '@fontsource-variable' / 'geist' / 'files'

def lines(p, a, b=None):
    L = (FIG / p).read_text().split('\n')
    return '\n'.join(L[a:b])

def data_obj(src, name):
    """extract `const A={...};` object literal text"""
    m = re.search(r'const A=(\{.*?\n \w*others:\[[^\]]*\]\});', src, re.S)
    return f'const {name}=' + m.group(1) + ';'

# ---------- desktop ----------
desk = lines('art_lib.js', 3) + '\n' + (FIG / 'art_figs.js').read_text() + '\n'
for i in (1, 2, 3):
    desk += data_obj((FIG / f'art_a{i}.js').read_text(), f'A{i}') + '\n'
# ---------- mobile ----------
allm = (FIG / 'run_ma_all.js').read_text().split('\n')
mob_lib = [l for l in allm[3:108] if not l.startswith('const secMob')]
mob = '\n'.join(mob_lib) + '\n'
tail = '\n'.join(allm[135:])
mob += tail.split('const R1=')[0] + '\n'
mob += 'const A2=' + tail.split('const A2=')[1].split('const R2=')[0] + '\n'
mob += 'const A3=' + tail.split('const A3=')[1].split('const R3=')[0] + '\n'

HTML = f"""<!doctype html><html><head><meta charset=utf-8><style>
@font-face{{font-family:Geist;src:url('file://{fonts}/geist-latin-wght-normal.woff2') format('woff2');font-weight:100 900;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}}
@font-face{{font-family:Geist;src:url('file://{fonts}/geist-latin-ext-wght-normal.woff2') format('woff2');font-weight:100 900}}
body{{margin:0}} #stage{{position:absolute;left:0;top:0;width:4000px;height:4000px}}
</style></head><body><div id=stage></div><script>{(ROOT/'tools/figs/shim.js').read_text()}</script></body></html>"""
page_file = ROOT / 'tools' / 'figs' / '_page.html'
page_file.write_text(HTML)

RUNNER = r"""
async ([lib, mode]) => {
  await document.fonts.load('400 16px Geist'); await document.fonts.load('600 16px Geist'); await document.fonts.load('500 16px Geist');
  const out = {figs:{}, arts:[]};
  let env; const render = (fn, w, h, r) => {
    const f = figma.createFrame(); f.resize(w, h); f.fills = env.S(env.C.grey); f.cornerRadius = r; f.clipsContent = true; fn(f);
    const el = f.el.cloneNode(true); el.style.position='relative'; el.style.left=''; el.style.top=''; el.style.width='100%'; el.style.height='100%'; el.style.borderRadius='';
    // remove empty style attrs
    el.querySelectorAll('[style]').forEach(n=>{ if(!n.getAttribute('style')) n.removeAttribute('style'); });
    f.el.remove();
    return {w, h, html: el.outerHTML};
  };
  const fn = new Function(lib + `
    return {A1, A2, A3, S, C, mode:'${mode}', fns:{` + (mode==='d' ?
      'cover1,cover2,cover3,figIceberg,figTouch,figSpeed,figButtons,figMobile,figBeforeAfter,figAnatomy,mini1,mini2,mini3' :
      'cover1m,cover2m,cover3m,figIcebergM,figTouchM,figSpeedM,figButtonsM,figMobileM,figBeforeAfterM,figAnatomyM') + `}};`);
  env = fn();
  const W = mode==='d' ? 720 : 358;
  for (const A of [env.A1, env.A2, env.A3]) {
    const blocks = A.blocks.map(b => b.t==='fig' ? {...b, f: b.f.name} : b);
    out.arts.push({...A, cover: A.cover.name, blocks, others: (A.others||[]).map(o=>({title:o.title, cat:o.cat, read:o.read}))});
    for (const b of A.blocks) if (b.t==='fig') out.figs[b.f.name] = render(b.f, W, b.h, mode==='d'?20:18);
    out.figs[A.cover.name] = mode==='d' ? render(A.cover, 1120, 520, 28) : render(A.cover, 358, 220, 20);
  }
  if (mode==='d') for (const m of ['mini1','mini2','mini3']) out.figs[m] = render(env.fns[m], 528, 200, 14);
  return out;
}
"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
    pg = b.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + str(page_file))
    res = {}
    for mode, lib in (('d', desk), ('m', mob)):
        pg.reload()
        res[mode] = pg.evaluate(RUNNER, [lib, mode])
    b.close()
    if errs: print('ERRORS', errs)

figs = {}
for mode in ('d', 'm'):
    for k, v in res[mode]['figs'].items():
        figs[k] = v
(OUT / 'figures.json').write_text(json.dumps(figs, ensure_ascii=False))
(OUT / 'articles-desktop.json').write_text(json.dumps(res['d']['arts'], ensure_ascii=False, indent=1))
(OUT / 'articles-mobile.json').write_text(json.dumps(res['m']['arts'], ensure_ascii=False, indent=1))
print('figures:', {k: len(v['html']) for k, v in figs.items()})
