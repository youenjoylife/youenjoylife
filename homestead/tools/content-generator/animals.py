"""Every animal true to form, with a glimpse of its life and its uses, from the books
(see book_check/animals.json). Nubian goats with their horns on, Tamworth and Berkshire pigs,
a home-bred flock with a Barred Rock among them, Khaki Campbell ducks on the pond, Moth the cat
(who keeps Bigu's habits), mule deer, coyotes after dark. Adds Look/Listen/Stay moments without
touching the puzzle rules. Safe to re-run."""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
def load(n): return json.load(open(os.path.join(C, n)))
def save(n, d): json.dump(d, open(os.path.join(C, n), 'w'), indent=2, ensure_ascii=False)
def hs(room, hid): return [h for h in room['hotspots'] if h['id'] == hid][0]
def add(h, verb, rules):
    """Give a hotspot a verb only if it doesn't already have one (so puzzle rules stay intact)."""
    if verb not in h['actions']: h['actions'][verb] = rules
def swap_text(o, a, b):
    if isinstance(o, str): return o.replace(a, b)
    if isinstance(o, list): return [swap_text(x, a, b) for x in o]
    if isinstance(o, dict): return {k: swap_text(v, a, b) for k, v in o.items()}
    return o
def R(text, *do):
    r = {"text": text}
    if do: r["do"] = list(do)
    return r

# --- goats: Nubians, horns on, long hanging ears
for fn in ('barn.json', 'land.json'):
    r = load(fn)
    def fix(o):
        if isinstance(o, dict):
            if o.get('brush') == 'goat':
                o['nubian'] = True
                if o.get('color') == '#efe6d8': o['earColor'] = '#d8ccbc'
                elif o.get('color') == '#c8a880': o['earColor'] = '#8a6a48'
                else: o['earColor'] = '#a88a68'
            for v in o.values(): fix(v)
        elif isinstance(o, list):
            for v in o: fix(v)
    fix(r)
    if fn == 'barn.json':
        r = swap_text(r, "Two does in milk: Juniper, white and dignified, and Bramble, tan and suspicious.",
                      "Two Nubian does in milk, horns on, long ears hanging past their jaws: Juniper, white and dignified, and Bramble, tan and suspicious.")
        g = hs(r, 'goats')
        add(g, 'stay', [R("You sit on an upturned bucket and just stay. Juniper leans her whole weight against your leg. Bramble works the gate latch with her lips, again, the way she tests everything. Every goat has her own personality, and they'll test every fence you ever build.", {"meter": {"spirit": 1}}, {"evo": 1})])
        b = hs(r, 'buckling')
        add(b, 'stay', [R("He stays close to his mother and watches you sideways. Louder than the does already. Come autumn he'll stretch his neck and curl his lip at every doe in the barn and pee on his own front legs: his idea of being handsome.")])
        add(b, 'listen', [R("A high, cracking bleat, practicing to be a buck.")])
        # hens: the flock is a home-bred cross; the white hen becomes a Barred Rock
        for a in r['art']:
            if a.get('brush') == 'hen' and a.get('color') == '#ece4d4': a.update({"color": "#d8d8d4", "barred": True})
        c = hs(r, 'coop')
        c['actions']['look'] = "The coop: nest boxes, a roost bar, six hens of strong opinions. A fifth-generation cross Yoshua bred for this land, plus one barred hen from the old hatchery stock. Eggs in the straw, and always one hidden under it."
        add(c, 'listen', [R("A low contented burble from the nest boxes, then the egg song, loud and proud: she wants everyone to know.")])
        add(c, 'stay', [R("You stay until dusk. One by one the hens file in and hop up to the roost bar, shuffling, settling, arguing about places. They count the daylight: long days, lots of eggs; short days, they rest. Lock the door now. Coyotes were hunting here before there were chickens.", {"meter": {"spirit": 1}})])
        # pigs: a red-gold Tamworth and a black Berkshire with white feet and snout, a mud puddle
        p = hs(r, 'pigs')
        for a in p['art']:
            if a.get('brush') == 'pig' and not a.get('flip'): a.update({"color": "#c8783a"}); a.pop('belt', None)
            if a.get('brush') == 'pig' and a.get('flip'): a.update({"color": "#2e2a2a", "points": "#f0ece4"}); a.pop('belt', None)
        if not any(a.get('mud') for a in p['art']):
            i = next(n for n, a in enumerate(p['art']) if a.get('brush') == 'pig')
            p['art'].insert(i, {"ellipse": [1235, 958, 44, 11], "fill": "#5a4430", "noEdge": True, "mud": 1})
        r = swap_text(r, "Two pigs, Turnip and Fig, pink-and-black and very interested in you.", "Two pigs, Turnip and Fig: Turnip a red-gold Tamworth, the bacon pig, and Fig a black Berkshire with white feet and a white snout. Very interested in you.")
        p = hs(r, 'pigs')
        add(p, 'stay', [R("You lean on the rail. Fig flops into the mud puddle and rolls until her whole side is coated: that's how pigs cool off. Turnip roots through the wood chips. Scraps, whey, weeds, windfalls: it all goes in here and comes back out as the richest manure on the place. Pigs need a buddy, too. One alone frets and grows slow.", {"meter": {"spirit": 1}})])
    save(fn, r)

