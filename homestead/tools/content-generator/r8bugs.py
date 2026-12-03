"""Round 8, bugs: a world you can trust. Runs LAST in the chain.

1. No puzzle completes itself: every solve comes from the player's own act on the right thing.
   (Breath on Glass no longer fades; the pail on the goats only refuses; Lace needs you to sit
   up with the ducks till first light; the compost goes up layer by layer; the river's someone
   waiting isn't ticked by a glance; the swifts' flight leaves the flue for you to warm.)
2. No answer leaks: look text and hints nudge, they don't recite; nudges follow the step you're on.
3. One source of truth: scene text follows the world (the drill you carry, the bucket you lifted,
   the wood you split, the smoke in the kitchen), and a long list of small concrete bugs.

Edits content in place after story.py; unstory.py (first in the chain) restores the pre-story
files, so this is safe to run again. Tagged additions use Kit('r8bugs').
"""
import copy, json, os, re
from chainlib import *
from chainlib import C, _load, _save

K = Kit('r8bugs')
cfg, ITEMS = K.cfg, K.items['items']
T = 'r8bugs'


# ---------------------------------------------------------------- helpers
def acts(rid, hid, verb):
    a = K.hs(rid, hid)['actions'].get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    K.hs(rid, hid)['actions'][verb] = a
    return a
def rule_by_text(rules, frag):
    hits = [r for r in rules if isinstance(r, dict) and frag in str(r.get('text', ''))]
    assert hits, f"no rule with {frag!r}"
    return hits
def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in list(o.values()): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)
def retext(where, old, new, need=True):
    """Replace a fragment in every text-ish string under `where`."""
    n = [0]
    def fn(d):
        for k, v in list(d.items()):
            if isinstance(v, str) and old in v: d[k] = v.replace(old, new); n[0] += 1
            elif isinstance(v, list):
                for i, x in enumerate(v):
                    if isinstance(x, str) and old in x: v[i] = x.replace(old, new); n[0] += 1
    walk(where, fn)
    if need: assert n[0], f"text not found: {old!r}"
    return n[0]
def ev(eid): return next(e for e in cfg['events'] if e['id'] == eid)
def pz(pid): return next(p for p in cfg['puzzles'] if p['id'] == pid)
def step(p, t): return next(s for s in p['steps'] if s['t'] == t)
ROOMS = list(K.rooms.values())
EVERYWHERE = ROOMS + [cfg, K.items]


# =============================================================== 1. no self-solving
# --- Breath on Glass: the lantern stays fogged until you open it. It never clears on its own.
w = pz('window'); w.pop('fades', None); w.pop('fadeText', None)
step(w, 'Find the drawing in the world')['nudge'] = "\"A drawing of a place is a kind of map. Go back to where it was drawn from, and look up.\""
step(w, 'Open it')['nudge'] = "\"Glass fogs on the warm side. Whatever is breathing in there, you'd have to open the little door to meet it.\""

# --- milking: the pail on the goats in the pen is a refusal, and only a refusal
for r in acts('barn', 'goats', 'use'):
    if 'Juniper sidesteps the pail' in str(r.get('text', '')): r.pop('do', None)

# --- Lace: calling the ducks doesn't solve it, and the cabbage doesn't name the answer.
cab_look = acts('garden', 'cabbage', 'look')
retext(cab_look, " Who's up at first light, hungry, before the slugs have gone to bed? The ducks, out on the land.", " Who's up at first light, hungry, before the slugs have gone to bed?")
DUCK_DONE = [sset("duck_done"), meter(food=1), evo(1), ripple("You sat up with the ducks and walked them through the cabbage at first light.", "ducks")]
DUCK_DAWN = ("You bed down by the cabbage row with the ducks muttering beside you. The dark comes, and with it the slugs: you hear them, almost, a wet patience in the leaves. "
             "At first light the ducks are up before you, and file down the row like a work crew. Dabble, gulp, dabble. In an hour there isn't a slug in the garden. "
             "The drake looks at you as if it was all his idea. You let him have it.")
DUCK_NOON = ("The ducks mill about the cabbage in the bright of the day, nosing under leaves and finding nothing. The slugs are deep in the cool soil, asleep. "
             "The drake gives up first and waddles off to the shade.")
for verb in ('look', 'take'):
    for r in acts('garden', 'cabbage', verb):
        if r.get('if') == {"all": [{"flag": "duck_called"}, {"notFlag": "duck_done"}]}:
            r['text'] = DUCK_NOON if verb == 'look' else "Pick slugs at noon? They're asleep under the soil. The ducks look at you, then at the shade."
            r.pop('do', None)
