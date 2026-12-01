"""Locks: every place teaches one thing before it opens up.

After the opening, the homestead used to open almost all at once at dawn. Now:
- The land's paths appear in a sensible order (`show` on exits): the barn at dawn;
  the compost and garden once the barn is awake; the orchard, river, range and
  build site as the season and your work bring them in. The kitchen's side doors
  likewise.
- Each place arrives "asleep": a few things in color, the rest pencil, and one
  thing to figure out. Learn it and the place floods with color and shows the rest.
  Every lock has a seasonal fallback, so the year always stays winnable, and an
  urgent hint, so it's never arbitrary.
Safe to re-run. Run after unfold.py and voices.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def path(rid): return os.path.join(C, 'rooms', ('compost-yard' if rid == 'compost' else rid) + '.json')
def room(rid): return json.load(open(path(rid)))
def put(r):
    with open(path(r['id']), 'w') as f: json.dump(r, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'locks'
def ph(p): return {"phase": p}

def hint_first(r, items):
    r['hint'] = [h for h in r.get('hint', []) if not (isinstance(h, dict) and h.get('tag') == TAG)]
    r['hint'] = [dict(h, tag=TAG, urgent=1) for h in items] + r['hint']

def also_set(r, hid, verb, flag):
    """Make an existing action also set a flag (observation locks)."""
    h = next(x for x in r['hotspots'] if x['id'] == hid)
    a = h['actions'].get(verb)
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    for rule in a:
        do = rule.setdefault('do', [])
        if {"set": flag} not in do: do.append({"set": flag})
    h['actions'][verb] = a

# ------------------------------------------------------------ the order places appear
SHOW_LAND = {
  'barn': {"flag": "dawnDone"},
  'compost': {"flag": "barnAwake"},
  'garden': {"flag": "barnAwake"},
  'orchard': {"any": [{"flag": "bedsAmended"}, {"flag": "hotPile"}, ph("Early Summer")]},
  'river': {"any": [{"flag": "hotPile"}, {"seen": "orchard"}, ph("Early Summer")]},
  'range': {"any": [{"flag": "emmaGift"}, {"seen": "orchard"}, ph("Early Summer")]},
  'build': {"any": [{"flag": "jarTested"}, {"seen": "river"}, ph("Early Summer")]},
}
l = room('land')
for e in l['exits']:
    if e['to'] in SHOW_LAND:
        if e['to'] == 'barn': e.pop('show', None)
        e['show'] = SHOW_LAND[e['to']]
put(l)
SHOW_KITCHEN = {
  'pantry': {"flag": "barnAwake"},
  'herbs': {"any": [{"seen": "garden"}, ph("Early Summer")]},
  'craft': {"any": [{"has": "tallow"}, {"has": "hide"}, {"seen": "butchery"}, ph("High Summer")]},
}
k = room('kitchen')
for e in k['exits']:
    if e['to'] in SHOW_KITCHEN: e['show'] = SHOW_KITCHEN[e['to']]
put(k)

# ------------------------------------------------------------ each place's first lock
LOCKS = {
  'compost': (["buildbay", "leaves", "straw", "pail", "fork"],
              {"any": [{"skill": "compost_ratio"}, ph("Early Summer")]},
              "Three empty bays, a drift of dry leaves, straw, a pail of scraps. The family's note said start here. A pile wants the right mix: what's brown and dry, and what's green and wet."),
  'garden': (["coldframe", "shelf", "bench", "table", "beds", "hailroll"],
             {"any": [{"flag": "hardening"}, ph("Early Summer")]},
             "Seedlings in the cold frame, pale and leggy, leaning at the glass. Plants raised indoors have to be toughened before they go into the open."),
  'dairy': (["cooler", "crocks"],
            {"any": [{"flag": "milkChilling"}, ph("High Summer")]},
            "Cold water running through a stone trough. Fresh milk turns fast. What would it want, the moment it leaves the goat?"),
  'orchard': (["berries", "screen"],
              {"any": [{"flag": "berriesDrying"}, ph("Late Summer")]},
              "Serviceberries along the draw and a screen on sawhorses in the dry air. What the birds don't take, the sun could keep."),
  'river': (["water", "tracks", "stones", "nettles"],
            {"any": [{"flag": "tracksRead"}, ph("High Summer")]},
            "Mud at the edge, printed all over. Everything that lives here was here last night. Wait long enough by the tracks and you'll meet one."),
  'range': (["rules", "rack"],
            {"any": [{"flag": "readRules"}, ph("Late Summer")]},
            "A rack of bows and a board of carved rules. Nobody should loose an arrow here before reading the board."),
  'build': (["jar", "sand", "wall"],
            {"any": [{"flag": "jarTested"}, ph("High Summer")]},
            "A half-built wall and a glass jar on a post. Before you build with earth, you have to know what's in it. The clay bank is up in the hills."),
  'butchery': (["teach", "salt", "john"],
               {"any": [{"flag": "butcheryTaught"}, {"flag": "carcassBuckling"}, {"flag": "carcassDeer"}, ph("Early Fall")]},
               "A cool, clean shed. Something is burned into the inside of the door. Read it before anything else here."),
  'herbs': (["line", "book"],
            {"any": [{"flag": "herbsDrying"}, ph("High Summer")]},
            "An empty drying line and an herb book. The jars are behind it all, out of reach until there's something to hang."),
  'craft': (["wool", "candles"],
            {"any": [{"has": "tallow"}, {"has": "hide"}, {"flag": "lanternLit"}, ph("Early Fall")]},
            "A candle rack with no candles and a basket of wool. This room turns what's left over into what's needed. What's left over from the butchery?"),
  'pantry': (["tally", "spices", "beansack"],
             {"any": [{"flag": "tallyRead"}, ph("Early Summer")]},
             "Shelves going back into the dark, and a chalk slate on the door. Before you take anything from a pantry, you count."),
  'cellar': (["lantern", "bins", "shelves", "hooks", "eggcrock", "krautcrock", "limeshelf", "watercrocks"],
             {"any": [{"flag": "lanternLit"}, ph("Early Fall")]},
             "Bins, shelves, crocks: enough to work by. But the back of the cellar is black, and something back there is waiting. A tin lantern hangs on a hook, empty."),
  'icebox': (["interior", "doordrawing", "cord"],
             {"any": [{"flag": "iceClean"}, ph("Late Summer")]},
             "The smell arrives first. Nobody can learn anything in here until it's been faced and cleaned out."),
}
for rid, (early, wake, hint) in LOCKS.items():
    r = room(rid)
    r['wake'] = wake
    r['early'] = early
    r['earlyExits'] = [e['to'] for e in r.get('exits', [])]
    r.pop('colorHoles', None)
    asleep = {"not": wake}
    hint_first(r, [{"text": hint, "if": asleep}])
    put(r)

# observation and knowledge locks: looking closely is the key
rv = room('river'); also_set(rv, 'tracks', 'stay', 'tracksRead'); put(rv)
rg = room('range'); also_set(rg, 'rules', 'look', 'readRules'); put(rg)
bu = room('butchery'); also_set(bu, 'teach', 'look', 'butcheryTaught'); put(bu)
pa = room('pantry'); also_set(pa, 'tally', 'look', 'tallyRead'); put(pa)
# the cellar lantern also takes live embers, so light isn't stuck behind the tallow chain
ce = room('cellar')
lan = next(x for x in ce['hotspots'] if x['id'] == 'lantern')
uses = [u for u in lan['actions'].get('use', []) if u.get('tag') != TAG]
uses.append({"tag": TAG, "with": "ember_pot", "text": "You tip a live coal into the lantern's cup and feed it a twist of dry grass. It's a smoky, sullen light, but it's light. The cellar shows itself.", "do": [{"set": "lanternLit"}]})
lan['actions']['use'] = uses
put(ce)

# one question at a time: Delia's postcard waits until the morning after the first milking
cfg = load('config.json')
for e in cfg['events']:
    if e['id'] == 'vo_delia':
        e['if'] = {"all": [{"flag": "barnAwake"}, {"friend": True}, {"elapsed": ["milkedAt", 2]}]}
save('config.json', cfg)
print('locks:', len(LOCKS), 'rooms; land and kitchen paths staged')
