"""Round 15, builder "clear": every moment a careful player is confused, misled or punished (round 14 playtests).
Runs after r14wonder (r14key stays last); everything new is tagged 'r15clear'. In-place edits to other scripts'
rules are checked substring swaps or condition edits, rebuilt from scratch each chain run, so this is safe to re-run.

1. The farm's loop is readable: the chalk circle on the pig pen lights up arrow by arrow, the season line names the
   next missing link (and says "or just a few more days" when the season would turn anyway), and the garden gives a
   first picking in summer, so the loop can close in High Summer at all.
2. The coop snare is a clearly worded choice; an empty hand, a bucket or water at the coop never sets it.
3. The First Frost recap only says what happened: the woodpile burns only if it burned, a flue fixed late draws,
   a full cellar is full, apples sit "away from the potatoes" only when the potatoes are there, garlic is under
   straw because you put it there.
4. Storage and verbs: apples go on any sensible cellar spot; straw goes on the beds; Make at the bread box makes
   dough; the cob oven says how it is fired; a second pail of milk goes in the cooler beside the first, and milk
   warns before it sours; cheese, vinegar and chiles leave year one's goals (their press and crocks are year two).
5. Inventory (engine): full hands put things on the pile instead of losing them; the slot limit is taught early;
   kept tools can always be set down; Green Wood recovers.
6. Tomatoes: hardening ends with "when the nights stop freezing", the first cold try is a warning, not a death,
   and the last tomatoes can be picked with Ask.
7. Compost: the hot bay says when it needs turning before it sours, and the layering rhythm finishes a second pile too.
8. Small: no doubled periods after quotes (engine), Jeda's wagon only if they left, visitor choices spelled out,
   swarm slack while you carry the hive box, the matchbox, the open coop, Bigu's nudges say where she is,
   the bare hollows warn once before a repeated mark wipes the sentence, Bramble's recovery doesn't blame.
"""
import copy, json, re
from chainlib import *

T = 'r15clear'
K = Kit(T)
cfg = K.cfg
items = K.items['items']


def walk_sub(o, old, new):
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


def untagged(rule):
    r = copy.deepcopy(rule); r.pop('tag', None); return r


def swap_cond(c, old, new):
    if c == old: return new
    if isinstance(c, dict): return {k: swap_cond(v, old, new) for k, v in c.items()}
    if isinstance(c, list): return [swap_cond(x, old, new) for x in c]
    return c


def all_rules():
    """every rule dict (has 'do' or 'text') anywhere in rooms, items and events"""
    def walk(o):
        if isinstance(o, dict):
            yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    for r in K.rooms.values(): yield from walk(r['hotspots'])
    yield from walk(K.items)
    yield from walk(cfg['events'])


def insert_before(rid, hid, verb, idx, rule):
    lst = K.hs(rid, hid)['actions'][verb]
    lst.insert(idx, dict(rule, tag=T))


slots = cfg['textSlots']

# ====================================================================== 1. THE FARM'S LOOP, READABLE
HARV = ANY(F('tomatoesPicked'), F('dugPotatoes'), F('gotCabbage'), F('squashIn'), F('r15_firstPick'))
lc = ev('r12_loopCue')
old_h = ANY(F('tomatoesPicked'), F('dugPotatoes'), F('gotCabbage'), F('squashIn'))
assert old_h in lc['if']['all'][0]['all'], lc['if']
lc['if'] = swap_cond(lc['if'], old_h, HARV)
MILK = {"skill": "milking"}
LINKS = [  # (done, chalk name, the next step in plain words)
    (MILK, "GOAT", "milk from the goats (GOAT)"),
    (F('bedsAmended'), "PILE to GARDEN", "finished compost spread on the garden beds (PILE to GARDEN)"),
    (HARV, "GARDEN to KITCHEN", "something picked from the beds for the kitchen (GARDEN to KITCHEN)"),
    (F('pigsFed'), "KITCHEN to PIGS", "scraps, whey or windfalls in the pigs' trough (KITCHEN to PIGS)"),
    (F('pigManureIn'), "PIGS to PILE", "a bucket of the pigs' bedding on the compost (PIGS to PILE)"),
]
ALLDONE = ALL(*[d for d, _, _ in LINKS])
nxt = []
for i, (done, name, words) in enumerate(LINKS):
    nxt.append({"tag": T, "if": ALL(*[d for d, _, _ in LINKS[:i]], {"not": done}, NF('loopClosed')), "text": words})
nxt.append({"tag": T, "if": ALL(ALLDONE, NF('loopClosed')),
            "text": "an afternoon in the compost yard, watching it all go round (Listen, then Stay, by the last forkful)"})
