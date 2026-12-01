"""The first fire is made with a hand drill, the way the book teaches it.

From "Learning the Hand Drill" (Doing It With Your Best Friend): a cottonwood hearth board
with a notch, a dry mullein stalk for a spindle, spun between flat palms while pressing
down, hands working down the shaft and quickly back to the top, until the dust in the
notch smokes on its own; the coal goes into a nest of dried grass and fluff. Yoshua's own
first fire was a hand drill, with a friend's help, by the creek.

Internal ids stay (item fire_plough, hotspot plough, skill fire_plough) so saves keep
working; every word the player sees says hand drill. Safe to re-run.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'handdrill'

f = load('rooms/fire.json')
f['first'] = ("A ring of blackened stones, log benches on two sides. Under a flat rock, in oilcloth: a notched cottonwood hearth board and a dry mullein stalk. A hand drill. "
              "No matches anywhere. Yoshua's note: \"The book teaches four ways to make fire. Start with the hand drill. It's the oldest, and it teaches the most.\"")
f['desc'] = [{"text": "The fire ring, the benches, the hand drill under its rock, a clay pot for carrying embers."}]
p = next(h for h in f['hotspots'] if h['id'] == 'plough')
p['name'] = 'Hand Drill'
p['actions']['look'] = "A notched cottonwood hearth board with blackened sockets, and a dry mullein stalk for a spindle. Spun between flat palms, pressing down, it grinds hot dust into the notch until it smolders into a coal."
p['actions']['take'] = [{"if": {"has": "fire_plough"}, "text": "You have it."},
  {"text": "You unwrap the hand drill. Pressed flat beneath it, a folded page.", "do": [{"give": "fire_plough"}, {"skill": "page_fire"}]}]
ring = next(h for h in f['hotspots'] if h['id'] == 'ring')
for rule in ring['actions']['make']:
    if rule.get('text') == "You need the fire plough.": rule['text'] = "You need the hand drill."
    if rule.get('text', '').startswith(("You plough and plough", "You spin and spin")):
        rule['text'] = "You spin and spin until your palms burn. A coal glows, you tip it into the damp nest... and it hisses out. Wet tinder fails. You need a dry tinder bundle."
    if rule.get('text', '').startswith("You'll need a tinder bundle"):
        rule['text'] = "You'll need a tinder bundle to catch the coal: dried grass with cattail fluff at its heart."
    for d in rule.get('do', []):
        ch = d.get('choice') if isinstance(d, dict) else None
        if not ch: continue
        ch['prompt'] = "The hearth board under your foot, the spindle's tip in a socket by the notch. How do you work it?"
        opts = ch['options']
        opts[0]['text'] = "Spin the spindle between flat palms, pressing down hard, hands working down the shaft, then quick back to the top. Keep going until the dust in the notch smokes on its own. Tip the coal into the tinder nest and breathe on it gently."
        opts[0]['then'][0]['text'] = "Down the shaft, back to the top, again. Your palms burn. Dark dust piles in the notch, and then it's smoking without you. A coal. You tip it into the nest and blow, soft, then steady. It glows, and bursts into flame. A tent of kindling over it, fed as it takes. Fire, from wood and your own two hands."
        if {"take": "kindling"} not in opts[0]['then'][0]['do']: opts[0]['then'][0]['do'].insert(1, {"take": "kindling"})
        opts[1]['text'] = "Spin it fast and light, to save your hands."
        opts[1]['then'][0]['text'] = "Warm dust, no coal. Speed isn't enough. The spindle has to bite: press down, all the way down."
        if len(opts) > 2:
            opts[2]['text'] = "Ask {friend} to spin from the top while you take over halfway down."
            opts[2]['then'][0]['text'] = "{Friend} kneels across from you, hands at the top, yours taking over halfway down, so the spindle never stops. That's how it's done with two. Try again, together."
# make fire forgivingly, and say exactly what's missing
make = [r for r in ring['actions']['make'] if r.get('tag') != TAG]
choice_rule = next(r for r in make if any(isinstance(d, dict) and 'choice' in d for d in r.get('do', [])))
choice = next(d for d in choice_rule['do'] if 'choice' in d)
pre = [
  {"tag": TAG, "if": {"all": [{"has": "fire_plough"}, {"notHas": "kindling"}, {"notFlag": "fireMade"}]},
   "text": "A coal in a nest flares for a few seconds, then it's gone, unless something feeds it. Kindling: thin dry sticks, pencil- to thumb-thick. There's a kindling box by the woodpile on the land."},
  {"tag": TAG, "if": {"all": [{"has": "dry_grass"}, {"has": "cattail"}, {"notHas": "tinder_bundle"}, {"has": "fire_plough"}, {"notFlag": "fireMade"}]},
   "text": "First the nest: dry grass folded loose, cattail fluff tucked in its heart. A tinder bundle.",
   "do": [{"take": ["dry_grass", "cattail"]}, {"give": "tinder_bundle"}, choice]},
  {"tag": TAG, "if": {"all": [{"has": "dry_grass"}, {"notHas": "cattail"}, {"notHas": "tinder_bundle"}, {"notFlag": "fireMade"}]},
   "text": "Dry grass for the nest, but the coal needs something finer at its heart: cattail fluff, from the creek bend in the hills."},
  {"tag": TAG, "if": {"all": [{"has": "cattail"}, {"notHas": "dry_grass"}, {"notHas": "tinder_bundle"}, {"notFlag": "fireMade"}]},
   "text": "Cattail fluff for the heart, but nothing to build the nest from. Dry grass rattles all over the hills."},
]
out = []
for r in make:
    if r.get('text', '').startswith("You'll need a tinder bundle") or r.get('text', '').startswith("A coal is easy. Catching it"):
        out += pre
        r['text'] = "A coal is easy. Catching it is the hard part. You need a tinder bundle: dry grass with cattail fluff at its heart. Both grow in the hills, up the deer trail."
    if r.get('text') == "You need the hand drill." or r.get('text', '').startswith("You need something to make a coal"):
        r['text'] = "You need something to make a coal. Under the flat rock by the benches: the hand drill."
    out.append(r)
ring['actions']['make'] = out
# using the drill on the ring does the same as Make
ring['actions']['use'] = [dict(r, **{"with": "fire_plough"}) for r in out if r.get('if') != {"notHas": "fire_plough"}] + [r for r in (ring['actions'].get('use') or []) if isinstance(r, dict) and r.get('with') not in (None, 'fire_plough')]
ring['actions']['look'] = [{"if": {"flag": "fireMade"}, "text": "A small, bright fire crackles in the ring."},
  {"text": "Blackened stones, cold ash. A fire needs the hand drill for a coal, a tinder bundle to catch it, kindling to feed it, and your own two hands. Then Make, on the ring."}]
# a notch and blackened sockets on the board; the stick becomes a pale mullein spindle
for a in f['art']:
    if a.get('line') == [320, 590, 480, 580]: a['stroke'] = '#d8c49a'; a['width'] = 7
f['art'] = [a for a in f['art'] if a.get('tag') != TAG] + [{"tag": TAG, "if": {"notHas": "fire_plough"}, "raw":
  '<path d="M300 612 l12 0 l-6 14 z" fill="#5a3a22"/><circle cx="318" cy="618" r="5" fill="#3a2418"/><circle cx="342" cy="620" r="5" fill="#2a1a10"/><circle cx="366" cy="619" r="4.5" fill="#3a2418"/>'
  '<path d="M322 590 l0 -3 M352 588 l0 -3 M382 587 l0 -3 M412 585 l0 -3" stroke="#a89068" stroke-width="2"/>'}]
save('rooms/fire.json', f)

it = load('items.json')
items = it['items'] if 'items' in it else it
items['fire_plough']['name'] = 'Hand Drill'
items['fire_plough']['look'] = "A notched cottonwood hearth board and a dry mullein stalk for a spindle."
save('items.json', it)

sk = load('skills.json')
sk['fire_plough']['title'] = 'The hand drill and the tinder bundle'
sk['fire_plough']['text'] = [
  "The hand drill is the most elemental way to an ember. A dry softwood hearth board with a notch cut at its edge and a small depression beside it; a straight, dry spindle spun between the palms while pressing downward. The friction grinds hot dust into the notch until it smolders into an ember.",
  "Around here: mullein stalk (last season's dead flower stalk) is the most reliable spindle, then yucca stalk, seasoned cottonwood, and even fleabane, which is what worked for Yoshua the first time. Cottonwood is the standard hearth board; willow, aspen, box elder and split yucca stalk work too.",
  "Friction wood must be soft, dry and dead: not green, not resinous, not rotten. If it dents under a thumbnail without crumbling, it's in the right range. Pine, spruce and fir glaze over with pitch. Take dead wood still standing, not the piece lying in the damp. The dry air here is a real advantage.",
  "The ember has to land in a tinder bundle. Dried grass is the base; grass plus a soft down like cattail fluff or thistle down works better, and shredded juniper bark is excellent. Wet tinder fails. It takes practice: plan on a month of attempts before it comes easily."]
sk['page_fire']['text'] = [t.replace('with the plough', 'with the hand drill') for t in sk['page_fire']['text']]
save('skills.json', sk)

cfg = load('config.json')
for q in cfg['quests']:
    for st in q.get('steps', []):
        st['t'] = st['t'].replace('Make fire with the fire plough', 'Make fire with the hand drill').replace('Find the fire plough', 'Find the hand drill')
save('config.json', cfg)
print('hand drill: fire circle, item, notebook page, quests')
