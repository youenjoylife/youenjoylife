"""Round 12, builder "stakes": the year's work matters by the end.

Three parts, all keyed on flags that start with sk_ so the ending's owner can place them:

1. QUALITY, NOT TICKS. Six tasks are judged once, quietly, on the first frost (the event
   sk_tally, which runs just before frostFinale): the winter fire and flue, the woodpile, the
   compost pile, the cellar, the garden, the animals. Each gets a tier flag:
     fire    sk_fireWarm | sk_fireCold
     wood    sk_woodGood | sk_woodSplit | sk_woodGreen        (+ sk_woodBurned, the chinook's sparks)
     pile    sk_pileGood | sk_pileSour | sk_pileDead | sk_pileWarm   (none: never built)
     cellar  sk_cellarGood | sk_cellarBad | sk_cellarThin      (+ sk_krautOff: an unweighted crock goes over)
     garden  sk_gardenGood | sk_gardenBad | sk_gardenThin      (+ sk_squashFrost: squash left out at the frost)
     barn    sk_barnGood | sk_barnBad | sk_barnThin            (+ sk_bramNeglect, sk_hayNeglect)
   The result shows where it lands: up to three lines inside frostFinale (after the house line),
   and one line in each place when you go there on the first frost (cellar, compost yard, land,
   garden, barn). Careless work still completes; it just comes out worse, and says so.

2. TELEGRAPHED LOSSES. Each loss has one readable cue first and leaves a mark after:
     coyote  cue sk_coyCue (new; henTaken now waits a day after it)      after: sk_coyGap in the barn
     hawk    cue r10_hawkSign + "every hen freezes" (r9)                 after: sk_hawkGap in the barn
     swarm   cue r10_swarmWarn (r10)                                     after: sk_swarmQuiet in the orchard
     frost   cue sk_squashCue (new, after the frost smell)               after: sk_squashFrost, glassy squash
     sparks  cue r10_windCue (r10)                                       after: sk_burnMark on the land
     kraut   cue: the floating shreds and the mold (chains_b)            after: sk_krautOff, the crock gone over
   None of them gates anything: the frost, the acts and the endings ask nothing of these flags.

3. THE RECKONING. Lines for the ending, in three groups (good, hard, close): the first match from each
   group shows, in that order. They go through the arc's text slots (config.textSlots, see r12arc.py):
   stakes_through in the white-out, stakes_stay in the Keeper ending. Each entry's `if` excludes the
   earlier ones in its group, so a slot shows at most one line per group. Short, kind, honest:
   perspective, not a grade.
"""
from chainlib import *

T = 'r12stakes'
K = Kit(T)
cfg = K.cfg
EV = lambda i: next(e for e in cfg['events'] if e['id'] == i)
NOT = lambda c: {"not": c}

# ---------------------------------------------------------------- clean what this script wrote last time
cfg.pop('reckoning', None)
for _k, _v in (cfg.get('textSlots') or {}).items():
    cfg['textSlots'][_k] = [x for x in _v if x.get('tag') != T]
ff = EV('frostFinale')
ff['do'] = [d for d in ff['do'] if not (isinstance(d, dict) and 'rules' in d and any(isinstance(r, dict) and r.get('tag') == T for r in d['rules']))]
ht = EV('henTaken')
if isinstance(ht['if'], dict) and 'all' in ht['if'] and {"flag": "sk_coyCue"} in ht['if']['all']:
    ht['if'] = ht['if']['all'][0]


def before(eid, ev):
    """Add an event just ahead of another one, so it is checked first in the same pass."""
    K.event(ev)
    evs = cfg['events']
    mine = evs.pop(next(i for i, e in enumerate(evs) if e['id'] == ev['id']))
    evs.insert(next(i for i, e in enumerate(evs) if e['id'] == eid), mine)


FROST = {"phase": "First Frost"}

