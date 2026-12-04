"""Round 9, time: story beats and Thread steps tick ONLY when the player does the thing.

Runs last in the chain (after r8fix, and after r8depth when it's there). Tagged 'r9time', idempotent:
unstory.py restores the pre-story files first, and every in-place edit here checks before it changes.

1. Deeds, not clocks. No Thread step is done by a season or a day count. Duplicate steps are gone
   (the second all-night vigil, the second "back of the cellar"). Steps that used to vanish when a
   season turned now stay, open, until you do them. A stalled step gets a world nudge (js/engine.js
   stallTick: step.stall lines here, or one made from step.where), never an auto-tick.
2. The climax waits for you: the first frost needs the winter fire laid AND you sitting on the worn
   floor under the hill. The Circle is walked to, not jumped to.
3. Beats in order: the cellar key is in the old heap only after the note that says to dig; the
   trapdoor opens when you unlock it, not when you walk down; the family's notes (th3, th5..th9) are
   found when you do something in their place, never by walking in.
4. The cookstove is one state machine: cold, lit, smoking, swifts nesting, flue cold after they've
   flown, and the winter fire laid in any of them. Look, listen, open, stay, ask and every use agree.
5. A long list of contradictions (see the bottom).
"""
import copy, json
from chainlib import *

K = Kit('r9time')
cfg, ITEMS = K.cfg, K.items['items']
T = 'r9time'


def rules_of(rid, hid, verb):
    a = K.hs(rid, hid).setdefault('actions', {}).get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    K.hs(rid, hid)['actions'][verb] = a
    return a
def ev(eid): return next(e for e in cfg['events'] if e['id'] == eid)
def has_ev(eid): return any(e['id'] == eid for e in cfg['events'])
def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in list(o.values()): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)
def retext(where, old, new):
    n = [0]
    def fn(d):
        for k, v in list(d.items()):
            if isinstance(v, str) and old in v: d[k] = v.replace(old, new); n[0] += 1
            elif isinstance(v, list):
                for i, x in enumerate(v):
                    if isinstance(x, str) and old in x: v[i] = x.replace(old, new); n[0] += 1
    walk(where, fn)
    return n[0]
def add_if(rule, cond):
    """AND a condition onto a rule, once."""
    cur = rule.get('if')
    if cur == cond or (isinstance(cur, dict) and cond in cur.get('all', [])): return
    rule['if'] = ALL(cur, cond) if cur else cond


# ================================================================ 1. the Thread: deeds only
thread = next(q for q in cfg['quests'] if q.get('tag') == 'thread')
S = thread['steps']
def st(t): return next(s for s in S if s['t'] == t)
VIGIL = 'Sit up all night by the fire, at the fire circle.'
# duplicates out: the second vigil, and the r8 "back of the cellar" beside the note's own
vig = [s for s in S if s['t'] == VIGIL]
for d in vig[1:]: S.remove(d)
S[:] = [s for s in S if s['t'] != "When you're ready, light the lantern and go to the back of the cellar."]

PICKED = ANY(F('berriesDrying'), F('gotBerries'), F('gotApples'))
# with r9depth in the chain, picking alone isn't the beat: you leave a share (r9_shared), or sit and see who else it's for
SHARED = F('r9_shared') if 'r9_shared' in json.dumps(cfg['events']) else PICKED
FRUIT = ANY(SHARED, F('orchardWatched'))
fruit = st("\"Fruit is coming on the old trees. The rest isn't only yours.\"")
fruit['done'] = ANY(FRUIT, F('th7'))
fruit['stall'] = ["Waxwings pour over the house toward the orchard, hundreds of them, talking all at once.",
                  "At dusk something heavy moves at the far end of the orchard and a branch shakes, and then it's quiet."]
st('Something of theirs is waiting in the orchard.')['show'] = ALL(F('th6'), FRUIT)

