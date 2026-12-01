"""Go: walk through doors and along paths by tapping them in the picture (Shadowgate's MOVE).

Choose Go, then tap the gate, a door or a path. Each exit can name the hotspots that lead
there (`via`). Adds two doorways that weren't tappable: the barn on the land, and the
kitchen's door out. Safe to re-run.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def path(rid): return os.path.join(C, 'rooms', ('compost-yard' if rid == 'compost' else rid) + '.json')
TAG = 'move'
VIA = {
  'gate': {'land': ['gate'], 'trailhead': ['road']},
  'land': {'kitchen': ['house'], 'barn': ['barnhouse'], 'hills': ['hillside'], 'fire': ['pond'], 'river': ['ditchbank'], 'garden': ['headgate'],
           'compost': ['seasoned'], 'orchard': ['pasture'], 'range': ['northfield'], 'build': ['cistern']},
  'kitchen': {'land': ['door'], 'pantry': ['pantrydoor'], 'icebox': ['fridge'], 'calendar': ['carveddoor']},
  'cellar': {'underhill': ['deepdoor']},
  'street': {'trailhead': ['hills']},
  'trailhead': {'gate': ['cairns'], 'street': ['town']},
}
NEW = {
  'land': {"id": "barnhouse", "name": "The Red Barn", "rect": [985, 300, 175, 205], "if": {"flag": "dawnDone"},
           "actions": {"look": "The red barn, its big doors half open. The goats are inside, and they have opinions about breakfast."}},
  'kitchen': {"id": "door", "name": "Door Out to the Land", "rect": [1360, 340, 120, 430],
              "actions": {"look": "The heavy plank door you came in by. Through the crack: the land, and the light."}},
}
for rid, via in VIA.items():
    p = path(rid); r = json.load(open(p))
    r['hotspots'] = [h for h in r['hotspots'] if h.get('tag') != TAG]
    if rid in NEW: r['hotspots'].append(dict(NEW[rid], tag=TAG))
    for e in r['exits']:
        if e['to'] in via: e['via'] = via[e['to']]
        else: e.pop('via', None)
    json.dump(r, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
cfg = json.load(open(os.path.join(C, 'config.json')))
cfg['verbs'] = [v for v in cfg['verbs'] if v['id'] != 'go']
cfg['verbs'].insert(1, {"id": "go", "label": "Go", "tag": TAG})
json.dump(cfg, open(os.path.join(C, 'config.json'), 'w'), indent=2, ensure_ascii=False); open(os.path.join(C, 'config.json'), 'a').write('\n')
print('move: Go verb, doorways in', len(VIA), 'rooms')

# goats: in the barn until the first milking, then turned out to pasture (land painting and text agree)
p = path('land'); r = json.load(open(p))
for a in r['art']:
    if a.get('brush') == 'goat':
        a['if'] = {"flag": "goatsOut"} if a.get('color') != '#c8a880' else {"all": [{"flag": "goatsOut"}, {"notFlag": "brambleGone"}]}
for h in r['hotspots']:
    if h['id'] == 'barnhouse':
        h['actions']['look'] = [{"if": {"flag": "goatsOut"}, "text": "The red barn, its big doors open to the pasture. The hens are scratching in the doorway."},
                                {"text": "The red barn, its big doors half open. The goats are inside, and they have opinions about breakfast."}]
json.dump(r, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
cfg = json.load(open(os.path.join(C, 'config.json')))
for e in cfg['events']:
    if e['id'] == 'barnWakes':
        if 'turn them out' not in e['text']:
            e['text'] = e['text'] + " When the pail is full, you swing open the pasture gate and turn the does out to graze. They go at a trot, complaining about it the whole way."
        if {"set": "goatsOut"} not in e['do']: e['do'].append({"set": "goatsOut"})
json.dump(cfg, open(os.path.join(C, 'config.json'), 'w'), indent=2, ensure_ascii=False); open(os.path.join(C, 'config.json'), 'a').write('\n')
print('goats: in the barn until milked, then out to pasture')