K.rules('garden', 'cabbage', 'stay', R(DUCK_DAWN, *DUCK_DONE, clock(1), i=ALL(F('duck_called'), NF('duck_done'))))
for rid in ('land',):
    for verb in ('take', 'speak', 'use'):
        for r in acts(rid, 'ducks', verb):
            if "They'll follow you to the cabbage at first light" in str(r.get('text', '')):
                r['text'] = r['text'].replace("They'll follow you to the cabbage at first light. Go and look.", "Ducks go where you go, as long as you walk slow.")
K.hotspot('garden', {"id": "duckline", "name": "Ducks", "rect": [1030, 860, 200, 100], "if": ALL(F('duck_called'), NF('duck_done')),
    "art": [{"ellipse": [1070, 925, 22, 13], "fill": "#e8e2d0"}, {"ellipse": [1120, 932, 22, 13], "fill": "#e8e2d0"}, {"ellipse": [1170, 926, 24, 14], "fill": "#3f6a4a"}],
    "actions": {"look": DUCK_NOON + " Slugs feed in the dark. Ducks are up before the sun.",
                "speak": "\"Not now,\" you tell them, and they agree loudly. It's broad day; the slugs won't be up until dark.",
                "take": "Ducks are walked, not carried. And it's the wrong hour for this anyway.",
                "use": [{"with": "*", "text": "They'd rather have slugs. The slugs come up in the dark."}],
                "listen": "Low, conversational quacking. They're waiting for something, or nothing.",
                "stay": [R(DUCK_DAWN, *DUCK_DONE, clock(1))]}})
d = pz('ducks')
step(d, 'Someone hungrier')['nudge'] = "\"Slugs have enemies. Some of them waddle, and they're out on the land.\""
step(d, 'First light')['nudge'] = "\"Ducks at noon find nothing. The slugs come up in the dark and go down at first light. Somebody has to sit up with the ducks.\""
d['nudge'][1] = "\"Slugs feed at night. Bring the ducks to the cabbage, and stay with them till first light.\""

# --- compost: built layer by layer, each one a choice you make with browns and greens in hand
L1 = ("A thick layer of leaves and straw, then a thinner one of scraps and manure: two to three parts browns to one part greens, by volume. "
      "Knee-high, and nowhere near 3 by 3 by 3 feet. A pile this small can't hold its heat. More browns, more greens.")
L2 = "Another thick brown layer, another thinner green one. Waist-high now, and still short of 3 by 3 by 3 feet. One more."
L3 = "The last layer. About 3 by 3 by 3 feet now, big enough to hold its heat. Move it to the hot bay: a pitchfork and two pairs of hands."
USED = [take(["leaves", "straw", "scraps"]), {"swapIf": ["manure_bucket", "bucket"]}]
LAYER = [{"rules": [
    R(L3, {"inc": "layers"}, *USED, clock(0.5), skill("compost_ratio"), {"hands": "compost"}, i={"count": ["layers", ">=", 2]}),
    R(L2, {"inc": "layers"}, *USED, clock(0.5), i={"count": ["layers", "==", 1]}),
    R(L1, {"reset": "layers"}, {"inc": "layers"}, *USED, clock(0.5), skill("compost_ratio"))]}]
for verb in ('make', 'use'):
    for r in acts('compost', 'buildbay', verb):
        if str(r.get('text', '')).startswith('A thick layer of leaves and straw, a thinner one of scraps and manure') and r.get('tag') == 'fixes3':
            r['text'] = ''; r['do'] = copy.deepcopy(LAYER)
K.rules('compost', 'hotbay', 'listen',
        R("Nothing. Empty boards, and the wind in them.", i=NF('hotPile')),
        R("You put your ear right to it. Nothing: not a tick, not a seethe. A dry pile is a silent pile.", i=F('pileDry')),
        R("Quieter every day. Finished compost is quiet. All the noise went into making it.", i=F('hotDone')))

# --- the river's someone waiting: a glance at the tracks isn't sitting with them
tl = acts('river', 'tracks', 'look')
tl[:] = [r for r in tl if not (r.get('tag') == 'fixes' and 'tracksRead' in json.dumps(r.get('do', '')))]
for r in tl:
    if 'If you crouched here and waited' in str(r.get('text', '')): r['text'] = r['text'].replace('If you crouched here and waited, something would come.', 'Fresh ones over old ones. Whoever comes here comes often.')