v = st(VIGIL)
v['show'] = ALL(F('th7'), {"act": 3}, F('fireMade'))
v['done'] = F('nightVigil')
v['where'] = 'fire'
v['stall'] = ["At dusk, from the fire circle, a crackle, though nobody's there. When you look, only the ring, and the long dark coming.",
              "Bigu sits by the cold ring at sundown with her paws tucked under, facing the dark, as if she's saving you a place."]

wf = st('Lay the winter fire in the cookstove: a tinder bundle, kindling, dry wood.')
wf['show'] = ANY({"phase": "Early Fall"}, F('deepOpen'), F('winterFireLaid'))
wf['where'] = 'kitchen'
wf['stall'] = ["A cold draft finds you in the kitchen, pouring down out of the empty firebox. The first real cold isn't far.",
               "Bigu sits in front of the cookstove and stares at it, the way she stares at a door she wants opened."]

stag = st("\"Something pale comes to the north field at summer's end. Leave the bow.\"")
stag['where'] = 'range'
stag['stall'] = ["At the far end of the north field, at the edge of a mist that shouldn't be there, something pale lifts its head. Then it's gone.",
                 "The deer have stopped coming to the garden. All of them, at once, as if something called them north."]
st('Something of theirs is waiting at the north field.')['where'] = 'range'
st('Something of theirs is waiting at the build site.')['where'] = 'build'

back = st("\"When you're ready, light the lantern and go to the back of the cellar.\"")
back['show'] = ANY(F('th9'), F('deepOpen'), ALL({"phase": "Early Fall"}, {"act": 4}))
back['stall'] = ["From under the kitchen floor, faint: a knock. Patient. Not asking to be let in."]
low = st('Go through the low door, under the hill.')
low['where'] = 'cellar'
low['stall'] = ["Warm air breathes up the cellar steps, smelling of bread and earth, from somewhere deeper than the cellar."]
floor = st('Sit on the worn floor under the hill, and stay.')
floor['where'] = 'underhill'
floor['stall'] = ["Under the kitchen floor, so faint you might be imagining it: someone settling down to sit, and a long breath out.",
                  "Bigu goes down the cellar steps and doesn't come back up. When you look, she's sitting under the hill, in the worn place, waiting."]
frost = st('Wait for the first frost. Go where you like. Listen to things.')
frost['why'] = "The fire is laid. You've sat where they sat. The cold is coming; let the days go by."
last = st('Up on the hill, the light is waiting. Go to it, and stay.')
last['where'] = 'circle'
last['why'] = "Stay with the light in the middle, and choose."
# the climax chain leads once it shows; earlier steps not done yet stay open (never ticked for you)
for s in (wf, back, low, floor, frost, last): s['lead'] = True
for t, w in [('Open the gate.', 'gate'), ('Make fire the old way, at the fire circle.', 'fire'), ('Carry the fire home to the cookstove.', 'kitchen'),
             ('The goats are calling. Milk them in the barn.', 'barn'), ('Something of theirs is waiting at the compost yard.', 'compost'),
             ('Something of theirs is waiting in the cellar.', 'kitchen'), ('Something of theirs is waiting in the garden.', 'garden'),
             ('Something of theirs is waiting down by the river.', 'river')]:
    s = st(t); s.setdefault('where', w)
st('Something of theirs is waiting in the cellar.')['stall'] = ["Bigu sits on the rug over the cellar trapdoor and won't move, the way cats sit on the one thing you need."]
st('Carry the fire home to the cookstove.')['stall'] = ["The kitchen is cold enough to see your breath. The cookstove's door hangs open, waiting."]

# ================================================================ 2. seasons: by time, but never past a beat
G = cfg['seasonGates']
G[4] = ALL(F('winterFireLaid'), F('noticedFine'))  # the frost waits for the fire and for the floor
cfg['seasonMinDays'] = [0, 2, 3, 3, 2]
cfg['gateWords'] = dict(cfg.get('gateWords') or {}, noticedFine='you, sitting on the worn floor under the hill')
fin = ev('frostFinale')
fin['if'] = ALL({"phase": "First Frost"}, F('noticedFine'))
fin['text'] = "Silver on everything: the fence rails, the woodpile, the bare beds."
fin['do'] = [{"rules": [R("The house is warm and the cellar is full.", i={"meter": ["food", ">=", 5]}),
                        R("The house is warm. The cellar shelves are thinner than you'd like, but what's there is there.")]},
             {"text": "And up on the hill, at dusk, a light like noon. Up on the hill, the light is waiting."},
             sset('frostCame')]
