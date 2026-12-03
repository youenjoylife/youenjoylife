"""Round 9, depth: every puzzle a real puzzle. Runs LAST in the chain (after r8fix).

The owner: "puzzles should be challenging and creative. not solve themselves."
1. No contact completion: nothing finishes from one touch of the right noun. The compost goes up
   armful by armful, browns under greens; the knock is an act; the key is in the bucket's old
   silt; the cellar is unlocked with the key, not by walking down; the river is found by following
   the water; the orchard note waits until you leave a share; milking needs the let-down first.
2. No answer leaks: failures fail with what you see, hear and smell, never the answer.
3. Menus that held the answer (Bramble in the beans, the swifts, the chinook grass fire) are now
   verb puzzles: what you do, and what you don't do, decides.
4. Each puzzle keeps an "aha" found somewhere else: the old pile's stripes, the buckling's bump,
   Yoshua's note in the radio, the waxwings on the fence, the stone in Amiya's drawing.

Edits content in place after story.py (unstory.py, first in the chain, restores the pre-story
files, so this is safe to run again). Tagged additions use Kit('r9depth').
"""
import copy, json
from chainlib import *

K = Kit('r9depth')
cfg, ITEMS = K.cfg, K.items['items']
T = 'r9depth'


# ---------------------------------------------------------------- helpers
def acts(rid, hid, verb):
    h = K.hs(rid, hid); a = h.setdefault('actions', {}).get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    h['actions'][verb] = a
    return a
def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in list(o.values()): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)
def retext(where, old, new, need=True):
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
def thread(): return next(q for q in cfg['quests'] if q.get('tag') == 'thread')
def tstep(frag): return next(s for s in thread()['steps'] if frag in s['t'])
def drop_rules(rules, pred):
    rules[:] = [r for r in rules if not (isinstance(r, dict) and pred(r))]
def sets(r, flag): return ('"' + flag + '"') in json.dumps(r.get('do', []))
EVERYWHERE = list(K.rooms.values()) + [cfg, K.items]
RT = lambda old, new: retext(EVERYWHERE, old, new)


# =============================================================== 2. answer leaks: fail with evidence
RT("Needs fire first: embers from the fire circle.",
   "Cold iron. The ash in the firebox is old and gray as dust: nothing has burned in here for a long while.")
RT("Whole rounds keep their water locked behind the bark. Split them first, so it has somewhere to go.",
   "You lay a wet round against the old stack. It sits there heavy and cold, sap beading at the cut ends, the bark tight all the way round it like a lid.")
RT("They want something to eat. Not that. Kitchen scraps would do, or a pinch of grain.",
   "The crow looks at it, then at you, and doesn't come down. Not that.")
RT("Somebody in this barn knows how this is done, and it isn't you. The buckling, for one.",
   "Her udder is tight and hard under your hands, holding everything up high.")
RT(" Something for looking closer: the loupe, in the little drawer under the window in the herb cabinet.",
   " Whoever pressed the flowers in the herb cabinet worked this small.")
RT("A little drawer under the window, its knob worn smooth. Something for looking closer is in there. Open it.",
   "A little drawer under the window, its knob worn smooth by a small thumb.")
RT("Then the loupe, from the little drawer under the window in the herb cabinet.",
   "Then find better eyes than yours, somewhere in this house.")
RT("Dry grass for the nest, but the coal needs something finer at its heart: cattail fluff, from the creek bend in the hills.",
   "The coal drops into the grass nest and sulks there, a red eye going gray. Grass this coarse won't take it. It wants something finer at its heart, fine as down.")
RT("Before you spin, have something ready to catch the coal: a tinder bundle, dry grass with cattail fluff at its heart. Dry grass rattles all over the hills; cattails stand in the wet ground at the creek bend.",
   "You spin until a coal glows in the notch, a real one, and you have nothing to put it in. It dies on the bare dirt while you look around for something fine and dry enough to catch it.")
RT("Cattail fluff for the heart, but nothing to build the nest from. Dry grass rattles all over the hills.",
   "The fluff takes the coal and flashes, and is gone in a breath. There was nothing around it to burn.")
RT("A coal in a nest flares a few seconds, then dies unless fed. Kindling: thin dry sticks, pencil- to thumb-thick, from the box by the woodpile.",
   "The nest flares up bright, burns for the space of a breath, and dies in your hands. There was nothing in it to pass the flame along to, nothing pencil- to thumb-thick.")