# ---------------------------------------------------------------- hooks: remember the ways things went wrong
# Each is quiet, has no text, and copies its target's condition, so it fires in the same pass, just ahead.
before('r11_sickWell', {"id": "sk_hookBram", "if": EV('r11_sickWell')['if'], "quiet": True, "do": [sset('sk_bramNeglect')]})
before('r11_hayThin', {"id": "sk_hookHay", "if": EV('r11_hayThin')['if'], "quiet": True, "do": [sset('sk_hayNeglect')]})
before('r9_grassburn', {"id": "sk_hookBurn", "if": EV('r9_grassburn')['if'], "quiet": True, "do": [sset('sk_woodBurned')]})

# ---------------------------------------------------------------- the coyote: a cue before the first hen
K.event({"id": "sk_coyCue", "if": ALL(F('barnAwake'), NF('coopHabit'), {"phaseIs": ["Early Summer", "High Summer"]}, NF('sk_coyCue')),
         "text": "At dusk, from the north field, yipping: high, many-voiced, then one long note that stops all at once. In the barn the hens crowd the coop doorway long before dark, and the coop door swings on its hinge, unlatched.",
         "do": [sset('sk_coyCue'), mark('sk_coyCueAt')]})
ht['if'] = ALL(ht['if'], F('sk_coyCue'), {"elapsed": ["sk_coyCueAt", 1]})

# ---------------------------------------------------------------- losses stay: later text
K.event({"id": "sk_coyGap", "room": "barn", "if": ALL(F('r11_coy'), {"elapsed": ["r11_coyAt", 1]}),
         "text": "The hens go up to roost early now, before anyone calls them, and they leave a space on the bar where the red hen slept. Nobody fills it."})
K.event({"id": "sk_hawkGap", "room": "barn", "if": F('r9_hawkTook'),
         "text": "In the yard the hens keep to the barn wall, and every so often all of them look up at once, at nothing. They remember the shadow. So do you."})
K.event({"id": "sk_swarmQuiet", "room": "orchard", "if": ALL(F('r9_swarmGone'), NF('swarm_boxed'), {"elapsed": ["r9_swarmGoneAt", 6]}),
         "text": "The orchard is quiet in the afternoons now. On the low apple limb, a pale ghost of wax where the swarm hung. The blossoms next spring will have to find someone else to hum for them.",
         "do": [sset('sk_swarmLost')]})
K.event({"id": "sk_burnMark", "room": "land", "if": ALL(F('sk_woodBurned'), F('r9_fireOut')),
         "text": "The near end of the old gray woodpile is charcoal now, gone silver-black, and the grass toward the fire circle is a long black tongue. The wind still smells of it on warm days."})

# ---------------------------------------------------------------- frost on the beds: the squash
K.event({"id": "sk_squashCue", "if": ALL({"marked": "frostWarn"}, NF('squashIn'), {"seen": "garden"}, NF('sk_squashCue'), NOT(FROST)),
         "text": "On the cold air, from the garden: the big squash leaves have gone limp and dark at their edges. The squash are still out there on the vine.",
         "do": [sset('sk_squashCue')]})
K.rules('garden', 'squash', 'take',
        R("The vines are black and slumped. The squash still on them have gone glassy and soft wherever the frost touched, like something left too long in a dream. You cut them anyway, for the goats and the pile. They won't keep.",
          sset('squashIn'), clock(0.5), i=ALL(F('sk_squashFrost'), NF('squashIn'))))
K.rules('garden', 'squash', 'look',
        R("Black vines, and squash gone glassy where the frost found them. The wooden label still says it: ALL IN BEFORE THE KILLING FROST.", i=ALL(F('sk_squashFrost'), NF('squashIn'))))

# ---------------------------------------------------------------- the crock that goes over
K.rules('cellar', 'krautcrock', 'look',
        R("Gone over. Gray fur to the rim, and a smell that follows you up the ladder. The shreds floated, and nothing held them under. It goes to the pile; the pile will know what to do with it.", i=F('sk_krautOff')))
K.rules('cellar', 'krautcrock', 'listen', R("Silent. Whatever lived in there has stopped fizzing.", i=F('sk_krautOff')))

