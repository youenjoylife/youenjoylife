"""Round 13 bug fixes from the round 12 playtests (Odile, Tobias, Wren, Dariusz). Runs last in the chain
(after r12fix); everything new is tagged 'r13bugs'. In-place text fixes are plain substring swaps, so the
script is safe to re-run.

Fire: tinder made by hand anywhere; kindling/wood on the ring answer; the cattail-only message says what's
missing; the thistle nest relights a dead ring; the second coal isn't "in the old cold ring"; no second drill.
Text vs state: padlock keyhole-down; ditch runs to the river; the barn's own goats; the calico curtain; the high
apples; squash and tomatoes in the fall; a four-day stack; the slate's milking; MAKE's ghost line; the lace on
the cabbage; Jeda and Oli in the epilogue; the night-digger is one moss-backed skunk everywhere.
Items and verbs: bucket on Bramble and the coop; the rusty bucket says what it holds; open loft finds a hive box;
duck eggs; subsoil on the sand; squash want steady heat (the cold frame); apples tipped only on purpose; the road
doe is decided by a verb; the coop latches clearly during the coyote warning.
Threads: frost step done at First Frost; the orchard step reads what you saw; the swarm waits longer and a baited
box on the stand works; the smoke behind the hill can be walked to; the barn bar dries by morning.
"""
from chainlib import *

T = 'r13bugs'
K = Kit(T)
cfg = K.cfg
items = K.items['items']


def walk_sub(o, old, new):
    """Replace a substring in every string inside o (lists and dicts), in place. Returns the count."""
    n = 0
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str):
                if old in v and new not in v: o[k] = v.replace(old, new); n += 1
            else: n += walk_sub(v, old, new)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, str):
                if old in v and new not in v: o[i] = v.replace(old, new); n += 1
            else: n += walk_sub(v, old, new)
    return n


def everywhere(old, new, must=True):
    n = walk_sub(cfg, old, new) + walk_sub(K.items, old, new) + sum(walk_sub(r, old, new) for r in K.rooms.values())
    assert n or not must, 'not found: ' + old
    return n


def acts(rid, hid, verb):
    a = K.hs(rid, hid)['actions'].get(verb)
    return a if isinstance(a, list) else [a] if a else []


def ev(eid):
    return next(e for e in cfg['events'] if e['id'] == eid)


# ============================== FIRE ==============================
# Cattail fluff alone: say what's missing (a grass nest around it), not "nothing to burn" while you carry wood.
everywhere("The fluff takes the coal and flashes, and is gone in a breath. There was nothing around it to burn.",
           "The fluff takes the coal and flashes, and is gone in a breath. Down that fine can't hold a flame by itself. "
           "It wants a loose nest of dry grass around it, to catch the flash and keep it long enough for kindling.")

# Kindling and wood on the ring answer, lit or cold (the night vigil's "lay a stick on" still wins while it runs).
NOVIG = {"not": {"count": ["r12_vig", ">", 0]}}
for it, what in (('kindling', 'kindling'), ('dry_wood', 'split wood')):
    K.rules('fire', 'ring', 'use',
            R("The ring is dead under the dirt since the chinook. Wood comes last: first a coal, a tinder nest to take it, then this.",
              i=F('ringKilled'), w=it),
            R(f"You lay {what} on the fire. It catches along one edge, crackles, and settles in to burn.",
              meter(spirit=1), i=ALL(F('fireMade'), NOVIG), w=it),
            R("Cold ash. Wood is the last thing a fire wants, not the first. First a coal from the hand drill, then a "
              "nest of fine dry tinder to take the coal, and then " + what + " to take the flame.",
              i=NF('fireMade'), w=it))

# A tinder bundle by hand, right where the grass and the cattails grow (and Make/Use-gone hands can still do it).
BUNDLE = "You fold the dry grass and bark into a loose nest and tuck the cattail fluff into its heart. A tinder bundle."
K.rules('hills', 'grass', 'use', R(BUNDLE, take('cattail'), give('tinder_bundle'), w='cattail'))
K.rules('hills', 'cattails', 'use', R(BUNDLE, take('dry_grass'), give('tinder_bundle'), skill('cattail'), w='dry_grass'))
K.items['recipes'] = [r for r in K.items['recipes'] if r.get('tag') != T]
K.items['recipes'].append({"tag": T, "name": "Tinder Bundle", "needs": ["dry_grass", "cattail"],
                           "text": BUNDLE, "do": [take(['dry_grass', 'cattail']), give('tinder_bundle')]})