RT("You need something to make a coal. Under the flat rock by the benches: the hand drill.",
   "Bare hands and a cold ring. You'd need some way to make a coal.")
RT("More fuel, more smoke. The flue is cold, and a cold flue won't pull. Something quick and bright, up by the pipe, might wake it.",
   "More fuel, more smoke. It rolls out of the firebox door instead of up the pipe, as if the air in the chimney were lying on it, cold and heavy.")
RT(" Who's up at first light, hungry, before the slugs have gone to bed?", "")
RT("Call them, and they'll follow you anywhere there's breakfast.", "Up before you every morning, working the dew.")
RT(" It wants a light: a candle, or live coals carried in a pot from a fire.", " Its cup is blackened, as if more than candles have burned in it.")
RT("It wants something that burns: a candle, or live coals from a fire.", "Nothing in that will make light down here.")
RT("The white-feathered one watches you look at it. Leave it something to eat.", "The white-feathered one watches you look at it. Then it looks at your hands.")
retext(EVERYWHERE, " It's for you. Take it. That's how they know you got it.", " The white-feathered crow watches your hand.")
RT("Your offering sits there. The crows are watching it from the cottonwood, and you. Walk away. Come back tomorrow.",
   "Your offering sits there. The crows are watching it from the cottonwood, and you. Not one of them will come down while you stand here.")
RT("Their gift is still on the stone. Take it first. That's how they know you got it.",
   "Their gift is still on the stone, unclaimed. The crow won't come down for more while it sits there.")
RT("Something's already there for them. Walk away. Let them come.", "Something's already there for them. The crows are watching you, not it.")
RT("And someone has been waiting by the river: go and sit with the tracks.", "And someone has been waiting by the river.")
RT("Picked over. The birds get the rest.", "Picked over. Waxwings sit in a row on the fence wire, watching your basket.")
# the compost items say what they are, not what they're for
ITEMS['leaves']['look'] = "An armful of last fall's cottonwood leaves. Dry, light, rattling. They smell of almost nothing."
ITEMS['straw']['look'] = "Dry straw, gold and hollow. Bedding, cob fiber, and something your nose remembers from a pile that smelled of ammonia."
ITEMS['scraps']['look'] = "Peels, cores, coffee grounds, wilted greens. Wet, heavy, already a little sweet with rot."
retext(ITEMS['manure_bucket'], "Fresh goat manure. Nitrogen.", "Fresh goat manure, wet and warm and rich.")
q2 = next(q for q in cfg['quests'] if q['title'] == 'II. Feed the Land First')
retext(q2, "Build a pile, 2-3 browns to 1 green, 3 x 3 x 3 feet", "Build a pile big enough to hold its own heat")

# the dairy note: a riddle, not the answer
st = tstep('Keep the milk cold')
st['t'] = "\"Warm milk, cold water. Where is the water always cold here?\""
st['why'] = "Milk keeps its sweetness only as long as it keeps its cool."


# =============================================================== 1. the compost: armful by armful
B_ITEMS, G_ITEMS = ['leaves', 'straw'], ['scraps', 'manure_bucket']
BIG = ALL({"count": ["layers", ">=", 3]})
GHOST = ("Empty boards. In the back corner, the ghost of an old pile pressed into the dirt: a pale band of something dry, "
         "a dark band of something wet, a pale band, a dark band, and every pale band twice as thick as the dark one under it.")
L = ["A thin green layer over the thick brown one. It settles with a soft sigh and smells of nothing worse than a garden. One layer, knee-high, "
     "and nowhere near 3 by 3 by 3 feet. A pile this small can't hold its heat.",
     "Another thick brown, another thin green. Waist-high now, and still short of 3 by 3 by 3 feet.",
     "The last thin green over the last thick brown, and the pile stands about 3 by 3 by 3 feet: big enough to hold its own heat. "
     "Move it to the hot bay: a pitchfork and two pairs of hands."]
def green_done(it):
    used = [{"swapIf": ["manure_bucket", "bucket"]}] if it == 'manure_bucket' else [take(it)]
    return [R(L[2], {"reset": "r9_b"}, {"inc": "layers"}, *used, clock(0.5), skill("compost_ratio"), {"hands": "compost"}, w=it, i=ALL({"count": ["r9_b", ">=", 2]}, {"count": ["layers", ">=", 2]})),
            R(L[1], {"reset": "r9_b"}, {"inc": "layers"}, *used, clock(0.5), w=it, i=ALL({"count": ["r9_b", ">=", 2]}, {"count": ["layers", "==", 1]})),
            R(L[0], {"reset": "r9_b"}, {"reset": "layers"}, {"inc": "layers"}, *used, clock(0.5), skill("compost_ratio"), w=it, i={"count": ["r9_b", ">=", 2]})]