# --- the swifts: when they fly, the flue is yours to warm again
sm = pz('smoke')
sm['opens'] = ANY(ALL(F('smoke_back'), NF('smoke_wait')), F('smoke_flown'))
sm['waiting'] = ALL(F('smoke_wait'), NF('smoke_flown'), NF('smoke_fixed'))
sm['steps'].append({"t": "When they've flown, warm the flue.", "show": ANY(F('smoke_wait'), F('smoke_flown')), "done": F('smoke_fixed'),
                    "nudge": "\"An empty flue is a cold flue. The same small flame you tried the first time.\""})
SMOKY = ALL(F('smoke_back'), NF('smoke_fixed'))
for eid in ('smoke_clear', 'smoke_south'):
    e = ev(eid)
    e['text'] = e['text'].replace(' One twist of lit straw by the flue and the stove draws like a long breath out.', ' The stove sits cold, its flue empty.')
    e['do'] = [sset('smoke_flown')]
for it in ('straw', 'dry_grass'):
    K.rules('kitchen', 'stove', 'use', R("You light a twist of it and hold it up in the firebox, by the flue. A hollow whoomp, and this time the draft takes the flame and keeps it. The stove draws like a long breath out.",
                                         take(it), sset('smoke_fixed'), meter(warmth=1), evo(1), w=it, i=ALL(F('smoke_flown'), NF('smoke_fixed'))))
K.rules('kitchen', 'stove', 'look',
        R("Cold and quiet. The flue is empty now; it only needs warming to draw.", i=ALL(F('smoke_flown'), NF('smoke_fixed'))),
        R("Cold. Up the flue, faint, the swifts. You're cooking at the fire circle until they fly.", i=ALL(F('smoke_wait'), NF('smoke_fixed'))))
K.rules('kitchen', 'stove', 'listen',
        R("Up the pipe, faint and steady: cheeping.", i=ALL(SMOKY, ANY(F('smoke_warm'), F('smoke_nest')), NF('smoke_flown'))),
        R("Nothing up the pipe now. Just the cold iron ticking.", i=ALL(F('smoke_flown'), NF('smoke_fixed'))),
        R("No crackle, no tick. A sullen hiss, and smoke leaking at every seam. The fire isn't talking; it's choking.", i=SMOKY))
K.rules('kitchen', 'stove', 'stay',
        R("You sit by the cold, smoky stove until your eyes sting. It won't draw while the flue is like this.", i=SMOKY))
kr = K.room('kitchen')
for a in kr.get('ambient', []):
    if isinstance(a, dict) and a.get('sound') == 'fire': a['if'] = ALL(F('stoveLit'), {"not": SMOKY})

# --- Green Wood: the block and maul are things you can find, and the hint follows the work
FRESH_SPLIT = [r for r in acts('land', 'fresh', 'make') if r.get('tag') == 'chains_e' and 'old maul' in str(r.get('text', ''))][0]
SPLIT_DO = copy.deepcopy(FRESH_SPLIT['do'])
K.item('maul', {"name": "Splitting Maul", "look": "An old maul: a heavy wedge of a head on a long hickory handle, the grip worn pale. For splitting, not chopping.",
                "glyph": {"shape": "straw", "color": "#8a6a4a", "color2": "#5a5a60"}, "size": 2,
                "on": {"fresh": [R("Split already. Now it needs the air.", i=F('wood_split')),
                                 R(FRESH_SPLIT['text'].replace(' and bring the old maul down', ' and bring the maul down'), *SPLIT_DO, take('maul'), i=PZ('woodpile')),
                                 R("They're not yours to split yet. Something about them will tell you when.")]}})
K.hotspot('land', {"id": "maul", "name": "Chopping Block", "rect": [515, 540, 95, 85], "if": ANY(PZ('woodpile'), F('wood_split')),
    "art": [{"ellipse": [560, 600, 34, 14], "fill": "#8a6a4a"}, {"rect": [528, 585, 64, 16], "fill": "#7a5a3c"}, {"line": [575, 585, 600, 548], "stroke": "#a8885a", "width": 5}],
    "actions": {"look": [R("The block, scarred fresh, and a scatter of pale chips around it.", i=F('wood_split')),
                         R("A chopping block, scarred, and leaning on it an old splitting maul: a heavy wedge of a head on a long hickory handle.")],
                "take": [R("You leave it by the block. The splitting's done.", i=F('wood_split')),
                         R("You heft the old maul. Heavy in the head, the way a splitting maul should be.", give('maul'), i=NF('wood_split'))],
                "make": [R("Split already. Now it needs the air.", i=F('wood_split')), R(FRESH_SPLIT['text'], *SPLIT_DO, i=PZ('woodpile')),
                         R("Nothing to split that wants splitting.")],
                "use": [R("Split already. Now it needs the air.", w='wet_wood', i=F('wood_split')), R(FRESH_SPLIT['text'], *SPLIT_DO, w='wet_wood', i=PZ('woodpile')),
                        R("Not on the block.", w='*')],
                "listen": "You knock the block with your knuckle. Dense, dry, and old."}})