a5 = ev('act5')
a5["if"] = ALL({"actIs": [4]}, F("noticedFine"), F("frostCame"))  # after the silver morning, the map folds
a5['text'] = ("<span class=\"phase\">The map folds.</span> For a breath you stand in every place you've tended at once, and in the middle, "
              "the light from Amiya's last drawing. Then you're back where you were. Up on the hill, the light is waiting for you to walk to it.")
a5['do'] = [{"act": 5}]
cfg['phaseText'][5] = "The cold has come."
ch = ev('chinook')
ch['if'] = ALL({"phase": "Early Fall"}, {"elapsed": ["season4", 1]})  # a day after the season turns, not on its heels
for eid in ('smoke_clear', 'smoke_south'):  # the swifts fly once
    add_if(ev(eid), NF('smoke_flown'))
# mail comes to the mailbox: you hear of it near the house, not out in the hills
for eid in ('vo_delia', 'vo_martin', 'y2_delia', 'vo_delia2'):
    if has_ev(eid): add_if(ev(eid), {"room": ["gate", "land", "kitchen", "frontroom", "barn"]})

# ---- the family's notes are found by doing something in their place, never by walking in
for eid in ('th3', 'th5', 'th6', 'th7', 'th8', 'th9'):
    ev(eid)['deed'] = True
th7 = ev('th7')
th7['if'] = ALL(F('th6'), FRUIT, NF('th7'))
# the orchard in the gap between berries and apples: sit with it, and see who else it's for
K.rules('orchard', 'apples', 'stay',
        R("You sit under the old trees until the light goes long. Waxwings work the high branches, and at dusk something heavier "
          "shakes a limb at the far end of the row. Not all of it is yours. It never was.", sset('orchardWatched'), evo(1),
          i=ALL(F('th6'), PICKED, NF('orchardWatched'))))

# ---- the stag: it waits past summer's end, and what you do matters
sg = ev('stag')
sg['deed'] = True  # it comes while you're there, doing something (waiting, looking), never as you walk in
SEASON_STAG = ALL(ANY({"phase": "Late Summer"}, {"phase": "Early Fall"}), NF('stagDone'))
K.rules('range', 'northfield', 'stay', R("You stand in the grass and wait. The air goes still.", i=SEASON_STAG))
K.rules('range', 'northfield', 'look', R("Grass and an old backstop. The air feels like waiting. A mist is gathering at the far end that wasn't there a moment ago.", i=SEASON_STAG))
if not any('waited for you anyway' in json.dumps(d) for d in sg['do']):
    sg['do'].insert(0, {"rules": [R("Summer's end has come and gone. It waited for you anyway.", i={"phase": "Early Fall"})]})
for o in sg['do'][-1]['choice']['options']:
    if o['text'].startswith('Shout and wave'):
        o['then'] = [R("You shout, and wave your arms, and it finishes looking at you. Then it turns and walks through the backstop as if the earth were fog. "
                       "Where it stood, nothing: no track, no trail. Only the grass, flattened, slowly standing back up.",
                       unset('stagHere'), sset('stagShooed'), meter(spirit=-1),
                       ripple("You drove the pale stag off the range. It went through the backstop like fog, and left no trail.", "stag"))]
sa = ev('stagAfter')
rl = sa['do'][0]['rules']
if not any(r.get('tag') == T for r in rl):
    rl.insert(len(rl) - 1, {"tag": T, "if": F('stagShooed'), "text": "No deer come near the place all fall. The garden is safe, and the draw is empty at dusk. You find you miss them.",
                            "do": [ripple("After you drove the stag off, the deer kept away all fall.", "stag")]})