rules = []
for it in B_ITEMS + G_ITEMS:
    rules.append(R("Big enough already. It wants the hot bay now, not more.", w=it, i=BIG))
for it in B_ITEMS:
    rules += [R("The brown layer is already thick: dry, light, springy. Any more and it'd be all bedding and no supper.", w=it, i={"count": ["r9_b", ">=", 3]}),
              R("Another armful of dry on the dry. Thick and springy under your palm now, and it still smells of nothing.", take(it), {"inc": "r9_b"}, w=it, i={"count": ["r9_b", ">=", 1]}),
              R("A dry, rustling layer, light as nothing. It smells of dust.", take(it), {"inc": "r9_b"}, w=it)]
for it in G_ITEMS:
    rules += green_done(it)
    rules += [R("It goes onto the thin brown layer and soaks it through at once. A sharp, sour smell comes up, like a barn nobody has mucked out: ammonia. "
                "You fork it back off before the flies find it. Too wet, too rich for so little dry under it.", w=it, i={"count": ["r9_b", "==", 1]}),
              R("You tip it onto the bare boards. It slumps there, wet and sour, and the flies find it before you've straightened up. You scrape it back. "
                "Nothing under it to soak it up, nothing to let the air in.", w=it)]
K.rules('compost', 'buildbay', 'use', *rules)
K.rules('compost', 'buildbay', 'make',
        R("Big enough already. It wants the hot bay now.", i=BIG),
        R("Not all at once, and not in a heap. One armful at a time, the way that old pile in the corner was laid.", i=ALL({"hasAny": B_ITEMS + G_ITEMS}, {"count": ["layers", "<", 3]})),
        R(GHOST, i={"count": ["layers", "<", 1]}))
K.rules('compost', 'buildbay', 'look',
        R(GHOST, i=ALL({"count": ["layers", "<", 1]}, {"count": ["r9_b", "<", 1]})),
        R("A pale, dry layer on the boards so far. Nothing on top of it yet.", i=ALL({"count": ["layers", "<", 1]}, {"count": ["r9_b", ">=", 1]})))


# =============================================================== Green Wood: the knock is yours to make
for hid in ('seasoned', 'wood_stack'):
    drop_rules(acts('land', hid, 'take'), lambda r: sets(r, 'wood_knock'))
K.rules('land', 'wood_stack', 'take', R("You lift a split off your stack. Heavy, cold, wet in the hand. You set it back. It isn't yours to burn; it's next winter's.", i=ALL(F('wood_stacked'), NF('wood_knock'))))
for hid in ('seasoned', 'wood_stack'):
    for r in acts('land', hid, 'listen'):
        if "You'd need a piece of theirs in your hand." in str(r.get('text', '')):
            r['text'] = "Two stacks side by side, yours pale, theirs gray. Wood keeps quiet until it's struck."
        if "Knock it against what? Split and stack yours first." in str(r.get('text', '')):
            r['text'] = "Quiet. Wood keeps its own counsel until it's struck."
for r in acts('land', 'seasoned', 'look'):
    if 'Knock them and hear it.' in str(r.get('text', '')): r['text'] = r['text'].replace(' Knock them and hear it.', '')
for r in acts('land', 'wood_stack', 'look'):
    if 'The old stack, a step away, is the one to ask.' in str(r.get('text', '')): r['text'] = r['text'].replace(' The old stack, a step away, is the one to ask.', '')
wp = pz('woodpile')
wp['nudge'][1] = "\"Wood that's ready sounds different from wood that isn't. Theirs has had a year. Yours has had a morning.\""


# =============================================================== the gate key: where the rain once went
KNOCK = ("You turn the bucket right way up and bang it on the post. A cake of old dried silt drops out of the bottom, years of rain gone to dust, "
         "and in it, rusted to the same color: an iron key.")
for r in acts('gate', 'bucket', 'look'):
    if 'Where the rain once went' in str(r.get('text', '')):
        r['text'] = "A rusty bucket upside down on the gatepost, catching nothing. Rust has run down the post from under its rim in long orange tears."
