"""Round 11, breaks: no sequence breaks, no dead ends, no verb guessing, one state per thing.

Runs after r10fix (before r11menus and r11grammar when they're in the chain). unstory.py puts the content back
at the start of every chain run, so the in-place edits here are redone each run; everything added is tagged
'r11breaks'.

1. SEQUENCE: the smoke behind the second hill (their fire, the ember pot, the drawing of you in the ash) waits
   for its season: the house lit by your own fire first, then Late Summer, in the Observer's act. Until then the
   lantern's drawing still shows on day one, but the sky behind the second hill is empty. Breath on Glass opens
   as a puzzle only then. Nothing lets the fire chapter be skipped.
2. DEAD ENDS: the swifts and the flue are one clean line of states, each answered by verbs (no menu): find them
   (look, ask, soften, sit and watch), let them be (stay, soften, release, ask) or move them (take, open, make,
   use), then warm the empty flue with a small flame (use, make, or ask at the stove, holding fire and tinder).
   The starter: Ask lifts the cold crock off the wall once Take has gone; the stove's warming shelf takes it
   by Ask too; Make's dough is done by Use (or Ask) on the crock once Make has gone (engine).
3. VERB GUESSING: milking takes the natural tries (the pail on the goats or the stand, a hand or Ask or Soften
   on the udder, a new Udder to touch); the dribble says what's missing; milk only comes after the bump. The
   ditch and the river nudge truly (Bigu waits by the tracks); the headgate toggles. Ask on the pool watches,
   never fishes. Ask on the crows asks; only standing back and letting them have the row shares.
4. STATE AND TEXT: the winter fire on the hearth beside a lit stove never talks about a bare grate; cattail
   fluff alone tells you it's a tinder's heart; the thistle-down nest in the ring is a tinder bundle you can
   lift; the starter never says "doubled" while it sits flat; two days with Bramble are two days; the stale
   Next lines (the shape past the bins, "No matches") move on; no pile hums before there's a pile; the green
   wood put on the old stack stays there, wetting it, until you move it to the empty rails; the hollow in the
   cellar floor is named; the bell brings Bramble out of the beans and says so; a full-arms line says how to put
   things down (engine). Seasons turn only on a day let go on purpose (engine).
"""
import copy, json
from chainlib import *

T = 'r11breaks'
K = Kit(T)
cfg = K.cfg
NOT = lambda c: {"not": c}
HAS = lambda *x: {"has": list(x) if len(x) > 1 else x[0]}
HASANY = lambda *x: {"hasAny": list(x)}
NOTHAS = lambda *x: {"notHas": list(x) if len(x) > 1 else x[0]}
DOING = ('take', 'use', 'open', 'make', 'close')
def tagged(r): return dict(r, tag=T)
def pz(pid): return next(p for p in cfg['puzzles'] if p['id'] == pid)
def thread(): return next(q for q in cfg['quests'] if q.get('tag') == 'thread')
def ev(eid): return next((e for e in cfg['events'] if e['id'] == eid), None)

# ====================================================================== 1. SEQUENCE: the smoke waits for its season
SMOKE_OK = ALL(F('stoveLit'), {"phase": "Late Summer"}, {"act": 3})
K.rules('gate', 'hills', 'look',
        R("Three hills, the same three, in the same order as the drawing. But behind the second one the sky is empty: no smoke, "
          "nothing, a hawk turning. Whoever drew it drew something that isn't there. Or isn't there yet.",
          i=ALL(F('win_drawn'), NF('win_hills'), NOT(SMOKE_OK))))
sm = K.hs('hills', 'r10_smoke')
if T not in json.dumps(sm.get('if')):
    base = sm.get('if')
    sm["if"] = ALL(base, SMOKE_OK)
    for v, rs in sm['actions'].items():
        for r in rs if isinstance(rs, list) else []:
            if isinstance(r, dict) and r.get('if') == base: r['if'] = sm['if']
    for a in K.room('hills').get('art', []):
        if a.get('if') == base: a['if'] = sm['if']
win = pz('window')
win['opens'] = ALL({"seen": "gate"}, SMOKE_OK)
win['line'] = ("{unless win_drawn}A lantern on the gatepost, fogged from the inside.{/unless}"
               "{when win_drawn}The lantern's drawing had smoke behind the second hill. Lately the light over the hills looks different.{/when}")