# ---- the hail: the storm and the wreck are one scene
hail = ev('hail')
wreck = {"rules": [{"if": NF('hailDone'), "text": "<span class=\"down\">Then sun, on a ruin.</span> Chard in ribbons, squash leaves like lace, beans stripped.", "do": copy.deepcopy(hail['do'])}]}
for o in ev('st_hailFear')['do'][0]['choice']['options']:
    o['then'][0]['do'] = [d for d in o['then'][0]['do'] if not (isinstance(d, dict) and 'Then sun, on a ruin' in json.dumps(d))] + [copy.deepcopy(wreck)]

# ---- Emma comes down the creek before she's sitting at your fire
K.event({"id": "emma_arrives", "room": "fire", "if": ALL({"phase": "Early Summer"}, F('fireMade'), NF('ringKilled'), NF('emmaMet'), {"count": ["talk_emma", "==", 0]}),
         "text": "Someone is at the ring when you come down the path: a woman with wild hair and bare feet, feeding your fire as if she'd done it all her life. "
                 "\"Emma,\" she says, not getting up. \"I walk the creek. Your smoke said somebody was finally home.\"",
         "do": [sset('emmaMet')]})
emma = K.hs('fire', 'emma')
add_if(emma, ANY(F('emmaMet'), {"count": ["talk_emma", ">=", 1]}))
for r in rules_of('fire', 'emma', 'speak'):
    if 'Take it the same day' in str(r.get('text', '')):
        r['do'] = [d for d in r.get('do', []) if d != sset('emmaRoadkill')] + [sset('emmaRoadkill')]
for o in ev('roadsideDeer')['do'][0]['choice']['options']:
    if o['text'] == 'Take what can be used.': o['if'] = ANY(F('butcheryTaught'), F('emmaRoadkill'))

# ================================================================ 3. beats in order
# ---- the key is in the old heap only once the note has told you to dig
fin_rules = [('use', r) for r in rules_of('compost', 'finished', 'use')] + [('take', r) for r in rules_of('compost', 'finished', 'take')]
for verb, r in fin_rules:
    if not isinstance(r, dict): continue
    if any(isinstance(d, dict) and d.get('set') == 'cellarKey' for d in (r.get('do') or [])):
        add_if(r, F('th3'))
    for d in r.get('do', []) or []:
        if isinstance(d, dict) and 'rules' in d:
            for rr in d['rules']:
                if '"set": "cellarKey"' in json.dumps(rr.get('do', [])): add_if(rr, F('th3'))

# ---- the trapdoor opens when you unlock it
kit = K.room('kitchen')
# one trapdoor: r9depth's (if it ran first) gives way to this one, keeping its heave-on-the-ring failure
kit['hotspots'] = [h for h in kit['hotspots'] if h['id'] != 'trapdoor']
kx = next(e for e in kit['exits'] if e['to'] == 'cellar')
kx['if'] = ANY(F('cellarOpen'), {"seen": "cellar"})
kx['via'] = ['trapdoor']
kx['blocked'] = "The cellar trapdoor is padlocked. A tag in Yoshua's quick, slanting hand: THE LAND WILL FEED YOU IF YOU FEED IT FIRST."
UNLOCK = ("The key turns stiffly, then all at once. The padlock drops open into your palm. You hang it on the hasp, key and all, "
          "and lift the trapdoor on cool air that smells of apples remembered.")