for r in acts('gate', 'bucket', 'take'):
    if sets(r, 'bucketLifted'):
        r['text'] = "You lift the bucket off the post. Nothing under it but a dry ring in the gray wood. It's heavier than an empty bucket ought to be."
        r['do'] = [sset('bucketLifted'), give('bucket')]
kh = K.hs('gate', 'key'); kh['if'] = ALL(F('r9_silt'), NF('tookKey'))
KEYGET = [sset('r9_silt', 'tookKey'), give('key')]
NOKEY = ALL(NF('tookKey'), NF('unlocked'), {"has": "bucket"})
K.item_rules('bucket', 'use', R(KNOCK, *KEYGET, i=NOKEY))
K.item_rules('bucket', 'open', R(KNOCK, *KEYGET, i=NOKEY))
K.item_rules('bucket', 'look', R("Rusty at the rim. Inside, the bottom is caked an inch deep with old dried silt, where years of rain sat and dried.", i=NOKEY))
for hid in ('gate', 'road'):
    K.rules('gate', hid, 'use', R(KNOCK, *KEYGET, w='bucket', i=NOKEY))
K.rules('gate', 'bucket', 'open', R("Upside down, it holds nothing. Right way up, it would hold whatever fell in.", i=NF('bucketLifted')))


# =============================================================== the cellar: the key opens it, not your feet
kit = K.room('kitchen')
cx = next(e for e in kit['exits'] if e['to'] == 'cellar')
cx['if'] = ANY(F('r9_trap'), {"seen": "cellar"})
cx['blocked'] = "The trapdoor under the rug is padlocked: brass, gone green at the shackle. A tag in Yoshua's quick, slanting hand: THE LAND WILL FEED YOU IF YOU FEED IT FIRST."
TRAP_OPEN = "The brass key turns with a gritty click and the padlock drops open in your hand. You lift the trapdoor by its iron ring. Cold air comes up, smelling of earth and apples."
K.hotspot('kitchen', {"id": "trapdoor", "name": "Trapdoor", "rect": [700, 780, 240, 90], "if": ALL(F('cellarKey'), NF('r9_trap'), {"not": {"seen": "cellar"}}),
    "art": [{"rect": [710, 790, 220, 70], "fill": "#5a4630"}, {"ellipse": [820, 825, 14, 10], "fill": "#2a2a2a"}],
    "actions": {
        "look": "Under the rug, a trapdoor with an iron ring, and a brass padlock gone green at the shackle.",
        "open": [R(TRAP_OPEN, sset('r9_trap'), take('cellar_key'), i={"has": "cellar_key"}), R("You heave on the ring. The padlock holds. Brass keeps its promises.")],
        "take": [R("You heave on the ring. The padlock holds. Brass keeps its promises.")],
        "ask": [R(TRAP_OPEN, sset('r9_trap'), take('cellar_key'), i={"has": "cellar_key"}), R("The padlock doesn't answer to asking. It answers to brass.")],
        "use": [R(TRAP_OPEN, sset('r9_trap'), take('cellar_key'), w='cellar_key'), {"with": "*", "text": "Not that. The padlock wants a key."}],
        "listen": "From under the boards, very faint: nothing. Then a drip.",
    }})


# =============================================================== the river: follow the water down
land = K.room('land')
rx = next(e for e in land['exits'] if e['to'] == 'river')
rx['hidden'] = {"by": [], "text": rx['hidden'].get('text', ''), "if": ANY(F('r9_followed'), {"seen": "river"})}
RSHOW = rx.get('show') or {}
FLOAT = ['leaves', 'straw', 'wet_grass', 'dry_grass', 'kindling', 'scraps', 'cattail', 'feather', 'note', 'dry_wood', 'wet_wood', 'berries', 'apples']
FOLLOW = ("You drop it in. It turns once in the current and goes, quick, downhill past the headgate. You follow it along the ditch, "
          "through the willows, losing it and finding it, and then you hear what the water has always known about: a river. "
          "<span class=\"found\">✦ New place: Down to the river.</span>")
NOTYET = ALL(RSHOW, NF('r9_followed'), {"not": {"seen": "river"}})
for hid in ('ditchbank', 'headgate'):
    K.rules('land', hid, 'use', *[R(FOLLOW, sset('r9_followed'), w=it, i=NOTYET) for it in FLOAT])
    K.rules('land', hid, 'release', R("You let go of a leaf over the water and it's gone at once, downhill. You follow it along the ditch, through the willows, "
                                      "and then you hear it: a river. <span class=\"found\">✦ New place: Down to the river.</span>", sset('r9_followed'), i=NOTYET))
