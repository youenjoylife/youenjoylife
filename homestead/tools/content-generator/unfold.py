"""Unfolding: the game starts at the gate and teaches itself one place at a time.

The idea, from Shadowgate and its kin: a few things to touch, one locked thing,
and a question. Answer it and the next room opens.

- Beyond the gate the homestead is drawn in pencil. A place stays pencil ("asleep")
  until you've learned what it first asks of you. Asleep, it offers only its early
  hotspots and exits, and only those are in color (room `wake`, `early`, `earlyExits`,
  `colorHoles`). Amiya's drawing explains it: WHEN YOU LEARN IT IT GETS COLORS.
- The opening chain: the key under the bucket opens the gate. The house is cold and
  the matchbox empty ("Learn the drill"). The pond shows the fire circle. Tinder
  comes from the hills. Make fire, carry embers home, light the stove. At dawn the
  kitchen and the land fill in, and the goats are calling. Milking wakes the barn.
  After that the land opens by discovery.
- Verbs arrive when you need them. Quests appear when they become relevant, and
  their steps show one at a time.

Safe to re-run.
"""
import json, os

C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'unfold'

# ------------------------------------------------------------------ config
cfg = load('config.json')
cfg['start'] = 'gate'
cfg['intro'] = [
  "The lights went out in the spring, and they didn't come back on. One morning the town was simply empty: bread still on the bakery racks, a car in the road with its door hanging open, nobody anywhere.",
  "Above the town, someone had stacked little cairns of flat stones beside a dirt road into the foothills, one every hundred steps, each balanced with care. You followed them all day.",
  "Now it's evening, and the cairns end at a gate. Past it, the homestead waits in the dusk: a house, a barn, a pond, all of it strangely faded, like a place remembered rather than seen.",
  "It's late spring. Tomorrow is the first day of your season, and the season is your clock now. Learn this place before the first frost.",
]
LEARN = {
  "use": ({"any": [{"flag": "bucketLifted"}, {"flag": "tookNote"}, {"flag": "tookKey"}, {"flag": "gotLetter"}, {"flag": "unlocked"}]}, "Choose something you carry, then what to use it on."),
  "close": ({"flag": "unlocked"}, "On a farm, you close what you open behind you."),
  "speak": ({"flag": "friendJoined"}, "Talk to people and animals. They answer in their own way."),
  "make": ({"any": [{"seen": "fire"}, {"flag": "stoveLit"}]}, "Make things with your hands: fire, bread, compost, cheese."),
  "eat": ({"any": [{"seen": "hills"}, {"flag": "stoveLit"}]}, "Eat what the land gives you. Carefully."),
}
for v in cfg['verbs']:
    if v['id'] in LEARN: v['if'], v['learn'] = LEARN[v['id']]

# quests: appear when relevant; the new one shows its steps one at a time
Q = {q['title']: q for q in cfg['quests']}
Q['Prologue. The Silent Town']['show'] = {"seen": "street"}
Q['The Way']['show'] = {"flag": "barnAwake"}
Q['The Family on the Hill']['show'] = {"flag": "barnAwake"}
Q['II. Feed the Land First']['show'] = {"marked": "milkedAt"}
Q['III. Fire and Bread']['show'] = {"flag": "stoveLit"}
Q['IV. Raw and Wild']['show'] = {"marked": "milkedAt"}
Q['IX. Before the Frost']['show'] = {"flag": "barnAwake"}
cold = {"title": "The Cold House", "text": "A cold stove, an empty matchbox, and the night coming on.", "tag": TAG,
  "show": {"seen": "kitchen"}, "done": {"flag": "stoveLit"},
  "doneText": "You made fire with your own two arms and carried it home. The house is warm, and it's waking up.",
  "steps": [
    {"t": "Find out why there are no matches", "done": {"flag": "readMatches"}},
    {"t": "Find the hand drill", "done": {"any": [{"has": "fire_plough"}, {"flag": "fireMade"}]}, "show": {"flag": "readMatches"}},
    {"t": "Make a tinder bundle that will catch a coal", "done": {"any": [{"has": "tinder_bundle"}, {"flag": "fireMade"}]}, "show": {"any": [{"has": "fire_plough"}, {"flag": "fireMade"}]}},
    {"t": "Bring kindling to feed it", "done": {"any": [{"has": "kindling"}, {"flag": "fireMade"}]}, "show": {"any": [{"has": "tinder_bundle"}, {"has": "dry_grass"}, {"flag": "fireMade"}]}},
    {"t": "Make fire", "done": {"flag": "fireMade"}, "show": {"any": [{"has": "tinder_bundle"}, {"flag": "fireMade"}]}},
    {"t": "Carry the fire home to the cookstove", "done": {"flag": "stoveLit"}, "show": {"flag": "fireMade"}}]}