K.hotspot('kitchen', {"id": "trapdoor", "name": "Cellar Trapdoor", "rect": [560, 880, 300, 110],
    "if": ALL(F('cellarKey'), NF('cellarOpen'), {"not": {"seen": "cellar"}}),
    "art": [{"rect": [575, 900, 270, 80], "fill": "#5a3e28", "r": 6}, {"rect": [585, 908, 250, 64], "fill": "#6b4a30", "r": 4},
            {"ellipse": [710, 940, 16, 12], "fill": "none", "stroke": "#2a2a2a", "sw": 4}, {"rect": [790, 925, 22, 28], "fill": "#b8923a", "r": 4}],
    "actions": {"look": "Under the rug, a trapdoor with an iron ring, and a brass padlock through the hasp.",
                "use": [R(UNLOCK, take('cellar_key'), sset('cellarOpen'), w='cellar_key'), {"with": "*", "text": "It doesn't fit the padlock. Brass wants brass."}],
                "open": [R(UNLOCK, take('cellar_key'), sset('cellarOpen'), i={"has": "cellar_key"}), R("You heave on the ring. The padlock holds. Brass keeps its promises.")],
                "take": [R("You heave on the ring. The padlock holds. Brass keeps its promises.")],
                "ask": [R(UNLOCK, take('cellar_key'), sset('cellarOpen'), i={"has": "cellar_key"}), R("The padlock holds. Whatever's below waits.")],
                "listen": "Cool air through the cracks, and under it, very faint, a knock. Patient."}})

# ================================================================ 4. the cookstove: one state machine
SMK = ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_flown'))
NEST = ALL(F('smoke_wait'), NF('smoke_flown'), NF('smoke_fixed'))
FLOWN = ALL(F('smoke_flown'), NF('smoke_fixed'))
COLD = NF('stoveLit')
COLDISH = ANY(NEST, FLOWN)
LAID = F('winterFireLaid')
LIT = ALL(F('stoveLit'), {"not": SMK}, {"not": COLDISH})
FUEL = ['tinder_bundle', 'dry_grass', 'straw']
FLAME = ['ember_pot', 'fire_plough']
K.rules('kitchen', 'stove', 'look',
        R("Cold. The winter fire is laid in the box, ready. Up the flue, faint, the swifts: you're cooking at the fire circle until they fly.", i=ALL(NEST, LAID)),
        R("Cold. Up the flue, faint, the swifts. You're cooking at the fire circle until they fly.", i=NEST),
        R("Cold, and the winter fire laid in the box: tinder, kindling, split wood. The flue above it is empty and cold, and a cold flue won't pull.", i=ALL(FLOWN, LAID)),
        R("Cold and quiet. The flue is empty now; it only needs warming to draw.", i=FLOWN),
        R("Smoke seeps from every seam and hangs under the ceiling. Behind it, the winter fire's makings wait on the hearth, laid ready.", i=ALL(SMK, LAID)),
        R("Lit and ticking, the firebox glowing. Beside it on the hearth, the winter fire's makings are laid ready: tinder, kindling, split wood.", i=ALL(LIT, LAID)),
        R("A black cast-iron cookstove, cold, with the winter fire laid in it, ready for a coal.", i=ALL(COLD, LAID)))
K.rules('kitchen', 'stove', 'listen',
        R("Nothing. Cold iron makes no sound.", i=ALL(COLD, {"not": ALL({"act": 5}, NF('st_note_kitchen'))})),
        R("Up the pipe, faint and steady: cheeping.", i=NEST),
        R("Nothing up the pipe now. Just cold air sliding down it.", i=FLOWN))
OPENC = "You swing the firebox door. Cold ash, and the smell of old fires."
K.rules('kitchen', 'stove', 'open',
        R(OPENC + " The winter fire sits laid inside, ready for one coal's worth of flame.", i=ALL(ANY(COLD, COLDISH), LAID)),
        R(OPENC, i=ANY(COLD, COLDISH)))
K.rules('kitchen', 'stove', 'stay',
        R("You sit with your back to the cold iron. It takes your warmth instead of giving any.", i=ANY(COLD, COLDISH)))
K.rules('kitchen', 'stove', 'ask',
        R("You ask the stove what it needs. Cold air slides down the pipe onto your hand, and the iron says nothing at all.", i=FLOWN),
        R("You ask the stove what it needs. From up the flue: small voices, cheeping. Not now, they say. Not yet.", i=NEST),
        R("You ask the cold stove what it needs. Fire, and it can't make that itself.", i=COLD))