slots['r15_loopNext'] = nxt
chalk = []
for done, name, words in LINKS:
    chalk.append({"tag": T, "if": done, "text": f"{name}: bright."})
    chalk.append({"tag": T, "if": {"not": done}, "text": f"{name}: faint."})
chalk.append({"tag": T, "if": ALL(ALLDONE, NF('loopClosed')),
              "text": "Every arrow is bright now. In the middle of the circle, in smaller chalk: GO AND WATCH IT TURN. (The compost yard.)"})
chalk.append({"tag": T, "if": F('loopClosed'),
              "text": "The whole circle is bright, and the middle is rubbed to a smudge, as if a thumb went round it once."})
slots['r15_chalk'] = chalk
cfg['gateWords']['loopClosed'] = "the farm's loop (next: {slot:r15_loopNext})"
cfg['gateWords']['orDays'] = "or just a few more days: the season turns without it"
CHALK_LOOK = ("A board on the pen gate, chalked with a circle of arrows: GOAT, PILE, GARDEN, KITCHEN, PIGS, and back to PILE. "
              "Someone has gone over some of the arrows again in fresh chalk, thick and white, as each one was walked this year. {slot:r15_chalk}")
K.hotspot('barn', {"id": "r15_chalk", "name": "Chalk Circle on the Pen Gate", "rect": [1190, 720, 220, 60], "if": {"act": 2},
                   "art": [{"rect": [1200, 728, 200, 46], "fill": "#3a3a34", "r": 3},
                           {"path": "M1240 751 a60 16 0 1 0 120 0 a60 16 0 1 0 -120 0", "stroke": "#e8e4d8", "width": 3}],
                   "actions": {
                       "look": [R(CHALK_LOOK)],
                       "ask": [R(CHALK_LOOK)],
                       "listen": [R("Chalk dust, and the pigs breathing. " + "{slot:r15_chalk}")],
                       "stay": [R("You stand at the pen gate and trace the circle with your eyes. {slot:r15_chalk} Everything that leaves the barn comes back to it, one arrow at a time.")],
                       "soften": [R("You stop seeing chores. You see a circle, and yourself walking it. {slot:r15_chalk}")]}})
# the pig pen's own look points at the board
for r in acts('barn', 'pigs', 'look'):
    if 'GOAT → PILE → GARDEN → KITCHEN → PIGS → PILE. Under it, a line in chalk.' in r.get('text', ''):
        r['text'] = r['text'].replace('Under it, a line in chalk.', 'Some arrows are chalked over fresh, some faint. Under it, a line in chalk.')
# GARDEN to KITCHEN in summer: the first picking (nothing else in the beds is ready before Late Summer)
PICK = ("You pick the first of the summer: chard leaves as big as your hand, a fistful of beans, a few green onions. "
        "They go to the kitchen, and the outer leaves and trimmings go in the scrap pail for the pigs. Garden to kitchen to pigs.")
PICK_OK = ALL({"phaseIs": ["Early Summer", "High Summer"]}, F('bedsAmended'), NF('r15_firstPick'), NF('r10_hailNow'))
PICK_THIN = ALL({"phaseIs": ["Early Summer", "High Summer"]}, NF('bedsAmended'), NF('r15_firstPick'), NF('r10_hailNow'), NF('hardening'))
for verb in ('take', 'ask'):
    K.rules('garden', 'beds', verb,
            R(PICK, sset('r15_firstPick'), give('scraps'), meter(food=1), i=PICK_OK),
            R("A few chard leaves, thin and pale. The beds are hungry: finished compost would feed them, and then there'd be something worth picking.", i=PICK_THIN))
# an honest gate everywhere: "the season is waiting on" now reads its own "any" (engine: gateLeft, config.gateWords.orDays)

# ====================================================================== 2. THE COOP SNARE IS A CHOICE
COY = ALL(F('r11_coy'), NF('r11_coyDone'), NF('coopHabit'), NF('coyoteTrap'))
COY_EARLY = ALL(COY, NF('r11_coyDusk'))
LATCH = R("You call the hens in and drop the latch, and check it, and latch it again. A habit, then: shut every night, from now on.",
          sset('coopHabit'), ripple("After the coyote, you shut the coop every night.", "coyote"), sset('r11_coyDone'))
SNARE = R("You twist a snare from the spare wire on the coop wall and set it at the gap where the trail goes under the fence. Two nights, then three. The trap stays empty. Whatever she is, she's smarter than the trap.",
          sset('coyoteTrap'), ripple("You set a trap for the coyote. It stayed empty.", "coyote"), sset('r11_coyDone'), {"grasp": "take"})