# ---------------------------------------------------------------- the tally, on the first frost
# the house is warm if the flue drew: the same test frostFinale uses for its warm lines
WARM = next((r['if'] for d in ff['do'] if isinstance(d, dict) for r in d.get('rules', []) if 'thinner' in r.get('text', '')),
            ALL(F('stoveLit'), F('winterFireLaid'), NOT(ALL(F('smoke_back'), NF('smoke_fixed')))))
STORES = ['st_potatoes', 'st_kraut', 'st_eggs', 'st_apples', 'st_dryapples', 'st_berries', 'st_butter', 'st_cheese', 'st_onions', 'st_sauce', 'st_meat', 'st_game', 'st_chile']
SOFT = ALL(F('squash_soft'), NF('squash_rescued'))
one = lambda *rules: {"rules": list(rules)}
TALLY = [
    sset('sk_tallied'),
    # fire and flue
    one(R(None, sset('sk_fireWarm'), i=WARM), R(None, sset('sk_fireCold'))),
    # the woodpile
    one(R(None, sset('sk_woodGood'), i=F('wood_stacked')), R(None, sset('sk_woodSplit'), i=F('wood_split')),
        R(None, sset('sk_woodGreen'), i=ANY({"pzDone": "woodpile"}, {"pz": "woodpile"}, F('wood_seen'), F('wood_hiss')))),
    # the compost pile
    one(R(None, sset('sk_pileGood'), i=ANY(F('ownCompost'), F('aging'), F('hotDone'))),
        R(None, sset('sk_pileSour'), i=ALL(F('hotPile'), F('anaerobic'))),
        R(None, sset('sk_pileDead'), i=ALL(F('hotPile'), F('pileDry'))),
        R(None, sset('sk_pileWarm'), i=F('hotPile'))),
    # the cellar: a crock left floating goes over in the cold
    one(R(None, sset('sk_krautOff'), meter(food=-1), ripple("The kraut was never weighted under its brine, and by the frost it had gone over.", "cellar"),
          i=ALL(F('kraut_packed'), NF('st_kraut')))),
] + [one(R(None, {"inc": "sk_stores"}, i=F(s))) for s in STORES] + [
    one(R(None, sset('sk_cellarBad'), i=ANY(F('sk_krautOff'), SOFT)),
        R(None, sset('sk_cellarGood'), i={"count": ["sk_stores", ">=", 4]}),
        R(None, sset('sk_cellarThin'), i={"seen": "cellar"})),
    # the garden: squash left out when the frost was in the air
    one(R(None, sset('sk_squashFrost'), meter(food=-1), ripple("The squash stayed out on the vine past the smell of frost, and froze glassy.", "garden"),
          i=ALL(F('sk_squashCue'), NF('squashIn')))),
    one(R(None, sset('sk_gardenBad'), i=ANY(F('garlicLost'), F('sk_squashFrost'), F('poorBeds'))),
        R(None, sset('sk_gardenGood'), i=ALL(F('bedsAmended'), F('tomatoesPlanted'), F('garlicPlanted'))),
        R(None, sset('sk_gardenThin'), i={"seen": "garden"})),
    # the animals
    one(R(None, sset('sk_barnBad'), i=ANY(F('r11_coy'), F('r9_hawkTook'), F('sk_bramNeglect'), F('sk_hayNeglect'))),
        R(None, sset('sk_barnGood'), i=ALL(F('barnAwake'), F('coopHabit'))),
        R(None, sset('sk_barnThin'), i=F('barnAwake'))),
]
before('frostFinale', {"id": "sk_tally", "if": ff['if'], "quiet": True, "do": TALLY})

