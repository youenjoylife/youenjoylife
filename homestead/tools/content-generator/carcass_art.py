"""Butchery: draw the hung carcass as a real shape (hind legs to the gambrel,
tapering to the neck) instead of a plain oval. Safe to re-run."""
import json, os
p = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms', 'butchery.json')
r = json.load(open(p))
RAW = ('<g>'
 '<path d="M700 258 C694 290 700 320 712 350 C706 400 700 450 716 500 C726 540 740 572 750 600 C760 572 774 540 784 500 C800 450 794 400 788 350 C800 320 806 290 800 258 L790 256 C786 290 774 318 750 330 C726 318 714 290 710 256 Z" fill="#a8483a" stroke="#6e2a20" stroke-width="2.5"/>'
 '<path d="M716 360 C730 352 770 352 784 360 C790 410 788 460 776 500 C760 520 740 520 724 500 C712 460 710 410 716 360 Z" fill="#b85646" opacity=".8"/>'
 '<path d="M708 262 l-4 -10 h10 Z M792 262 l4 -10 h-10 Z" fill="#e8dcc8"/>'
 '<path d="M722 380 q28 -8 56 0 M720 410 q30 -8 60 0 M720 440 q30 -8 60 0 M724 470 q26 -7 52 0" stroke="#7a3428" stroke-width="2" fill="none" opacity=".55"/>'
 '<path d="M712 300 q10 30 4 60 M788 300 q-10 30 -4 60" stroke="#f2e6d0" stroke-width="5" fill="none" opacity=".75" stroke-linecap="round"/>'
 '<path d="M738 520 q12 10 24 0" stroke="#f2e6d0" stroke-width="4" fill="none" opacity=".6"/>'
 '</g>')
for a in r['art']:
    if a.get('if') == {'flag': 'hung'} and 'group' in a:
        a['group'] = [g for g in a['group'] if 'ellipse' not in g and 'raw' not in g] + [{'raw': RAW}]
json.dump(r, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
