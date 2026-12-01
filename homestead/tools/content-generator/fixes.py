"""Playtest fixes: paths that show on time, items that behave, and words that agree.

- A path the Thread points to is known the moment its note appears; the dairy is
  known from the first milking.
- Full buckets can be tipped out anywhere (Open); the rain barrel takes back water;
  the starter crock takes flour wherever you carry it; straw goes into a too-green pile.
- The starter is older than Amiya, everywhere. How to play starts at the gate.
- The starter tells you to wait, not that it's flat, right after you feed it.
- Fallback lines that read badly with some names are rewritten.
Safe to re-run. Run after thread.py.
"""
import json, os, re
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def path(rid): return 'rooms/' + ('compost-yard' if rid == 'compost' else rid) + '.json'
def room(rid): return load(path(rid))
def put(r): save(path(r['id']), r)
TAG = 'fixes'
def acts(h, verb):
    a = h['actions'].get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    return [x for x in a if not (isinstance(x, dict) and x.get('tag') == TAG)]
def prepend(h, verb, rules):
    h['actions'][verb] = [dict(r, tag=TAG) for r in rules] + acts(h, verb)
def hs(r, hid): return next(h for h in r['hotspots'] if h['id'] == hid)

# ---------------------------------------------------------------- paths show on time
l = room('land')
for e in l['exits']:
    sh = json.dumps(e.get('show') or {})
    m = re.search(r'"flag": "(th\d)"', sh)
    if m and e.get('hidden'):
        e['hidden']['if'] = {"flag": m.group(1)}
put(l)
b = room('barn')
for e in b['exits']:
    if e['to'] == 'dairy' and e.get('hidden'): e['hidden']['if'] = {"marked": "milkedAt"}
put(b)

# ---------------------------------------------------------------- items that behave
it = load('items.json')
FULL = {'water_bucket': "You tip the water out onto the thirstiest plant you can see.",
        'spring_water': "You pour the spring water out. It runs downhill, the way it wanted to.",
        'manure_bucket': "You tip the manure out at the edge of the yard. The pile can have it later.",
        'compost_bucket': "You scatter the compost along a bed. Nothing is wasted.",
        'clay_soil': "You tip the subsoil out in a heap. The hill can have it back.",
        'pig_manure': "You tip the pig bedding out by the compost bays."}
for k, t in FULL.items():
    i = it['items'][k]
    i.setdefault('actions', {})['open'] = {"text": t + " The bucket's empty again.", "do": [{"swap": [k, "bucket"]}]}
    i['look'] = re.sub(r' \(Open it to tip it out\.\)$', '', i['look']) + ' (Open it to tip it out.)'
it['combos'] = [c for c in it['combos'] if c.get('tag') != TAG]
it['combos'].append({"tag": TAG, "items": ["starter", "flour"], "text": "You stir a handful of flour and a splash of water into the crock and tie the cloth back over it. Give it a few hours to wake up and bubble.",
                     "do": [{"set": "starterFed"}, {"mark": "fedAt"}, {"skill": "sourdough"}]})
save('items.json', it)

g = room('garden')
prepend(hs(g, 'barrel'), 'use', [
    {"with": "water_bucket", "text": "Your bucket's already full. You pour it back into the barrel; nothing wasted.", "do": [{"swap": ["water_bucket", "bucket"]}]},
    {"with": "spring_water", "text": "You top the barrel up with spring water. It'll be here when the beds need it.", "do": [{"swap": ["spring_water", "bucket"]}]}])
# the catch-all only for things that aren't buckets
for u in hs(g, 'barrel')['actions']['use']:
    if u.get('with') == '*': u['text'] = "The barrel wants something to carry water in. An empty bucket."
put(g)

cy = room('compost')
prepend(hs(cy, 'hotbay'), 'use', [
    {"with": "straw", "if": {"flag": "tooGreen"}, "text": "You tuck dry straw down between the layers along the edge. The sharp smell softens. Turn it with the fork next time and work the rest in.", "do": [{"unset": "tooGreen"}, {"take": "straw"}, {"skill": "compost_ratio"}]},
    {"with": "straw", "if": {"flag": "hotPile"}, "text": "You tuck the straw over the top like a blanket. It'll hold the heat and keep the rain off.", "do": [{"take": "straw"}]},
    {"with": "straw", "text": "The hot bay's empty. Straw goes into a new pile in the building bay, with the greens."}])
put(cy)

k = room('kitchen')
tb = hs(k, 'table')
for rule in tb['actions']['make']:
    if isinstance(rule, dict) and rule.get('text', '').startswith("The starter's flat"):
        rule['text'] = "The starter's flat. Feed it first and give it time to bubble up."
prepend(tb, 'make', [{"if": {"all": [{"has": "flour"}, {"flag": "starterFed"}, {"notElapsed": ["fedAt", 0.5]}]},
                      "text": "You fed the starter not long ago. It's only starting to stir. Give it a few hours to bubble up, then come back."}])
put(k)

# ---------------------------------------------------------------- words that agree
cfg = load('config.json')
s = json.dumps(cfg, ensure_ascii=False)
s = s.replace('A starter older than Yoshua.', 'A starter older than Amiya.')
s = s.replace('<b>You begin in town</b>, the morning after the lights went out. Explore, find out where everyone went, and follow the cairns up into the foothills.',
              '<b>You begin at the gate</b>, at the end of a long walk up from the empty town. Look, touch, and listen. The homestead shows itself to people who pay attention.')
cfg = json.loads(s)
cfg['defaults']['take'] = ["That stays where it is.", "That's not something you can carry."]
cfg['defaults']['eat'] = ["That's not food. You reconsider.", "Not even in a hard winter."]
cfg['defaults']['open'] = ["That doesn't open."]
cfg['defaults']['close'] = ["There's nothing there to close."]
way = next(q for q in cfg['quests'] if q['title'] == 'The Way')
way['text'] = "Five hollows over a low door under the hill. Five lessons, learned the slow way. (Not the narrow door in the kitchen: that one has three.)"
save('config.json', cfg)
print('fixes: thread paths, dairy, buckets, barrel, starter, straw, words')

# the Foothills hotspot covered the bucket and the barn: keep it to the skyline
gt = room('gate')
hs(gt, 'hills')['rect'] = [0, 160, 1536, 140]
put(gt)

# milk: the clock starts when the pail is full, not before the milking, and the walk to the
# dairy (and a stop or two) is fine. It still turns if it's really left.
def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in o.values(): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)
def mark_after_clock(o):
    do = o.get('do')
    if isinstance(do, list) and {"mark": "milkedAt"} in do and {"clock": 0.5} in do and {"swap": ["pail", "milk"]} in do:
        do.remove({"mark": "milkedAt"}); do.insert(do.index({"clock": 0.5}) + 1, {"mark": "milkedAt"})
bn = room('barn'); walk(bn, mark_after_clock); put(bn)
dy = room('dairy')
for u in hs(dy, 'cooler')['actions']['use']:
    if u.get('with') == 'milk' and u.get('if') in ({"elapsed": ["milkedAt", 1]}, {"elapsed": ["milkedAt", 2]}):
        u['if'] = {"elapsed": ["milkedAt", 2]}
        u['text'] = "It sat warm too long, and it's turned. Milk wants the cold right after milking."
put(dy)
