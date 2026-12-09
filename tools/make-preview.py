"""Transforme le build en aperçu à chemins relatifs (hébergement d’artefact)."""
import re, pathlib
D = pathlib.Path(__file__).resolve().parents[1] / 'dist-preview'
for css in (D/'_astro').glob('*.css'):
    css.write_text(css.read_text().replace('url(/fonts/', 'url(../fonts/'))
def fix(m, pre):
    attr, url = m.group(1), m.group(2)
    if url.startswith('//'): return m.group(0)
    path, _, frag = url[1:].partition('#')
    if path == '' or path.endswith('/'): path += 'index.html'
    return f'{attr}="{pre}{path}{("#"+frag) if frag else ""}"'
for f in D.rglob('*.html'):
    depth = len(f.relative_to(D).parts) - 1
    pre = './' if depth == 0 else '../' * depth
    s = f.read_text()
    s = re.sub(r'\b(href|src)="(/[^"]*)"', lambda m: fix(m, pre), s)
    s = s.replace('<html lang="fr"', f'<html lang="fr" data-root="{pre}"', 1)
    if depth == 0 and f.name == 'index.html':
        s = s.replace('</title>', '</title><meta name="claude:search" content="Aperçu du site vitrine de Kliv Agency : landing page avec hero animé, services, méthode, journal d’articles, FAQ et prise de contact avec calendrier. Site responsive, typographie Bebas Neue et Geist, accent bleu.">', 1)
    f.write_text(s)
print('ok')
# le préfixe « _ » est réservé par l’hébergeur d’aperçu : _astro → assets
import shutil
if (D/'_astro').exists():
    shutil.move(str(D/'_astro'), str(D/'assets'))
    for f in list(D.rglob('*.html')) + list((D/'assets').glob('*')):
        if f.suffix in ('.html', '.js', '.css'):
            f.write_text(f.read_text().replace('_astro/', 'assets/'))