K.rules('land', 'ditchbank', 'look', R("Ditch water slides past, quick and quiet, toward the low corner of the land. A leaf rides it, turns once, and is gone into the willows.", i=NOTYET))
K.rules('land', 'ditchbank', 'stay', R("You sit by the ditch a while. Everything that falls in goes the same way, downhill, toward the willows, as if it knew something.", i=NOTYET))
# opening the headgate in the high-water weeks: you follow the bright sheet down
hgo = next(r for r in acts('land', 'headgate', 'open') if not r.get('if') and sets(r, 'headgateOpen'))
K.rules('land', 'headgate', 'open', R(hgo['text'] + " You walk the bright edge of it downhill, past your fence, through the willows, and hear where all water goes: a river. "
                                      "<span class=\"found\">✦ New place: Down to the river.</span>", *hgo['do'], sset('r9_followed'),
                                      i=ALL(NOTYET, NF('headgateOpen'), {"not": {"any": [{"before": "Early Summer"}, {"phase": "Late Summer"}]}})))
tstep('Follow the water down')['nudge'] = ["\"All that ditch water is going somewhere. Does it know the way better than you?\"", "\"Put something on the water at the ditch bank, and follow where it goes.\""]


# =============================================================== the orchard: who else is the fruit for?
SHARE = [sset('r9_shared'), ripple("You left a share of the fruit for whoever else was waiting on it.", "orchardShare")]
FRUIT = [x for x in ['berries', 'apples', 'dried_berries', 'chokecherries', 'plums'] if x in ITEMS]
SHARETXT = "You tip a double handful back under the canes and along the old trees' roots, where the waxwings and the deer will find it. The basket is lighter. Not empty."
for hid in ('berries', 'apples', 'windfalls'):
    K.rules('orchard', hid, 'use', *[R(SHARETXT, *SHARE, w=it, i=NF('r9_shared')) for it in FRUIT])
    K.rules('orchard', hid, 'release', R("You leave the rest where it hangs. A waxwing drops onto the cane before you've turned away.", *SHARE, i=ALL(NF('r9_shared'), ANY(F('gotBerries'), F('gotApples')))))
for it in ('berries', 'apples', 'dried_berries'):
    if it in ITEMS: K.item_rules(it, 'release', R("You tip a share out onto the grass for whoever comes. The basket is lighter. Not empty.", *SHARE, i=NF('r9_shared')))
K.rules('land', 'crow_stone', 'use', *[R("You leave a share of the fruit on the flat stone. The white-feathered crow watches you go.", *SHARE, w=it, i=NF('r9_shared')) for it in FRUIT], last=True)
OLD_PICK = {"any": [{"flag": "berriesDrying"}, {"flag": "gotBerries"}, {"flag": "gotApples"}]}
def swap_pick(o):
    def fn(d):
        for k, v in list(d.items()):
            if isinstance(v, list):
                for i, x in enumerate(v):
                    if x == OLD_PICK: v[i] = F('r9_shared')
    walk(o, fn)
swap_pick(ev('th7')['if']);
fs = tstep('Fruit is coming'); swap_pick(fs['done'])
ws = next(s for s in thread()['steps'] if s['t'] == 'Something of theirs is waiting in the orchard.'); swap_pick(ws['show'])
fs['nudge'] = ["\"Who else is watching that fruit ripen?\"", "\"Pick what you'll keep. Then leave a share for whoever else is waiting on it.\""]


# =============================================================== milking: the let-down comes first
FIRSTMILK = ALL({"has": "pail"}, {"not": {"marked": "milkedAt"}}, NF('goatsOut'), NF('milkLearned'), {"not": {"act": 4}})
NOLET = ALL(FIRSTMILK, F('milkWatched'), NF('r9_letdown'))
BUMP = ("You bump her udder with the back of your hand, twice, short and firm, the way he does. Juniper shifts her weight and sighs. "
        "Under your palm the udder goes from hard to heavy and warm: the milk coming down.")
STILLHARD = ("You close the top between thumb and finger and squeeze down, the way he did. A thin dribble, and then nothing. "
             "The udder is tight and high, holding on to everything.")