K.rules('kitchen', 'stove', 'release',
        R("You let go of needing it warm right now. The iron stays cold. That's all right.", i=ANY(COLD, COLDISH)))
# warming the cold flue: a small quick flame, held up by the pipe (with any flame and any tinder)
def warm_rules(fuel_in_hand_cond, flame_word):
    pinch = "a pinch pulled from the tinder bundle"
    return [
        R(f"You coax {flame_word} into {pinch if fuel_in_hand_cond == 'tinder' else 'a twist of it'} until it flares, and hold it up inside the firebox, by the flue. "
          "A hollow whoomp, and this time the draft takes the flame and keeps it. The stove draws like a long breath out.",
          sset('smoke_fixed'), meter(warmth=1), evo(1), i=FLOWN),
        R(f"You coax {flame_word} into {pinch if fuel_in_hand_cond == 'tinder' else 'a twist of it'} and hold it up inside the firebox, by the flue. "
          "A hollow whoomp as the draft catches, and then it chokes again. Not cold, now. Something's up there.",
          sset('smoke_warm'), focus('smoke'), i=ALL(SMK, NF('smoke_warm')))]
for fl in FLAME:
    word = 'a coal from the pot' if fl == 'ember_pot' else 'a coal off the hand drill'
    K.rules('kitchen', 'stove', 'use',
            *[dict(r, **{"with": fl}) for r in [dict(x, **{"if": ALL(x['if'], {"hasAny": FUEL})}) for x in warm_rules('tinder', word)]],
            R("You tip a coal into the firebox. It glows, and the smoke curls straight back out at you: the flue is a column of cold air sitting on the fire like a lid. "
              "You take the coal back before it dies.", w=fl, i=FLOWN),
            R("You lift it toward the firebox and stop. Light it now and the smoke goes straight up into the swifts' nest.", w=fl, i=NEST),
            R("There's already a sullen fire in there, choking on its own smoke. More fire won't make the flue pull.", w=fl, i=ALL(SMK, F('smoke_warm'))),
            R("There's already a sullen fire in there, choking on its own smoke. It rolls out of the firebox door instead of up the pipe, as if the air in the chimney were lying on it, cold and heavy.", w=fl, i=SMK))
for fu in FUEL:
    K.rules('kitchen', 'stove', 'use', *[dict(r, **{"with": fu, "if": ALL(r['if'], {"hasAny": FLAME})}) for r in warm_rules('tinder' if fu == 'tinder_bundle' else 'twist', 'a coal from what you carry')])
# the tinder bundle alone, with nothing lit and not the whole winter fire in hand (then r8fix lays it)
K.rules('kitchen', 'stove', 'use', R("Fuel, and no flame to put to it. Cold air slides down the empty pipe onto your hands.", w='tinder_bundle',
                                     i=ALL(FLOWN, {"not": {"hasAny": FLAME}}, {"not": {"has": ["tinder_bundle", "kindling", "dry_wood"]}})))
st_use = rules_of('kitchen', 'stove', 'use')
# straw and grass were consumed by the old flue rules; the bundle is only pinched
for r in st_use:
    if r.get('tag') == T and r.get('with') in ('dry_grass', 'straw') and 'smoke_' in json.dumps(r.get('do', [])):
        r['do'] = [take(r['with'])] + [d for d in r['do'] if d != take(r['with'])]
# cooking needs heat: no warming shelf on a cold stove, no simmer on cold iron
COOK = ['starter', 'milk', 'cold_milk', 'beans', 'beans_soaked', 'soap_pot', 'trout', 'dried_herbs', 'eggs', 'corn', 'sourcrock_rawstone', 'nettles', 'skillet', 'wet_wood', 'cream', 'dough']
for it in COOK:
    if it not in ITEMS: continue
    K.rules('kitchen', 'stove', 'use',
            R("The warming shelf is cold iron. Nothing's burning under it: you're cooking at the fire circle while the swifts are in the chimney." if it == 'starter' else
              "Cold iron. While the swifts are in the chimney, the cooking happens at the fire circle.", w=it, i=NEST),
            R("The warming shelf is cold iron. Nothing has burned under it since the swifts left, and the flue is cold." if it == 'starter' else
              "Cold iron. Nothing has burned in it since the swifts left; the flue is cold and won't draw.", w=it, i=FLOWN),
            R("The warming shelf is cold iron. Nothing's burning under it." if it == 'starter' else "Cold iron. Nothing will cook on it until there's fire in the box.", w=it, i=COLD))
