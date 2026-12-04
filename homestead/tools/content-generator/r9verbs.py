"""Round 9, the verbs: letting go is earned by how you play, Ask can be refused, and the loop is mechanical.

Runs after r8fix (and after r9depth / r9time when they're in the chain). story.py keeps whole-file
undo copies and unstory.py (first in the chain) puts them back, so in-place edits here are undone at
the start of every chain run; everything this script adds is also tagged 'r9verbs'. Idempotent.

1. Verbs earned by how you play (js/grip.js `earn`). Take and Make loosen through acts of letting go
   the player chooses (letting Juniper come, walking away from the crows, letting the river carry the
   bait, putting things down, leaving the starter alone, letting the swifts be, letting Ruth and Eli be)
   and grasping tightens them back (pulling Juniper, chasing Bramble or the crows or the pigs, grabbing
   the hoppers, shouting at the stag, the scarecrow, watching the starter). Ghost, then gone, on the
   player's acts; no step timer. The low door finishes a verb you've already loosened. The only
   fallback is the frost (act 5), which never gates anything.
2. Ask with consequence: things answer according to the moment and the relationship. The starter won't
   be hurried, the brooding hen says no, fruit that isn't ripe holds on, a cat you grabbed turns her
   back, a goat you pulled remembers the collar. A refusal is a clue, never the answer. Ask carrying
   Take speaks as asking ("You ask, and are given...").
3. New puzzles: The Broody Hen (only Ask), The Swarm and The Shadow Over the Yard (waiting is wrong),
   Something in the Cellar and Bramble's Bad Days (only Soften), The Kite in the Cottonwood and The
   Narrow Crock (only Release), The Doe at First Frost and The Fourth Chair (only Be). Late, a ghost
   Take visibly fails (the plums drop into the river; the hen strikes; the kite rib cracks).
4. The loop made mechanical: write back in the margins of Yoshua's pages; next season your words are on
   the page before, in the family's hand. Leave a letter in the mailbox for whoever comes next, and the
   letter you found in April has your line on its back. Amiya's drawings show things you haven't done
   yet; doing them closes the loop (the notebook page says so).
5. Cut the slogan lines testers flagged; the owner's own quotes stay.
"""
import copy, json, os
from chainlib import *
from chainlib import _load, _save

K = Kit('r9verbs')
cfg = K.cfg
T = 'r9verbs'
skills = _load('skills.json')
for k in [k for k, v in skills.items() if v.get('tag') == T]: del skills[k]


def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in list(o.values()): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)


def rules_of(rid, hid, verb):
    acts = K.hs(rid, hid).setdefault('actions', {})
    a = acts.get(verb, [])
    a = a if isinstance(a, list) else [a]
    a = [{"text": x} if isinstance(x, str) else x for x in a]
    if verb in acts: acts[verb] = a
    return a


def add_do(rule, *effects):
    d = rule.setdefault('do', [])
    for e in effects:
        if e not in d: d.append(e)


def find_option(text_start):
    """choice options anywhere in config events or rooms whose text starts with text_start"""
    out = []
    def fn(o):
        if isinstance(o.get('choice'), dict):
            for op in o['choice'].get('options', []):
                if op.get('text', '').startswith(text_start): out.append(op)
    walk(cfg['events'], fn)
    for r in K.rooms.values(): walk(r, fn)
    return out


def opt_do(text_start, *effects):
    ops = find_option(text_start)
    for op in ops:
        th = op.setdefault('then', [{}])
        if not th: th.append({})
        for t in th: add_do(t, *effects)
    return len(ops)


LETGO = lambda v, key: {"letgo": [v, key]}
GRASP = lambda v: {"grasp": v}

# ====================================================================== 1. earned verbs
QUOTE = "\"let go of any lessons, do not hold onto them once they have served their purpose.\""  # book5.txt (as in r8grip)
for g in cfg['grip']:
    if g['verb'] == 'take':
        g.pop('loosen', None)
        g['earn'] = [1, 2]
        g['letgo'] = [F('goatAsked'), F('st_crowWatch'), F('st_troutDrift'), F('oldOneFree'), F('diggerWatched'), F('crowsFed')]
        g['fallback'] = {"act": 5}
        g['fallbackLoose'] = ALL({"act": 4}, F('st_doorTold'))  # never a lock at the low door
        g['ghostText'] = "TAKE goes faint on your list. You let something go, and it came anyway. Somewhere, in his hand: " + QUOTE
        g['goneText'] = "TAKE crumbles off your list, letter by letter."
        g['heirText'] = "From now on you Ask. Things answer in their own time, and not always yes. (Ask carries Take now.)"
        g['tightenText'] = "TAKE darkens on your list again. Your hand closed before you decided to."
    if g['verb'] == 'make':
        g.pop('loosen', None)
        g['earn'] = [1, 2]
        g['letgo'] = [F('st_starterLeft'), F('starter_risen'), F('smoke_wait'), {"pzDone": "drypile"}, F('hailSit')]
        g['fallback'] = {"act": 5}
        g['fallbackLoose'] = ANY(ALL({"act": 4}, {"phase": "Early Fall"}), ALL({"act": 4}, F('st_doorTold')))
        g['ghostText'] = "MAKE goes faint. Something became, this time, without your hands in it."
        g['tightenText'] = "MAKE darkens on your list again. You stood over it until it was yours to fix."
cfg['heirLead'] = {k: v for k, v in cfg.get('heirLead', {}).items() if k != 'from_take'}  # the rule itself says it now ("You ask, and are given...")

# grasping: the doing that holds on
for v in ('take', 'use', 'make', 'open', 'close'):
    for r in rules_of('garden', 'digger', v):
        if 'frost-white tail' in (r.get('text') or ''): add_do(r, GRASP('take'))
for v in ('take', 'use', 'open', 'close'):
    for r in rules_of('land', 'crowpost', v):
        if (r.get('text') or '').startswith('You run at them'): add_do(r, GRASP('take'))
for r in rules_of('land', 'crowpost', 'make'):
    if 'jacket on a broom' in (r.get('text') or ''): add_do(r, GRASP('make'))
for r in rules_of('orchard', 'pigs_loose', 'take'):
    if (r.get('text') or '').startswith('You chase'): add_do(r, GRASP('take'))
for r in rules_of('river', 'trout_grass', 'take'):
    if (r.get('text') or '').startswith('You grab'): add_do(r, GRASP('take'))
for r in rules_of('kitchen', 'starter', 'look'):
    if (r.get('text') or '').startswith('You watch it. Not a bubble'): add_do(r, GRASP('make'))
for r in rules_of('kitchen', 'cat', 'take'):
    add_do(r, GRASP('take'), {"mark": "r9_catGrab"})
opt_do("Take her collar and pull her up", GRASP('take'), {"mark": "r9_collar"})
opt_do("Chase her out.", GRASP('take'))
opt_do("Shout and wave your arms", GRASP('take'))
opt_do("Nock an arrow and draw.", GRASP('take'))
# letting go, in the choices
opt_do("Rattle the grain can at the barn and let her come to you", LETGO('take', 'bramble'))
opt_do("Lower the bow. Just look at it.", LETGO('take', 'stag'))
opt_do("Stand still. Just look at it.", LETGO('take', 'stag'))
opt_do("Let them be.", LETGO('make', 'ruth'))
opt_do("Leave it. Do nothing yet.", LETGO('make', 'hail'))

# the low door: it reads loosened verbs (ghost or gone), and finishes them
dd = K.hs('cellar', 'deepdoor')
def loosen_cond(o):
    for k in ('all', 'any'):
        if isinstance(o.get(k), list):
            o[k] = [{"gripLoose": "take"} if c == {"gripGone": "take"} else {"any": [{"verbsLeft": ["<", 3]}, {"gripLoose": "make"}]} if c == {"verbsLeft": ["<=", 2]} else
                    {"not": {"gripLoose": "take"}} if c == {"not": {"gripGone": "take"}} else {"not": {"any": [{"verbsLeft": ["<", 3]}, {"gripLoose": "make"}]}} if c == {"not": {"verbsLeft": ["<=", 2]}} else c
                    for c in o[k]]
