"""Bundle Homestead Gate into one self-contained HTML file.

    python3 build.py                 -> homestead-gate.html (open it straight from disk)
    python3 build.py --fragment OUT  -> body-only fragment (for hosts that add their own <html> shell)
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
scripts = ''.join('<script>\n' + (root / s).read_text() + '\n</script>' for s in re.findall(r'<script src="([^"]+)"></script>', html))
title = C['config']['title']
if '--fragment' in sys.argv:
    out = pathlib.Path(sys.argv[sys.argv.index('--fragment') + 1])
    out.write_text(f'<title>{title}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<link rel="stylesheet" href="{fonts}">\n<style>\n{css}\n</style>\n{body}\n{data}\n{scripts}')
else:
    out = root / 'homestead-gate.html'
    import base64
    icon = base64.b64encode((root / 'icon-180.png').read_bytes()).decode()
    app = ('<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
           '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Homestead">'
           f'<meta name="theme-color" content="#1d160f"><link rel="apple-touch-icon" href="data:image/png;base64,{icon}">')
    out.write_text(f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{title}</title>{app}<link rel="stylesheet" href="{fonts}"><style>\n{css}\n</style></head><body>{body}\n{data}\n{scripts}</body></html>')
print(out, out.stat().st_size, 'bytes')
