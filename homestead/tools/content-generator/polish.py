"""Playtest round (ten players): fixes to content.

- Speak opens once the barn is awake (it was waiting for the old best friend).
- Early fall has real work before the frost: the apples picked and the garlic in, and
  some days of it, so one harvest can't end the year.
- Hail gives warning: thunderheads and quiet crows first, time to lay the cloth.
- Outsiders' letters: you read the heart of the account before you're asked about it.
- The friend's sister (Lena) belonged to the old best friend; she's gone.
- Baking a loaf counts even after you've eaten it.
Safe to re-run. Run last (after glimmers.py).
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def room(rid): return load(f"rooms/{'compost-yard' if rid == 'compost' else rid}.json")
def put(r): save(f"rooms/{'compost-yard' if r['id'] == 'compost' else r['id']}.json", r)
TAG = 'polish'
cfg = load('config.json')
sk = load('skills.json')
for v in cfg['verbs']:
    if v['id'] == 'speak': v['if'] = {"any": [{"flag": "barnAwake"}, {"flag": "friendJoined"}]}
cfg['seasonGates'][4] = {"all": [{"flag": "winterFireLaid"}, {"meter": ["food", ">=", 6]}, {"meter": ["water", ">=", 4]}, {"meter": ["warmth", ">=", 4]},
                                 {"flag": "gotApples"}, {"flag": "garlicPlanted"}, {"elapsed": ["season4", 4]}]}
cfg['seasonAsks'][4] = "The apples are ripe and the soil is cooling toward garlic weather. Winter is coming whether the house is ready or not: a fire laid, walls that hold the heat, the stores in."
# hail: a warning first
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG]
cfg['events'].append({"id": "hailWarn", "tag": TAG, "if": {"all": [{"phase": "High Summer"}, {"flag": "tomatoesPlanted"}, {"notFlag": "hailDone"}]},
   "text": "Thunderheads stacking over the peaks, white on top and green-black underneath. The crows have gone quiet. The air smells like a struck match.",
   "do": [{"mark": "hailWarnAt"}, {"set": "hailWarned"}]})
for e in cfg['events']:
    if e['id'] == 'hail':
        conds = [c for c in e['if']['all'] if c != {"any": [{"flag": "hailCover"}, {"elapsed": ["hailWarnAt", 1.5]}]}]
        e['if']['all'] = conds + [{"any": [{"flag": "hailCover"}, {"elapsed": ["hailWarnAt", 1.5]}]}]
    if e['id'] == 'sister': e['if'] = {"flag": "neverHappens"}
# letters: show the heart of the account before the question
def first_para(sid):
    t = sk.get(sid, {}).get('text') or []
    return t[0] if t else ''
for e in cfg['events']:
    do = e.get('do') or []
    sids = [d['skill'] for d in do if isinstance(d, dict) and isinstance(d.get('skill'), str) and d['skill'].startswith('v_')]
    has_q = any(isinstance(d, dict) and 'choice' in d for d in do)
    if sids and has_q:
        quote = first_para(sids[0])
        mark = ' <span class="account">'
        base = e['text'].split(mark)[0]
        if quote: e['text'] = base + mark + '<i>“' + quote.strip('"“”') + '”</i></span>'
# baking counts once baked
q = next(q for q in cfg['quests'] if q['title'] == 'III. Fire and Bread')
for st in q['steps']:
    if st['t'].startswith('Bake a loaf'): st['done'] = {"any": [{"has": "bread"}, {"flag": "breadKept"}, {"flag": "breadBaked"}]}
save('config.json', cfg)
k = room('kitchen'); ov = next(h for h in k['hotspots'] if h['id'] == 'oven')
def mark_bread(o):
    if isinstance(o, dict):
        if isinstance(o.get('do'), list) and {"give": "bread"} in o['do'] and {"set": "breadBaked"} not in o['do']: o['do'].append({"set": "breadBaked"})
        for v in o.values(): mark_bread(v)
    elif isinstance(o, list):
        for v in o: mark_bread(v)
mark_bread(ov); put(k)
print('polish: speak, early fall, hail warning, letters, Lena, bread')

# the compost thermometer hangs on a nail by the bays (it used to come from the old best friend)
cy = room('compost')
cy['hotspots'] = [h for h in cy['hotspots'] if h.get('tag') != TAG]
cy['art'] = [a for a in cy['art'] if a.get('tag') != TAG]
cond = {"notFlag": "gotThermo"}
cy['art'].append({"tag": TAG, "if": cond, "raw": '<g><line x1="1190" y1="430" x2="1190" y2="560" stroke="#8a8a90" stroke-width="5" stroke-linecap="round"/><circle cx="1190" cy="425" r="18" fill="#e8e4d8" stroke="#5a5a60" stroke-width="4"/><line x1="1190" y1="425" x2="1200" y2="415" stroke="#b03a2a" stroke-width="3"/><circle cx="1190" cy="400" r="4" fill="#3a2a1a"/></g>'})
cy['hotspots'].append({"tag": TAG, "id": "thermo", "name": "Compost Thermometer", "rect": [1160, 380, 70, 190], "if": cond,
  "actions": {"look": "A long steel probe with a dial, hanging on a nail by the bays. You can't see inside a pile. This can.",
              "take": {"text": "You lift the thermometer off its nail. The dial reads the air: cool.", "do": [{"set": "gotThermo"}, {"give": "thermometer"}]}}})
put(cy)