for r in st_use:
    if r.get('with') == '*' and r.get('text') == 'Needs fire first: embers from the fire circle.':
        r['text'] = "The iron is cold to the wrist. Nothing in the firebox but old ash."
# a lit tinder in your hands is only a fire with nowhere to go
for fl in FLAME:
    for fu in FUEL:
        K.combo(fl, fu, "You could coax a flame into it here, and then you'd be holding a fire with nowhere to put it.", [])
# the kitchen and land hints follow the stove's state
sm = next(p for p in cfg['puzzles'] if p['id'] == 'smoke')
sm['hints'] = {"kitchen": [{"if": SMK, "text": "Smoke hangs under the ceiling. The stove won't draw."},
                           {"if": NEST, "text": "The stove sits cold. Up the flue, faint, the swifts."},
                           {"if": FLOWN, "text": "The stove sits cold, its flue empty and quiet."}],
               "land": [{"if": ALL(NF('smoke_flown'), NF('smoke_fixed')), "text": "Small dark birds circle the cob house chimney."},
                        {"if": FLOWN, "text": "No birds over the chimney now. It stands quiet against the sky."}]}

# ---- the fire ring: dead after the chinook means dead, whatever you hold
RELIT = rules_of('fire', 'ring', 'make')
relight = next((r for r in RELIT if r.get('tag') == 'loops' and r.get('do') and {"unset": "ringKilled"} in r['do']), None)
K.rules('fire', 'ring', 'use',
        *([dict(copy.deepcopy({k: v for k, v in relight.items() if k != 'tag'}), **{"with": "fire_plough"})] if relight else []),
        R("The ring is dead under the dirt since the chinook. A new fire wants the hand drill and a tinder bundle, the same as the first time.", w='fire_plough', i=F('ringKilled')),
        R("The ashes are cold and dirt-covered already. They don't need it.", w='water_bucket', i=F('ringKilled')),
        R("Not on a good fire. Water's for the beds, or for a fire you mean to kill.", w='water_bucket', i=F('fireMade')),
        R("Cold ash. It doesn't need water.", w='water_bucket'))
K.rules('fire', 'ring', 'stay',
        R("The ring is cold and dirt-covered since the chinook. Nobody sits up all night by ashes. The fire would have to come back first.", i=ALL(F('ringKilled'), NF('nightVigil'))))
for it in ('water_bucket',):
    retext(ITEMS[it], 'You tip the water out onto the thirstiest plant you can see.', 'You tip the water out onto the ground.')

# ================================================================ 5. contradictions
# barn: the pail on its hook only while it's on its hook
for h in K.room('barn')['hint']:
    if isinstance(h, dict) and h.get('text', '').endswith('A pail hangs on its hook.'):
        add_if(h, {"notHas": ["pail", "milk"]})