walk(dd, loosen_cond)
for e in cfg['events']:
    if e['id'] == 'r8_doorReady': walk(e, loosen_cond)
for verb in ('release', 'soften', 'stay'):
    for r in rules_of('cellar', 'deepdoor', verb):
        if r.get('text', '').startswith('You stop wanting it open.'):
            r['do'] = [{"gripGo": ["take", "make"]}] + [x for x in r.get('do', []) if x != {"gripGo": ["take", "make"]}]
        if r.get('text', '').startswith('Your mind is still full: TAKE'):
            r['text'] = ("Your mind is still full: TAKE is still in it, still reaching. You rest your hand on the wood and it feels like pushing, "
                         "even though you aren't. The door waits. One of the hollows over it is still full of dust.")
        if r.get('text', '').startswith('Your mind is still full: MAKE'):
            r['text'] = ("Your mind is still full: MAKE is still in it, still busy. Even resting your palm on the wood, part of you is building "
                         "a way through. The door waits. One of the hollows over it is still full of dust.")
for r in rules_of('cellar', 'deepdoor', 'look'):
    t = r.get('text') or ''
    if 'in the shape of a word: TAKE' in t:
        r['text'] = t.replace("No rope. No hand on her.", "No rope. No hand on her. Under it, smaller: a hand, open, over a little pile of things set down.")

# Be grows where every other verb fails (the doe), or at the circle; once grown it stays
for g in cfg['verbsGrow']:
    if g['verb'] == 'be': g['when'] = ANY(ALL({"act": 5}, {"room": "circle"}), F('r9_beGrown'))
K.event({"id": "r9_beCircle", "room": "circle", "if": ALL({"act": 5}, NF('r9_beGrown')), "do": [sset('r9_beGrown')]})

# ====================================================================== 2. Ask with consequence
# the starter won't be hurried; a flat one can't give; a cold one can't rise
K.rules('kitchen', 'starter', 'ask',
        R("You ask it for bread. It sits flat and gray in its crock and gives you nothing, the way a hungry thing does when you ask it for something first.",
          i=ALL(NF('starterFed'), NF('starter_risen'))),
        R("You ask. Nothing stirs. The crock is cold to your hand, pressed against the stone wall. It isn't refusing you. It can't, from there.",
          i=ALL(F('starterFed'), NF('starter_warm'), NF('starter_risen'))),
        R("You ask it to hurry. One bubble rises, slow as a thought, and breaks. Nothing else does. It won't be hurried, and asking is a kind of hurrying.",
          sset('r9_starterAsked'), i=ALL(F('starterFed'), F('starter_warm'), NF('starter_risen'), NF('st_starterLeft'))))
# a cat you grabbed turns her back; one you let be comes
K.rules('kitchen', 'cat', 'ask',
        R("Bigu looks at you, then at the hand you grabbed her with, and turns to face the wall. Not today.", i={"notElapsed": ["r9_catGrab", 1]}),
        R("You ask her to come. She considers it, the way she considers everything. Then she gets up, stretches front and back, and comes, and sits on your foot, which is her answer.",
          LETGO('take', 'cat'), meter(spirit=1), i=NF('r9_catCame')),
        R("She comes when she likes. Today she likes."))
for r in rules_of('kitchen', 'cat', 'ask'):
    if r.get('text', '').startswith('You ask her to come.'): add_do(r, sset('r9_catCame'))
# a goat you pulled remembers the collar
K.rules('barn', 'goats', 'ask', R("Juniper turns her head away from your hand. She remembers the collar. Not yet; give her the day.",
                                  i=ALL({"notElapsed": ["r9_collar", 1]}, NF('goatAsked'))))
# fruit that isn't ripe holds on; late, a grab shakes it into the river
PLUM_ASK = ("You cup your palm under the lowest branch and wait. One plum lets go into your hand, warm and whole, then another. The ones that don't come "
            "aren't ready, and you leave them. Ripe fruit is the fruit that lets go.")
K.rules('river', 'plum', 'ask',
        R(PLUM_ASK, sset('plumsPicked'), give('plums'), skill('wild_fruit'), LETGO('take', 'plum'), i=ALL({"phase": "Late Summer"}, NF('plumsPicked'))),
        R("You hold your palm under them. None of them comes. Hard as knuckles, green, no bigger than marbles. Not done being plums.", i={"before": "Late Summer"}),
        R("The ripe ones already came to you. The rest are for the birds."))
K.rules('river', 'plum', 'take',
        R("You grab the branch to pull it down to you. It whips, and half the plums let go at once, all together, into the river. You watch them ride the current away, bright as floats. The ones left on the branch are the ones that weren't ready.",
          GRASP('take'), sset('r9_plumsLost'), i=ALL({"gripGhost": "take"}, {"phase": "Late Summer"}, NF('plumsPicked'), NF('r9_plumsLost'))))

# ====================================================================== 3. new puzzles
SK_HAND = "One of Amiya's drawings, in crayon."
def drawing(sid, title, text, close_flag, close_line, art):
    skills[sid] = {"tag": T, "part": "Amiya's Drawings", "title": title, "source": "story", "hand": SK_HAND,
                   "text": [text + " {when %s}%s{/when}" % (close_flag, close_line)], "art": art}
PAPER = {"rect": [0, 0, 800, 520], "fill": "#fbf6e8", "r": 0, "noEdge": True}

# ---------------------------------------------------------------- A. The Broody Hen (only Ask; Take fails)
BROOD = ALL(F('r9_brood'), NF('r9_henDone'))
K.event({"id": "r9_brood", "room": "barn", "if": ALL(F('barnAwake'), {"act": 2}, {"phaseIs": ["High Summer", "Late Summer"]}, NF('r9_brood')),
         "text": "In the corner nest box the barred hen has gone flat and wide, twice her size, and she doesn't get up when you come in. Her eyes are half shut. She's counting something.",
         "do": [sset('r9_brood'), mark('r9_broodAt')]})
K.rules('barn', 'coop', 'look',
        R("The barred hen sits flat in the corner box, feathers puffed out to the walls. Her water dish by the door is bone dry, and she hasn't once looked toward it. She looks at you instead.",
          i=ALL(BROOD, NF('r9_henWater'))),
        R("The barred hen sits flat in the corner box, calm now, her eyes open. A full dish of water at her elbow.", i=ALL(BROOD, F('r9_henWater'))),
        R("The barred hen walks the barn floor with her chicks pouring after her like spilled seed. She shows them a beetle. They are not impressed. She shows them again.",
          i=F('r9_henDone')))
K.rules('barn', 'coop', 'take',
        R("You slide a hand under the barred hen. She strikes twice, fast, and the egg you come away with is cracked in your palm, warm, and not yours. You take the others' eggs from the other boxes. Hers stay under her.",
          give('eggs'), mark('eggsAt'), GRASP('take'), sset('r9_henPecked'), i=ALL(BROOD, NF('r9_henPecked'), {"notHas": "eggs"}, {"not": {"notElapsed": ["eggsAt", 4]}})),
        R("Your hand goes toward the corner box and stops. You remember the beak.", i=ALL(BROOD, F('r9_henPecked'))))
HEN_REFUSE = ("The barred hen flattens over the nest and makes a sound like a kettle just before it sings. Not a no to you. A no to the whole world. "
              "Her eye goes to the dry dish by the door, and comes back to you.")
HEN_ASK = ("You crouch by the box and ask her, the way you'd ask anyone. She shifts. Just enough. Under her, one egg is pipping: a crack, a wet beak, working. "
           "Then she settles back over it, and over your hand, warm, as if you were one of hers. When you take your hand out there's an egg in it, a cold one, "
           "one that was never going to hatch. She gave you that one.")
K.rules('barn', 'coop', 'ask',
        R(HEN_REFUSE, sset('r9_henRefused'), i=ALL(BROOD, NF('r9_henWater'))),
        R(HEN_ASK, sset('r9_henDone'), LETGO('take', 'hen'), evo(2), meter(spirit=1),
          ripple("You asked the brooding hen instead of reaching under her. She gave you the egg that wasn't going to hatch.", "hens"), i=ALL(BROOD, F('r9_henWater'))),
        R("The barred hen clucks once at you from the floor, her chicks around her feet, and goes back to teaching them.", i=F('r9_henDone')))
