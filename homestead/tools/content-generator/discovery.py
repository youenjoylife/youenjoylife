"""Discovery pass: places stay off the map until you notice them, a few objects hide
secrets you only find by looking twice, and three mystery items keep their real names
and powers to themselves until you use them. Edits the JSON in place; safe to re-run."""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(n): return json.load(open(os.path.join(C, n)))
def save(n, d): json.dump(d, open(os.path.join(C, n), 'w'), indent=2, ensure_ascii=False)

HIDDEN = {
  'land': {
    'garden': (['house', 'ditchbank', 'headgate'], "Behind the house, past the ditch, a fence of sticks and wire around beds gone to weeds. Somebody grew food here."),
    'compost': (['seasoned', 'kindlingbox', 'fresh'], "Past the woodpile there's a smell of warm earth. Bays of compost, one of them faintly steaming."),
    'orchard': (['pasture', 'northfield'], "Beyond the pasture fence, crooked old trees in rows, and berry canes run wild between them."),
    'hills': (['hillside'], "A deer trail you hadn't noticed climbs the hillside, up into the foraging hills."),
    'build': (['cistern', 'ditchbank'], "Down by the ditch: a tarp weighted with stones, a pile of sand, a wall half built and left. A build site."),
    'fire': (['pond'], "Across the pond, through the cattails, a ring of stones and three log benches. A fire circle."),
    'range': (['northfield'], "At the north edge, straw targets stand in a line, faded by sun. An archery range."),
  },
  'kitchen': {
    'pantry': (['pantrydoor'], "The painted door opens on shelves going back into the dark. A pantry."),
    'icebox': (['fridge'], "The old refrigerator. Dead, and still full. You'll have to face it sometime."),
    'cellar': (['broom', 'table', 'woodbox'], "Under the rug, swept clean along one edge: the outline of a trapdoor with an iron ring. The root cellar."),
    'herbs': (['sill', 'lamp', 'kettle'], "Beside the window, a narrow cabinet door you took for a panel. It smells of dried sage."),
    'craft': (['cat', 'woodbox'], "Moth uncurls, stretches, and slips through a door left ajar. You follow her eyes: looms, candles, a dye vat. A craft room."),
    'calendar': (['carveddoor'], "The carved door is a real door, narrow, with no keyhole. Something is kept behind it."),
  },
  'barn': {
    'dairy': (['pailhook', 'stanchion'], "Beyond the milking stand, a cool whitewashed room with a churn and a press. The dairy."),
    'butchery': (['pigs', 'gate'], "Past the pig pen, a shed with a stout beam and a hook. The butchery shed."),
  },
  'street': {
    'trailhead': (['hills', 'board', 'post'], "At the end of the street the pavement gives out, and a path heads toward the foothills."),
  },
}
for rid, m in HIDDEN.items():
    r = load(f'rooms/{rid}.json')
    for e in r['exits']:
        if e['to'] in m:
            by, text = m[e['to']]; e['hidden'] = {'by': by, 'text': text}
        if rid == 'kitchen' and e['to'] == 'calendar': e['hidden']['if'] = {'flag': 'calendarOpen'}
        if rid == 'kitchen' and e['to'] == 'cellar': e['hidden']['if'] = {'flag': 'cellarKey'}
    save(f'rooms/{rid}.json', r)

SECRETS = {
  ('fire', 'ashes'): {"verb": "look", "times": 2, "give": "whistle", "text": "You look again, longer. Something pale in the ash that isn't ash. You brush it clean: a small hollow bone, carved."},
  ('hills', 'spring'): {"verb": "look", "times": 2, "give": "warmstone", "text": "The stone with the wavy white vein. You pick it out of the cold water and it isn't cold. It's warm."},
  ('orchard', 'windfalls'): {"verb": "look", "times": 2, "give": "humseed", "text": "Under the windfalls, half buried, a seed far too big for any apple. You hold it to your ear without meaning to."},
}
for (rid, hid), sec in SECRETS.items():
    r = load(f'rooms/{rid}.json')
    for h in r['hotspots']:
        if h['id'] == hid: h['secret'] = sec
    save(f'rooms/{rid}.json', r)