milk = {"title": "The Goats Are Calling", "text": "Two does with full udders, and they won't wait all day.", "tag": TAG,
  "show": {"flag": "dawnDone"}, "done": {"marked": "milkedAt"},
  "doneText": "Warm milk in the pail, two of you at the stand, and the barn came into color around you.",
  "steps": [
    {"t": "Someone is coming up the road", "done": {"friend": True}},
    {"t": "Go to the barn", "done": {"seen": "barn"}},
    {"t": "Take the pail from its hook", "done": {"any": [{"has": "pail"}, {"marked": "milkedAt"}]}, "show": {"seen": "barn"}},
    {"t": "Milk at the stand, two of you together", "done": {"marked": "milkedAt"}, "show": {"any": [{"has": "pail"}, {"marked": "milkedAt"}]}}]}
qs = [q for q in cfg['quests'] if q.get('tag') != TAG]
i = next(n for n, q in enumerate(qs) if q['title'] == 'I. The Gate') + 1
cfg['quests'] = qs[:i] + [cold, milk] + qs[i:]

# the moments a place wakes
WAKE = [
  {"id": "fireInks", "tag": TAG, "room": "fire", "if": {"all": [{"flag": "fireMade"}, {"notFlag": "fireInked"}]},
   "text": "<span class=\"found\">✦</span> As the flames take, color runs out across the clearing like spilled ink: gray stones, green moss on the log benches, the gold of the cottonwood leaves overhead. The fire circle is awake.",
   "do": [{"set": "fireInked"}]},
  {"id": "dawn", "tag": TAG, "if": {"all": [{"flag": "stoveLit"}, {"notFlag": "dawnDone"}]},
   "text": "The stove ticks and settles. You eat what little you have, sitting on the floor in its warmth, and Moth comes to sleep against your leg. In the night the house creaks like a ship, and you're not afraid.<br><br><span class=\"found\">✦</span> You wake at first light to color. Red chiles on their string. Blue jars. Honey gold in its crock. On the table, under the lamp, there's a child's pencil drawing of this kitchen. Only the stove is colored in, in orange crayon. Outside, the color is coming back into the homestead, the barn first, red as a barn should be. From the barn, loud and indignant, the goats are calling. And down on Gate Road, someone is walking up toward the gate.",
   "do": [{"set": "dawnDone"}, {"skill": "page_pencil"}, {"dayOne": True}, {"meter": {"spirit": 1}}, {"nameFriend": True}]},
  {"id": "barnWakes", "tag": TAG, "room": "barn", "if": {"all": [{"marked": "milkedAt"}, {"notFlag": "barnAwake"}]},
   "text": "<span class=\"found\">✦</span> The barn fills in around you while the milk foams in the pail: hay going gold, beams going brown, the hens' red combs. And you notice things you somehow didn't before: a ladder up to the loft, a bell on the beam, pigs grunting behind the back gate. Far down at the gate, the road back to town is there again, if you ever need it. From here on, the land will show you more as you learn it.",
   "do": [{"set": "barnAwake"}]},
]
ids = {e['id'] for e in WAKE}
cfg['events'] = [e for e in cfg['events'] if e['id'] not in ids] + WAKE
cfg['friendPrompt'] = {"title": "Someone on the road", "text": [
  "Footsteps on the dirt road at first light. You know the walk before you turn around.",
  "It's the person you'd most want beside you for a year like this one. They followed the cairns up from town all night, a pack on their back and a grin that says they figured you'd be here."]}
cfg['friendJoins'] = [{"text": "\"Thought I'd find you up here,\" says {friend}, dusty to the knees. \"Followed your stones all night, then your smoke.\" They look at the barn, where the goats are hollering. \"Some jobs on a place like this take two people. Sounds like that's one of them.\" They drop their pack by the door. \"Where do we start?\"", "do": [{"set": "friendJoined"}, {"meter": {"spirit": 2}}, {"skill": "best_friend"}]}]
gq = next(q for q in cfg['quests'] if q['title'] == 'I. The Gate')
gq['steps'] = [st for st in gq['steps'] if 'friend' not in st['t'].lower()]
gq['doneText'] = "You came through the gate, and Yoshua left you a letter."
save('config.json', cfg)

