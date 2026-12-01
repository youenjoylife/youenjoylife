"""The Notebook is something you find, at the very start.

In the mailbox at the gate, under Yoshua's letter: a small notebook with a pencil tied to
it by string. Its first page, in Amiya's capitals, says what it's for. The Notebook button
appears only once you have it. If you walk past the mailbox, it's waiting on the kitchen
table. Safe to re-run; run after unfold.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def path(rid): return os.path.join(C, 'rooms', rid + '.json')
TAG = 'notebook'
FIRST = ("And under it, a small notebook with a pencil tied to it by a length of string. On the first page, in a child's careful capitals: "
         "<b>THIS IS YOUR NOTEBOOK. WHEN YOU LEARN SOMETHING IT GOES IN HERE. SO DO THE PAGES YOU FIND. — A.</b> "
         "<span class=\"dim\">(You can open it any time with the Notebook button.)</span>")

g = json.load(open(path('gate')))
m = next(h for h in g['hotspots'] if h['id'] == 'mailbox')
rules = [r for r in m['actions']['open'] if not (isinstance(r, dict) and r.get('tag') == TAG)]
for r in rules:
    if r.get('if', {}).get('flag') == 'gotLetter':
        continue
    if 'TO WHOEVER COMES NEXT' in r.get('text', '') and FIRST not in r['text']:
        r['text'] = r['text'] + ' ' + FIRST
    if {"set": "hasNotebook"} not in r.get('do', []):
        r.setdefault('do', []).append({"set": "hasNotebook"})
m['actions']['open'] = rules
m['actions']['take'] = rules
m['actions']['look'] = "A dented mailbox on a cedar post, the flag up. Someone left something for whoever came next."
json.dump(g, open(path('gate'), 'w'), indent=2, ensure_ascii=False); open(path('gate'), 'a').write('\n')

cfg = json.load(open(os.path.join(C, 'config.json')))
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG] + [
  {"id": "notebookTable", "tag": TAG, "room": "kitchen", "if": {"notFlag": "hasNotebook"},
   "text": "On the long table, squared to its edge as if someone wanted it found, a small notebook with a pencil tied to it by string. On the first page, in a child's careful capitals: <b>THIS IS YOUR NOTEBOOK. WHEN YOU LEARN SOMETHING IT GOES IN HERE. SO DO THE PAGES YOU FIND. — A.</b> You take it. <span class=\"dim\">(Open it any time with the Notebook button.)</span>",
   "do": [{"set": "hasNotebook"}]}]
json.dump(cfg, open(os.path.join(C, 'config.json'), 'w'), indent=2, ensure_ascii=False); open(os.path.join(C, 'config.json'), 'a').write('\n')
print('notebook: in the mailbox, or on the kitchen table')