fl = acts('land', 'fresh', 'look')
for r in fl:
    if r.get('tag') == 'chains_e' and 'Sap beads' in str(r.get('text', '')): r['text'] += ' A chopping block stands beside them, a maul leaning on it.'
K.rules('land', 'fresh', 'look', R("The rounds you didn't need, still weeping sap. Your quarters are split and gone to the rails.", i=F('wood_split')))
wp = pz('woodpile')
wp['hints']['land'] = [{"if": F('wood_stacked'), "text": "Your pale green stack, beside the old gray one."},
                       {"if": F('wood_split'), "text": "By the chopping block, a barrow of pale quarters, waiting for air."},
                       {"text": "By the woodpile, the fresh pine rounds still weep sap."}]
step(wp, 'Split it')['nudge'] = "\"Whole rounds hold their water behind the bark. There's a block and a maul by the woodpile.\""
step(wp, 'Stack it where the air moves')['nudge'] = "\"Split wood dries from its ends, in moving air, off the ground. Not on top of the dry wood.\""
step(wp, 'The knock')['nudge'] = "\"Wood tells you when it's ready, if you knock two pieces together. Yours, and theirs.\""
for r in acts('land', 'seasoned', 'stay'):
    if 'low autumn sun' in str(r.get('text', '')):
        r['text'] = r['text'].replace('You sit in the low autumn sun and rest.', 'You sit in the sun by the woodpile and rest.')

# --- the rest of the puzzles: each step's nudge, so nobody recites a finished step
STEP_NUDGES = {
    'starter': {}, 'sunclock': {
        'Plant a stick': "\"A shadow needs something to cast it. Something straight, planted upright in the sun.\"",
        'Mark the noon shadow': "\"Stay with the stick. The shadow shrinks, and stops, and grows. Mark it at the stop.\""},
    'crows': {'Leave something': "\"They remember faces. Food on the flat stone, then walk away.\""},
}
for pid, m in STEP_NUDGES.items():
    p = pz(pid)
    for t, n in m.items():
        st = next((s for s in p.get('steps', []) if s['t'] == t), None)
        if st: st['nudge'] = n
sp = pz('starter')
sp['hints']['kitchen'] = [{"if": {"has": "starter"}, "text": "The starter in your hands is cold and flat."},
                          {"text": "The starter crock sits against the cold stone wall."}]


# =============================================================== 2. stale and leaking text
# --- the gate: the bucket you lifted isn't still there
gr = K.room('gate')
gr['hint'] = [({"text": "A chained gate, an upturned bucket, a note. Things left on purpose.", "if": NF('bucketLifted')} if h == "A chained gate, an upturned bucket, a note. Things left on purpose." else h) for h in gr['hint']]
gr['hint'].append({"text": "A chained gate and a note. Things left on purpose.", "if": ALL(F('bucketLifted'), NF('unlocked')), "tag": T})

# --- the fire circle: the drill is under its rock only while it's there
fr = K.room('fire')
fr['desc'] = [{"if": {"has": "fire_plough"}, "text": "The fire ring, the benches, the flat rock where the hand drill was, a clay pot for carrying embers."}] + fr['desc']

# --- kitchen and fire: no talk of things not yet found, no winter in late spring
for r in acts('kitchen', 'stove', 'use'):
    if r.get('with') == 'ember_pot' and 'Fetch an armload' in str(r.get('text', '')):
        pass
for r in acts('kitchen', 'stove', 'make'):
    if r.get('if') == {"before": "Late Summer"}:
        r['text'] = "A fire for cooking, it's lit with embers. The other kind, the one laid ahead for a cold night, can wait until the nights turn."