# the gate no longer brings your friend; they come at dawn
_g = load('rooms/gate.json')
for _h in _g['hotspots']:
    for _verb, _rules in _h['actions'].items():
        for _r in (_rules if isinstance(_rules, list) else [_rules]):
            if isinstance(_r, dict) and 'do' in _r: _r['do'] = [d for d in _r['do'] if 'nameFriend' not in d]
save('rooms/gate.json', _g)
# at the fire circle you're alone the first night: no handing the drill to anyone
_f = load('rooms/fire.json')
for _h in _f['hotspots']:
    for _verb, _rules in _h['actions'].items():
        for _r in (_rules if isinstance(_rules, list) else [_rules]):
            for _d in (_r.get('do', []) if isinstance(_r, dict) else []):
                for _o in (_d.get('choice', {}).get('options', []) if isinstance(_d, dict) else []):
                    if '{friend}' in _o.get('text', '') or '{Friend}' in _o.get('text', ''): _o['if'] = {"friend": True}
save('rooms/fire.json', _f)

# ------------------------------------------------------------------ Amiya's drawing explains the pencil
sk = load('skills.json')
sk['page_pencil'] = {"part": "Amiya's Drawings", "source": "story", "title": "When you learn it",
  "hand": "Amiya's drawing, found on the kitchen table. A draft, awaiting the family's own words.",
  "text": ["A pencil drawing of the whole homestead, done by a child: the gate at the bottom, the hills at the top, the house and the barn and the pond in between. Things have been colored in one at a time, in different crayons, on different days. The gate. The stove. The barn, in red. Most of it is still pencil.",
           "Along the bottom, in careful capital letters: WHEN YOU LEARN IT IT GETS COLORS. AMIYA",
           "And on the back, smaller, as if she asked someone and wrote down the answer: WHERE DO THE COLORS GO WHEN WE LEAVE? PAPA SAYS THEY COME WITH US."]}
save('skills.json', sk)

# ------------------------------------------------------------------ rooms
def room(rid): return load(f'rooms/{rid}.json')
def put(r): save(f"rooms/{r['id']}.json", r)
def rects(r, ids): return [h['rect'] for h in r['hotspots'] if h['id'] in ids]
def hint_first(r, items):
    r['hint'] = [h for h in r.get('hint', []) if not (isinstance(h, dict) and h.get('tag') == TAG)]
    r['hint'] = [dict(h, tag=TAG, urgent=1) for h in items] + r['hint']

# the gate: real, in color, with pencil behind it until you're through
g = room('gate')
g['wake'] = {"flag": "unlocked"}
g.pop('early', None)
g['colorHoles'] = rects(g, ['gate', 'note', 'bucket', 'key', 'mailbox'])
for e in g['exits']:
    if e['to'] == 'trailhead': e['show'] = {"flag": "barnAwake"}; e['label'] = 'Back down Gate Road, to town'
hint_first(g, [{"text": "The cairns end here, at a chained gate. A note on one post. A bucket upside down on the other.", "if": {"notFlag": "unlocked"}}])
put(g)

# the land: pencil until the stove is lit
l = room('land')
l['wake'] = {"flag": "stoveLit"}
l['early'] = ['house', 'pond', 'hillside', 'seasoned', 'kindlingbox']
l['earlyExits'] = ['kitchen', 'gate', 'fire', 'hills']
l['colorHoles'] = rects(l, ['house', 'pond', 'seasoned', 'kindlingbox']) + [[1150, 250, 120, 150]]
l['art'] = [a for a in l['art'] if a.get('tag') != TAG] + [{"tag": TAG, "raw": '<path d="M1160 420 C1180 380 1200 360 1196 330 S1220 290 1236 262" stroke="#b89868" stroke-width="5" fill="none" stroke-dasharray="10 7" stroke-linecap="round" opacity=".8"/>'}]
hint_first(l, [
  {"text": "A little cob house with a sod roof. Its chimney is cold.", "if": {"all": [{"notFlag": "stoveLit"}, {"not": {"seen": "kitchen"}}]}},
  {"text": "Down by the pond, the grass is worn into a path. Someone used to walk there, often.", "if": {"all": [{"notFlag": "stoveLit"}, {"unfound": "fire"}]}},
  {"text": "High on the slope, a thin deer trail goes up into the hills.", "if": {"all": [{"notFlag": "stoveLit"}, {"seen": "fire"}, {"notFlag": "fireMade"}, {"unfound": "hills"}]}},
  {"text": "The chimney is still cold. The house is waiting for fire.", "if": {"notFlag": "stoveLit"}},
])
put(l)