WAIT = R("You leave it for now. The feathers stay where they are, and so does the trail under the fence. At dusk she'll come along it again; you could be sitting there.")
COY_CHOICE = {"choice": {"prompt": "Feathers at the coop door, and a trail going under the fence. Something is taking your hens. What do you do about her?", "always": True,
                         "options": [{"text": "Latch the coop every night from now on.", "then": [LATCH]},
                                     {"text": "Twist a snare from the spare wire and set it at the gap.", "then": [SNARE]},
                                     {"text": "Nothing yet. Come back at dusk and watch.", "then": [WAIT]}]}}
n_snare = 0
for hid in ('coop', 'r11_feathers'):
    for verb in ('take', 'use', 'make'):
        for r in acts('barn', hid, verb):
            if 'snare' in r.get('text', '') and r.get('if') == COY_EARLY:
                r['text'] = "The feathers, the trail under the fence. You stand there with your hands half-decided."
                r['do'] = [COY_CHOICE]
                n_snare += 1
assert n_snare >= 5, n_snare
for w in ('bucket', 'water_bucket', 'spring_water', 'pail', 'milk', 'manure_bucket', 'compost_bucket', 'clay_soil', 'pig_manure'):
    K.rules('barn', 'coop', 'use', R("You set it down by the coop door a moment. It won't keep anything out; the latch on the door would. (Or sit at dusk and see who comes.)", w=w, i=COY))
# water for the brooding hen comes first of all (prepended last): a bucket at the coop is for her dish, never a trap
for w in ('spring_water', 'water_bucket'):
    src = next(r for r in acts('barn', 'coop', 'use') if r.get('with') == w and 'r9_henWater' in json.dumps(r.get('do')) and r.get('tag') != K.tag)
    K.rules('barn', 'coop', 'use', untagged(src))
# open, said plainly: the coop door lets the hens out, and they stay out till someone shuts them in
for r in acts('barn', 'coop', 'open'):
    if r.get('text') == "The hens file out like a committee after a long meeting.":
        r['text'] = "The hens file out like a committee after a long meeting. The coop door stands open behind them; they're out until someone shuts them in at dusk."

# ====================================================================== 3. THE RECAP SAYS ONLY WHAT HAPPENED
# the woodpile burns in the ring only if it burned (ringKilled is cleared again when the ring is relit)
for r in acts('fire', 'r9_grass', 'stay'):
    if 'woodpile takes it' in r.get('text', '') and sset('r15_pileBurned') not in r.get('do', []): r['do'].append(sset('r15_pileBurned'))
gb = ev('r9_grassburn'); gb.setdefault('do', [])
if sset('r15_pileBurned') not in gb['do']: gb['do'].append(sset('r15_pileBurned'))
for x in slots['arc_ring']:
    if x.get('text', '').startswith('A warm wind, a line of sparks, and half a woodpile'): x['if'] = ANY(F('r15_pileBurned'), F('sk_woodBurned'))