def stove_dry_wood():
    for r in acts('kitchen', 'stove', 'use'):
        if r.get('with') == 'dry_wood' and 'fire circle' in str(r.get('text', '')) and 'smoke' not in json.dumps(r.get('if', '')):
            r['if'] = ALL(r['if'], F('fireMade')) if r.get('if') else F('fireMade')
            yield r
FOUND = list(stove_dry_wood())
if FOUND:
    K.rules('kitchen', 'stove', 'use', R("Cold iron. Wood is only the second half of a fire. The first half is a flame, and you have no match.", w='dry_wood', i=ALL(NF('fireMade'), NF('stoveLit'))))
K.rules('kitchen', 'stove', 'open', R("You swing the firebox door. Ash, and the smell of old fires.", i=NF('stoveLit')),
        R("You open the firebox. Heat in your face, the coals breathing. You close it again.", i=ALL(F('stoveLit'), {"not": SMOKY})),
        R("Smoke rolls out of the firebox and you shut it fast, coughing."))

# --- the bench and the seed shelf agree
for r in acts('garden', 'bench', 'make'):
    if r.get('text') == 'They need bigger pots. Try the seed shelf.': r['text'] = 'They need bigger pots. There\'s a stack of them on the seed shelf.'
K.rules('garden', 'shelf', 'use', R("You take the stack of bigger pots off the shelf, for the seedlings.", sset('gotPots'), give('pots'), w='seedlings', i=NF('gotPots')),
        R("You take the stack of bigger pots off the shelf.", sset('gotPots'), give('pots'), w='bumped', i=NF('gotPots')))

# --- the craft room never mentions a butchery you haven't seen
retext(K.room('craft'), " What's left over from the butchery?", "")

# --- the sun clock and the plums
retext(K.room('cellar'), "in Yoshua's tall slanted hand", "in Yoshua's quick, slanting hand")
retext(K.room('river'), "No fruit until August.", "Hard and green still, no bigger than marbles. They'll color in Late Summer.")

# --- the crows: a field someone else sowed; food you can find; a stone that gives only when it gives
c = ev('crows')
c['text'] = c['text'].replace('Crows pull up the sprouted seed in the north field.', 'Crows are pulling up the sprouting corn in the north field, rows someone sowed before you came.')
retext(c, 'The crows are taking your seed.', 'The crows are taking the field\'s seed.')
LEFT = lambda it: R("You leave it on the flat stone and walk away without looking back. Behind you, a click of a beak.", take(it), sset('crow_left'), mark('crow_at'), focus('crows'),
                    w=it, i=ALL(NF('crow_left'), NF('crow_done'), NF('crow_gift')))
for it in ('flour', 'greens', 'beans', 'dried_apples', 'soft_cheese', 'butter', 'potatoes', 'cattail'):
    if it in ITEMS and it != 'cattail': K.rules('land', 'crow_stone', 'use', LEFT(it))
for r in acts('land', 'crow_stone', 'use'):
    if r.get('text') == 'They want something to eat. Not that.': r['text'] = 'They want something to eat. Not that. Kitchen scraps would do, or a pinch of grain.'

# --- milk sours if you carry it too long
K.event({"id": "r8_milk_sours", "if": ALL({"has": "milk"}, {"elapsed": ["milkedAt", 3]}),
         "text": "The milk in your pail has gone thick and sour. Clabber now. Not wasted: clabber is the start of other things.",
         "do": [swap('milk', 'clabber')]})

# --- the hollow and the two stones: one is worn by water, one is warm
ITEMS['stone']['look'] = "A smooth gray stone from the spring, worn round by running water."
for r in acts('frontroom', 'carveddoor', 'use'):
    if r.get('with') == 'stone' and 'vein and all' in str(r.get('text', '')):
        r['text'] = "It fits the wavy hollow as if the water had worn it for this. Click."
K.rules('frontroom', 'carveddoor', 'use', R("Warm in your palm, and wrong for the hollow. This one wants to stay with you. The wavy hollow wants a stone the water wore smooth.", w='warmstone'))

# --- the crayon tin takes its blue back, for a moment
K.rules('amiya', 'crayons', 'use', R("You set the blue stub in the empty slot. Red, orange, yellow, green, blue, purple, pink, brown. For a breath the tin is whole, and the room seems to hold still around it. "
                                     "Then you take the blue back out. Somewhere a sky is still waiting to be colored.", sset('crayon_home'), evo(1), meter(spirit=1), w='crow_crayon', i=NF('crayon_home')),
        R("The blue fits its slot. You let it rest there a breath, and take it back.", w='crow_crayon'))