# The thistle nest in the dead ring is the tinder: the drill relights the ring with it.
NEST = ALL(F('echo_fire'), NF('r11_thistle'), NF('tinder_bundle'))
K.rules('fire', 'ring', 'use',
        R("You lift the thistle nest out of the ashes whole and scrape the dirt off the old coals beneath. Hearth board, "
          "spindle, your weight on it. A coal; into the nest; your breath. Fire again, in a ring that knows the wind now.",
          unset('ringKilled'), sset('r11_thistle'), clock(0.25),
          i=ALL(F('ringKilled'), F('echo_fire'), NF('r11_thistle'), {"notHas": "tinder_bundle"}), w='fire_plough'))
# the nest is thistle because thistle is what's seeding now (the cattails in the hills still have fluff)
everywhere("the land's tinder this late in the summer, when the cattail heads have gone to mush",
           "the land's tinder this late in the summer, when the thistles go to seed")

# The second coal isn't "across the clearing in the old cold ring": the ring you lit is the only ring.
everywhere("Across the clearing, in the old cold ring, a coal stirs and glows. Nobody touched it.",
           "At the far edge of the ashes, well apart from your fire, where you never set one, a coal stirs and glows. Nobody touched it.")

# Only one hand drill: once you've unwrapped it, the flat rock stays empty (a drill you set down waits in your pile).
K.hs('fire', 'handdrill')['if'] = ALL({"notHas": "fire_plough"}, {"not": {"skill": "page_fire"}})

# ============================== TEXT vs STATE ==============================
# Padlock: once turned keyhole-down, the key no longer finds it "facing straight up".
TURNED = "You fit the key. A finger's width, and it grates to a stop. The keyhole hangs downward now; a few grains ran out when you turned it, and the rest is packed hard in there, waiting to fall."
TURNED_IF = ALL(F('r12_lockTurned'), NF('r12_lockClear'), NF('unlocked'))
K.rules('gate', 'gate', 'open', R(TURNED, {"inc": "r12_keyTries"}, i=ALL(TURNED_IF, {"has": "key"})))
K.rules('gate', 'gate', 'use', R(TURNED, {"inc": "r12_keyTries"}, i=TURNED_IF, w='key'))
K.rules('gate', 'r12_padlock', 'open', R(TURNED, {"inc": "r12_keyTries"}, i=ALL(TURNED_IF, {"has": "key"})))
K.rules('gate', 'r12_padlock', 'use', R(TURNED, {"inc": "r12_keyTries"}, i=TURNED_IF, w='key'))
K.rules('gate', 'r12_padlock', 'open', R("It's locked. The keyhole hangs downward now, still packed with grit.", i=TURNED_IF), last=False)

# The ditch runs downhill to the river; the river doesn't feed it.
everywhere("Clear and fast, knee deep in the middle. The ditch water starts here.",
           "Clear and fast, knee deep in the middle. Up the bank, through the willows, the ditch spills in: everything the headgate let onto the pasture comes home here.")

# The manure is from this barn's goats.
everywhere("Fresh goat manure, a gift from the neighbor's goats before the quiet came.",
           "Fresh goat manure, forked out of the barn bedding: Juniper and Bramble's contribution.")

# The pantry has a calico curtain, not a painted door.
everywhere("The painted door opens on shelves running into the dark. A pantry.",
           "You sweep the calico curtain aside: shelves running into the dark. A pantry.")
everywhere("Behind a painted door, a smell of cumin and old oats.", "Behind a faded calico curtain, a smell of cumin and old oats.")

# Apples: the high fruit is still there after you pick, so the trunk carving doesn't say "one apple left".
everywhere("One apple left at the very top, for whoever.",
           "Picked as high as the ladder goes. Above that, the treetops still red, for whoever.")

# Squash and tomatoes in the fall and at frost.
K.rules('garden', 'squash', 'look',
        R("Vines going gold and ragged, the leaves collapsing. The squash under them are hard-skinned and dull now, ripe. In before the killing frost.",
          i=ALL({"phase": "Early Fall"}, NF('squashIn'), NF('sk_squashFrost'))))
K.rules('garden', 'beds', 'look',
        R("The tomato vines are black and slumped where the frost found them.", i=ALL(F('tomatoesPlanted'), {"phase": "First Frost"})),
        R("Picked over. The tomato vines are yellowing from the bottom up, a few green fruit left that won't ripen now.",
          i=ALL(F('tomatoesPlanted'), F('tomatoesPicked'), {"phase": "Late Summer"})),
        R("The last tomatoes splitting on yellowing vines, the nights already cold enough to stop them. Pick them before the frost does.",
          i=ALL(F('tomatoesPlanted'), NF('tomatoesPicked'), {"phase": "Early Fall"})))