for w in ('water_bucket', 'spring_water'):
    K.rules('barn', 'coop', 'use', R("You fill her dish and set it right by the nest box, where she can reach without standing. She drinks without getting up, a long time, her eyes closing between swallows.",
                                     sset('r9_henWater'), w=w, i=ALL(BROOD, NF('r9_henWater'))))
K.rules('barn', 'coop', 'stay', R("You sit by the corner box a long while. She doesn't move, and nothing under her moves. Watching her is not the thing she needs.", i=ALL(BROOD, NF('r9_henWater'))))
K.puzzle(id='r9_hen', order=61, title="The Broody Hen", where='barn',
         line="The barred hen won't get off the nest, and won't let you near it.",
         opens=ANY(F('r9_henRefused'), F('r9_henPecked')), done=F('r9_henDone'),
         nudge=["\"A hen sitting tight doesn't leave for anything. Not even for what she needs.\"", "\"What has she gone without, sitting there?\""],
         hints={"barn": "The barred hen sits tight in the corner box."},
         steps=[{"t": "Find out what she's going without.", "done": F('r9_henWater')}, {"t": "Ask her.", "show": F('r9_henWater'), "done": F('r9_henDone')}])
cfg.setdefault('nbPuzzles', {})['r9_hen'] = "The brooding hen struck at a reaching hand and refused an asking one, until she had water where she sat. Then she let you see, and gave you the egg that wasn't going to hatch."
# the clue, elsewhere: on the refrigerator door in the kitchen
drawing('r9_d_hen', "SPECKLE SAYS YES", "Stuck to the refrigerator door with a magnet shaped like a pear: a fat hen on a nest, a little blue cup drawn right by her beak, and a girl crouching beside her with both hands open on her knees. Under it: SPECKLE SAYS YES.",
        'r9_henDone', "Someone has drawn small yellow scribbles all around the hen's feet. Chicks. They weren't there before.",
        [PAPER, {"ellipse": [400, 300, 150, 100], "fill": "#d8d8d4"}, {"ellipse": [300, 230, 50, 45], "fill": "#d8d8d4"}, {"poly": "255,235 230,245 255,250", "fill": "#e0a020"},
         {"rect": [200, 280, 50, 50], "fill": "#3b6fb0", "r": 6}, {"rect": [560, 260, 60, 140], "fill": "#c0504a", "r": 20}, {"ellipse": [590, 230, 30, 30], "fill": "#e8c8a0"}])
K.rules('kitchen', 'fridge', 'look', R("The refrigerator, silent since the lights went out. Stuck to the door with a pear-shaped magnet: one of Amiya's drawings. A fat hen on a nest, a blue cup by her beak, and a girl crouching beside her with her hands open on her knees. SPECKLE SAYS YES.",
                                       skill('r9_d_hen'), i=ALL(F('r9_brood'), {"not": {"skill": "r9_d_hen"}})),
        R("The refrigerator, silent since the lights went out. On the door, the hen drawing: SPECKLE SAYS YES.", i={"skill": "r9_d_hen"}))

# ---------------------------------------------------------------- B. The Swarm (waiting is wrong)
# the cut swarm comes back as a window: it hangs from the apple limb for a little while, then it goes
SW = K.hs('orchard', 'swarm')
SW['if'] = ALL(F('r9_swarmHang'), NF('swarm_boxed'), NF('r9_swarmGone'))
for r in rules_of('barn', 'loft', 'take'):
    if 'hive boxes' in (r.get('text') or ''): r['if'] = NF('swarm_box')
for r in rules_of('barn', 'loft', 'look'):
    if r.get('text', '').startswith('Winter hay. Behind the bales'):
        r['text'] = "Winter hay. Behind the bales, the corner of a wooden chest, and a stack of empty hive boxes with frames hung inside, smelling of old wax."
HS = K.hs('garden', 'hivestand')
HS.pop('if', None)
K.event({"id": "r9_swarm", "room": "orchard", "if": ALL({"act": 2}, {"phaseIs": ["High Summer", "Late Summer"]}, NF('r9_swarmHang'), NF('swarm_boxed')),
         "text": "A roar in the orchard like rain coming, though the sky is clear. Bees, thousands, pouring out of nowhere in a slow brown cloud, and settling, settling, into a hanging beard on the low apple limb. It hums. It won't hang there long.",
         "do": [sset('r9_swarmHang'), {"markStep": "r9_swarmAt"}]})
SWARM_GO = ("From the orchard, the roar again, rising. The swarm lifts off the apple limb all at once, a dark coil turning in the air, and goes over the hill toward the cottonwoods. "
            "Wherever it settles now, it won't be here.")
K.event({"id": "r9_swarmGo", "if": ALL(F('r9_swarmHang'), NF('swarm_boxed'), NF('r9_swarmGone'), {"stepsSince": ["r9_swarmAt", ">=", 12]}),
         "text": SWARM_GO, "quiet": True,
         "do": [sset('r9_swarmGone'), mark('r9_swarmGoneAt'), ripple("The swarm hung in the orchard while you were busy, and then it left.", "swarm")]})
K.event({"id": "r9_swarm2", "room": "orchard", "if": ALL(F('r9_swarmGone'), NF('r9_swarm2'), NF('swarm_boxed'), {"elapsed": ["r9_swarmGoneAt", 5]}, {"not": {"phase": "First Frost"}}),
         "text": "A smaller roar. A second swarm, half the size of the first, a late daughter of some hive in the hills, settling on the same low limb. Same hum. Same hurry.",
         "do": [sset('r9_swarm2'), unset('r9_swarmGone'), {"markStep": "r9_swarmAt"}]})
K.rules('orchard', 'swarm', 'ask', R("You ask them to stay. The hum climbs a half step. Not a no. A hurry. Scouts are coming and going on the surface of the beard, dancing. They've almost chosen, and it isn't here."))
K.rules('orchard', 'swarm', 'stay', R("You stand and watch them. Scouts land on the beard and dance and leave and come back. The hum climbs. They're deciding, right now, and all you're doing is watching."))
K.rules('orchard', 'swarm', 'release', R("You let them go where they're going. They will. It's only that you could have given them somewhere to go."))
K.rules('orchard', 'swarm', 'soften', R("Up close they aren't angry. They're full of honey, gentle, homeless, deciding. A home would do it. They'd take one, if one were under them."))
K.puzzle(id='r9_swarm', order=62, title="The Swarm", where='orchard',
         line="A beard of bees hangs from the apple limb. Not for long.",
         opens=F('r9_swarmHang'), done=F('swarm_boxed'), fades=ALL(F('r9_swarmGone'), F('r9_swarm2')),
         fadeText="The swarms are gone over the hill. Somewhere a hollow cottonwood hums.",
         nudge=["\"A swarm is a hive between homes. It hangs while it decides.\"", "\"What would it take to be the place they choose?\""],
         hints={"orchard": "The swarm hums on the apple limb."})
cfg['nbPuzzles']['r9_swarm'] = "A swarm hung from the apple limb, deciding. Watching it was the wrong thing. You fetched a box, shook the branch over it, and gave them a home before they chose one over the hill."
drawing('r9_d_bees', "HURRY PAPA", "A brown beard of bees on a branch, a box underneath with no lid, and a tall man shaking the branch so hard his hat flies off. Under it, in big letters going downhill: HURRY PAPA.",
        'swarm_boxed', "Someone has drawn a lid on the box, very carefully, in the same brown.",
        [PAPER, {"rect": [150, 140, 500, 18], "fill": "#6a4a2a"}, {"ellipse": [380, 210, 60, 80], "fill": "#8a6a2a"}, {"rect": [320, 360, 120, 90], "fill": "#c8a060"},
         {"rect": [560, 180, 50, 200], "fill": "#3a4a6a", "r": 16}, {"ellipse": [585, 150, 28, 28], "fill": "#e8c8a0"}, {"rect": [610, 80, 50, 18], "fill": "#3a3a3a"}])

