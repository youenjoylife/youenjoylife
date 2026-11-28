"""Bundle Afterglow into one self-contained HTML fragment (for hosting as a single page)."""
import re, sys, pathlib
root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text()
body = html.split('<!--BODY-->')[1].split('<!--/BODY-->')[0]
scripts = re.findall(r'<script src="([^"]+)"></script>', html)
out = ['<title>Afterglow</title>',
       '<meta name="claude:viewport-fit-sides" content="cover">',
       '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap">',
       '<style>\n' + (root / 'style.css').read_text() + '\n</style>', body]
out += ['<script>\n' + (root / s).read_text() + '\n</script>' for s in scripts]
dest = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / 'afterglow-bundle.html')
dest.write_text('\n'.join(out))
print(dest, dest.stat().st_size)