K.rules('amiya', 'crayons', 'look', R("A red tin of crayons, sorted by color. For a breath, once, it was whole.", i=F('crayon_home')))

# --- the vinegar the pantry talks about is there to take
pj = K.hs('pantry', 'vinegarjug')
if pj.get('if') == {"flag": "__never"}: pj['if'] = NF('yearTwo')

# --- the cob oven says what it eats
for r in acts('kitchen', 'oven', 'use'):
    if r.get('with') == 'ember_pot' and str(r.get('text', '')).startswith('Dry wood in the oven'):
        r['text'] = "You tip the embers in and feed them your armload of dry wood, in the oven's mouth, for hours, until the dome glows. The ember pot and the wood are spent. Rake out the coals, swab the floor."

# --- the elk-bone whistle can be blown anywhere, at anything
ITEMS['whistle']['anyUse'] = True
for r in ITEMS['whistle']['actions']['use']:
    if isinstance(r.get('if'), dict) and isinstance(r['if'].get('room'), list) and 'river' not in r['if']['room']: r['if']['room'] = r['if']['room'] + ['river', 'trailhead']
ITEMS['whistle']['look'] = "A bone whistle. On open ground, the land answers: paths you missed show themselves. (Use it on itself, or on anything, to blow it.)"

# --- buckets: Use one on itself, or on the ground, to tip it out (Open and Release still work)
for b in ('water_bucket', 'manure_bucket', 'compost_bucket', 'clay_soil', 'pig_manure', 'spring_water'):
    it = ITEMS[b]; a = it.setdefault('actions', {})
    if 'use' not in a: a['use'] = copy.deepcopy(a['open'] if isinstance(a['open'], list) else [a['open']])
    it['look'] = it['look'].replace('(Open it to tip it out.)', '(Use it on itself, or Open it, to tip it out.)')
retext(K.room('compost'), "Your bucket's full. Tip it out first (Open it).", "Your bucket's full. Tip it out first: use it on itself.", need=False)

# --- the hail: one storm, and the cloth is where it is
hf = ev('st_hailFear')
opts = hf['do'][0]['choice']['options']
run = opts[0]
assert run['text'].startswith('Run. Drag the hail cloth')
run['if'] = NF('hailCover')
run['then'][0]['do'] = run['then'][0]['do'] + [take('hailcloth'), unset('cloth_on_table')]
held = copy.deepcopy(run); held['text'] = 'Run. Hold the hail cloth down over the tomatoes.'; held['if'] = F('hailCover')
held['then'][0]['text'] = "You run. Stones bounce off your shoulders. The cloth is already over the tomatoes; you kneel and hold its edges down until it's over. Your hands shake for an hour."
held['then'][0]['do'] = [sset(['st_hailFaced', 'st_hailRan']), {"tighten": "use"}]
opts.insert(1, held)
h = ev('hail')
h['text'] = h['text'].replace('<span class="down">A green-black sky, then hail: ten minutes of white marbles. Then sun, on a ruin.</span>',
                              '<span class="down">Ten minutes of white marbles, and then it stops as fast as it came. Sun, on a ruin.</span>')

# --- Jeda's second visit remembers what you said the first time
jr = ev('jedaReturns')
jo = jr['do'][0]['choice']['options']
no = next(o for o in jo if 'Not this year either' in o['text'])
no['if'] = F('riverasTurned')
no2 = copy.deepcopy(no); no2['text'] = "\"I'm sorry. We can't keep anyone this year. Let us fill your pack again.\""; no2['if'] = NF('riverasTurned')
no2['then'][0]['text'] = "Jeda takes the pack. \"You did this once already,\" she says. This time she doesn't look back."
jo.insert(jo.index(no) + 1, no2)

# --- the tomatoes: a moment when they're ready, and a planting you can do from the beds
K.event({"id": "r8_hardened", "room": "garden", "if": ALL(F('hardening'), {"elapsed": ["hardenStart", 2]}, NF('hardened_done')),
         "text": "On the hardening table, the tomatoes have gone dark-leaved and stocky. They've learned wind and sun. They're ready for the beds."})