# A stack a few days old hasn't "grayed in a single summer".
everywhere("Your green stack has grayed at the ends in a single summer, stacked in the wind the way you learned. It is next winter's fire, drying itself.",
           "Your green stack is starting to check and pale at the ends, stacked in the wind the way you learned. Still wet inside, but it is next winter's fire, drying itself.")

# The slate's last tick was fresh on the first evening; the milking step doesn't claim days of nobody.
everywhere("Their udders are full and aching. Somebody milked them every morning. This morning, nobody did.",
           "Their udders are full and aching. Whoever kept the ticks on the slate milked them. Since the last tick, nobody did.")

# MAKE's ghost line fits every way it loosens (you did the work; the becoming was the wind's, the yeast's, time's).
for g in cfg['grip']:
    if g['verb'] == 'make':
        g['ghostText'] = "MAKE goes faint. Your hands did the work, and then the rest was the wind's, or the yeast's, or time's. The becoming wasn't yours to hold."

# The cabbage still shows the lace while the slugs are winning.
K.rules('garden', 'cabbage', 'look',
        R("Still lace: the outer leaves eaten to doilies, fresh silver trails across the soil every morning. Whatever does this comes at night.",
          i=ALL({"pz": "ducks"}, NF('duck_done'), F('duck_lace'))))

# Jeda and Oli: one ending line, whichever way the year went (turned away, then asked to stay, is "came back").
for e in cfg['epilogue']:
    t = e.get('text', '')
    if t.startswith('<b>Jeda and Oli</b> went on') or t.startswith('<b>Jeda and Oli</b> found work'):
        e['if'] = ALL(e['if'], NF('riverasStay')) if 'riverasStay' not in json.dumps(e['if']) else e['if']
    if t.startswith('<b>Jeda and Oli</b> stayed'):
        e['text'] = "<b>Jeda and Oli</b> stayed{when riverasTurned} (the second time they came){/when}. By spring Oli milks faster than you, and Jeda has opinions about the compost."
if 'textSlots' in cfg:
    for k, lst in cfg['textSlots'].items():
        for x in lst:
            s = json.dumps(x.get('if') or {})
            if '"riverasTurned"' in s and 'riverasStay' not in s and '"notFlag": "riverasTurned"' not in s:
                x['if'] = ALL(x['if'], NF('riverasStay'))

# The night-digger is the same creature everywhere: a skunk, or nearly, moss-backed and striped white as frost.
# Seen in the garden, drawn by Amiya, named in the ending: the same words each time.
everywhere("At gray dawn you see it: cat-sized, moss-backed, striped white as frost,",
           "At gray dawn you see it: a skunk, or something that was one once, cat-sized, moss-backed, striped white as frost,")
everywhere("Moss-backed, frost-striped, eyes holding a little light.", "A skunk, or nearly: moss-backed, frost-striped, eyes holding a little light.")
everywhere("The skunk in the garlic at dawn, eating what would have eaten the garden.",
           "The moss-backed skunk in the garlic at dawn, eating what would have eaten the garden.")
everywhere("A skunk at dawn in the garlic, watched, not chased.", "The moss-backed skunk at dawn in the garlic, watched, not chased.")
everywhere("a skunk in the garlic bed under a fat moon, digging.", "a skunk in the garlic bed under a fat moon, moss on its back, digging.")

# ============================== ITEMS and VERBS ==============================
# An empty bucket on Bramble or the coop says what an empty bucket does, not grain or a snare.
K.rules('barn', 'r11_bramsick', 'use',
        R("You hold out the empty bucket. She looks past it, at her own water bucket in the corner, stale and scummed, and shuts her eyes.",
          i=ALL(F('r11_sick'), NF('r11_sickDone')), w='bucket'))
for r in acts('barn', 'r11_bramsick', 'use'):
    if r.get('with') == '*' and (r.get('text') or '').startswith('You hold out a handful of grain.'):
        r['text'] = "You set down what you're holding and bring her a handful of grain from the bin instead. She turns her head from every handful. Some things won't be hurried. She shuts her eyes."