# the flue: laying the winter fire under a cold flue says it won't draw yet; fixing it after the frost warms the house after all
FLUECOLD = ANY(ALL(F('smoke_wait'), NF('smoke_flown'), NF('smoke_fixed')), ALL(F('smoke_flown'), NF('smoke_fixed')),
               ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_flown')))
DRAFT = "and feel the draft start to pull at your fingers"
NODRAFT = ("and wait for the draft to pull at your fingers. It doesn't: the pipe stays cold and still. "
           "The flue won't draw until it's warmed (a flare of tinder held up inside the firebox, by the flue)")
st = K.hs('kitchen', 'stove')
for verb, lst in st['actions'].items():
    if not isinstance(lst, list): continue
    for i in range(len(lst) - 1, -1, -1):
        r = lst[i]
        if isinstance(r, dict) and DRAFT in r.get('text', '') and r.get('tag') != T:
            c = untagged(r); c['text'] = c['text'].replace(DRAFT, NODRAFT); c['if'] = ALL(r.get('if') or {}, FLUECOLD); c['tag'] = T
            lst.insert(i, c)
LATE = {"rules": [{"if": F('sk_fireCold'), "text": "Late, but it draws now: the winter fire catches from one coal, and by morning the house is warm.",
                   "do": [{"unset": ["sk_fireCold", "houseCold"]}, sset('sk_fireWarm'), sset('houseWarm'), {"unripple": "On the first cold night the flue never drew, and the house was cold."}, ripple("After the frost, you warmed the flue, and the house drew after all.", "fire")]}]}
nfix = 0
for r in all_rules():
    d = r.get('do')
    if isinstance(d, list) and any(isinstance(x, dict) and x.get('set') in ('smoke_fixed', ['smoke_fixed']) or (isinstance(x, dict) and isinstance(x.get('set'), list) and 'smoke_fixed' in x['set']) for x in d):
        if LATE not in d: d.append(copy.deepcopy(LATE)); nfix += 1
assert nfix >= 10, nfix
# a full cellar is full: the harvest put by counts, and so do squash on the shelf
tally = ev('sk_tally')
for d in tally['do']:
    if isinstance(d, dict) and isinstance(d.get('rules'), list):
        for r in d['rules']:
            if r.get('if') == {"count": ["sk_stores", ">=", 4]}: r['if'] = ANY({"count": ["sk_stores", ">=", 4]}, F('harvestHome'))
if not any(isinstance(d, dict) and d.get('rules') == [{"if": F('st_squash'), "do": [{"inc": "sk_stores"}]}] for d in tally['do']):
    tally['do'].insert(5, {"rules": [{"if": F('st_squash'), "do": [{"inc": "sk_stores"}]}]})
# apples sit "away from the potatoes" only when the potatoes are down there
hh = ev('r14_harvestHome')
hh['text'] = hh['text'].replace("{when st_apples}Apples one layer deep, away from the potatoes. {/when}",
                                "{when st_apples}Apples one layer deep, not touching. {/when}{when st_apples,st_potatoes}The apples well away from the potatoes. {/when}")
assert '{when st_apples,st_potatoes}' in hh['text']
# garlic sleeps under straw because you tuck it in: planting it lays the straw over, and the beds take straw
for r in acts('garden', 'garlicbed', 'use'):
    if r.get('with') == 'garlic' and 'Next summer is in the ground.' in r.get('text', '') and 'blanket of straw' not in r['text']:
        r['text'] = r['text'].replace('Next summer is in the ground.', 'Next summer is in the ground. You pull a blanket of straw over the bed against the freeze.')
        r['do'].append(sset('r15_strawed'))
for sl in ('stakes_through', 'stakes_stay'):
    lst = slots.get(sl, [])
    for x in list(lst):
        if x.get('text') == "Garlic asleep under straw, in beds you fed before you planted them." and x.get('tag') != T:
            if 'r15_strawed' not in json.dumps(x.get('if')): x['if'] = ALL(x.get('if') or {}, F('r15_strawed'))
            orig = x['if']['all'][0]
            lst.insert(lst.index(x) + 1, {"tag": T, "if": ALL(orig, NF('r15_strawed')), "text": "Garlic asleep in the cold ground, in beds you fed before you planted them."})
STRAW_BEDS = ("You shake the straw out over the beds, a loose gold blanket, thick enough to keep the frost out of the top of the soil and the rain from washing it bare. "
              "They've done their year. Now they rest.")
for hid in ('beds', 'garlicbed'):
    K.rules('garden', hid, 'use', R(STRAW_BEDS, take('straw'), sset('r15_strawed'), w='straw', i=ALL({"phase": "Early Fall"}, NF('r15_strawed'))),
            R("They have their blanket already.", w='straw', i=F('r15_strawed')))
K.rules('garden', 'beds', 'ask', R("You ask the beds what they need. Nothing now: they have their blanket of straw, and they're resting.", i=ALL({"phase": "Early Fall"}, F('r15_strawed'))))

# ====================================================================== 4. STORAGE AND VERBS
# apples: any sensible cellar spot takes them
APPLE_DO = [take('apples'), sset('st_apples'), meter(food=1), skill('orchard')]
for hid, t in (('shelves', "Apples on the shelves, one layer deep, not touching. Keepers."),
               ('bins', "Not in with the potatoes: they gas each other. You set the apples in the far bin by the steps, one layer deep, not touching. Keepers."),
               ('hooks', "You hang the apples from the beam hooks in a net bag, one layer to a bag, away from everything. Keepers."),
               ('oldjars', "Not in the jars: apples keep whole. You clear the shelf beside them and lay the apples out one layer deep, not touching. Keepers.")):
    K.rules('cellar', hid, 'use', R(t, *copy.deepcopy(APPLE_DO), w='apples', i=NF('st_apples')))
for r in acts('cellar', 'limeshelf', 'use'):
    if r.get('with') == 'apples' and r.get('text') == "Apples one layer deep, not touching, away from the potatoes. Keepers.":
        K.rules('cellar', 'limeshelf', 'use', R("Apples one layer deep, not touching. Keepers.", *copy.deepcopy(r['do']), w='apples', i=NF('st_potatoes')))
# bread: Make at the bread box (or "make bread") makes dough the way the long table does
for r in acts('kitchen', 'table', 'make'):
    K.rules('kitchen', 'breadbox', 'make', untagged(r), last=True)
K.rules('kitchen', 'breadbox', 'make', R("Bread starts at the long table: the starter, flour from the bin, and your hands."), last=True)
# the cob oven says how it's fired, and what dry wood alone does
everywhere("Out back, a domed cob oven. Fire it with dry wood until the dome is hot through.",
           "Out back, a domed cob oven. It's fired with embers carried out from the stove in the ember pot, and an armload of dry wood fed in for hours, until the dome is hot through. Then your hand tells you when it's ready.")
OVEN_HOW = "The oven's cold. It wants a fire to catch from: embers carried out from the stove in the ember pot, and an armload of dry wood, together."
K.rules('kitchen', 'oven', 'use', R("Dry wood, yes, but it wants a fire to catch from: embers from the stove, carried out in the ember pot. Bring both.", w='dry_wood', i=NF('ovenHot')),
        R(OVEN_HOW, i=NF('ovenHot')), R(OVEN_HOW + " Then the dough.", w='dough', i=NF('ovenHot')), R(OVEN_HOW, w='starter', i=ALL(NF('ovenHot'), F('starter_warm'))))
K.rules('kitchen', 'oven', 'make', R(OVEN_HOW, i=NF('ovenHot')))
K.rules('kitchen', 'oven', 'ask', R("You ask the oven what it wants. " + OVEN_HOW + " Once it's hot, ask again, and your hand will tell you.", i=NF('ovenHot')))
# milk: a second pail goes in beside the first, and warm milk warns a day before it turns
COOL2 = R("The cooler's trough is long enough for two. You strain the new milk into a second crock and set it in the running cold beside the first. Chilled within the hour.",
          swap('milk', 'pail'), sset('milkChilling'), {"mark": "chillStart"}, skill('milking'), w='milk', i=ALL(F('milkChilling'), {"not": {"elapsed": ["milkedAt", 2]}}))
K.rules('dairy', 'cooler', 'use', COOL2)
cfg['spoil'] = [s for s in cfg.get('spoil', []) if s.get('tag') != T]
cfg['spoil'].insert(0, {"tag": T, "item": "milk", "if": ALL({"elapsed": ["milkedAt", 1]}, {"not": {"elapsed": ["milkedAt", 2]}}, {"not": {"notElapsed": ["r15_milkWarnAt", 1]}}),
                        "text": "<span class=\"calling\">The milk in your pail is still warm from the goat, and it's been most of a day. It wants the cold soon: the stone cooler in the dairy, today, or it turns.</span>",
                        "do": [mark('r15_milkWarnAt')]})
# cheese, vinegar and chiles are year-two crafts (their press and crocks wait for year two): year one doesn't ask for them
raw = next(q for q in cfg['quests'] if q.get('title') == 'IV. Raw and Wild')
for s in raw['steps']:
    if s['t'] in ("Press a raw-milk cheese and age it", "Start house vinegar from scraps", "Ferment a crock of chiles"): s['show'] = F('yearTwo')
raw['done'] = ALL(F('st_kraut'), ANY(NF('yearTwo'), F('st_cheese')))
dairy = K.room('dairy')
if 'A churn, a cheese press, crocks.' in dairy.get('first', ''):
    dairy['first'] = dairy['first'].replace('A churn, a cheese press, crocks.', 'A churn, crocks, and a bare place on the flagstones where something heavy used to stand.')
K.item_rules('cheese_milk', 'look', R("Milk brought up slowly in the kettle's water, to 88 to 90°F. Warm as the inside of a goat, a little less. There's no cheese press on the place this year; warm milk is for drinking, or for the pigs.", i=NF('yearTwo')))
K.item_rules('cheese_milk', 'eat', R("You drink it warm, standing up, the way you'd drink it from the pail. It tastes of the hill.", take('cheese_milk'), meter(food=1, spirit=1)))
K.rules('barn', 'pigs', 'use', R("Warm milk in the trough. Turnip and Fig think it's the best thing that ever happened.", take('cheese_milk'), sset('pigsFed'), w='cheese_milk'))

# ====================================================================== 5. INVENTORY (engine: give() piles, keep items set down)
# Green Wood recovers: split quarters that went nowhere can be split again, and green rounds on the rails say split them first
LOSTQ = ALL(F('wood_split'), NF('wood_stacked'), {"lost": "wood_quarters"}, NF('r11_woodOnOld'))
SPLIT_AGAIN = R("You stand another round on the chopping block and bring the old maul down. It splits with a wet crack, pale inside. Quarters again, sticky and heavy: the last ones went somewhere, but there's plenty of green wood.",
                take('wet_wood'), give('wood_quarters'), sset('wood_seen'), {"clock": 0.5})
for verb in ('make', 'take', 'ask', 'use'):
    K.rules('land', 'fresh', verb, dict(SPLIT_AGAIN, **{"if": LOSTQ}))
K.rules('land', 'r11_rails', 'use', R("Whole rounds dry slowly, from the ends only. Split them first: the maul, on the rounds by the chopping block. Then the quarters go on the rails.", w='wet_wood', i=NF('wood_stacked')))
# letting go: when Take leaves, the line says Release sets a thing down; Bramble's recovery teaches instead of blaming
for g in cfg['grip']:
    if g['verb'] == 'take' and '(Ask carries Take now' in g.get('heirText', '') and 'Release sets' not in g['heirText']:
        g['heirText'] = g['heirText'].replace("Ask it.)", "Ask it. To set something down, Release it: it waits in a pile where you are.)")
sw = ev('r11_sickWell')
sw['text'] = sw['text'].replace("Her water bucket still wears its skin of chaff; fresh water and somebody sitting nearby might have brought her round sooner.",
                                "Goats come round faster with clean water and somebody sitting nearby; she came round anyway, in her own time.")

# ====================================================================== 6. TOMATOES
he = ev('r8_hardened')
he['text'] = he['text'].replace("They're ready for the beds.",
                                "They're hardened. Ready for the beds as soon as the nights stop freezing: up here, not until the season turns. (Soil at dawn tells you; the thermometer knows.)")
everywhere("Sturdy, dark-leaved, used to wind. Ready for the beds after frost.", "Sturdy, dark-leaved, used to wind. Ready for the beds once the frosts are done: not before Early Summer, up here.")
COLD_TRY = ("You kneel with the first pot. The soil is cold under your fingers, and there's still snow on the north faces of the hills. "
            "One frosty night and they'd be black by morning. They wait in their pots a while longer, until the season turns.")
EARLY = ALL({"before": "Early Summer"}, NF('tomatoesPlanted'))
K.rules('garden', 'beds', 'use', R(COLD_TRY, sset('cc_frostOnce'), w='hardened', i=ALL(EARLY, NF('cc_frostOnce'), NF('cc_dawnCold'))))
K.rules('garden', 'beds', 'make', R(COLD_TRY, sset('cc_frostOnce'), i=ALL(EARLY, ANY({"has": "hardened"}, ALL(F('hardening'), {"elapsed": ["hardenStart", 2]})))))
for r in acts('garden', 'beds', 'use'):  # if they're ever lost to frost, the pots go with them
    if {"die": "frost_tomatoes"} in (r.get('do') or []) and take('hardened') not in r['do']: r['do'].insert(0, take('hardened'))
# the last tomatoes: Ask picks them once Take has gone (the ask rules came first and only talked about straw)
picks = [r for r in acts('garden', 'beds', 'take') if r.get('if') and sset('tomatoesPicked') in (r.get('do') or [])]
assert len(picks) >= 3, picks
for r in reversed(picks):  # prepending one by one, so go backwards to keep their order
    K.rules('garden', 'beds', 'ask', dict(untagged(r), text="You ask the vines, and they give: " + r['text'][0].lower() + r['text'][1:]))

# ====================================================================== 7. COMPOST
HOT = ALL(F('hotPile'), NF('hotDone'), NF('pileDry'))
SOUR = "Rotten eggs, even from here: it's sat too long without a turn and gone anaerobic. Turn it now."
K.rules('compost', 'hotbay', 'look', R(SOUR, sset('anaerobic'), i=ALL(HOT, {"elapsed": ["lastTurn", 8]})),
        R("Still steaming, but the middle has slumped and the smell is turning sweetish-sour. It's been most of a week since the fork: it wants turning soon, every 5 to 7 days while it's hot.",
          i=ALL(HOT, {"elapsed": ["lastTurn", 5]}, NF('anaerobic'))))
K.rules('compost', 'hotbay', 'use',
        R("The needle sags to 110°F and keeps falling, and the smell that comes up with the probe is rotten eggs. It's gone anaerobic from sitting. Turn it now.", sset('anaerobic'), w='thermometer', i=ALL(HOT, {"elapsed": ["lastTurn", 8]})),
        R("Deep in the middle, 140°F and slipping. It's been five days or more since it was turned: due for the fork, while it's hot.", {"skill": "compost_heat"}, sset('tempChecked'), w='thermometer',
          i=ALL(HOT, {"elapsed": ["lastTurn", 5]}, {"elapsed": ["hotStart", 1]}, NF('anaerobic'))))
for r in acts('compost', 'hotbay', 'look'):
    if r.get('text') == "At night it hums, low and contented, like a hive.": r['if'] = ALL(r['if'], {"not": {"elapsed": ["lastTurn", 5]}})
# the layering rhythm finishes a second pile too, even while the first is still cooking in the hot bay
nrh = 0
for verb in ('make', 'use'):
    for r in acts('compost', 'buildbay', verb):
        if r.get('text', '').startswith('Your hands know the rhythm now.') and {"not": {"flag": "hotPile"}} in r['if'].get('all', []):
            r['if']['all'].remove({"not": {"flag": "hotPile"}}); nrh += 1
assert nrh >= 4, nrh

# ====================================================================== 8. SMALL ONES
# Jeda's wagon comes only if they went on down the valley and stayed gone
rr = ev('riverasReturn')
if 'riverasStay' not in json.dumps(rr['if']): rr['if'] = ALL(rr['if'], NF('riverasStay'))
# visitors: Ask or Speak (or handing them food) spells out the choice
J1 = ALL(F('r11_jeda'), NF('riverasDone'))
J2 = ALL(F('r11_jedaBack'), NF('r11_jedaBackDone'))
def first_rule(verb, cond):
    return untagged(next(r for r in acts('land', 'r11_jeda', verb) if r.get('if') == cond))
STAY1, ON1, NO1 = first_rule('open', J1), first_rule('make', J1), first_rule('close', J1)
STAY2 = first_rule('open', J2)
NO2 = untagged(next(r for r in acts('land', 'r11_jeda', 'close') if r.get('if') == J2))
NOTYET = R("You don't answer yet. Jeda nods, as if she expected that, and waits. Oli is already halfway through the rails toward the goats.")
def jeda_choice(stay, on, no):
    opts = [{"text": "\"Stay. There's work here, and room.\"", "then": [stay]}]
    if on: opts.append({"text": "\"Here's food for the road, and a map to the valley farms.\"", "then": [on]})
    opts += [{"text": "\"I'm sorry. We can't feed anyone else this year.\"", "then": [no]}, {"text": "(Not yet. Let them wait a moment.)", "then": [NOTYET]}]
    return {"choice": {"prompt": "Jeda and Oli at the gate path, waiting on your answer. What do you tell them?", "always": True, "options": opts}}
for verb in ('ask', 'speak'):
    a1 = next((r for r in acts('land', 'r11_jeda', verb) if r.get('if') in (J1, ANY(J1, J2))), None)
    lead = a1['text'] if a1 and verb == 'ask' else "You say hello. Jeda says hello. Oli says, \"Do the goats have names?\""
    K.rules('land', 'r11_jeda', verb, R(lead, jeda_choice(STAY1, ON1, NO1), i=J1), R("\"The valley farms had no room,\" Jeda says. \"I'm not asking twice.\"", jeda_choice(STAY2, None, NO2), i=J2))
# handing them food: they take it gladly, and the choice is still yours
FOOD = [r for r in acts('land', 'r11_jeda', 'use') if r.get('if') == J1 and r.get('with') and 'riverasHelped' in json.dumps(r.get('do'))]
for r in FOOD:
    w = r['with']; give_back = [d for d in r['do'] if isinstance(d, dict) and ('take' in d or 'swap' in d)]
    stay = copy.deepcopy(STAY1)
    on = untagged(r); on.pop('with', None); on.pop('if', None); on['do'] = [d for d in on['do'] if d not in give_back]
    back = re.search(r'[^.]*bucket back[^.]*\.', r['text'])  # the empty bucket comes back at once, whatever you tell them
    lead = "You hand it over the gate. Jeda holds it in both hands a moment. \"Thank you.\"" + (' ' + back.group(0).strip() if back else '') + " Oli is looking past you at the goats."
    K.rules('land', 'r11_jeda', 'use', R(lead, *copy.deepcopy(give_back),
                                         {"choice": {"prompt": "And then? What do you tell them?", "always": True,
                                                     "options": [{"text": "\"Stay. There's work here, and room.\"", "then": [stay]},
                                                                 {"text": "\"Take it for the road. I'll draw you a map to the valley farms.\"", "then": [on]}]}}, w=w, i=J1))
# Berry and Wendall: Speak or Stay lays out the answer you can give (it was only ever Open, or Close)
for hid, yes, no in (('r13_berry', "\"Stay.\"", "\"Not this year.\""), ('r11_wendall', "\"Stay as long as you like.\"", "\"One night. Then we'll see.\"")):
    h = K.hs('land', hid)
    YES, NO = [untagged(r) for r in h['actions']['open'] if isinstance(r, dict)], [untagged(r) for r in h['actions']['close'] if isinstance(r, dict)]
    for verb in ('speak', 'stay'):
        base = next(r for r in h['actions'][verb] if isinstance(r, dict) and r.get('tag') != T)
        K.rules('land', hid, verb, dict(untagged(base), do=(base.get('do') or []) + [{"choice": {"prompt": "What do you tell them?", "always": True, "options": [
            {"text": yes, "then": copy.deepcopy(YES)}, {"text": no, "then": copy.deepcopy(NO)}, {"text": "(Not yet.)", "then": [R("Nothing yet. They wait, easy about it.")]}]}}]))
# the swarm waits longer while you're carrying the hive box to it
sg = ev('r9_swarmGo')
STEP14 = {"stepsSince": ["r9_swarmAt", ">=", 14]}
if STEP14 in sg['if']['all']:
    sg['if']['all'][sg['if']['all'].index(STEP14)] = ANY(ALL({"notHas": "hive_box"}, STEP14), {"stepsSince": ["r9_swarmAt", ">=", 30]})
sw2 = ev('r10_swarmWarn')
sw2['text'] = sw2['text'].replace("They've nearly chosen.", "They've nearly chosen. If it's going to be your hive, it had better be soon: an empty box, carried to the low limb.")
# the matchbox the room names is always there to tap, and can be picked up
K.room('kitchen')['shownFirst'] = ['matches']
for verb in ('take', 'ask'):
    K.rules('kitchen', 'matches', verb, R("You pick up the tin and shake it: nothing rattles. Inside, only a note in a quick, slanting hand: \"Last match, April 3rd. Learn the drill.\" You set it back on the shelf.", sset('readMatches'), i=NF('yearTwo')))
# Bigu's nudges say where she is, so they don't read as if she's in the room with you
QS = next(q for q in cfg['quests'] if q.get('tag') == 'thread')
for s in QS['steps']:
    for k in ('stall',):
        s[k] = [x.replace("Bigu sits on the rug over the cellar trapdoor", "Back in the kitchen, Bigu sits on the rug over the cellar trapdoor")
                 .replace("Bigu sits in front of the cookstove", "Back in the kitchen, Bigu sits in front of the cookstove")
                 .replace("Bigu sits by the cold ring at sundown", "Out at the fire circle, Bigu sits by the cold ring at sundown")
                 if isinstance(x, str) and not x.startswith(('Back in', 'Out at')) else x for x in (s.get(k) or [])] or s.get(k)
        if s.get(k) is None: s.pop(k, None)
# the bare hollows under the hill: the first repeated mark is a warning; only the next one wipes the sentence
nb = 0
for rid, r0 in K.rooms.items():
    for h in r0['hotspots']:
        if h['id'] != 'r11_bare': continue
        for verb, lst in h['actions'].items():
            if not isinstance(lst, list): continue
            for i, r in enumerate(list(lst)):
                if isinstance(r, dict) and r.get('tag') != T and {"count": ["r11_bn", "==", 0]} in (r.get('if') or {}).get('all', []) and {"inc": "r11_bn"} in (r.get('do') or []):
                    j = lst.index(r)
                    lst.insert(j, dict(copy.deepcopy(r), tag=T, **{"if": ALL(r['if'], NF('r15_bareWarned')),
                                   "text": r['text'] + " (Each mark goes in once. Say the same one twice in a sentence and the whole sentence lets go, and you start over.)",
                                   "do": copy.deepcopy(r['do']) + [sset('r15_bareWarned')]}))
                    nb += 1
assert nb >= 5, nb
# a fork (or anything else) in hand with the empty bucket carried: the bucket gets filled, not "You'll want a bucket"
for rid, hid, t in (('barn', 'bedding', "You set it down a moment and fork a bucketful of manure and bedding into the bucket you carry."),
                    ('compost', 'barrow', "You set it down a moment and fill the bucket you carry: a heavy bucketful of fresh manure.")):
    lst = K.hs(rid, hid)['actions']['use']
    star = next(i for i, r in enumerate(lst) if isinstance(r, dict) and r.get('with') == '*' and r.get('text', '').startswith("You'll want a bucket"))
    lst.insert(star, dict(R(t, swap('bucket', 'manure_bucket'), w='*', i={"has": "bucket"}), tag=T))

K.save()
print('r15clear ok')