plant_rules = [copy.deepcopy(r) for r in acts('garden', 'beds', 'use') if r.get('with') == 'hardened' and 'take' in json.dumps(r.get('do', '')) and 'tomatoesPlanted' in json.dumps(r.get('do', ''))]
assert len(plant_rules) == 2
for r in plant_rules: r.pop('with', None)
K.rules('garden', 'beds', 'make', *[dict(r, **{"if": ALL(r['if'], {"has": "hardened"}) if r.get('if') else {"has": "hardened"}}) for r in plant_rules],
        R("You lift the hardened tomatoes off the table, pot by pot.", unset('hardening'), sset('hardened_done'), give('hardened'),
          {"rules": [R("", unset('cloth_on_table'), give('hailcloth'), i=F('cloth_on_table'))]}, {"rules": plant_rules},
          i=ALL(F('hardening'), {"elapsed": ["hardenStart", 2]}, NF('tomatoesPlanted'))))
for r in acts('garden', 'beds', 'take'):
    if r.get('text') == 'Nothing growing here yet.': r['if'] = NF('hardening')
K.rules('garden', 'beds', 'take', R("Not yet. The tomatoes are still learning the weather on the table.", i=ALL(F('hardening'), NF('tomatoesPlanted'))))
retext(K.room('garden'), "Snow still on the north faces. Last frost comes mid-May here", "Last frost comes mid-May here", need=False)

# --- the cellar note and the Thread agree: the cellar opens early; its back is for last
sk = _load('skills.json')
retext(sk['page_compost'], "The cellar stays locked. It's the last thing you should open.", "The cellar is the house's memory. Go down slow, with a light, and leave the back of it for last.", need=False)