COY = ALL(F('r11_coy'), NF('r11_coyDone'), NF('coopHabit'), NF('coyoteTrap'))
K.rules('barn', 'coop', 'use', R("An empty bucket won't keep anything out. The latch on the coop door would.", i=COY, w='bucket'))
for r in acts('barn', 'coop', 'use'):
    if r.get('with') == '*' and (r.get('text') or '').startswith('You set a snare'):
        r['text'] = "You set it down and twist a snare from the spare wire on the coop wall, at the gap where the trail goes under the fence. Two nights, then three. The trap stays empty. Whatever she is, she's smarter than the trap."

# The coop during the coyote warning: Open (which carries Close) latches it, and says so.
LATCH = [sset(['coopHabit', 'r11_coyDone']), unset('coopOut'),
         ripple("After the coyote, you shut the coop every night.", "coyote")]
K.rules('barn', 'coop', 'open',
        R("You call the hens in, and they come, grumbling, feathers up. You drop the latch and lean on it. Shut, and latched. The gap under the fence can have the night.",
          *LATCH, i=ALL(COY, F('coopOut'))),
        R("Your hand goes to the latch, and stops: feathers at the door, and the trail going under the fence. You don't let them out. You drop the latch, check it, and check it again. Latched.",
          *LATCH, i=COY))
for r in acts('barn', 'coop', 'stay'):  # the hens go in at dusk: the door stands open until you latch it
    if not r.get('if') and 'Lock the door now' in (r.get('text') or ''):
        d = r.setdefault('do', [])
        if {"set": "coopOut"} not in d: d.append({"set": "coopOut"})

# The rusty bucket says what it holds, and a swap says so too (engine: config.vessels).
for iid, nm, holds in (('manure_bucket', 'Rusty Bucket of Manure', 'manure'), ('compost_bucket', 'Rusty Bucket of Compost', 'compost'),
                       ('water_bucket', 'Rusty Bucket of Water', 'water'), ('clay_soil', 'Rusty Bucket of Subsoil', 'subsoil'),
                       ('spring_water', 'Rusty Bucket of Spring Water', 'spring water'), ('pig_manure', 'Rusty Bucket of Pig Bedding', 'pig bedding')):
    items[iid]['name'] = nm
cfg['vessels'] = {"bucket": "", "manure_bucket": "manure", "compost_bucket": "compost", "water_bucket": "water",
                  "clay_soil": "subsoil", "spring_water": "spring water", "pig_manure": "pig bedding"}

# Open on the loft finds the hive boxes too (not only Take).
K.rules('barn', 'loft', 'open',
        R("The chest is empty now. Behind it, the stack of empty hive boxes, frames hung inside, smelling of old wax. You lift one down.",
          give('hive_box'), sset('swarm_box'), i=ALL(F('gotSeparator'), NF('swarm_box'))))
everywhere("Under it, a barred hawk feather on a folded page. You carry the separator down to the dairy.",
           "Under it, a barred hawk feather on a folded page. You carry the separator down to the dairy. (Behind the chest, the hive boxes wait.)",
           must=False)

# Ducks: the eggs they describe are the eggs you get.
K.item('duck_eggs', {"name": "Duck Eggs", "look": "Four eggs from the reeds, a little larger than a hen's. Rich yolks; better for baking.",
                     "glyph": dict(items['eggs']['glyph']),
                     "actions": {"eat": [{"if": {"all": [{"room": "kitchen"}, {"flag": "stoveLit"}]}, "text": "Duck eggs in the hot pan, yolks like small suns. Rich.",
                                          "do": [take('duck_eggs'), meter(food=1)]},
                                         {"text": "Raw? Cook them first. The stove's in the kitchen."}]}})
K.rules('land', 'ducks', 'take',
        R("Four eggs in the reeds, a little larger than a hen's. More fat and protein; better for baking. Collect early, or they hide them.",
          sset('duckEggs'), give('duck_eggs'), i=ALL(NF('duckEggs'), {"notHas": "duck_eggs"}, {"not": {"pz": "ducks"}})),
        R("Four more in the reeds. You already have a handful of duck eggs; these can wait.", sset('duckEggs'),
          i=ALL(NF('duckEggs'), {"has": "duck_eggs"}, {"not": {"pz": "ducks"}})))

# Subsoil is never tipped out by accident (engine: pour skips it); on the sand pile it says where the mix happens.
K.rules('build', 'sand', 'use', R("Not on the sand pile. The clay and the sand meet on the mixing tarp, a little water, then your feet.", w='clay_soil'))