# the kitchen: dark and cold until you bring fire
k = room('kitchen')
k['wake'] = {"flag": "stoveLit"}
k['early'] = ['stove', 'matches', 'woodbox', 'cat', 'table', 'door']
k['earlyExits'] = ['land']
k['colorHoles'] = rects(k, k['early'])
if not k.get('firstAwake'): k['firstAwake'] = k['first']
k['first'] = "The house is cold and dim, gray with dusk: thick earth walls, a deep window, shelves, a long table. Only a few things catch the last of the light. A black cookstove, cold to the touch. A woodbox. A little tin matchbox on the shelf. And a gray cat, asleep on the woodbox, who opens one eye at you and closes it again."
m = next(h for h in k['hotspots'] if h['id'] == 'matches')
m['actions']['look'] = [{"text": "A tin matchbox. Empty. A note inside, in a tall, slanting hand: \"Last match, April 3rd. Learn the drill.\"", "do": [{"set": "readMatches"}]}]
m['actions']['open'] = [{"text": "Empty. Not even a spent match. Just a note: \"Last match, April 3rd. Learn the drill.\"", "do": [{"set": "readMatches"}]}]
# stove_wood_hint: say where the dry wood is
for _h in k['hotspots']:
    if _h['id'] == 'stove':
        for _r in _h['actions'].get('use', []):
            if isinstance(_r, dict) and 'needs dry wood' in _r.get('text', ''):
                _r['text'] = "The firebox needs dry split wood to catch from those embers. The woodbox only has kindling. Take an armload from the seasoned woodpile outside, on the land."
hint_first(k, [
  {"text": "You've brought fire, but embers alone won't catch in a cold firebox. It wants dry split wood, and the woodbox only has kindling. The seasoned woodpile is outside, on the land, by the pond.", "if": {"all": [{"has": "ember_pot"}, {"notHas": "dry_wood"}, {"notFlag": "stoveLit"}]}},
  {"text": "Embers and dry wood. The stove is waiting.", "if": {"all": [{"has": "ember_pot"}, {"notFlag": "stoveLit"}]}},
  {"text": "A cold stove. A matchbox on the shelf, empty except for a note.", "if": {"notFlag": "stoveLit"}},
])
put(k)

# the fire circle: pencil until you make fire
f = room('fire')
f['wake'] = {"flag": "fireMade"}
f.pop('early', None)
f['colorHoles'] = rects(f, ['plough', 'ring', 'pot'])
hint_first(f, [
  {"text": "A ring of stones, a board with a groove, a hard stick. A coal is easy. What would catch it?", "if": {"all": [{"notFlag": "fireMade"}, {"notHas": "tinder_bundle"}]}},
  {"text": "You have tinder. Now the hard part, with both arms.", "if": {"all": [{"notFlag": "fireMade"}, {"has": "tinder_bundle"}]}},
  {"text": "Fire you can carry: there's a clay pot with a wire bail.", "if": {"all": [{"flag": "fireMade"}, {"notFlag": "stoveLit"}, {"notHas": "ember_pot"}]}},
])
put(f)

h = room('hills')
hint_first(h, [{"text": "Dry grass rattles everywhere up here. At the creek bend, last year's cattails are bursting into fluff.", "if": {"all": [{"notFlag": "fireMade"}, {"notHas": "tinder_bundle"}]}}])
put(h)

# the barn: the goats first; the rest fills in after the first milking
b = room('barn')
b['wake'] = {"marked": "milkedAt"}
b['early'] = ['goats', 'juniper', 'stanchion', 'pailhook', 'coop', 'trevor']
b['earlyExits'] = ['land']
b['colorHoles'] = rects(b, ['goats', 'stanchion', 'pailhook', 'coop'])
hint_first(b, [{"text": "Two does with tight, full udders, calling. A pail hangs on its hook. They won't wait all day.", "if": {"not": {"marked": "milkedAt"}}}])
put(b)
print('unfold: start=gate; wake: gate land kitchen fire barn; quests, verbs, events, page_pencil')