retext(K.room('barn'), 'The goats, the milking stand, the coop, the corn crib, the loft and the pasture gate.', 'The goats, the milking stand, the coop, the loft and the pasture gate.')
retext(K.room('barn'), ' A corn crib. A ladder', ' A ladder')
# the craft room says only what's out
cr = K.room('craft')
cr['first'] = "A bright room smelling of old wax and wool. Most of it is put away under sheets, for another year. A basket of spun wool sits out. Here, leftovers become things you need."
# two sets of footprints in the dew: one is a child's, and it says so
K.hs('land', 'st_dew')['name'] = 'Small Bare Footprints'
# lines that assume a working pile, bees in fall, a cat that needs work
cl = cfg['beingLines']['compost']
cl['stay'] = ["You stay with {the}. Flies, a beetle, and the smell of the yard, sweet and rank at once.", "You sit by the pile a while. Whatever it's doing, it's doing it slowly."]
cl['listen'] = ["Flies, and a beetle in the straw.", "A wren in the straw, and the wind in the boards."]
cl['ask'] = ["You ask {the}. It answers the only way a heap can: by what it's made of.", "You ask what the pile needs. The dry corner and the soggy corner answer differently."]
cl['release'] = ["You let the pile do what piles do. It doesn't need you watching.", "You let go of {the}. A fly circles it, and settles."]
ll = cfg['beingLines']['land']
ll['listen'] = [x.replace('The creek far off, and closer, bees in the clover.', 'The creek far off, and closer, a magpie scolding something.') for x in ll['listen']]
# the mailbox: never the first-day welcome twice
mb = rules_of('gate', 'mailbox', 'open')
if not any(r.get('tag') == T for r in mb):
    mb.insert(1, {"tag": T, "if": ALL(NF('gotLetter'), F('hasNotebook'), {"notHas": "letter"}), "text": "Inside: a letter, folded twice, addressed TO WHOEVER COMES NEXT. You must have missed it the first time.", "do": [sset('gotLetter'), give('letter')]})
for r in mb:
    if r.get('if') == F('gotLetter'): r['if'] = ANY(F('gotLetter'), {"has": "letter"})
gq = next(q for q in cfg['quests'] if q['title'] == 'I. The Gate')
LET = ANY(F('gotLetter'), {"has": "letter"}, F('hasNotebook'))
gq['done'] = ALL(F('unlocked'), LET); gq['steps'][1]['done'] = LET
wq = next(q for q in cfg['quests'] if q['title'] == 'Who Were They?')
wq['done'] = ALL({"count": ["voices", ">=", 3]}, wq['steps'][0]['done'])
# a bucket on an open gate
gu = rules_of('gate', 'gate', 'use')
for r in gu:
    if r.get('with') == '*' and r.get('text') == "That won't open a padlock.": add_if(r, NF('unlocked'))
K.rules('gate', 'gate', 'use', {"with": "*", "if": F('unlocked'), "text": "The gate's already open. It stays that way."})
# asking for the starter isn't taking it
for r in rules_of('kitchen', 'starter', 'take'):
    if r.get('text') == 'You take the starter crock.': r['text'] = 'The starter crock comes into your hands, heavy and faintly sour.'
# the spring box forgets the stone you took
sp = rules_of('hills', 'spring', 'look')
K.rules('hills', 'spring', 'look',
        R("Clear water wells up through clean gravel. Cold, sweet. A gap at the edge where a stone used to sit.", i=ALL(F('springClean'), F('gotStone'))),
        R("The spring box, cover slipped, choked with leaves and silt. A gap at its edge where a stone used to sit.", i=F('gotStone')))
retext(rules_of('hills', 'spring', 'use'), "Your bucket's already full of pond water.", "Your bucket's already full.")
# warm milk doesn't wait a week
cfg['spoil'] = [{"item": "milk", "if": {"elapsed": ["milkedAt", 2]},
                 "text": "<span class=\"down\">The milk in your pail has gone thick and sour-smelling. Clabber now. Warm milk doesn't wait.</span>",
                 "do": [swap('milk', 'pail'), give('clabber')]}] if 'clabber' in ITEMS else []
# the Circle: the ending is in the middle, and it says so
c_room = K.room('circle')
c_room['hint'] = [h for h in c_room.get('hint', []) if not (isinstance(h, dict) and h.get('tag') == T)]
c_room['hint'].insert(0, {"tag": T, "urgent": 1, "text": "In the middle, the light. Stay with it, when you're ready, and choose."})
light = K.hs('circle', 'light')
for verb in ('ask', 'be', 'release'):
    if verb not in light['actions']: light['actions'][verb] = copy.deepcopy(light['actions']['stay'])

K.save()