for h in K.room('fire').get('hint', []):
    if isinstance(h, dict) and str(h.get('text', '')).startswith('No matches anywhere'):
        h['if'] = ALL(h['if'], NF('stoveLit')) if h.get('if') else NF('stoveLit')

# ====================================================================== 2a. THE SWIFTS AND THE FLUE
S0 = ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_nest'), NF('smoke_wait'), NF('smoke_flown'))
S1 = ALL(F('smoke_back'), F('smoke_nest'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_flown'))
S2 = ALL(F('smoke_wait'), NF('smoke_flown'), NF('smoke_fixed'))
S3 = ALL(F('smoke_flown'), NF('smoke_fixed'))
HEARD = ANY(F('smoke_warm'), F('r8_heardSwifts'))
house = K.hs('land', 'house')
for v in list(house['actions']):
    rs = house['actions'][v]
    if isinstance(rs, list):
        house['actions'][v] = [r for r in rs if not (isinstance(r, dict) and 'smoke_' in json.dumps(r.get('if')) and r.get('tag') != T)]
NEST_SEEN = "On the chimney cap, small dark birds. One folds its wings and drops straight down the flue like a dropped glove. From inside, thin and constant: peeping. Swifts. Nesting in your chimney."
FOUND = [sset('smoke_nest'), focus('smoke')]
LET_BE = ("Suppers at the fire circle, then. Every dusk they pour out of the chimney and stitch the sky together, and every dawn they drop back in.")
LET_DO = [sset('smoke_wait'), mark('smoke_waitAt'), meter(spirit=1), ripple("You let the swifts finish growing up in your chimney.", "swifts"), {"letgo": ["make", "swifts"]}]
MOVE = ("You climb the woodpile to the eave with the long-handled scoop and lift the nest out of the flue, nestlings and all, and wedge it under the barn eaves. "
        "The parents scold you for an hour, then find it. The flue is clear now, and cold.")
MOVE_DO = [sset('smoke_moved', 'smoke_flown'), evo(1), ripple("You moved the swifts' nest to the barn eaves. They found it.", "swifts")]
EMPTY = "No birds over the chimney now. It stands quiet against the sky. Inside, the pipe will be cold: a cold flue won't pull until something warms it from the stove."
H = {
    'look': [R(NEST_SEEN, *FOUND, i=S0),
             R("Swifts drop in and out of the chimney cap like thrown gloves. Under it, a thin, constant peeping: half-grown, by the sound, and hungry. Your flue is their nursery.", i=S1),
             R("Swifts pour out of the chimney at dusk, like smoke going the right way.", i=S2),
             R(EMPTY, i=S3)],
    'listen': [R("From the top of the chimney, faint and constant: cheeping. Something is living in your flue.", sset('r8_heardSwifts'), i=S0),
               R("Peeping, constant, hungry. Then the parents come in like thrown stones, and it stops.", i=S1),
               R("Bigger voices in the chimney now. They'll be flying soon.", i=S2),
               R("Nothing in the chimney now but the wind across its mouth.", i=S3)],
    'stay': [R("You sit on the chopping block and watch the chimney until dusk. Small dark birds circle it, closer and closer, and then they pour into the flue like smoke going backward. "
               "Swifts, nesting in your chimney. Half-grown, by the noise of them.", *FOUND, i=ALL(S0, HEARD)),
             R("You watch the chimney a while. Smoke seeps out at the top, thin and sulky. Whatever's wrong is inside the flue, where you can't see. You'd have to hear it, or warm it.", i=S0),
             R("You leave them be. " + LET_BE, *LET_DO, i=S1),
             R("You watch them come and go. They're growing. It won't be long.", i=S2),
             R("You sit by the quiet chimney. Nothing to wait for up there now. The cold is in the pipe.", i=S3)],
    'soften': [R("You stop glaring at the chimney and just look at it. Small dark birds circle it, and one drops straight down the flue. From inside, a thin peeping. Swifts.", *FOUND, i=S0),
               R("You stop seeing a blocked flue and see a nursery. You leave them be. " + LET_BE, *LET_DO, i=S1),
               R("They're fine, and so are you, cooking outside a while longer.", i=S2),
               R("You stop wishing the swifts back. The chimney is just a chimney again, cold, waiting for a flame.", i=S3)],
    'release': [R("You let go of needing the stove today, and only watch the chimney. Small dark birds circle it, and pour into it at dusk. Swifts, nesting in your flue.", *FOUND, i=ALL(S0, HEARD)),
                R("You let the chimney be. Smoke seeps out at the top, thin and sulky. Whatever's wrong is inside the flue.", i=S0),
                R("You let them have it. " + LET_BE, *LET_DO, i=S1),
                R("You let them grow.", i=S2),
                R("You let the swifts go wherever swifts go. The chimney stands empty and cold.", i=S3)],
    'ask': [R("You ask the chimney what's wrong. A small dark bird folds its wings and drops into it like a dropped glove, and from inside comes a thin, hungry peeping. Swifts.", *FOUND, i=S0),
            R("You ask them, in your way, how long. A parent swift drops past your head into the flue with its beak full. As long as it takes. You leave them be. " + LET_BE, *LET_DO, i=S1),
            R("Not yet, says the peeping. Not yet.", i=S2),
            R("The chimney has nothing to say now. Whatever it needs, it needs from inside, at the stove: something to warm a cold pipe.", i=S3)],
    'speak': [R("You call up the chimney. The peeping stops all at once, and waits for you to go away.", i=S1),
              R("You call up the chimney. Your voice comes back hollow and cold.", i=S3)],
}
for v in ('take', 'open', 'make', 'use'):
    H[v] = [R("You climb the woodpile to the eave and look down the flue. A nest of swifts wedged in the pipe, and four gaping mouths.", *FOUND, i=S0),
            R(MOVE, *MOVE_DO, i=S1),
            R("You said you'd let them be, and they're nearly grown.", i=S2),
            R("Nothing up there now. The chimney's clear; it's the cold in the pipe that's left.", i=S3)]
for v, rs in H.items():
    K.rules('land', 'house', v, *rs)
K.rules('land', 'house', 'use', R("Not with that. The nest is down the flue, out of reach of anything you're holding.", w='*', i=S1))

# the stove side of it: a small flame held up in the firebox, by any verb that carries the work
FLAME = HASANY('ember_pot', 'fire_plough')
TINDERS = ['straw', 'dry_grass', 'tinder_bundle', 'cattail']
TIN = HASANY(*TINDERS)
COLD = ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_warm'), NF('smoke_wait'), NF('smoke_flown'))   # first try
WARMED = ALL(F('smoke_back'), F('smoke_warm'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_flown'))
WARM_TXT = ("{how} and hold it up inside the firebox, by the flue. A hollow whoomp as the draft catches, and then it chokes again. Not cold, now. "
            "From high up the pipe, faint: cheeping. Something's living up there. You'd see it from outside.")
FIX_TXT = ("{how} until it flares, and hold it up inside the firebox, by the flue. A hollow whoomp, and this time the draft takes the flame and keeps it. "
           "The stove draws like a long breath out.")
WARM_DO = [sset('smoke_warm'), focus('smoke')]
FIX_DO = [sset('smoke_fixed'), meter(warmth=1), evo(1)]
LATE = ALL(NOT({"before": "Late Summer"}), NF('winterFireLaid'))
# a winter-fire piece in hand, in its season: laying it comes before talk of the flue (the flame-less feedback never shadows it)
WF_NEXT = ALL(LATE, ANY(ALL(NF('r10_wfTinder'), HAS('tinder_bundle')), ALL(F('r10_wfTinder'), NF('r10_wfKindling'), HAS('kindling')),
                        ALL(F('r10_wfKindling'), HAS('dry_wood')), F('r10_wfWood')))
ASK_HOW = "You ask the stove what it needs, and your hands answer for it: a coal from what you carry, into a twist of tinder,"
stove_rules = {'use': [], 'ask': [], 'make': []}
FROM_BOX = "You light a twist of tinder from the sulking coals in the firebox itself"
FROM_CIRCLE = "You carry a coal in from the fire circle, where you've been cooking, and coax it into a twist of tinder"
# the tinder used up, when it's loose straw or grass (a bundle gives a pinch and stays)
TAKE_TIN = [{"rules": [R(None, take("straw"), i=HAS("straw")), R(None, take("dry_grass"), i=HAS("dry_grass")), R(None, i={})]}]
for v in ('ask', 'make', 'use'):
    how = ASK_HOW if v == 'ask' else "You coax a coal from what you carry into a twist of tinder"
    stove_rules[v] += [
        R(WARM_TXT.replace('{how}', how), *WARM_DO, i=ALL(COLD, FLAME, TIN)),
        R(FIX_TXT.replace('{how}', how), *FIX_DO, i=ALL(S3, FLAME, TIN)),
        R("It catches, and chokes again. Up the pipe, the cheeping. Whatever's up there, you'd see it from outside, at the chimney.", i=ALL(WARMED, FLAME, TIN)),
        R("Cold air slides down the pipe and out of the firebox door against your hand. A cold flue pushes smoke back down. It wants a small flame held up inside it first, "
          "and you've fire to carry, but nothing that flares.", i=ALL(ANY(COLD, S3), FLAME, NOT(TIN), NOT(WF_NEXT))),
        R(WARM_TXT.replace('{how}', FROM_BOX), *WARM_DO, *TAKE_TIN, i=ALL(COLD, TIN, NOT(FLAME), NOT(WF_NEXT))),
        R(FIX_TXT.replace('{how}', FROM_CIRCLE), *FIX_DO, *TAKE_TIN, i=ALL(S3, TIN, NOT(FLAME), NOT(WF_NEXT))),
        R("Cold air slides down the pipe and out of the firebox door against your hand. A cold flue pushes smoke back down. It wants a small flame held up inside it first: "
          "something that flares, and a coal to light it.", i=ALL(ANY(COLD, S3), NOT(FLAME), NOT(TIN), NOT(WF_NEXT)))]
# with something in hand (Use, or Ask holding it out once Use has gone)
for t in TINDERS:
    word = {'straw': 'a twist of straw', 'dry_grass': 'a twist of dry grass', 'tinder_bundle': 'a pinch pulled from the tinder bundle', 'cattail': 'a tuft of cattail fluff'}[t]
    used = [take(t)] if t in ('straw', 'dry_grass') else []
    stove_rules['use'] += [
        R(WARM_TXT.replace('{how}', "You coax a coal from what you carry into " + word), *used, *WARM_DO, w=t, i=ALL(COLD, FLAME)),
        R(FIX_TXT.replace('{how}', "You coax a coal from what you carry into " + word), *used, *FIX_DO, w=t, i=ALL(S3, FLAME)),
        R(WARM_TXT.replace('{how}', FROM_BOX.replace('a twist of tinder', word)), *used, *WARM_DO, w=t, i=ALL(COLD, NOT(FLAME), NOT(WF_NEXT))),
        R(FIX_TXT.replace('{how}', FROM_CIRCLE.replace('a twist of tinder', word)), *used, *FIX_DO, w=t, i=ALL(S3, NOT(FLAME), NOT(WF_NEXT)))]
for fl in ('ember_pot', 'fire_plough'):
    src = 'a coal from the pot' if fl == 'ember_pot' else 'a coal off the hand drill'
    stove_rules['use'] += [
        R(WARM_TXT.replace('{how}', "You coax " + src + " into a twist of tinder"), *WARM_DO, w=fl, i=ALL(COLD, TIN)),
        R(FIX_TXT.replace('{how}', "You coax " + src + " into a twist of tinder"), *FIX_DO, w=fl, i=ALL(S3, TIN)),
        R("A coal on its own glows in the firebox and does nothing for the pipe. It needs something that flares to catch in first: a twist of straw, dry grass, a pinch of tinder.", w=fl, i=ALL(ANY(COLD, S3), NOT(TIN)))]
for wd in ('dry_wood', 'kindling', 'wet_wood'):
    stove_rules['use'].append(R("Wood won't warm a cold flue. The cold air sits in the pipe like a cork and pushes the smoke back down before a stick can catch. "
                                "Something that flares, held up by the flue first.", w=wd, i=ALL(ANY(COLD, S3), NOT(WF_NEXT))))
stove_rules['release'] = [R("You let go of needing it warm right now. Cold air slides down the empty pipe. Nothing up there now; nothing will warm it but a small flame held inside.", i=S3),
                          R("You let go of needing it warm right now. Up the flue, faint, the swifts.", i=S2)]
stove_rules['soften'] = [R("You stop fighting the stove. It isn't sulking. The pipe is empty and cold, that's all, and cold air sinks.", i=S3)]
# the winter fire, laid on the hearth beside a lit stove, never talks about a bare grate (June)
BURNING = ALL(F('stoveLit'), NOT(ANY(ALL(F('smoke_wait'), NF('smoke_flown'), NF('smoke_fixed')), ALL(F('smoke_flown'), NF('smoke_fixed')))))
stove_rules['use'] = [
    R("With the stove going, the winter fire gets laid on the hearth beside it, ready for a cold night. Kindling on bare hearthstone, though: one coal could never catch a stick this thick. Whatever catches first goes down first.",
      w='kindling', i=ALL(LATE, NF('r10_wfTinder'), BURNING)),
    R("With the stove going, the winter fire gets laid on the hearth beside it. A split log on bare hearthstone, though: nothing under it would catch from one coal. Start smaller. Much smaller.",
      w='dry_wood', i=ALL(LATE, NF('r10_wfTinder'), BURNING)),
    R("Cattail fluff alone flares and is gone in a breath; a coal would never hold in it. It's the heart of a tinder bundle, not the whole of one: bed it in dry grass first.",
      w='cattail', i=ALL(LATE, NF('r10_wfTinder'))),
] + stove_rules['use'] + [
    R("Fluff alone flares and is gone in a breath. Bed it in dry grass, and it's the heart of a tinder bundle.", w='cattail', i=NOT(ANY(COLD, S3))),
]
for v, rs in stove_rules.items():
    K.rules('kitchen', 'stove', v, *rs)
# the old "something small shifts" only while something is really up there
st = K.hs('kitchen', 'stove')
for r in st['actions'].get('release', []):
    if isinstance(r, dict) and 'something small shifts' in r.get('text', ''):
        r['if'] = ALL(r['if'], NF('smoke_flown'), NF('smoke_moved'), NF('smoke_wait'))
# the Thread's cold-draft line is true whatever the stove is doing
for s in thread()['steps']:
    if s.get('stall'):
        s['stall'] = [("A cold draft finds you in the kitchen, sliding down the stovepipe in the night. The first real cold isn't far." if 'empty firebox' in x else x) for x in s['stall']]

# ====================================================================== 2b. THE STARTER, with any verb bar
K.rules('kitchen', 'starter', 'use',
        R("You pour off half and stir in fresh flour and a splash of water, to a thick pancake batter. Then you wait for it to wake. It doesn't. "
          "The crock sits against the stone wall, cold to the touch, flat as a pond.",
          sset('starterFed', 'starter_cold'), mark('fedAt'), skill('sourdough'), focus('starter'), w='flour', i=ALL(PZ('starter'), NF('starter_warm'), NF('starterFed'))),
        R("You fed it already, and it hasn't moved. It isn't hunger. The crock is cold to the touch, pressed against the stone wall.",
          w='flour', i=ALL(PZ('starter'), NF('starter_warm'), F('starterFed'))))
K.rules('kitchen', 'starter', 'ask',
        R("You ask. Nothing stirs. The crock is cold to your hand, pressed against the stone wall. It isn't refusing you. It can't, from there. "
          "You lift it away from the wall, into your arms. Somewhere warm, then. Not hot.",
          give('starter'), sset('starter_cold'), focus('starter'), i=ALL({"gripGone": "take"}, F('starterFed'), NF('starter_warm'), NOTHAS('starter'))))
WARM_SHELF = [clock(0.5), mark('fedAt'), sset('starterFed', 'starter_warm'), focus('starter')]
K.rules('kitchen', 'stove', 'ask',
        R("You ask the stove where a cold thing could wake up. Not over the fire: the warming shelf, warm as a hand. You set the crock there. "
          "By afternoon it has domed up and smells of yogurt and green apples.", *WARM_SHELF, i=ALL(HAS('starter'), BURNING, NF('starter_warm'))))

# ====================================================================== 3a. MILKING: the natural tries work
stan = K.hs('barn', 'stanchion')
BUMP_OK = copy.deepcopy(next(r['if'] for r in stan['actions']['take'] if isinstance(r, dict) and r.get('do') == [{"set": "r9_letdown"}]))
BEFORE_WATCH = ALL(F('milkTried'), NF('milkWatched'), NF('milkLearned'))
BUMP = ("You bump her udder with the back of your hand, twice, short and firm, the way he does. Juniper shifts her weight and sighs. "
        "Under your palm the udder goes from hard to heavy and warm: the milk coming down. Now the pail.")
BUMP_PAIL = ("You set the pail under her. Before you squeeze, you do what he did: you bump her udder with the back of your hand, twice, short and firm. "
             "Juniper shifts her weight and sighs. Under your palm the udder goes from hard to heavy and warm: the milk coming down.")
MILK_RULE = copy.deepcopy(next(r for r in stan['actions']['make'] if isinstance(r, dict) and r.get('tag') == 'fixes3'))
MILK_RULE.pop('tag', None); MILK_RULE.pop('with', None)
LETDOWN = ALL(F('r9_letdown'), HAS('pail'), NOT({"marked": "milkedAt"}), NF('goatsOut'), NOT({"act": 4}))
# the dribble says what was missing, and milk never comes before the bump
K.rules('barn', 'stanchion', 'make',
        R("You close the top between thumb and finger and squeeze down, the way he did. A thin dribble, and then nothing. The udder is tight and high, holding on to everything. "
          "He didn't start by squeezing, you remember. He bumped first. Hard, twice.", i=ALL(F('milkWatched'), NF('milkLearned'), NF('r9_letdown'), HAS('pail'), NOT({"act": 4}))))
K.rules('barn', 'stanchion', 'use', R(BUMP_PAIL, sset('r9_letdown'), w='pail', i=BUMP_OK))
K.rules('barn', 'goats', 'use', R(BUMP_PAIL + " You lead her up onto the stand.", sset('r9_letdown'), w='pail', i=BUMP_OK),
        dict(copy.deepcopy(MILK_RULE), **{"with": "pail", "if": ALL(LETDOWN, F('milkWatched'), NF('milkLearned'))}))
UDDER_IF = ALL(F('milkTried'), NF('milkLearned'), NF('goatsOut'), NF('brambleGone'), NOT({"act": 4}))
SIDESTEP = R("Juniper sidesteps your hand and looks back at you as if you'd done it wrong. In the straw, Bramble's buckling is watching too. He'd know.", i=BEFORE_WATCH)
ud = {"id": "r11_udder", "name": "Juniper's Udder", "rect": [330, 680, 150, 80], "if": UDDER_IF, "actions": {
    "look": [R("Tight and high, hard under your palm, holding everything up. Bramble's buckling never pulls at his mother. He does something else first.", i=BEFORE_WATCH),
             R("Tight and high, hard under your palm, holding everything up. You watched the buckling: he bumped, hard, twice, and the milk just came.", i=ALL(F('milkWatched'), NF('r9_letdown'))),
             R("Heavy and warm now, the milk let down. Now the pail.", i=F('r9_letdown')),
             R("Juniper's udder, full and tight.")],
    "listen": [R("Under your hand, her heart, slow and big. She's waiting for something.")],
    "stay": [R("You keep your hand on her a while, still. She lets you. Nothing comes down until something asks it to.", i=NF('r9_letdown')),
             R("Warm and heavy under your hand. Ready.")],
}}
for v in ('take', 'use', 'make', 'open', 'ask', 'soften'):
    ud['actions'][v] = [R(BUMP, sset('r9_letdown'), i=BUMP_OK), copy.deepcopy(SIDESTEP),
                        R("Heavy and warm now. It's the pail it wants.", i=F('r9_letdown'))]
ud['actions']['use'] = [R(BUMP_PAIL, sset('r9_letdown'), w='pail', i=BUMP_OK),
                        dict(copy.deepcopy(MILK_RULE), **{"with": "pail", "if": ALL(LETDOWN, F('milkWatched'), NF('milkLearned'))})] + ud['actions']['use']
K.hotspot('barn', ud)

# ====================================================================== 3b. THE DITCH AND THE RIVER: nudges that point true
th = thread()
for s in th['steps']:
    if s.get('done') == {"any": [{"flag": "tracksRead"}, {"flag": "th6"}]}:
        s['stall'] = ["Bigu trots off along the ditch bank, downhill, after a leaf riding the water into the willows. At the edge of sight she stops and looks back, as if you were slow.",
                      "A leaf goes by on the ditch, turns once, and rides away downhill into the willows, toward a hush of bigger water."]
        s['stallHere'] = ["Bigu pads along the mud and sits down beside the tracks at the water's edge, very still, the way you'd sit to wait for someone.",
                          "At the water's edge, the tracks: many mornings of them, coming down to drink. Whoever made them took their time."]
TRACKS_STAY = next(r for r in K.hs('river', 'tracks')['actions']['stay'] if isinstance(r, dict) and r.get('do') and {"set": "tracksRead"} in r['do'])
K.hotspot('river', {"id": "r11_bigu", "name": "Bigu, by the Tracks", "rect": [870, 800, 140, 100],
                    "if": ALL(F('th5'), NF('tracksRead'), {"seen": "river"}), "actions": {
    "look": [R("Bigu sits at the water's edge beside a line of small tracks in the mud, very still. She looks at the tracks, then up, at the still water past them, and waits.")],
    "ask": [R("You ask her what she's waiting for. She doesn't look at you. She looks at the tracks, and then up.")],
    "speak": [R("You say her name. One ear turns. The rest of her keeps waiting.")],
    "listen": [R("Bigu's purr, and the river, and under them both a long, patient quiet. Whatever comes here, comes if you wait.")],
    "take": [R("She flows out of your hands and sits back down by the tracks, exactly where she was.")],
    "stay": [dict(copy.deepcopy(TRACKS_STAY), text="You crouch beside Bigu and wait. " + TRACKS_STAY['text'].replace('You crouch and wait. ', ''))],
}})
K.rules('river', 'tracks', 'listen', R("Under the water's hush, the tracks keep their own quiet. Whoever made them came down here often, and waited at the edge.", i=NF('tracksRead')))

# ====================================================================== 3c. ASK, never take: the pool and the crows
POOL_ASK = ("You ask the pool what it holds. The glare goes off the water and there they are, a dozen trout holding in the current, all facing upstream. "
            "Something small drifts down from the riffle; one rises, takes it, and sinks back. They don't chase. They wait for what the river brings them.")
K.rules('river', 'pool', 'ask', R(POOL_ASK, i=PZ('trout')), R(POOL_ASK.replace(" They don't chase.", " You leave them to it. They don't chase."), i=NOT(PZ('trout'))))
K.rules('land', 'crowpost', 'ask',
        R("You ask the white-feathered crow what it wants. It looks at the far row of sunflowers, then back at you, head tilted: asking you the same thing.", i=F('crowsHere')))

# ====================================================================== 4. STATE AND TEXT
# the thistle-down nest in the old ring leads somewhere: it's a tinder bundle, the land's own this late in the year
K.rules('fire', 'ring', 'look', R("In the ashes, the nest of dry grass with thistle down at its heart still sits where someone left it, as if for you.", i=ALL(F('echo_fire'), NF('r11_thistle'))))
for v in ('take', 'ask', 'use', 'make'):
    K.rules('fire', 'ring', v,
            R("You lift the nest out of the ashes whole: dry grass, and at its heart thistle down, the land's tinder this late in the summer, when the cattail heads have gone to mush. A tinder bundle, ready for a coal.",
              give('tinder_bundle'), sset('r11_thistle'), i=ALL(F('echo_fire'), NF('r11_thistle'), NOTHAS('tinder_bundle'))),
            R("You have a tinder bundle already. The thistle nest can stay where it is, for whoever needs it next.", i=ALL(F('echo_fire'), NF('r11_thistle'), HAS('tinder_bundle'))))
# two days with Bramble are two days
gs = ev('goatSick')
if gs:
    for o in gs['do'][0]['choice']['options']:
        for t in o['then']:
            if {"clock": 2} not in t.setdefault('do', []): t['do'].append({"clock": 2})
# the shape past the bins: once it's a coat, the Next line moves on to what's behind it
for s in th['steps']:
    if str(s.get('t', '')).startswith('"Amiya won\'t go past the bins'):
        s['t'] = ('{unless r9_coatSeen}"Amiya won\'t go past the bins. Something sits back there, very still."{/unless}'
                  '{when r9_coatSeen}The coat was only a coat. Behind it the cellar goes on into the hill, where no light reaches.{/when}')
# no pile hums before there's a pile
for e in cfg['events']:
    if 'you can hear the pile hum' in str(e.get('text', '')):
        e['text'] = e['text'].replace('you can hear the pile hum from the kitchen', 'you can hear {when hotPile}the pile hum{/when}{unless hotPile}the barn breathing{/unless} from the kitchen')
# the green wood stays where you put it: on the old stack it wets the dry wood, until you move it to the empty rails
seas = K.hs('land', 'seasoned')
seas['actions']['use'] = [r for r in seas['actions']['use'] if not (isinstance(r, dict) and r.get('with') == 'wood_quarters' and 'Not on the old stack' in r.get('text', ''))]
ON_OLD = ALL(F('r11_woodOnOld'), NF('wood_stacked'))
STACK_TXT = "You lay your split pine on the empty rails beside the old stack, bark up, cut ends to the wind, a row off the ground in the sun."
STACK_DO = [unset('r11_woodOnOld'), sset('wood_stacked'), mark('wood_at'), clock(0.5)]
MOVE_TXT = ("You lift your green pine back off the old stack, split by split, and lay it on the empty rails beside it instead: bark up, cut ends to the wind. "
            "The old stack's top row is dark with your sap. It'll dry again.")
K.rules('land', 'seasoned', 'use',
        R("You stack your split pine right on top of the old gray stack, bark up. It fits, more or less.", take('wood_quarters'), sset('r11_woodOnOld'), w='wood_quarters', i=NF('wood_stacked')))
K.rules('land', 'seasoned', 'look', R("The old stack, gray and end-cracked, with your pale green pine piled on top of it. Where they touch, the old wood is going dark: your sap and damp, soaking down into wood that took a year to dry.", i=ON_OLD))
K.rules('land', 'seasoned', 'listen', R("You knock a piece from the old stack's top row. It thuds now, like yours. Your wet wood has wetted it.", i=ON_OLD))
for v in ('take', 'make', 'open', 'ask', 'soften'):
    K.rules('land', 'seasoned', v, R(MOVE_TXT, *STACK_DO, i=ON_OLD))
K.rules('land', 'seasoned', 'use', R("You knock a piece from the old stack's top row, where your green pine sits on it. It thuds now, like yours. Your wet wood has wetted it.", w='dry_wood', i=ON_OLD))
rails = {"id": "r11_rails", "name": "Empty Rails", "rect": [70, 600, 250, 60], "if": ALL(F('wood_split'), NF('wood_stacked')), "actions": {
    "look": [R("Two rails on blocks beside the old stack, empty, a hand's height off the ground. The wind comes through here, and the sun.")],
    "use": [R(STACK_TXT, take('wood_quarters'), *STACK_DO, w='wood_quarters'), R(MOVE_TXT, *STACK_DO, i=ON_OLD),
            R("The rails are for wood that has to dry.", w='*')],
    "stay": [R("You stand by the empty rails. The wind comes through, and the sun. Whatever sits here will dry.")]}}
for v in ('take', 'make', 'open', 'ask'):
    rails['actions'][v] = [R(MOVE_TXT, *STACK_DO, i=ON_OLD),
                           R(STACK_TXT, take('wood_quarters'), *STACK_DO, i=HAS('wood_quarters')),
                           R("Empty rails, waiting for wood that has to dry.")]
K.hotspot('land', rails)
# the hollow in the cellar floor goes by its name
for h in K.room('cellar').get('hint', []):
    if isinstance(h, dict) and 'A round hollow where there wasn' in str(h.get('text', '')):
        h['text'] = "Out in the packed floor, something's different: a hollow in the floor where there wasn't one."
# the bell brings Bramble out of the beans, and says so
BRAM = R("You ring the bell. Far off in the garden a head comes up, a bean vine still hanging from it. A minute later Bramble trots into the barn, all innocence, as if it had been her idea. "
         "You shut her in and walk the fence till you find the sag, and prop it. Half the bean row is still standing.",
         sset('r9_bramDone'), skill('goats'), ripple("Bramble came home to the bell.", "goats"), i=ALL(F('r9_bram'), NF('r9_bramDone')))
for v in ('use', 'ask', 'listen', 'take', 'make'):
    K.rules('barn', 'bell', v, BRAM)
# "Your arms are full already" when you only have an armload of wood: say what's true, and how to put things down
for rid, hid in (('land', 'seasoned'), ('kitchen', 'woodbox')):
    try: h = K.hs(rid, hid)
    except StopIteration: continue
    for r in h['actions'].get('take', []):
        if isinstance(r, dict) and r.get('text') == 'Your arms are full already.':
            r['text'] = "You've an armload of dry wood already; one is plenty for now."

# the narrow crock, once Take has gone: Ask still reaches in (and gets stuck), so Release still has a fist to open
crock = K.hs('pantry', 'r9_crock')
STUCK = copy.deepcopy(next(r for r in crock['actions']['take'] if isinstance(r, dict) and r.get('if') == NF('r9_crockStuck')))
STUCK.pop('tag', None); STUCK['do'] = [d for d in STUCK['do'] if 'grasp' not in d]
K.rules('pantry', 'r9_crock', 'ask', dict(STUCK, **{"if": ALL({"gripGone": "take"}, NF('r9_crockStuck')),
                                                   "text": "You ask the crock for it, and your hand answers before the crock can: in through the neck, closing on the roll. " + STUCK['text'].split('. ', 1)[1]}))

K.save()
print('r11breaks ok')