# ---------------------------------------------------------------- C. The Shadow Over the Yard (waiting is wrong)
K.hotspot('land', {"id": "r9_hens", "name": "Hens in the Yard", "rect": [690, 505, 170, 80],
                   "if": ALL(F('r9_hawkHere'), NF('r9_hawkSaved'), NF('r9_hawkTook')),
                   "actions": {}})
SAVE = ("You run at the hens with your arms out wide, shouting nonsense, and they break and pour toward the barn ahead of you, complaining, every one. "
        "You slam the coop door behind the last. The shadow crosses the yard once, empty, and goes on up the valley.")
LATE = "You watch the shape turn. It's beautiful, the way it turns. "
hens = K.hs('land', 'r9_hens')
for v in ('take', 'use', 'open', 'make', 'close'):
    K.rules('land', 'r9_hens', v, R(SAVE, sset('r9_hawkSaved'), meter(spirit=1), evo(1), ripple("When the sparrows went quiet, you ran the hens in. The hawk went on up the valley.", "hens"), **({"w": "*"} if v == 'use' else {})))
    if v == 'use': K.rules('land', 'r9_hens', v, R(SAVE, sset('r9_hawkSaved'), meter(spirit=1), evo(1), ripple("When the sparrows went quiet, you ran the hens in. The hawk went on up the valley.", "hens")))
K.rules('land', 'r9_hens', 'look', R("The hens are frozen along the barn wall, every head cocked to one side, one eye on the sky. Nobody is moving. That's the trouble."))
K.rules('land', 'r9_hens', 'stay', R(LATE + "The hens don't move, and neither do you."))
K.rules('land', 'r9_hens', 'listen', R("Nothing. That's what's wrong. The sparrows in the hedge have stopped, all at once, and the silence has a shape in it, turning."))
K.rules('land', 'r9_hens', 'ask', R("You ask them to go in. They can't hear you. They can only hear the sky."))
K.rules('land', 'r9_hens', 'soften', R("You stop seeing a hawk and a hen. You see a hungry thing and a frozen one. It doesn't help the frozen one."))
K.rules('land', 'r9_hens', 'release', R("You let it be what it is. The shape tightens its circle."))
K.event({"id": "r9_hawk", "room": "land", "if": ALL({"act": 2}, F('barnAwake'), {"phaseIs": ["High Summer", "Late Summer"]}, {"seen": "garden"}, NF('r9_hawkHere')),
         "text": "The hens are out, scratching along the barn wall. Then the sparrows in the hedge go silent, all at once. Every hen freezes. High over the pasture, a shape turns one slow circle.",
         "do": [sset('r9_hawkHere'), {"markStep": "r9_hawkAt"}]})
K.event({"id": "r9_hawkTakes", "if": ALL(F('r9_hawkHere'), NF('r9_hawkSaved'), NF('r9_hawkTook'), {"stepsSince": ["r9_hawkAt", ">=", 2]}),
         "text": "From the yard, a burst of feathers by the barn wall, and a shadow going up heavy. When you get there the hens are under the coop, all but one red one. A few feathers turn over in the dust. You were watching. Watching was the wrong thing.",
         "quiet": True, "do": [sset('r9_hawkTook'), meter(spirit=-1), ripple("A hawk took a red hen from the yard while you watched it circle.", "hens")]})

# ---------------------------------------------------------------- D. Something in the Cellar (only Soften)
K.hotspot('cellar', {"id": "r9_shape", "name": "Shape Past the Bins", "rect": [880, 480, 150, 250], "if": NF('r9_coatSeen'),
                     "actions": {}})
K.art('cellar', {"if": NF('r9_coatSeen'), "group": [{"ellipse": [955, 640, 62, 95], "fill": "#1e1812", "opacity": 0.8}, {"ellipse": [955, 540, 30, 34], "fill": "#1e1812", "opacity": 0.8}]},
      {"if": F('r9_coatSeen'), "group": [{"rect": [905, 520, 100, 220], "fill": "#3a3a48", "r": 18, "opacity": 0.85}, {"rect": [920, 500, 70, 22], "fill": "#2a2a2a", "r": 6}, {"rect": [948, 486, 14, 14], "fill": "#7a6a4a"}]})
SHAPE = "Past the last bin, where the lantern doesn't reach: a shape, crouched, about the height of a man sitting. It hasn't moved. You don't look at it long."
K.rules('cellar', 'r9_shape', 'look', R(SHAPE, sset('r9_shapeSeen')))
for v in ('take', 'open', 'use', 'make', 'close'):
    K.rules('cellar', 'r9_shape', v, R("You reach toward it and stop. Your hand doesn't want to. Your feet decide for you, and you're at the foot of the steps.", sset('r9_shapeSeen'), **({"w": "*"} if v == 'use' else {})))
K.rules('cellar', 'r9_shape', 'use', R("You reach toward it and stop. Your hand doesn't want to.", sset('r9_shapeSeen')))
K.rules('cellar', 'r9_shape', 'stay', R("You stay, facing it. It stays, facing you. Neither of you moves. After a while your heart says you should go back up the steps, and you do. But you looked at it longer than before.", sset('r9_shapeSeen', 'r9_shapeFaced')))
K.rules('cellar', 'r9_shape', 'listen', R("Nothing. Not even breathing. That's worse.", sset('r9_shapeSeen')))
K.rules('cellar', 'r9_shape', 'ask', R("You ask who's there. Your voice goes into the dirt walls and doesn't come back.", sset('r9_shapeSeen')))
K.rules('cellar', 'r9_shape', 'release', R("You try to let go of being afraid of it. You can't let go of something you're still holding this hard. It's still there, crouched.", sset('r9_shapeSeen')))
COAT = ("You stop bracing. You let your eyes go soft, the way they go at the river in the dark, and the shape changes without moving. It isn't crouched. "
        "It's a long coat hung on a peg over the potato sacks, its hem on the floor, a wide hat on the peg above it. Just a coat. The coat from the north field. "
        "In its pocket your fingers find a pencil stub and a page folded small.")
K.rules('cellar', 'r9_shape', 'soften', R(COAT, sset('r9_coatSeen'), evo(2), meter(spirit=1), skill('y_r9pocket'),
                                          ripple("The thing crouched in the cellar was a coat on a peg.", "cellar")))
K.rules('cellar', 'r9_shape', 'soften', R("You try to let your eyes go soft, but they won't stay on it long enough. They keep sliding off to the bins, the steps, anywhere. You'd have to stay with it first.", sset('r9_shapeSeen'), i=NF('r9_shapeFaced')))
skills['y_r9pocket'] = {"tag": T, "part": "Yoshua's Journal", "title": "In the pocket", "source": "story",
                        "hand": "Written as a conversation, Me and You, the way he argued with himself. Pencil, folded into the coat pocket.",
                        "text": ["<b>Me:</b> Amiya won't go in the cellar. She says there's a man down there.<br><b>You:</b> Is there?<br><b>Me:</b> My coat. I hung it there so she'd learn to look twice.<br><b>You:</b> Did she?<br><b>Me:</b> She looked once and saw a coat. I looked twice and saw a man. We're working on it."]}
K.puzzle(id='r9_shape', order=63, title="Something in the Cellar", where='cellar',
         line="Past the bins, something crouched. It hasn't moved.",
         opens=ALL(F('r9_shapeSeen'), {"act": 2}), done=F('r9_coatSeen'),
         nudge=["\"Fear has very sharp eyes and sees nothing.\"", "\"Have you seen anyone in a long coat lately?\""],
         hints={"cellar": "The shape past the bins hasn't moved."})
cfg['nbPuzzles']['r9_shape'] = "Something crouched past the cellar bins. Reaching, staying and asking only made it more of a man. Softening your eyes made it a coat."

# ---------------------------------------------------------------- E. Bramble's Bad Days (only Soften shows it; then your hands)
K.rules('barn', 'goats', 'look', R("Juniper chews. Bramble grinds her neck against the post, and again, until the hair there is worn to skin. When you reach for her she swings her head at your hand. She's done that all summer.",
                                   sset('r9_bramLooked'), i=ALL(F('milkLearned'), NF('r9_bramLooked'), NF('goatsOut'))))