K.rules('barn', 'stanchion', 'make', R(STILLHARD, i=NOLET))
K.rules('barn', 'stanchion', 'use', R(STILLHARD, w='pail', i=NOLET))
for hid, verbs in (('goats', ('take', 'make', 'use')), ('stanchion', ('take', 'soften'))):
    for v in verbs:
        K.rules('barn', hid, v, R(BUMP, sset('r9_letdown'), i=ALL(NOLET)),
                R("Juniper sidesteps your hand and looks back at you as if you'd done it wrong.", i=ALL(F('milkTried'), NF('milkWatched'), NF('milkLearned'))))
for r in acts('barn', 'buckling', 'look'):
    if 'Watch: he bumps the udder' in str(r.get('text', '')):
        r['text'] = ("Bramble's buckling noses in under her. Watch: he bumps the udder, hard, twice, and waits. Then he closes his mouth around the top of the teat "
                     "and swallows. He never pulls. The milk just comes.")


# =============================================================== the radio: a long reach, and where it is
for r in acts('frontroom', 'radio', 'use'):
    if 'The brass screw marked ANT has nothing to hold.' in str(r.get('text', '')):
        r['text'] = r['text'] + " Taped inside the back panel, in Yoshua's slant: FIRST THING I UNPLUGGED WAS THE ICEBOX. LONGEST CORD IN THE HOUSE."
K.rules('frontroom', 'radio', 'look', R("The brass screw marked ANT, bare. Taped inside the back panel, in Yoshua's slant: FIRST THING I UNPLUGGED WAS THE ICEBOX. LONGEST CORD IN THE HOUSE.",
                                        i=ALL(PZ('radio'), F('radio_crank'), NF('radio_ant'))))
K.rules('icebox', 'cord', 'look', R("The plug, coiled neat on the floor. A long cord, longer than the room, the rubber gone stiff. There's a lot of copper in a cord this long.",
                                    i=ALL(PZ('radio'), NF('radio_gotWire'))))


# =============================================================== Bramble in the beans: the grain can, not a chase
gate_ev = ev('rk_gate')
gate_ev['text'] = "Bramble found the sag in the pasture fence. She's in the beans, very pleased with herself."
gate_ev['do'] = [sset('r9_bram'), mark('r9_bramAt')]
BRAM = ALL(F('r9_bram'), NF('r9_bramDone'))
CHASE = [R("She goes everywhere except out. Round the beds, over the beans, through the squash, delighted. By the time you've headed her off at the gate, a whole row is trampled flat.",
           meter(food=-1), sset('r9_bramDone'), ripple("A sag in the fence, and a goat in the beans.", "goats"))]
K.hotspot('garden', {"id": "r9_bramble", "name": "Bramble, in the Beans", "rect": [430, 560, 200, 130], "if": BRAM,
    "art": [{"ellipse": [530, 625, 70, 40], "fill": "#8a6a48"}, {"ellipse": [590, 595, 26, 20], "fill": "#8a6a48"}],
    "actions": {
        "look": "Bramble, knee-deep in the bean row, a vine hanging out of her mouth. She watches you with one gold eye and doesn't stop chewing.",
        "take": CHASE, "open": CHASE, "make": CHASE,
        "use": [R("She sniffs your hand, takes it, and goes straight back to the beans.", w='*')] + CHASE,
        "speak": "You call her. One ear turns. The beans win.",
        "ask": "You ask her nicely. She considers it, the way goats consider things, and takes another bean.",
        "listen": "Crunch. Crunch. A contented grunt. The sound of a goat who will not be coming when called.",
        "stay": "You stand still. She takes one step toward you, thinks better of it, and takes a bean instead.",
        "soften": "You stop seeing a thief. You see a goat who found a gap. The gap is still there.",
        "release": "You let go of being angry. She keeps eating. The beans don't care how you feel."}})
GRAIN = [R("You rattle the grain can in the barn doorway. Far off in the garden, a head comes up. A minute later Bramble trots in, all innocence, as if it had been her idea. "
           "You shut her in and walk the fence till you find the sag, and prop it.", sset('r9_bramDone'), skill('goats'), ripple("Bramble came home to the grain can.", "goats"), i=BRAM),
         R("It rattles. In the pen, two heads come up, hopeful.")]
K.hotspot("barn", {"id": "r9_graincan", "name": "Grain Can", "rect": [720, 650, 90, 120], "if": {"act": 1},
    "art": [{"rect": [730, 680, 70, 85], "fill": "#7d7f80"}, {"rect": [726, 672, 78, 12], "fill": "#5b5d5e"}],
    "actions": {"look": "A dented grain can by the stand, the lid tied on with string. The goats know its voice better than yours.",
                "take": GRAIN, "use": GRAIN + [R("Not that. The can is what they listen for.", w='*')], "make": GRAIN, "open": GRAIN, "ask": GRAIN,
                "listen": "You tip it. A dry hiss of grain. Somewhere a goat stops what she's doing."}})