# ---------------------------------------------------------------- on the first frost: what shows, right then (three at most)
CAP = {"count": ["sk_lines", "<", 3]}
LINE = lambda text, cond: one(dict(R(text, {"inc": "sk_lines"}, i=ALL(CAP, cond)), tag=T))
FROST_LINES = [
    LINE("Down in the cellar, the kraut crock you never weighted has gone over in the cold: gray fur to the rim, and a smell that climbs the ladder to find you.", F('sk_krautOff')),
    LINE("In the garden the squash vines lie black and slumped, and the squash still on them have gone glassy, like something left too long in a dream.", F('sk_squashFrost')),
    LINE("Out in the hot bay, your pile wears the frost like a lid. It never woke. Underneath, the browns and greens lie exactly as you laid them, dry as the day you forked them in.", F('sk_pileDead')),
    LINE("The hot bay breathes rotten eggs into the frost. The pile went airless while your mind was elsewhere.", F('sk_pileSour')),
    LINE("By the chopping block, the quarters you split and never stacked have frozen together in the barrow: one sap-dark lump, furred white at the ends.", F('sk_woodSplit')),
    LINE("The fresh rounds you never split lie where they fell, frost on the bark. Inside, they are still June.", F('sk_woodGreen')),
    LINE("In the barn the hens sleep with a gap between them, where one used to be. They leave it open.", F('sk_barnBad')),
    LINE("Your stack beside the old gray one has gone pale and fine-cracked at the ends, the way theirs did. Knock two pieces together and they almost ring.", F('sk_woodGood')),
    LINE("Under the kitchen floor, the cellar keeps its breath: crocks under brine, eggs under lime, roots asleep in the dark. Everything in its right place, keeping.", F('sk_cellarGood')),
    LINE("In the aging bay, the pile you built and turned steams once in the cold and goes still, dark and fine as coffee grounds.", F('sk_pileGood')),
    LINE("In the barn every hen is on the roost bar behind a latched door, fluffed up to twice her size, all of them.", F('sk_barnGood')),
]
at = next((i for i, d in enumerate(ff['do']) if isinstance(d, dict) and 'up on the hill' in str(d.get('text', ''))), len(ff['do']))
ff['do'][at:at] = FROST_LINES

# ---------------------------------------------------------------- where it lands: one line in each place, on the first frost
def landing(eid, rid, rules):
    K.event({"id": eid, "room": rid, "if": ALL(FROST, F('sk_tallied')), "do": [{"rules": rules}]})

landing('sk_atCellar', 'cellar', [
    R("The cellar on the first cold night: one crock silent, furred to the rim, and the smell of it in everything. The rest of the shelves look smaller around it.", i=F('sk_krautOff')),
    R("On the top shelf, the squash you shelved green have slumped into each other, weeping at the stems. Curing would have hardened their skins. The rest of the cellar keeps.", i=F('sk_cellarBad')),
    R("Cold, dark and full. You stand among the crocks and bins and hear them keeping, the way a sleeping house breathes. You did this right, and it shows.", i=F('sk_cellarGood')),
    R("A few things put by, and a lot of shelf. What's here will keep. Next year the bins will know you better.", i=F('sk_cellarThin'))])
landing('sk_atPile', 'compost', [
    R("The hot bay is the coldest thing in the yard. Your pile never woke: push a hand in and the middle is dust. It was only ever asking for water.", i=F('sk_pileDead')),
    R("A sulfur smell hangs over the hot bay in the frost. Packed down and airless, the pile went sour while nobody turned it.", i=F('sk_pileSour')),
    R("The pile you built still steams a little at the top, cooking slow under its frost. It'll finish in spring, without you, the way piles do.", i=F('sk_pileWarm')),
    R("Your own compost, dark and crumbling in the aging bay, steaming faintly into the frost. Leaves and scraps and a summer of turning, turned into ground.", i=F('sk_pileGood'))])
landing('sk_atLand', 'land', [
    R("Your split wood, never stacked, lies frozen in a heap by the block. Wood dries in moving air, off the ground; this was neither. It will smoke all next winter.", i=F('sk_woodSplit')),
    R("The fresh rounds lie where they were dropped in spring, silver with frost, heavy as stones. Whole, they kept their water.", i=F('sk_woodGreen')),
    R("Your green stack has grayed at the ends in a single summer, stacked in the wind the way you learned. It is next winter's fire, drying itself.", i=F('sk_woodGood'))])
landing('sk_atGarden', 'garden', [
    R("Black squash vines, the fruit gone glassy. The label among them still says ALL IN BEFORE THE KILLING FROST, in someone's patient hand.", i=F('sk_squashFrost')),
    R("The garden under its first frost. Some of it you rushed, and some of it went in hungry, and it shows in what's left: thin stalks, bare patches, a bed that never filled.", i=F('sk_gardenBad')),
    R("The fed beds lie dark under the frost, and the garlic sleeps under its straw. Even bare, the garden looks like someone listened to it.", i=F('sk_gardenGood')),
    R("Bare beds silvered with frost. What grew, grew. Next spring they'll still be here, and so will you.", i=F('sk_gardenThin'))])