K.rules('barn', 'goats', 'soften',
        R("You stop seeing Bramble as the difficult one, and just look at her. She shakes her head, and shakes it again. She rubs the same spot on the post. Under the collar, where she rubs, the hair is matted around something hard: a burr, worked deep, the size of a knuckle. All summer. Nobody was looking at her. Only at what she did.",
          sset('r9_burrSeen'), evo(1), i=ALL(F('r9_bramLooked'), NF('r9_burrSeen'))))
BURR = ("You slip two fingers under her collar and work the burr out, slow, a hair at a time. She stands for it, shaking. When it comes free she shakes her whole body like a wet dog, "
        "then leans every pound she has against your leg and stays there.")
for v in ('take', 'use', 'ask', 'make'):
    K.rules('barn', 'goats', v, R(BURR, sset('r9_burrDone'), meter(spirit=1), evo(2), ripple("Bramble had a burr under her collar all summer. Now she leans on you.", "goats"),
                                  i=ALL(F('r9_burrSeen'), NF('r9_burrDone'))))
K.rules('barn', 'goats', 'take', R("Bramble swings her head at your hand, hard. Not you. Not there.", i=ALL(F('r9_bramLooked'), NF('r9_burrSeen'), NF('r9_burrDone'), {"not": {"notElapsed": ["r9_collar", 1]}})))
K.puzzle(id='r9_bramble', order=64, title="Bramble's Bad Days", where='barn',
         line="Bramble swings her head at every hand. She has all summer.",
         opens=F('r9_bramLooked'), done=F('r9_burrDone'),
         nudge=["\"A goat that's difficult every day isn't being difficult.\"", "\"Stop looking at what she does. Look at her.\""],
         hints={"barn": "Bramble rubs her neck on the post."})
cfg['nbPuzzles']['r9_bramble'] = "Bramble butted every hand all summer. Softened, you saw why: a burr under her collar. Then it was easy."
craft_wool = rules_of('craft', 'wool', 'look')
K.rules('craft', 'wool', 'look', R("Spun wool, traded for eggs in better years. On top, a carded tuft of tan goat hair with a burr still caught in it, tight as a fist. Pinned to it, in Aja's hand: B. NEVER SAYS."))

# ---------------------------------------------------------------- F. The Kite in the Cottonwood (only Release)
K.hotspot('river', {"id": "r9_kite", "name": "Kite in the Cottonwood", "rect": [230, 40, 130, 130], "if": NF('r9_kiteFree'), "actions": {}})
K.art('river', {"if": NF('r9_kiteFree'), "group": [{"poly": "295,55 345,110 295,165 245,110", "fill": "#c8504a", "opacity": 0.9},
                                                   {"line": [295, 165, 250, 260], "stroke": "#efe3c4", "width": 2}, {"line": [295, 165, 200, 520], "stroke": "#efe3c4", "width": 1, "opacity": 0.7}]})
KITE_LOOK = ("High in the cottonwood, a kite: red paper gone pink with sun, its tail wound three times around a branch. The string comes all the way down to a low limb, "
             "where someone tied it off, tight, with a lot of knots.")
K.rules('river', 'r9_kite', 'look', R(KITE_LOOK, sset('r9_kiteSeen')))
for v in ('take', 'use', 'open', 'make', 'close'):
    K.rules('river', 'r9_kite', v, R("You pull the string. The kite jerks, the branch holds, and somewhere up there a rib cracks. You stop before the paper tears. Pulling only winds the tail tighter.",
                                     sset('r9_kiteSeen', 'r9_kiteHeld'), GRASP('take'), **({"w": "*"} if v == 'use' else {})))
K.rules('river', 'r9_kite', 'use', R("You pull the string. The kite jerks, the branch holds, and somewhere up there a rib cracks. You stop.", sset('r9_kiteSeen')))
K.rules('river', 'r9_kite', 'stay', R("You take the string in your hand and wait for the wind to do it. The wind comes; the tail only tightens on the branch. Waiting with the string still tied off is still holding on.", sset('r9_kiteSeen', 'r9_kiteHeld')))
K.rules('river', 'r9_kite', 'ask', R("You ask it to come down. It strains toward you on the string, and can't, and pulls the other way, up.", sset('r9_kiteSeen')))
K.rules('river', 'r9_kite', 'soften', R("You lay the string across your palm, loosely. You stop seeing a snag. You see a kite doing what kites do: leaning into the wind, as hard as it can, with nothing to go on but the string. It hums against your hand.", sset('r9_kiteSeen', 'r9_kiteHeld')))
KITE = ("You untie the string from the low limb, knot by knot, and open your hand. For a breath nothing happens. Then the wind takes the slack, the kite lifts, and the tail "
        "unwinds itself from the branch, once, twice, three times, as easily as it went on. It goes up. It doesn't come down. The string runs out through your fingers, "
        "and you let it.")
K.rules('river', 'r9_kite', 'release', R(KITE, sset('r9_kiteFree'), LETGO('take', 'kite'), evo(2), meter(spirit=2),
                                         ripple("You untied Amiya's kite from the cottonwood and let it go up. It didn't come down.", "kite")))
K.rules('river', 'r9_kite', 'release', R("There's nothing in your hand to let go of. The string runs down out of the branches to the low limb, tied off, a long way from you.", sset('r9_kiteSeen'), i=NF('r9_kiteHeld')))
K.puzzle(id='r9_kite', order=65, title="The Kite in the Cottonwood", where='river',
         line="A red kite caught high in the cottonwood, its string tied off below.",
         opens=F('r9_kiteSeen'), done=F('r9_kiteFree'),
         nudge=["\"What holds a kite in a tree? Not the tree.\"", "\"Who tied that string, and why are you still holding it?\""],
         hints={"river": "The kite's string is tied off on a low limb."})
cfg['nbPuzzles']['r9_kite'] = "A kite was caught in the cottonwood. Pulling cracked it, waiting did nothing, because the string was still tied. Untied and let go, the wind unwound it."
drawing('r9_d_kite', "THE KITE KNOWS THE WAY UP", "A red kite very high, with no string at all, and three stick people on a hill with their arms up, and one hand drawn very big, open, with nothing in it. Under it: THE KITE KNOWS THE WAY UP.",
        'r9_kiteFree', "Someone has drawn a fourth person on the hill, small, arms up too.",
        [PAPER, {"poly": "400,60 450,120 400,180 350,120", "fill": "#c8504a"}, {"rect": [0, 400, 800, 120], "fill": "#8aa860"},
         {"rect": [250, 300, 16, 100], "fill": "#3a3a3a"}, {"rect": [300, 290, 16, 110], "fill": "#3a3a3a"}, {"rect": [350, 310, 14, 90], "fill": "#3a3a3a"},
         {"ellipse": [620, 300, 70, 90], "fill": "#e8c8a0"}])

# ---------------------------------------------------------------- G. The Narrow Crock (only Release)
K.hotspot('pantry', {"id": "r9_crock", "name": "Narrow-Necked Crock", "rect": [700, 560, 120, 200], "if": NF('r9_crockDone'), "actions": {}})
K.art('pantry', {"if": NF('r9_crockDone'), "group": [{"rect": [715, 600, 90, 150], "fill": "#8a6a4a", "r": 30}, {"rect": [742, 572, 36, 34], "fill": "#7a5a3a", "r": 6}]},
      {"if": F('r9_crockDone'), "group": [{"rect": [700, 690, 150, 60], "fill": "#8a6a4a", "r": 30}]})
K.rules('pantry', 'r9_crock', 'look', R("A tall stoneware crock with a neck so narrow you'd have to squeeze your hand to get it in. At the bottom, something catches the light: a roll of paper, tied with string.", sset('r9_crockSeen')))
STUCK = ("You squeeze your hand in through the neck and close it on the roll at the bottom. Now your fist won't come back out. You pull. The crock comes with you, heavy, "
         "and knocks the shelf. You're caught, and the only thing holding you is your own hand.")
