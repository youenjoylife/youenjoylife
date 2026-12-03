"""Bundle Homestead Gate into one self-contained HTML file.

    python3 build.py                 -> homestead-gate.html (open it straight from disk)
    python3 build.py --fragment OUT  -> body-only fragment (for hosts that add their own <html> shell)
    python3 build.py --app           -> app/www/: the installable app (offline web app, and the folder the
                                        iPhone and Android wrappers in app/ are built from)
"""
import json, re, sys, pathlib
root = pathlib.Path(__file__).parent
content = root / 'content'
C = {
    'config': json.loads((content / 'config.json').read_text()),
    'items': json.loads((content / 'items.json').read_text()),
    'deaths': json.loads((content / 'deaths.json').read_text()),
    'skills': json.loads((content / 'skills.json').read_text()),
    'rooms': {},
}
for f in json.loads((content / 'index.json').read_text())['rooms']:
    r = json.loads((content / 'rooms' / f).read_text())
    C['rooms'][r['id']] = r
html = (root / 'index.html').read_text()
body = html.split('<!--BODY-->')[1].split('<!--/BODY-->')[0]
fonts = re.search(r'<link rel="stylesheet" href="(https://fonts[^"]+)">', html).group(1)
css = (root / 'css' / 'style.css').read_text()
data = '<script>window.__CONTENT = ' + json.dumps(C, ensure_ascii=False).replace('</', '<\\/') + ';</script>'
def sfx_inline():
    # The recorded sound effects (music/sfx, all CC0: see music/sfx/CREDITS.md), inlined so the single page
    # needs nothing beside it. audio.js decodes them only after the first tap starts the sound.
    import base64
    d = root / 'music' / 'sfx'
    if not (d / 'index.json').exists(): return ''
    ix = json.loads((d / 'index.json').read_text())
    files = {}
    for takes in ix.values():
        for e in takes:
            f = e[0] if isinstance(e, list) else e
            files[f] = base64.b64encode((d / f).read_bytes()).decode()
    return '<script>window.__SFX = ' + json.dumps({'index': ix, 'files': files}, separators=(',', ':')) + ';</script>'
sfx = sfx_inline()
scripts = ''.join('<script>\n' + (root / s).read_text() + '\n</script>' for s in re.findall(r'<script src="([^"]+)"></script>', html))
title = C['config']['title']
if '--fragment' in sys.argv:
    out = pathlib.Path(sys.argv[sys.argv.index('--fragment') + 1])
    out.write_text(f'<title>{title}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<link rel="stylesheet" href="{fonts}">\n<style>\n{css}\n</style>\n{body}\n{data}\n{sfx}\n{scripts}')
else:
    out = root / 'homestead-gate.html'
    import base64
    icon = base64.b64encode((root / 'icon-180.png').read_bytes()).decode()
    app = ('<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
           '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Homestead">'
           f'<meta name="theme-color" content="#1d160f"><link rel="apple-touch-icon" href="data:image/png;base64,{icon}">')
    out.write_text(f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{title}</title>{app}<link rel="stylesheet" href="{fonts}"><style>\n{css}\n</style></head><body>{body}\n{data}\n{sfx}\n{scripts}</body></html>')
print(out, out.stat().st_size, 'bytes')

if '--app' in sys.argv:
    # One folder for every way of installing: fonts bundled, music alongside, works offline.
    import shutil, hashlib
    www = root / 'app' / 'www'
    if www.exists(): shutil.rmtree(www)
    www.mkdir(parents=True)
    for d in ['music', 'fonts']: shutil.copytree(root / d, www / d)
    for f in ['icon-180.png', 'icon-512.png', 'icon-1024.png', 'icon-maskable-512.png', 'manifest.webmanifest']:
        if (root / f).exists(): shutil.copy(root / f, www / f)
    fontcss = (root / 'css' / 'fonts.css').read_text()
    head = ('<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Homestead">'
            '<meta name="theme-color" content="#1d160f"><meta name="description" content="A homesteading adventure: learn a place, and it fills with color.">'
            '<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-512.png"><link rel="manifest" href="manifest.webmanifest">')
    sw_reg = ("<script>if ('serviceWorker' in navigator && !window.Capacitor && /^https:|^http:\\/\\/localhost/.test(location.href)) "
              "addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>")
    page = (f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
            f'<title>{title}</title>{head}<style>\n{fontcss}\n{css}\n</style></head><body style="background:#f4ecdb">{body}\n{data}\n{scripts}\n{sw_reg}</body></html>')
    (www / 'index.html').write_text(page)
    files = ['./', 'index.html', 'manifest.webmanifest'] + [f.relative_to(www).as_posix() for f in sorted(www.rglob('*')) if f.is_file() and f.name not in ('index.html', 'sw.js', 'manifest.webmanifest')]
    version = hashlib.sha1(page.encode()).hexdigest()[:10]
    (www / 'sw.js').write_text(f'''/* Homestead Gate offline cache. Everything is stored on first visit, so the game plays with no signal. */
const CACHE = 'homestead-{version}';
const FILES = {json.dumps(files)};
self.addEventListener('install', (e) => {{ e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', (e) => {{ e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', (e) => {{
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {{ ignoreSearch: true }}).then((hit) => hit || fetch(e.request).then((res) => {{
    if (res.ok && new URL(e.request.url).origin === location.origin) {{ const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }}
    return res;
  }}).catch(() => caches.match('index.html'))));
}});
''')
    print(www, sum(f.stat().st_size for f in www.rglob('*') if f.is_file()) // 1024, 'KB', len(files), 'files cached for offline')