landing('sk_atBarn', 'barn', [
    R("The barn on the first frost: goats steaming, hens fluffed on the roost. Count them and you come up short, and the barn knows it too.", i=F('sk_barnBad')),
    R("The barn on the first frost: goats steaming, hens fluffed on the roost behind a latched door, every one of them. Warm breath and hay. Nobody here is missing.", i=F('sk_barnGood')),
    R("The barn on the first frost: goats steaming in the dark, hay sweet, breath on the cold air.", i=F('sk_barnThin'))])

# ---------------------------------------------------------------- the reckoning: a separate block for the ending
# The UI shows the first matching line from each group, in endGroups order. Arc owns the ending's
# shape; these lines are keyed only on sk_ flags and can be moved anywhere.
END = [
    ("good", F('sk_cellarGood'), "A cellar of things that kept because you kept them right, breathing under the kitchen floor."),
    ("good", F('sk_woodGood'), "A stack you split in summer, graying in the wind for a winter you haven't met."),
    ("good", F('sk_pileGood'), "Dark crumbs of a pile you built and turned and then let go of."),
    ("good", F('sk_gardenGood'), "Garlic asleep under straw, in beds you fed before you planted them."),
    ("good", F('sk_barnGood'), "Every hen on the roost bar, the coop latched every night."),
    ("good", F('sk_fireWarm'), "A stove that drew on the first cold night, breathing for the whole house."),
    ("hard", F('sk_fireCold'), "A cold house on the first frost, both of you sleeping in your coats. The flue was asking all summer."),
    ("hard", F('sk_krautOff'), "A crock gone over in the dark, because nothing held it under. It taught you more than the book did."),
    ("hard", F('sk_squashFrost'), "Squash gone glassy on the vine. The leaves told you the night before."),
    ("hard", F('sk_barnBad'), "A gap on the roost bar. The hens kept count, and so do you."),
    ("hard", ANY(F('sk_pileDead'), F('sk_pileSour')), "A pile that never cooked, waiting for what you didn't bring it."),
    ("hard", ANY(F('sk_woodGreen'), F('sk_woodSplit')), "Wood that never dried, holding its summer in."),
    ("hard", F('sk_swarmLost'), "An apple limb with a ghost of wax on it, and a hum that went over the hill."),
    ("hard", F('sk_cellarBad'), "A shelf of squash gone soft at the stems, put away before they were ready."),
    ("close", ALL(F('sk_tallied'), ANY(F('sk_fireCold'), F('sk_krautOff'), F('sk_squashFrost'), F('sk_barnBad'), F('sk_pileDead'), F('sk_pileSour'), F('sk_woodGreen'), F('sk_woodSplit'), F('sk_swarmLost'), F('sk_cellarBad'))),
     "None of it was a grade. The year showed you where you were looking, and where you weren't. Next year you'll know where to look."),
    ("close", F('sk_tallied'), "None of it was a grade. The year showed you where you were looking. It was nearly everywhere."),
]
# first match per group, as plain conditions: each line also needs none of the earlier lines in its group
slots = cfg.setdefault('textSlots', {})
seen = {}
for g, c, t in END:
    prev = seen.setdefault(g, [])
    cond = ALL(c, NOT(ANY(*prev))) if prev else c
    prev.append(c)
    for name in ('stakes_through', 'stakes_stay'):
        slots.setdefault(name, []).append({"tag": T, "group": g, "if": cond, "text": t})

# the other sheet endings (no id: chosen by what you put by) carry the same lines after their first line
for e in cfg.get('endingList', []):
    if e.get('id') or e.get('white'): continue
    e['text'] = [x for x in e['text'] if x != '{slot:stakes_stay}']
    e['text'][1:1] = ['{slot:stakes_stay}']

K.save()