for v in ('take', 'open', 'make', 'close'):
    K.rules('pantry', 'r9_crock', v, R(STUCK, sset('r9_crockSeen', 'r9_crockStuck'), GRASP('take'), i=NF('r9_crockStuck')),
            R("Your fist is still in the crock. Pulling harder only makes the fist bigger.", i=F('r9_crockStuck')))
K.rules('pantry', 'r9_crock', 'use', R("Nothing you're holding fits through that neck.", w='*'))
K.rules('pantry', 'r9_crock', 'stay', R("You stand there with your hand in a crock. Nothing changes. Nothing is going to, while you hold on.", i=F('r9_crockStuck')),
        R("You sit with the crock a while. The roll at the bottom doesn't come any closer.", sset('r9_crockSeen')))
K.rules('pantry', 'r9_crock', 'ask', R("You ask the crock for it. It's a crock. Its whole nature is to keep things.", sset('r9_crockSeen')))
CROCK = ("You open your hand. Your fingers slide out easy, empty. Then, because there's nothing to hold anymore, you just tip the crock on its side, and the roll of paper "
         "slides out across the shelf to you on its own.")
CROCK0 = ("You let go of wanting what's in it. Then it's easy: you don't reach in at all. You tip the crock on its side, and the roll of paper slides out across the shelf to you on its own.")
K.rules('pantry', 'r9_crock', 'release', R(CROCK, sset('r9_crockDone'), unset('r9_crockStuck'), LETGO('take', 'crock'), evo(2), skill('y_r9crock'), i=F('r9_crockStuck')),
        R("There's nothing in your hand to open. The roll of paper sits at the bottom of the crock, out of reach, and the neck is as narrow as a wrist.", sset('r9_crockSeen')))
skills['y_r9crock'] = {"tag": T, "part": "Yoshua's Journal", "title": "The pickle crock", "source": "story",
                       "hand": "Written as a conversation, Me and You. Rolled tight, tied with kite string.",
                       "text": ["<b>Me:</b> Amiya got her hand stuck in the pickle crock today. Screamed the house down.<br><b>You:</b> How did she get it out?<br><b>Me:</b> She let go of the pickle.<br><b>You:</b> That's it?<br><b>Me:</b> That's all of it. Took me forty years."]}
K.puzzle(id='r9_crock', order=66, title="The Narrow Crock", where='pantry',
         line="Something rolled up at the bottom of a crock with a neck as narrow as a wrist.",
         opens=F('r9_crockSeen'), done=F('r9_crockDone'),
         nudge=["\"How do you catch a monkey? You let it catch itself.\"", "\"What's holding your hand in there?\""],
         hints={"pantry": "The narrow crock sits on the low shelf."})
cfg['nbPuzzles']['r9_crock'] = "A roll of paper at the bottom of a narrow crock. A fist on it couldn't come out. An open hand could, and then the crock gave it up."
drawing('r9_d_jar', "A HAND IN A JAR", "Two drawings side by side. On the left a hand inside a jar, a fist, scribbled hard, red. On the right the same hand outside the jar, open, all five fingers, and the jar lying on its side. Under the left one: STUK. Under the right one: NOT STUK.",
        'r9_crockDone', "Under NOT STUK, someone has added, in pencil: ME TOO.",
        [PAPER, {"rect": [120, 140, 200, 260], "fill": "#c8b090", "r": 40, "opacity": 0.6}, {"ellipse": [220, 330, 45, 40], "fill": "#c0504a"},
         {"rect": [470, 330, 260, 100], "fill": "#c8b090", "r": 40, "opacity": 0.6}, {"ellipse": [560, 200, 55, 60], "fill": "#e8c8a0"}])

# ---------------------------------------------------------------- H. The Doe at First Frost (every verb fails; Be grows; only Be)
K.hotspot('land', {"id": "r9_doe", "name": "Doe at the Frost Line", "rect": [1190, 440, 160, 120], "if": ALL({"act": 5}, NF('r9_doeDone')), "actions": {}})
K.art('land', {"if": ALL({"act": 5}, NF('r9_doeDone')), "brush": "muledeer", "x": 1270, "y": 500, "s": 1.0, "color": "#a08a6a", "antlers": False, "flip": True})
K.rules('land', 'r9_doe', 'look', R("At the frost line along the pasture fence, a doe, gray-brown, her breath smoking. She watches you. She'll go the moment you want anything from her.", sset('r9_doeSeen')))
for v in ('take', 'use', 'open', 'make', 'close'):
    K.rules('land', 'r9_doe', v, R("You take one step toward her. She's gone, three bounds and over the fence. A minute later she's back at the frost line, watching, exactly as far away as before.", sset('r9_doeSeen'), **({"w": "*"} if v == 'use' else {})))
K.rules('land', 'r9_doe', 'use', R("You take one step toward her. She's gone, three bounds and over the fence. A minute later she's back, exactly as far away as before.", sset('r9_doeSeen')))
TRIES = {"stay": "You stay very still and wait for her to come closer. She can feel the waiting. She stays exactly where she is.",
         "soften": "You soften your eyes, and your shoulders, and your breath. She lowers her head to the frosted grass, then lifts it again to check on you. You are still someone checking on her.",
         "release": "You let go of wanting her closer. Nearly. Some of the wanting is still there, under the letting go, and she knows.",
         "ask": "You ask her, without words, to come. She flicks one ear. A request is still a pull.",
         "listen": "Her breath, and the grass creaking under her hooves as it thaws. Your own heart, louder than either."}
for v, t in TRIES.items():
    K.rules('land', 'r9_doe', v, R(t, sset('r9_doe_' + v, 'r9_doeSeen'), i=NF('r9_beGrown')),
            R(t))
TRIED = [ALL(F('r9_doe_' + a), F('r9_doe_' + b), F('r9_doe_' + c)) for a, b, c in
         [('stay', 'soften', 'release'), ('stay', 'soften', 'ask'), ('stay', 'release', 'ask'), ('soften', 'release', 'ask'), ('stay', 'listen', 'ask'),
          ('soften', 'listen', 'release'), ('stay', 'soften', 'listen'), ('release', 'ask', 'listen'), ('stay', 'release', 'listen'), ('soften', 'ask', 'listen')]]
K.event({"id": "r9_beGrows", "room": "land", "if": ALL({"act": 5}, NF('r9_beGrown'), ANY(*TRIED)),
         "text": "<span class=\"newverb\">You've tried every way of being still that you know, and every one of them was still a way of wanting something. So you stop. Not trying to stop. Just stopping. BE grows in your hands, the last one.</span>",
         "do": [sset('r9_beGrown')]})
DOE = ("There is the frost, and the fence, and the doe, and no one standing apart from it, watching. She crosses the pasture. She passes close enough to touch, and doesn't stop, "
       "and doesn't need to. Where she passed, the frost on the grass has melted in the shape of four small hooves, and one bare hand.")
K.rules('land', 'r9_doe', 'be', R(DOE, sset('r9_doeDone'), evo(3), meter(spirit=2), ripple("At first frost a doe walked past you close enough to touch.", "stag")))
K.puzzle(id='r9_doe', order=67, title="The Doe at First Frost", where='land',
         line="A doe at the frost line. She goes the moment you want anything.",
         opens=F('r9_doeSeen'), done=F('r9_doeDone'),
         nudge=["\"Every way of reaching for her is still reaching.\"", "\"What's left when you've stopped trying not to try?\""],
         hints={"land": "The doe waits at the frost line."})
cfg['nbPuzzles']['r9_doe'] = "A doe at first frost. Every verb, even the quiet ones, was a way of wanting her closer. When there was no one left wanting, she walked past close enough to touch."
drawing('r9_d_deer', "PAPA IS BEING A TREE", "A deer, very carefully, every leg, walking past a tall brown shape with leaves on its head and two eyes shut. Under it: THE DEER DOES NOT SEE PAPA. PAPA IS BEING A TREE.",
        'r9_doeDone', "There are two trees now. The second one is smaller, and its eyes are shut too.",
        [PAPER, {"rect": [0, 420, 800, 100], "fill": "#e8ecf0"}, {"ellipse": [300, 330, 90, 45], "fill": "#a08a6a"}, {"rect": [230, 360, 10, 70], "fill": "#a08a6a"},
         {"rect": [360, 360, 10, 70], "fill": "#a08a6a"}, {"rect": [560, 180, 60, 250], "fill": "#6a4a2a"}, {"ellipse": [590, 160, 90, 70], "fill": "#5a8a4a"}])