# Squash that want heat: the stove, sill and oven say why not, and point at steady, sun-trapped heat.
everywhere("You take the sound ones back down. They want heat before they want the cellar.",
           "You take the sound ones back down. They want heat before they want the cellar: steady heat, day and night, the way glass traps the sun.")
SQ = "Not here. The stove's heat comes and goes with the fire, and the sill's sun is gone by afternoon. Squash cure in steady heat, day after day, like the air under the old window on the cold frame."
K.rules('kitchen', 'stove', 'use', R(SQ, w='squash'))
K.rules('kitchen', 'sill', 'use', R(SQ, w='squash'))
K.rules('kitchen', 'oven', 'use', R("An oven would cook them, not cure them. " + SQ.split('. ', 1)[1], w='squash'))

# Apples you carry: letting go of the basket isn't the share. The bear comes only to fruit tipped on the ground on purpose.
ap = items['apples']['actions']['release']
ap.insert(0, {"tag": T, "if": ALL({"room": "orchard"}, NF('r9_shared'), ANY(F('gotBerries'), F('gotApples'))),
              "text": "You keep the basket, and leave the rest where it hangs instead. A waxwing drops onto the high branch before you've turned away.",
              "do": [sset('r9_shared'), ripple("You left a share of the fruit for whoever else was waiting for it.", "orchardShare")]})
for r in ap:
    if r.get('tag') == 'r9depth' and (r.get('text') or '').startswith('You tip a double handful out onto the grass'):
        r['if'] = ALL(r['if'], {"room": "orchard"}, F('r9_shared'), {"flag": "__never"})
ap.append({"tag": T, "text": "You think better of it. These are the keepers, for the cellar. If there's a share to leave, it's the fruit still on the trees."})

# The road doe: decided by a verb, whichever verbs you still hold; and if you let her be, the land says so.
DEER = ALL(F('r10_roadDeer'), NF('roadDeerUsed'), NF('r10_deerLeft'), NF('r10_deerBuried'))
KNOW = F('emmaRoadkill')  # r13 merge: Emma's roadkill talk; the butchery (butcheryTaught) is parked since r12audit
K.rules('gate', 'r10_roaddeer', 'ask',
        R("You ask what she can still give, and your hands know the answer. You work quickly in the cool of the morning, the way Emma said, and take her home in pieces wrapped in sacking. Nothing wasted. It's a strange thing, to be grateful to a road.",
          meter(food=2), sset('roadDeerUsed'), ripple("You took what the deer by the road could give.", "road"), i=ALL(DEER, KNOW)))
K.rules('gate', 'r10_roaddeer', 'look',
        R("A young doe, this spring's, on her side on the gravel. Not a mark on her but the one. The crows in the cottonwoods are very patient. "
          "<span class=\"dim\">It's yours to decide: use what she gives, bury her, or leave her to the crows.</span>", i=DEER))
e = ev('roadsideDeer')
if {"mark": "r13_deerAt"} not in e['do']: e['do'].append({"mark": "r13_deerAt"})
g = ev('r10_deerGone')
g['if'] = ALL(DEER, {"act": 5}, ANY({"elapsed": ["r13_deerAt", 2]}, {"not": {"marked": "r13_deerAt"}}))
g['text'] = "Down on Gate Road, the doe is gone. Nobody decided, so the crows and the coyotes did."
g['do'] = [sset('r10_deerLeft'), ripple("You let the crows and the coyotes decide about the deer by the road.", "road")]

# ============================== THREADS ==============================
steps = cfg['quests'][0]['steps']
for st in steps:
    if st['t'] == "The air smells of a frost that hasn't come yet.":
        st['show'] = ALL(st['show'], {"before": "First Frost"})  # once the frost has come, the step steps aside (done stays a deed)
    if st['t'].startswith("The first freeze will come at night"):
        st['show'] = ANY({"phase": "Early Fall"}, ALL(F('deepOpen'), {"phase": "Late Summer"}), F('winterFireLaid'))
    if st['t'].startswith('"The winter we picked the old trees bare'):
        st['t'] = ('{unless orchardWatched}"The winter we picked the old trees bare, the waxwings never came."{/unless}'
                   '{when orchardWatched}The waxwings came while you sat under the trees. What you leave on the branches is what they get.{/when}')
        st['done'] = ANY(st['done'], F('applesFed'), F('applesStripped'))

