#!/usr/bin/env python3
"""À lancer avant chaque publication : donne le même numéro de version à tous les fichiers,
pour qu'un téléphone ne puisse jamais mélanger un nouveau fichier avec un ancien gardé en mémoire."""
import hashlib, pathlib, re
ici = pathlib.Path(__file__).parent
CODE = ['style.css', 'contenu.js', 'son.js', 'pixels.js', 'app.js']
MARQUES = {
    'style.css': [r"(--lot: ')\w+(')"], 'app.js': [r"(const LOT = ')\w+(')"],
    'contenu.js': [r"(\.contenu = ')\w+(')"], 'son.js': [r"(\.son = ')\w+(')"], 'pixels.js': [r"(\.pixels = ')\w+(')"],
    'index.html': [r'(data-lot=")\w+(")'] + [r'("' + re.escape(f) + r')(?:\?v=\w+)?(")' for f in CODE],
    'sw.js': [r"(const CACHE = 'cadeaux-lala-)[\w-]+(')"],
}
def pose(v):
    r = {}
    for f, marques in MARQUES.items():
        s = (ici / f).read_text()
        for m in marques:
            fin = '?v=' if '\\?v' in m else ''
            s, n = re.subn(m, lambda k: k[1] + fin + v + k[2], s); assert n == 1, (f, m, n)
        r[f] = s
    return r
neutre = pose('x'); v = hashlib.sha1(''.join(neutre[f] for f in sorted(neutre)).encode()).hexdigest()[:8]
for f, s in pose(v).items(): (ici / f).write_text(s)
print('version', v)