# ---------------------------------------------------------------- I. The Fourth Chair (only Be)
K.rules('kitchen', 'table', 'look', R("Four chairs. Three are worn pale where someone sat every day. The fourth is new wood, never sat in, pulled out a little from the table, the way you'd pull it out for someone.",
                                      sset('r9_chairSeen'), i=ALL({"act": 5}, NF('r9_chairDone'))))
K.rules('kitchen', 'table', 'stay', R("You sit in the new chair and wait. For someone to come in, for the kettle, for a reason. Nobody comes. Waiting is a way of being somewhere else.",
                                      sset('r9_chairSeen'), i=ALL({"act": 5}, NF('r9_chairDone'))))
K.rules('kitchen', 'table', 'soften', R("You stop seeing an empty chair. It's a chair. It's only empty if you're waiting for someone.", sset('r9_chairSeen'), i=ALL({"act": 5}, NF('r9_chairDone'))))
K.rules('kitchen', 'table', 'release', R("You let go of whoever the chair is for. It doesn't feel emptier. It doesn't feel fuller.", sset('r9_chairSeen'), i=ALL({"act": 5}, NF('r9_chairDone'))))
CHAIR = ("You sit in the new chair, and there is nothing you're waiting for. The table, the light on it, the stove ticking, and no one at the table who is missing anyone. "
         "When you get up, there are four plates set, and four cups, and the cup at your place is warm.")
K.rules('kitchen', 'table', 'be', R(CHAIR, sset('r9_chairDone'), evo(3), meter(spirit=2), ripple("At first frost you sat in the fourth chair, and nobody was missing.", "year")),
        R("Four chairs, four plates. Nothing to do. Nobody doing it.", i=F('r9_chairDone')))
K.puzzle(id='r9_chair', order=68, title="The Fourth Chair", where='kitchen',
         line="Three worn chairs and one new one, pulled out a little.",
         opens=ALL({"act": 5}, F('r9_chairSeen')), done=F('r9_chairDone'),
         nudge=["\"A chair you're waiting in is not a chair you're sitting in.\"", "\"Who is it for, if nobody's coming?\""],
         hints={"kitchen": "The fourth chair is pulled out a little."})
cfg['nbPuzzles']['r9_chair'] = "The fourth chair was only empty while you waited in it. When you were simply there, the table was set for four."
drawing('r9_d_table', "FOUR AT THE TABLE", "The long table from above, four plates, three people with round heads, and the fourth chair drawn in very lightly, nobody in it yet, just a smile floating where a face would be. Under it: FOUR AT THE TABLE. ONE IS NOBODY YET.",
        'r9_chairDone', "The floating smile has a face around it now, drawn in pencil, not crayon.",
        [PAPER, {"rect": [150, 180, 500, 160], "fill": "#c8a070", "r": 10}, {"ellipse": [230, 260, 30, 30], "fill": "#f0f0f0"}, {"ellipse": [400, 260, 30, 30], "fill": "#f0f0f0"},
         {"ellipse": [570, 260, 30, 30], "fill": "#f0f0f0"}, {"ellipse": [400, 400, 40, 40], "fill": "#f0f0f0", "opacity": 0.5}])

# Amiya's room: the drawings of things you haven't done yet (each a clue for a puzzle elsewhere)
AM_LOOKS = [
    ('r9_d_bees', ALL({"seen": "orchard"}, {"act": 2}), "Pinned low, one you haven't seen: a brown beard of bees on a branch, a box underneath, and a tall man shaking the branch so hard his hat flies off. HURRY PAPA."),
    ('r9_d_jar', {"act": 2}, "A new one, pinned crooked: a fist in a jar, scribbled red, STUK; beside it the same hand out of the jar, open, and the jar on its side. NOT STUK."),
    ('r9_d_kite', {"act": 3}, "One you missed, up high: a red kite with no string at all, three stick people on a hill with their arms up, and one big open hand with nothing in it. THE KITE KNOWS THE WAY UP."),
    ('r9_d_deer', {"act": 4}, "Pinned at her eye height, newer than the rest: a deer walking past a tall brown shape with leaves on its head and its eyes shut. THE DEER DOES NOT SEE PAPA. PAPA IS BEING A TREE."),
    ('r9_d_table', {"act": 4}, "The last one in the row: the long table from above, four plates, three people, and the fourth chair drawn very lightly, just a smile floating over it. FOUR AT THE TABLE. ONE IS NOBODY YET."),
]
draw = K.hs('amiya', 'drawings')
looks = draw['actions']['look']
gi = next(i for i, r in enumerate(looks) if r.get('if') == {"flag": "ajaClue1"})
looks[gi:gi] = [dict(R(t + " The paper is yellow with age.", skill(sid), i=ALL(c, {"not": {"skill": sid}})), tag=T) for sid, c, t in AM_LOOKS]
CLOSED = ANY(*[ALL({"skill": s}, F(f)) for s, f in [('r9_d_hen', 'r9_henDone'), ('r9_d_bees', 'swarm_boxed'), ('r9_d_jar', 'r9_crockDone'),
                                                    ('r9_d_kite', 'r9_kiteFree'), ('r9_d_deer', 'r9_doeDone'), ('r9_d_table', 'r9_chairDone')]])
cfg['patterns'] = [p for p in cfg['patterns'] if p.get('tag') != T] + [
    {"tag": T, "id": "r9_drawn", "glyph": "ring", "title": "She drew it before you did it", "when": CLOSED},
    {"tag": T, "id": "r9_window", "glyph": "hand", "title": "Some moments want your hands, now", "when": ANY(F('swarm_boxed'), F('r9_hawkSaved'))},
    {"tag": T, "id": "r9_refused", "glyph": "hand", "title": "A no is an answer", "when": ANY(F('r9_henRefused'), F('r9_starterAsked'))},
    {"tag": T, "id": "r9_wrote", "glyph": "circle", "title": "You wrote back, and it was already written", "when": ANY(F('shown_y_me2'), F('shown_y_me3'), F('shown_y_me4'), F('shown_y_r9pocket'))},
]

# ====================================================================== 4. the loop: replies in the margins, a letter for whoever comes next
PROMPT = "There's room under the last line, and the notebook's pencil is on its string. What do you say back?"
REPLIES = {
    'y_me2': {"on": "y_me1", "where": "the page from the kidding board", "options": [
        {"text": "\"Both of us.\"", "past": "<b>You:</b> Both of us.<br><b>Me:</b> Aja says that's the right answer. She says it like she's heard it before."},
        {"text": "\"Tell Aja I said hi.\"", "past": "<b>You:</b> Tell Aja I said hi.<br><b>Aja:</b> Hi back. (He doesn't know I write in here.)"},
        {"text": "\"I'm not sure I'm the one reading.\"", "past": "<b>You:</b> I'm not sure I'm the one reading.<br><b>Me:</b> Neither am I. Keep going anyway."}]},
    'y_me3': {"on": "y_me2", "where": "the page from the cottonwood roots", "options": [
        {"text": "\"I'm scared up here.\"", "past": "<b>You:</b> I'm scared up here.<br><b>Me:</b> Good. So was I. It passes. Not all at once."},
        {"text": "\"I looked up. What was I supposed to see?\"", "past": "<b>You:</b> I looked up. What was I supposed to see?<br><b>Me:</b> Who was looking."},
        {"text": "\"Who are you writing to?\"", "past": "<b>You:</b> Who are you writing to?<br><b>Me:</b> You keep asking that. I keep writing it down."}]},
    'y_me4': {"on": "y_me3", "where": "the page from the woodbox", "options": [
        {"text": "\"I keep your fire going.\"", "past": "<b>You:</b> I keep your fire going.<br><b>Me:</b> I know. Some nights the coals are still warm when I come down, and I never banked them."},
        {"text": "\"Where did you go?\"", "past": "<b>You:</b> Where did you go?<br><b>Me:</b> Not far. About as far as the other side of this page."},
        {"text": "\"It feels like you're talking to me.\"", "past": "<b>You:</b> It feels like you're talking to me.<br><b>Me:</b> It feels like you're answering."}]},
    'y_r9pocket': {"on": "y_mecoat", "where": "the page from the coat pocket", "options": [
        {"text": "\"I saw a man too.\"", "past": "<b>You:</b> I saw a man too.<br><b>Me:</b> Then you've met him. He's been waiting for you to see a coat."},
        {"text": "\"Tell Amiya it's only a coat.\"", "past": "<b>Amiya:</b> I KNOW ITS A COAT. ITS ALSO A MAN."},
        {"text": "\"Was it you, in the north field?\"", "past": "<b>You:</b> Was it you, in the north field?<br><b>Me:</b> Ask me in a year."}]},
}
cfg['replies'] = {k: {"on": v['on'], "options": v['options']} for k, v in REPLIES.items()}
for page, r in REPLIES.items():
    opts = [{"text": o['text'], "then": [{"text": "You write it small, under the last line, in pencil. Your handwriting looks strange next to his.", "do": [{"reply": [page, i]}, evo(1)]}]}
            for i, o in enumerate(r['options'])]
    opts.append({"text": "Leave the margin blank.", "then": [{"text": "You leave it. Some pages are for reading.", "do": [sset('wrote_' + page)]}]})
    K.event({"id": "r9_rep_" + page, "room": "frontroom", "if": ALL({"skill": page}, NF('wrote_' + page)),
             "do": [{"choice": {"prompt": f"You're still thinking about {r['where']}. {PROMPT}", "options": opts, "always": True}}]})
    on = skills.get(r['on'])
    if on and not any('{reply:' in t for t in on['text']):
        on['text'] = on['text'][:-1] + [on['text'][-1] + "{reply:%s}" % page]