# --- Moth keeps Bigu's habits
k = load('kitchen.json'); cat = hs(k, 'cat')
cat['actions']['look'] = "A gray tabby curled on the woodbox, one ear tracking you. The mouser of record. Her name, according to the collar, is Moth. She's out all day hunting the field edges and home before dark. Almost always."
add(cat, 'stay', [R("You sit with Moth a while. At some point she stretches out into the one patch of sun on the floor, tail twitching at a sound only she can hear. By evening she'll go out, and come back right on time with something that used to be a mouse.", {"meter": {"spirit": 1}})])
add(cat, 'listen', [R("A purr like a small engine idling. Then it stops: she's heard a mouse in the woodbox.")])
save('kitchen.json', k)

# --- mule deer and coyotes in the foothills
h = load('hills.json'); d = hs(h, 'deer')
add(d, 'stay', [R("You sit still at the edge of the trees until dusk. A small group of mule deer drifts down the draw, big ears swiveling, stopping to nibble here, a bite there, never taking much from one plant. They come through every night. Leave one gap in the garden fence and they'll find it the first night.", {"meter": {"spirit": 1}}, {"evo": 1})])
add(d, 'listen', [R("Wind in the grass. Then, far up the hill, coyotes: a few yips, then the whole band at once, then nothing. They were here first.")])
save('hills.json', h)

# --- Khaki Campbell ducks on the pond
land = load('land.json')
if not any(x['id'] == 'ducks' for x in land['hotspots']):
    land['hotspots'].append({"id": "ducks", "name": "Ducks", "rect": [200, 770, 220, 70],
      "art": [{"brush": "duck", "x": 250, "y": 800, "s": 0.9, "drake": True}, {"brush": "duck", "x": 310, "y": 812, "s": 0.85}, {"brush": "duck", "x": 372, "y": 798, "s": 0.85, "flip": True}],
      "actions": {
        "look": "Khaki Campbells, the breed bred in England for eggs: a drake with a dark bronze-green head and two khaki ducks. They dunk their whole bills, then sling mud over everything. Water deep enough to dunk a bill in, and it's muddy a minute later.",
        "take": [{"if": {"notFlag": "duckEggs"}, "text": "You find their eggs in the reeds where they laid them before you let them out: four, big and pale, a little larger than a hen's. More fat and protein; better for baking. Collect them early next time, or they hide them.", "do": [{"set": "duckEggs"}, {"meter": {"food": 1}}]},
                 {"text": "You've already found today's eggs. A Khaki Campbell lays close to one a day, 280 to 340 a year."}],
        "listen": "A drake's soft raspy quack, and the ducks' louder one, laughing at something.",
        "stay": [R("You watch them work along the pond edge and into the garden margin in a line, nibbling slugs off the leaves. The ducks get the slugs the chickens miss. Their manure is richer than chicken manure, too: compost it first.", {"meter": {"spirit": 1}})],
        "speak": "They answer all at once, then go back to their business."}})
save('land.json', land)
print('animals ok')