K.event({"id": "r9_bramHome", "if": ALL(BRAM, {"elapsed": ["r9_bramAt", 2]}),
         "text": "Bramble wanders back to the barn on her own, fat and pleased. Behind her, the bean row is eaten to stalks.",
         "do": [sset('r9_bramDone'), meter(food=-1), ripple("Bramble ate the beans and came home when she was full.", "goats")]})


# =============================================================== the swifts: what you do, not a menu
SMK = ALL(F('smoke_nest'), F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_moved'))
SPOT = ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_nest'))
LETBE = [sset('smoke_wait'), mark('smoke_waitAt'), meter(spirit=1), ripple("You let the swifts finish growing up in your chimney.", "swifts")]
MOVE = [sset('smoke_moved', 'smoke_flown'), evo(1), ripple("You moved the swifts' nest to the barn eaves. They found it.", "swifts")]
MOVETXT = ("You climb the woodpile to the eave with the long-handled scoop and lift the nest out of the flue, nestlings and all, and wedge it under the barn eaves. "
           "The parents scold you for an hour, then find it. Down in the kitchen the flue stands empty now, and cold.")
LETTXT = ("You leave them be. Suppers at the fire circle, then. Every dusk they pour out of the chimney and stitch the sky together, and every dawn they drop back in.")
K.rules('land', 'house', 'look', R("On the chimney cap, small dark birds. One folds its wings and drops straight down the flue like a dropped glove. Swifts. Nesting in your chimney.",
                                   sset('smoke_nest'), focus('smoke'), i=SPOT),
        R("Swifts drop in and out of the chimney cap. Under it, a thin, constant peeping, hungry.", i=SMK))
for v in ('take', 'open', 'make'):
    K.rules('land', 'house', v, R(MOVETXT, *MOVE, i=SMK))
K.rules('land', 'house', 'use', R("Not with that. The nest is down the flue, out of reach of anything you're holding.", w='*', i=SMK), R(MOVETXT, *MOVE, i=SMK))
K.rules('land', 'house', 'listen', R("Peeping, constant, hungry. Then the parents come in like thrown stones, and it stops.", i=SMK))
K.rules('land', 'house', 'speak', R("You call up the chimney. The peeping stops all at once, and waits for you to go away.", i=SMK))
for v in ('stay', 'release', 'soften'):
    K.rules('land', 'house', v, R(LETTXT, *LETBE, i=SMK))
for v in ('stay', 'release'):
    K.rules('land', 'house', v, R("You wait by the wall and watch the chimney. Small dark birds circle it, and one folds its wings and drops straight down the flue. "
                                  "From inside, a thin peeping starts up. Swifts. Nesting in your chimney.",
                                  sset('smoke_nest'), focus('smoke'), i=ALL(SPOT, ANY(F('smoke_warm'), F('r8_heardSwifts')))))
smp = pz('smoke'); step = next(s for s in smp['steps'] if s['t'].startswith('Decide'))
step['t'] = 'The nest'; step['done'] = ANY(F('smoke_wait'), F('smoke_fixed'), F('smoke_moved'))


# =============================================================== the chinook: put it out, or don't
ck = ev('rk_chinook')
ck['text'] = "A chinook comes roaring off the mountains. Sparks skitter from the ring into the dry grass, and a low line of flame starts walking toward the woodpile."
ck['do'] = [sset('r9_grassfire')]
OUT = ALL(F('r9_grassfire'), NF('r9_fireOut'))
SMOTHER = [sset('r9_fireOut', 'ringKilled'), skill('winter_fire'), ripple("When the chinook took the sparks, you put the fire out before it reached the woodpile.", "fire")]
BURN = [sset('r9_fireOut'), meter(warmth=-1), ripple("A chinook carried sparks into the woodpile while you stood by.", "fire")]
WATER = ['water_bucket', 'spring_water', 'pond_water']
K.hotspot('fire', {"id": "r9_grass", "name": "Burning Grass", "rect": [980, 700, 320, 110], "if": OUT,
    "art": [{"rect": [990, 760, 300, 30], "fill": "#c8521e"}, {"rect": [1010, 740, 60, 22], "fill": "#f0a030"}],
    "actions": {
        "look": "A line of small flames walks through the dry grass, low and quick, toward the woodpile. The wind leans on it.",
        "use": [R("You throw the water along the line of flame. A hiss, a stink of wet ash, and the line is broken. You stamp the last of it out and kick dirt over the ring too. On wind days, the fire stays cold.",
                  *SMOTHER, swap(it, 'bucket'), w=it) for it in WATER if it in ITEMS] +
               [R("Not with that. The flame is a step nearer the woodpile.", w='*'),
                R("You beat it out with your coat while the wind tries to take it out of your hands, then kick dirt over the ring until it's black stubble and smoke. On wind days, the fire stays cold.", *SMOTHER)],
        "take": [R("You beat it out with your coat while the wind tries to take it out of your hands, then kick dirt over the ring until it's black stubble and smoke. On wind days, the fire stays cold.", *SMOTHER)],
        "make": [R("You kick dirt over the line of flame, and over the ring, until it's black stubble and smoke. On wind days, the fire stays cold.", *SMOTHER)],
        "stay": [R("You stand and watch it go. It doesn't need you to. It reaches the woodpile, and the woodpile takes it. By the time you're beating at it, half a winter has gone up.", *BURN)],
        "listen": "A dry crackle, quick as rain, moving away from you toward the wood.",
        "speak": "You shout at it. The wind shouts louder.",
        "soften": "Nothing about this wants softness. It's walking toward the woodpile.",
        "release": "You let go, and the fire doesn't. It's walking toward the woodpile."}})
K.event({"id": "r9_grassburn", "if": ALL(OUT, {"not": {"room": "fire"}}),
         "text": "Behind you, the chinook does what chinooks do. When you get back, the woodpile is burning. You save most of it.",
         "do": BURN})


# =============================================================== the finished heap: the note tells you, the heap doesn't
for r in acts('compost', 'finished', 'look'):
    if 'a corner of oilcloth' in str(r.get('text', '')):
        r['text'] = "A low, dark heap: crumbly, cool, smelling of forest floor after rain. Finished compost."


# =============================================================== sun clock: the stone in her drawing came from water
for r in acts('land', 'sunclock_spot', 'look'):
    if r.get('text', '').startswith('Pressed into the dirt under a pebble: a crayon drawing.'):
        r['text'] = r['text'].replace('a stone at the shadow\'s tip,', 'a round gray stone at the shadow\'s tip with blue wavy lines scribbled under it,')
for r in acts('land', 'sunclock_spot', 'use'):
    if r.get('text') == "The drawing has a stick and a stone. That's all.":
        r['text'] = "Not that. In her drawing the stone is round and gray, with blue wavy lines under it."


# =============================================================== the pitcher pump: an empty cup, not an instruction
RT("Air. It needs priming: a little water down the top. There's water in the kettle on the stove.", "Air. The handle wheezes and gasps, dry all the way down.")
RT("Nothing. It needs priming: a little water down the top.", "Nothing. The handle wheezes, dry.")
retext(acts('kitchen', 'sink', 'use'), "Air. It needs priming: a little water down the top.", "Air. The handle wheezes and gasps, dry all the way down.", need=False)
for r in acts('kitchen', 'sink', 'look'):
    if r.get('text') == "A stone sink and a red cast-iron pitcher pump. The handle swings dry and loose.":
        r['text'] = ("A stone sink and a red cast-iron pitcher pump. The handle swings dry and loose. On a nail beside it hangs a dented tin cup, "
                     "its inside ringed with old water lines, as if someone always kept it full.")


# =============================================================== the spring box: findable by any honest way of clearing it
CLEAN = [sset('springClean'), meter(water=2), clock(1), skill('water_store')]
CLEANTXT = ("You lift the slipped cover off and scoop out the leaves and silt by the double handful, rinse the gravel, and set the cover back square against the deer. "
            "By evening it runs clear.")
K.rules('hills', 'spring', 'open', R(CLEANTXT, *CLEAN, i=NF('springClean')))
K.rules('hills', 'spring', 'use', R("You dip the bucket. It comes up brown, full of leaves and silt, and smells of the bottom of a pond. The box itself is choked.", w='bucket', i=NF('springClean')))
for r in acts('hills', 'spring', 'use'):
    if r.get('text') == "Not until the spring box is cleaned and covered.": r['text'] = "It comes up brown, full of leaves and silt. The box itself is choked."

K.save()
