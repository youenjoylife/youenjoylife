"""Apply the book check: every practical Notebook page rewritten against "Doing It With Your
Best Friend" (Book 1) and "Fermenting With Your Best Friend" (Book 2). The reviewed pages and
the conflicts found in room text live in book_check/out_*.json. Safe to re-run."""
import json, os, glob
HERE = os.path.dirname(__file__)
C = os.path.join(HERE, '..', '..', 'content')
pages = {}
for f in sorted(glob.glob(os.path.join(HERE, 'book_check', 'out_*.json'))):
    pages.update(json.load(open(f))['pages'])
p = os.path.join(C, 'skills.json'); sk = json.load(open(p))
for sid, pg in pages.items():
    if sid not in sk: continue
    s = sk[sid]
    s['title'] = pg['title']; s['text'] = pg['text']; s['ref'] = pg['ref']
    s['source'] = 'book' if pg.get('covered', True) else 'general'
json.dump(sk, open(p, 'w'), indent=2, ensure_ascii=False)
print('book pages applied:', len(pages))