# The swarm: a little more time before it lifts, and the old stand works as bait (a box of old wax, lid off, on the stand).
gox = ev('r9_swarmGo')
gox['if'] = ALL({"flag": "r9_swarmHang"}, NF('swarm_boxed'), NF('r9_swarmGone'), NF('r13_bait'), {"stepsSince": ["r9_swarmAt", ">=", 14]})
BAIT = [take('hive_box'), sset('r13_bait'), {"markStep": "r13_baitAt"}]
K.rules('garden', 'hivestand', 'use',
        R("You set the empty box on the stand, lid off, frames hung inside, door to the morning, and step back. The old wax smell drifts off on the warm air, toward the orchard. Scouts look for exactly this: a dry, dark box that smells like bees once lived there. Now it's theirs to find.",
          *BAIT, i=ALL(F('r9_swarmHang'), NF('swarm_boxed'), NF('r9_swarmGone')), w='hive_box'),
        R("A good home, but the orchard's gone quiet: the swarm has left. You set the box on the stand anyway, lid off, the old wax smell drifting. Swarms go looking all summer.",
          *BAIT, i=ALL(F('r9_swarmGone'), NF('swarm_boxed')), w='hive_box'))
# the stand shows itself once there are bees to think about (the swarm's own look sends you to it)
K.hs('garden', 'hivestand')['if'] = ANY(F('r9_swarmHang'), F('swarm_boxed'), F('swarm_hived'), F('r13_bait'), F('r9_swarmGone'))
K.rules('garden', 'hivestand', 'look',
        R("The empty box on the stand, lid off. A bee lands on the rim, walks in, walks out, and flies off fast toward the orchard.",
          i=ALL(F('r13_bait'), NF('swarm_boxed'))))
K.event({"id": "r13_baitTaken", "if": ALL(F('r13_bait'), F('r9_swarmHang'), NF('swarm_boxed'), NF('r9_swarmGone'),
                                          {"stepsSince": ["r13_baitAt", ">=", 4]}, {"stepsSince": ["r9_swarmAt", ">=", 2]}),
         "text": "From the garden, a roar like rain coming. The swarm comes over the beds in a slow brown coil, finds the box on the stand, and pours into it, the hum dropping and dropping until it's one low note. By dusk they're fanning at the door. They chose it. You only set it out.",
         "do": [sset(['swarm_boxed', 'swarm_moved', 'swarm_hived']), {"evo": 3}, meter(spirit=2, food=1),
                ripple("You set an empty hive on the old stand, and the swarm chose it.", "swarm")]})

# The smoke behind the second hill: Go walks you to it, the way the look promised.
sm = K.hs('hills', 'r10_smoke')
sm['actions']['goto'] = [dict(r, tag=T) for r in acts('hills', 'r10_smoke', 'take')]
sm['_verbs_' + T] = ['goto']

# The barn bar: the evening damp swells it; by morning it has dried and lifts.
everywhere("The bar won't lift: it's swollen into its brackets.", "The bar won't lift: the evening damp has swollen it into its brackets.")
everywhere("The bar is swollen tight into its brackets. It isn't coming out tonight.",
           "The bar is swollen tight into its brackets with the evening damp. It isn't coming out until the wood dries.")
K.event({"id": "r13_barDry", "room": "land", "if": ALL(F('dawnDone'), F('r12_sawBarn'), NF('r13_barDry')),
         "text": "In the morning sun the barn bar has dried and shrunk in its brackets. One knock of your palm and it lifts out. The barn is open.",
         "do": [sset('r13_barDry')]})

# ============================== SMALLER ONES THEY HIT ==============================
# The cellar shape: staying again says the missing piece is a way of looking, not more staying (Odile: identical text x4).
K.rules('cellar', 'r9_shape', 'stay',
        R("You stay with it again. Nothing changes, because you haven't: your eyes are still bracing, the way they did the first time. "
          "Staying isn't the part that's missing now. What's missing is a way of looking, and it may not be in your hands yet.",
          i=F('r9_shapeFaced')))
# Jeda and Oli come back to the gate path where you can see them, not announced in the kitchen (Odile).
jr = ev('jedaReturns')
for c in jr['if']['all']:
    if isinstance(c, dict) and 'room' in c: c['room'] = ['land', 'gate']
# The notched stake points down the draw at the salt lick, where the deer puzzle is (Wren: "a broken puzzle").
for r in acts('hills', 'r11_stake', 'stay'):
    if (r.get('text') or '').startswith('You stand by the stake as the light goes.') and 'salt lick' not in r['text']:
        r['text'] += " They pass the stake without stopping and go on down, toward the salt lick on the land. Whatever the notches say, they say it there."

K.save()