if 'y_me5' in skills and not any('{when r9_wrote}' in t for t in skills['y_me5']['text']):
    skills['y_me5']['text'].append("{when r9_wrote}<span class=\"pastreply\"><b>Me:</b> You wrote back. I've got your answers here, in the margins, in our hands, from before you wrote them.</span>{/when}")
for sid in ('y_me1', 'y_me2', 'y_me3', 'y_mecoat'):
    if sid in skills: skills[sid]['hand'] = skills[sid].get('hand', '') + " Some lines in the margin are in a rounder hand."

# a letter for whoever comes next: the mailbox, late in the year
NOTES = [{"text": "Juniper is kind and Bramble is not. Ask before you take. Something always says no first."},
         {"text": "Don't look for me. You'll understand later."},
         {"text": "The key is where the rain once went."}]
cfg['leaveNotes'] = NOTES
NOTE_DO = [{"choice": {"prompt": "The mailbox is empty, its flag down. You have the notebook's pencil, and the back of a seed packet. Whoever comes up this road next will open this. What do you say to them?",
                       "always": True,
                       "options": [{"text": "\"%s\"" % n['text'], "then": [{"text": "You fold it twice, write TO WHOEVER COMES NEXT on the outside, and put the flag up.", "do": [{"leaveNote": i}, evo(2), meter(spirit=1)]}]}
                                   for i, n in enumerate(NOTES)] + [{"text": "Leave it empty. They'll find their own way.", "then": [{"text": "You put the flag down and leave it empty. The road is quiet.", "do": [sset('r9_noteDeclined')]}]}]}}]
LETTER_COND = ALL({"act": 4}, F('gotLetter'), NF('r9_noteLeft'), NF('r9_noteDeclined'), {"not": ALL(F('crayon_gap'), NF('crayon_got'))})
for v in ('ask', 'open', 'use'):
    K.rules('gate', 'mailbox', v, R(None, *NOTE_DO, i=LETTER_COND))
K.rules('gate', 'mailbox', 'look', R("The flag is up. Your letter is inside, TO WHOEVER COMES NEXT, in your hand.", i=F('r9_noteLeft')))
let = K.items['items']['letter']
la = let.setdefault('actions', {}).setdefault('look', [])
if isinstance(la, dict): la = let['actions']['look'] = [la]
base = la[-1]['text'] if la and la[-1].get('text') else let.get('look', '')
la.insert(0, {"tag": T, "if": F('r9_noteLeft'), "text": base + " On the back, in pencil, in a hand you know better every day, a line you'd swear wasn't there in April: \"{leftNote}\""})

# ====================================================================== 5. cut the slogans the testers flagged (the owner's own quotes stay)
CUTS = [(" To think about your future is to live in your present.", ""),
        ("<i>As the sun sets in the distance, it dances a sweet delight, gently floating away to make room for night. I watch with open eyes, mind still, heart aligned. Suddenly all is clear, the way to exist exists right here.</i> ", ""),
        ("Scratched on a flat stone: IT IS IN BEING WITH THE SEASONS, THE CYCLES, THE CHANGES, THAT WE FIND OUT WHO WE ACTUALLY ARE (WHICH IRONICALLY IS NO ONE).",
         "Scratched on a flat stone, worn almost smooth: a ring of little marks, one for each new moon, going all the way around and starting again."),
        ("A flat stone by the bench, words scratched into it: IT IS IN BEING WITH THE SEASONS, THE CYCLES, THE CHANGES, THAT WE FIND OUT WHO WE ACTUALLY ARE (WHICH IRONICALLY IS NO ONE).",
         "A flat stone by the bench, worn almost smooth: a ring of little marks, one for each new moon, going all the way around and starting again.")]
def cut(o):
    for k, v in list(o.items()):
        if isinstance(v, str):
            for a, b in CUTS:
                if a in v: v = v.replace(a, b)
            o[k] = v
        elif isinstance(v, list):
            o[k] = [x if not isinstance(x, str) else next((x.replace(a, b) for a, b in CUTS if a in x), x) for x in v]
for r in K.rooms.values(): walk(r, cut)
walk(cfg, cut)
for sk in skills.values(): walk(sk, cut)
# a sun with no tin-paper poem: the paper says only the drawing now
for h in K.room('cellar')['hotspots']:
    if h['id'] == 'sunclock_hollow':
        def fixpaper(o):
            for k, v in list(o.items()):
                if isinstance(v, str) and "a folded paper in Yoshua's" in v and "Under it, in crayon" in v:
                    o[k] = v.replace("a folded paper in Yoshua's tall slanted hand: Under it, in crayon,", "a folded paper, and on it, in crayon,").replace(
                        "a folded paper in Yoshua's quick, slanting hand: Under it, in crayon,", "a folded paper, and on it, in crayon,")
        walk(h, fixpaper)
for v in cfg.get('visions', {}).values():
    if isinstance(v, dict) and isinstance(v.get('steps'), list):
        v['steps'] = [x for x in v['steps'] if x != "Fire burns. Illusion burns."]
if 'f_five' in skills:
    skills['f_five']['text'] = [t for t in skills['f_five']['text'] if 'million times over' not in t] or skills['f_five']['text']
    skills['f_five']['text'] = [t.replace("A million is not an exaggeration. I've been counting.", "I failed at most of it at least once. Some of it I'm still failing at. I keep a list.") for t in skills['f_five']['text']]

# help: the new rules of the bar
cfg['help'] = [h for h in cfg.get('help', []) if 'Letting go is earned' not in h]
cfg['help'].insert(3, "<b>Letting go is earned.</b> A doing verb fades when you choose the softer way, again and again, and grips back when you grab. Ask can be refused: a no is an answer, and it tells you something.")

# the story's own moments show even in a place that hasn't woken yet
for rid, hids in (('orchard', ('swarm', 'swarm_box')), ('land', ('r9_hens', 'r9_doe')), ('cellar', ('r9_shape',)), ('river', ('r9_kite',)), ('pantry', ('r9_crock',))):
    ER = K.room(rid).setdefault('early', [])
    for h in hids:
        if h not in ER: ER.append(h)

K.save()
_save('skills.json', skills)
print('r9verbs ok:', len([p for p in cfg['puzzles'] if p.get('tag') == T]), 'puzzles;', len(REPLIES), 'reply pages')