# --- eating: what's food answers like food, what isn't says so plainly
cfg['defaults']['eat'] = ["Not like that.", "Not as it is."]
ITEMS['squash'].setdefault('actions', {})['eat'] = "Not raw. Roasted, it's a whole supper; for now, it keeps."
ITEMS['herbs'].setdefault('actions', {})['eat'] = "You chew a leaf of mint. Bright, then gone. The rest are for tea and the medicine shelf."
ITEMS['starter'].setdefault('actions', {})['eat'] = "A fingertip taste: sour, alive. It's for bread."
TROUT_COOK = "Cleaned at the river, then over the heat, skin crackling. Supper, and some to spare."
K.item_rules('trout', 'eat', R(TROUT_COOK, take('trout'), meter(food=1, spirit=1), i=ALL({"room": "fire"}, F('fireMade'), NF('ringKilled'))),
             R(TROUT_COOK, take('trout'), meter(food=1, spirit=1), i=ALL({"room": "kitchen"}, F('stoveLit'), {"not": ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'))})))

# --- the bulging jar teaches once
K.rules('cellar', 'oldjars', 'eat', R("Your hand stops on the domed lid. You've been here before, somehow, and you know how it ends. You carry it out unopened and dispose of it where nothing can get into it. Never taste to check.",
                                      sset('badJarGone'), skill('food_safety'), i=ALL(F('died_bulging_jar'), NF('badJarGone'))))

# --- small text
retext(EVERYWHERE, " Thank you master Bigu.", "", need=False)
for o in []: pass
def stag_fix(d):
    if isinstance(d.get('then'), list) and d.get('text', '').startswith(('Stand still', 'Lower the bow')):
        retext(d, "You followed the pale stag up the draw.", "You stood still, and the pale stag waited for you up the draw.", need=False)
walk(cfg, stag_fix)

# --- the hand drill makes fire when you Make with it at the ring
ring_make = copy.deepcopy(acts('fire', 'ring', 'make'))
ITEMS['fire_plough'].setdefault('actions', {})['make'] = [dict(r, **{"if": ALL({"room": "fire"}, r['if']) if r.get('if') else {"room": "fire"}}) for r in ring_make] + \
    [R("A fire wants the ring at the fire circle, where the old ashes are.")]

# --- the range and the craft room in year one: say what's there, and let the north field be found
rg = K.room('range')
if 'northfield' not in rg.get('early', ['northfield']): rg['early'].append('northfield')
rg['desc'] = [{"if": NF('yearTwo'), "text": "A mown lane to gray straw bales and an earthen backstop, the bow rack empty. Past it, the north field."}] + rg['desc']
for hh in rg.get('hint', []):
    if isinstance(hh, dict) and hh.get('tag') == 'locks': hh['if'] = ALL(hh['if'], F('yearTwo'))
rg['hint'] = [{"text": x, "if": F('yearTwo')} if (isinstance(x, str) and 'board' in x) else x for x in rg['hint']]
rg['hint'].append({"text": "The lane is empty. Out past the backstop, the north field waits.", "if": NF('yearTwo'), "tag": T})
cr = K.room('craft')
cr['desc'] = [{"if": NF('yearTwo'), "text": "A basket of wool, a rag bag, and empty pegs and racks for work that waits for another year."}] + cr['desc']
for hh in cr.get('hint', []):
    if isinstance(hh, dict) and hh.get('tag') == 'locks': hh['text'] = hh['text'].replace('An empty candle rack and a basket of wool.', 'Empty racks and a basket of wool.')

# --- the skillet cooks the nettles the nettles talk about; the kettle takes water
NET = "A handful wilted in the hot pan with a little salt. Like spinach, only wilder. Cooked, every leaf is food."
K.rules('kitchen', 'skillet', 'use', R(NET, take('nettles'), w='nettles', i=ALL(F('stoveLit'), {"not": SMOKY})),
        R("Cold iron. The stove has to be lit first.", w='nettles'))
K.rules('kitchen', 'kettle', 'use', R("You fill the kettle from the bucket. It sits on the stove and starts, after a while, to talk.", swap('water_bucket', 'bucket'), w='water_bucket', i=ALL(F('stoveLit'), {"not": SMOKY})),
        R("You fill the kettle. Cold stove, cold kettle. It'll wait.", swap('water_bucket', 'bucket'), w='water_bucket'))

# --- the loupe works on the living things you carry, and on more of the living ground
FALL = "You raise the loupe. The world tilts and falls toward you. {Friend} grabs your hand, and you tumble past the edge of seeing..."
for it, room in [('starter', 'micro_starter'), ('milk', 'micro_milk'), ('cold_milk', 'micro_milk'), ('compost_bucket', 'micro_compost')]:
    K.combo('loupe', it, FALL, [{"shrink": room}])
K.rules('land', 'ditchbank', 'use', R(FALL, {"shrink": "micro_soil"}, w='loupe'))
for hid in ('finished', 'agebay'):
    K.rules('compost', hid, 'use', R(FALL, {"shrink": "micro_compost"}, w='loupe'))
ITEMS['loupe']['actions']['use'] = [R("Your own hand through the loupe: plowed ridges, something tiny moving in the furrows. Everything here is alive. Hold it to something living.")]

# --- Green Wood: listening to the stacks is not the knock. The knock is a piece of the old stack in your hand.
for hid in ('seasoned', 'wood_stack'):
    for r in acts('land', hid, 'listen'):
        if 'wood_knock' in json.dumps(r.get('do', '')) and 'set' in json.dumps(r.get('do', '')):
            r['text'] = "Two stacks side by side, yours pale, theirs gray. They keep quiet until they're knocked together. You'd need a piece of theirs in your hand."
            r.pop('do', None)

# --- the cistern: at dawn you hear it by listening or by sitting on. A glance at the water isn't that.
for r in acts('land', 'cistern', 'look'):
    if 'echo_done' in json.dumps(r.get('do', '')):
        r['text'] = "Black water under the lid, very still, and lighter at the edges now. It's near dawn. Whatever is down there, you won't see it. You might hear it."
        r.pop('do', None)

# --- the smoky stove says what's wrong, not what to do about it
retext(K.room('kitchen'), "A cold flue won't pull. A quick little flame by the pipe would warm it: a twist of straw from the bales in the compost yard. Maybe something more than cold, too.",
       "The flue won't pull. Cold air sits in a cold pipe like a cork. Maybe something more than cold, too.")

retext(K.room('kitchen'), "More fuel, more smoke. The flue is cold. Warm the air in it first: a quick little flame, up by the pipe. A twist of straw. The bales are in the compost yard.",
       "More fuel, more smoke. The flue is cold, and a cold flue won't pull. Something quick and bright, up by the pipe, might wake it.")

# --- the story's own set-piece lines (the act-5 notes and the like) still come before these fixes
for rm in K.rooms.values():
    for h in rm.get('hotspots', []):
        for v, rs in (h.get('actions') or {}).items():
            if isinstance(rs, list) and any(isinstance(x, dict) and x.get('tag') == T for x in rs):
                st = [x for x in rs if isinstance(x, dict) and x.get('tag') == 'story' and '"act"' in json.dumps(x.get('if'))]
                if st: rs[:] = st + [x for x in rs if not any(x is y for y in st)]

json.dump(sk, open(os.path.join(C, 'skills.json'), 'w'), indent=2, ensure_ascii=False)
open(os.path.join(C, 'skills.json'), 'a').write('\n')
K.save()
print('r8bugs: ok')
