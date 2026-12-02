"""Puzzles that connect: doing one thing turns up a problem, and fixing it means thinking
about where things come from.

The first chain: the dry pile. Your first pile goes into the hot bay and won't heat.
The thermometer barely moves; turning it raises dust, not steam; a squeezed fistful
crumbles. It wants water ("a wrung-out sponge"), and water means a bucket, and somewhere
to fill it: the pond, the rain barrel, the spring. Every wrong try gives a hint, never a
dead end. (More chains follow the same pattern.)
Safe to re-run. Run after moments.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def room(rid): return load(f"rooms/{'compost-yard' if rid == 'compost' else rid}.json")
def put(r): save(f"rooms/{'compost-yard' if r['id'] == 'compost' else r['id']}.json", r)
def hs(r, hid): return next(h for h in r['hotspots'] if h['id'] == hid)
TAG = 'puzzles'
def acts(h, verb):
    a = h['actions'].get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    return [x for x in a if not (isinstance(x, dict) and x.get('tag') == TAG)]
def prepend(h, verb, rules): h['actions'][verb] = [dict(r, tag=TAG) for r in rules] + acts(h, verb)

cy = room('compost')
# moving the first pile into the hot bay: it goes in dry
bb = hs(cy, 'buildbay')
for u in bb['actions']['use']:
    if u.get('with') == 'pitchfork' and {"set": "hotPile"} in u.get('do', []):
        u['do'] = [d for d in u['do'] if d != {"rules": [{"if": {"notFlag": "dryLearned"}, "text": "", "do": [{"set": "pileDry"}]}]}]
        u['do'].append({"rules": [{"if": {"notFlag": "dryLearned"}, "text": "", "do": [{"set": "pileDry"}]}]})
DRY = {"flag": "pileDry"}
hb = hs(cy, 'hotbay')
prepend(hb, 'look', [{"if": DRY, "text": "Barely warm. No steam, no smell of anything working. Push a hand in and the middle is dusty."}])
prepend(hb, 'make', [{"if": DRY, "text": "You grab a fistful from the center and squeeze. It crumbles to dust between your fingers. A working pile should feel like a wrung-out sponge: damp all through, not dripping.", "do": [{"set": "squeezeDry"}]}])
WET = "You pour it in as you fork the pile over, a layer at a time, until a squeezed fistful holds together and gives up a single drop. By morning there's steam, and a smell like warm bread and forest floor."
prepend(hb, 'use', [
    {"if": DRY, "with": "water_bucket", "text": WET, "do": [{"unset": "pileDry"}, {"set": "dryLearned"}, {"mark": ["hotStart", "lastTurn"]}, {"swap": ["water_bucket", "bucket"]}, {"evo": 1}]},
    {"if": DRY, "with": "spring_water", "text": WET, "do": [{"unset": "pileDry"}, {"set": "dryLearned"}, {"mark": ["hotStart", "lastTurn"]}, {"swap": ["spring_water", "bucket"]}, {"evo": 1}]},
    {"if": DRY, "with": "bucket", "text": "An empty bucket won't do anything for it. The pond, the rain barrel, the spring: water's somewhere."},
    {"if": DRY, "with": "thermometer", "text": "The needle barely moves. 68°F, and the air is 60. Something's missing, and it isn't more stuff.", "do": [{"set": "squeezeDry"}]},
    {"if": DRY, "with": "pitchfork", "text": "You turn it. Dust rises. No steam. Turning gives it air, and air isn't what it's missing."},
    {"if": DRY, "with": "straw", "text": "More dry on a dry pile. The opposite of what it's asking for."},
])
cy['hint'] = [h for h in cy.get('hint', []) if not (isinstance(h, dict) and h.get('tag') == TAG)]
cy['hint'] = [{"tag": TAG, "urgent": 1, "if": DRY, "text": "The new pile sits in the hot bay, quiet. No steam. Something it needs isn't there yet."}] + cy['hint']
put(cy)
print('puzzles: the dry pile')