it = load('items.json')
it['items']['whistle'] = {
  "name": "Elk-Bone Whistle", "glyph": {"shape": "thermo", "color": "#efe4cc", "color2": "#a89878"},
  "look": "A bone whistle, carved by someone patient. Blown on open ground, the land answers: paths you missed show themselves.",
  "mystery": {"name": "Hollow Bone", "look": "Light and smooth, as long as your finger. A hole bored through one end and a notch cut near it. Someone patient made this.",
              "reveal": "Blow it on open ground and the land answers. Paths you hadn't noticed show themselves."},
  "keep": True,
  "actions": {"use": [
    {"if": {"room": "land"}, "text": "You blow. A thin high note goes out over the pasture and comes back from every direction at once: the hillside, the pond, the old trees, the north field. For a moment you can see every path there is.", "reveal": "whistle", "revealPlaces": "land"},
    {"if": {"room": "barn"}, "text": "One soft note. Juniper and Bramble lift their heads together and come to you, even Bramble, and lean.", "reveal": "whistle", "meter": {"spirit": 1}},
    {"if": {"room": ["hills", "garden", "orchard", "compost", "fire", "range", "build", "gate"]}, "text": "The note goes out and comes back changed, as if the land is turning to listen.", "reveal": "whistle", "revealPlaces": "land"},
    {"text": "You blow softly. Indoors the note just bounces off the walls. It wants open ground.", "reveal": "whistle"}]}}
it['items']['warmstone'] = {
  "name": "Hearthstone", "glyph": {"shape": "thermo", "color": "#8a8a90", "color2": "#e8e0d0"},
  "look": "A gray stone with a wavy white vein. It holds warmth, gives it back when you need it, and takes a long while to gather more.",
  "mystery": {"name": "Veined Stone", "look": "A smooth gray stone with a wavy white vein. It's warmer than the spring it sat in. Warmer than your hand.",
              "reveal": "Held close, it gives back warmth. Then it needs a long while to gather more."},
  "keep": True,
  "actions": {"use": [
    {"if": {"notElapsed": ["hearth", 5]}, "text": "Cool for now. It gathers warmth slowly, like everything here."},
    {"text": "You hold it against your chest. Warmth comes out of it, slow and deep, like sitting with your back to a sunny wall.", "meter": {"warmth": 1}, "mark": "hearth", "reveal": "warmstone"}]}}
seed_plant = {"text": "You press it into the soft bed with your thumb and cover it. By the time you straighten up there's a green hook through the soil, already. It's going to be enormous.", "take": "humseed", "meter": {"food": 2}, "reveal": "humseed", "evo": 2}
it['items']['humseed'] = {
  "name": "Grandmother Seed", "glyph": {"shape": "seedling", "color": "#c8a050", "color2": "#6a4a30"},
  "look": "An old variety carried for generations. Planted in good soil, it gives more than it takes.",
  "mystery": {"name": "Humming Seed", "look": "A big flat seed, striped, the size of a coin. Hold it to your ear and you'd swear it hums.",
              "reveal": "An old variety, carried hand to hand for generations. Planted in good soil, it gives back more than it takes."},
  "on": {"beds": [seed_plant], "garlicbed": [seed_plant], "herbbed": [seed_plant]},
  "actions": {"use": [
    {"if": {"room": "garden"}, **seed_plant},
    {"text": "It hums against your palm. It wants soil. Good soil, in the garden."}]}}
def norm(rule):
    out = {k: rule[k] for k in ('if', 'text', 'with') if k in rule}
    eff = [{k: v} for k, v in rule.items() if k not in ('if', 'text', 'with', 'do')]
    if eff: out['do'] = eff
    return out
for iid in ('whistle', 'warmstone', 'humseed'):
    d = it['items'][iid]
    d['actions'] = {verb: [norm(r) for r in rules] for verb, rules in d['actions'].items()}
    if 'on' in d: d['on'] = {k: [norm(r) for r in rules] for k, rules in d['on'].items()}
save('items.json', it)
print('discovery ok')
