"""Round 10, fair: completion means doing it right, timed losses are fair, verbs are never lost by accident.

Runs last in the chain (after r9verbs, and after r10clues / r10acts when they're there). In-place edits
are safe to re-run: unstory.py puts the files back at the start of every chain run; everything added
here is tagged 'r10fair'. Engine side: js/engine.js (seasons turn at a day's turning, on a step where
time moves; journal pages found in a place come one to a step; frost sounds), js/grip.js (a faint verb
leaves only on a real act of letting go, See never leaves, the heir named is the one carrying it),
js/ui.js (what's left at the frost is "left for next year"; the circle names the verbs that remain).

1. Completion: the compost needs a pile big enough before it counts; the frost and the end card say what
   is true (a cold flue is a cold house); the orchard is one story (a warning, a window, the bear).
2. Fair timed losses: the hawk, the swarm, the bear and the grass fire each get a readable cue first and a
   window, and never blame a player who was elsewhere. Soil smothers a grass fire; fat burns in a lamp.
3. Verbs: calling the cat no longer costs Take (see grip.js for the rest).
4. Bugs from the round 9 reports (stake, digger, headgate, stove, pages, tomatoes, ash, the shape, frost
   seasonality, potatoes, garlic, grain can, the barn bell).
"""
import copy, json
from chainlib import *
from chainlib import _load, _save

K = Kit('r10fair')
cfg = K.cfg
T = 'r10fair'
ITEMS = K.items['items']
skills = _load('skills.json')


def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in list(o.values()): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)


def ev(eid): return next(e for e in cfg['events'] if e['id'] == eid)
def has_ev(eid): return any(e['id'] == eid for e in cfg['events'])


def rules_of(rid, hid, verb):
    acts = K.hs(rid, hid).setdefault('actions', {})
    a = acts.get(verb, [])
    a = a if isinstance(a, list) else [a]
    a = [{"text": x} if isinstance(x, str) else x for x in a]
    if verb in acts: acts[verb] = a
    return a


def add_if(rule, cond):
    c = rule.get('if')
    rule['if'] = cond if not c else ALL(c, cond)


def drop_do(o, pred):
    """remove effects matching pred from every 'do' list under o"""
    def fn(d):
        if isinstance(d.get('do'), list):
            d['do'] = [x for x in d['do'] if not pred(x)]
    walk(o, fn)


# ================================================================ 1a. compost: big enough, or it doesn't count
BB = K.hs('compost', 'buildbay')
def strip_first_layer_ratio(rule):
    # a rule that starts the pile over at one layer ("knee-high... can't hold its heat") never teaches the ratio as done
    def fn(d):
        if isinstance(d.get('do'), list) and {"reset": "layers"} in d['do']:
            d['do'] = [x for x in d['do'] if not (isinstance(x, dict) and 'skill' in x and 'compost_ratio' in json.dumps(x['skill']))]
    walk(rule, fn)
for verb in ('use', 'make'):
    for r in rules_of('compost', 'buildbay', verb):
        strip_first_layer_ratio(r)
# the bay says how big the pile really is, layer by layer
K.rules('compost', 'buildbay', 'look',
        R("Waist-high now: two thick browns, two thin greens. Still short of 3 by 3 by 3 feet. One more of each and it will hold its own heat.",
          i=ALL({"count": ["layers", "==", 2]})),
        R("Knee-high: one thick brown, one thin green. Well under 3 by 3 by 3 feet. A pile this small can't hold its heat.",
          i=ALL({"count": ["layers", "==", 1]})))
K.rules('compost', 'buildbay', 'use',
        R("Nothing on the boards yet to push it into.", w='thermometer', i={"count": ["layers", "<", 1]}),
        R("You push the probe into the middle. The needle sits where the air is. A pile this size loses its heat as fast as it makes it.",
          w='thermometer', i={"count": ["layers", "<", 3]}),
        R("You push the probe into the middle. Barely warm. It's big enough now; it needs the hot bay, and a day.", w='thermometer'),
        R("This is finished compost. It's done its cooking. It goes on the beds, not back in the pile.", w='compost_bucket'))
K.rules('compost', 'hotbay', 'use',
        R("This is finished compost. It's done its cooking. It goes on the beds, not back in the pile.", w='compost_bucket'))
K.rules('compost', 'agebay', 'use',
        R("This is finished already. It goes on the beds.", w='compost_bucket'))
# Wendall's "every 5 to 7 days" is the truth: a pile left past a week goes sour, not before
def anaerobic_days(o):
    def fn(d):
        for k in ('if',):
            c = d.get(k)
            if c is None: continue
            s = json.dumps(c)
            if '"elapsed": ["lastTurn", 4]' in s:
                d[k] = json.loads(s.replace('"elapsed": ["lastTurn", 4]', '"elapsed": ["lastTurn", 8]'))
    walk(o, fn)
for verb in ('look', 'use'):
    anaerobic_days(rules_of('compost', 'hotbay', verb))
# a bucket of finished compost goes on a bed in the garden; anywhere else it's tipped out where you stand
cb = ITEMS['compost_bucket']
for verb in ('use', 'open', 'release'):
    cur = cb['actions'].get(verb)
    cur = cur if isinstance(cur, list) else [cur] if cur else []
    cur = [{"text": x} if isinstance(x, str) else x for x in cur]
    cb['actions'][verb] = [R("You tip the compost out in a dark heap at your feet. It'll feed whatever grows here. The bucket's empty again.",
                             swap('compost_bucket', 'bucket'), i={"not": {"room": "garden"}})] + cur
    cb['actions'][verb][0]['tag'] = T

# ================================================================ 1b. the frost tells the truth
SMK = ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_flown'))
COLDISH = ANY(ALL(F('smoke_wait'), NF('smoke_flown'), NF('smoke_fixed')), ALL(F('smoke_flown'), NF('smoke_fixed')))
DRAWS = ALL(F('stoveLit'), {"not": SMK}, {"not": COLDISH})
WARM = ALL(DRAWS, F('winterFireLaid'))
fin = ev('frostFinale')
fin['do'] = [{"rules": [
    R("Inside, the winter fire catches from one coal and the stove draws like a long breath out. The house is warm, and the cellar is full.",
      sset('houseWarm'), i=ALL(WARM, {"meter": ["food", ">=", 5]})),
    R("Inside, the winter fire catches from one coal and the stove draws like a long breath out. The house is warm. The cellar shelves are thinner than you'd like, but what's there is there.",
      sset('houseWarm'), i=WARM),
    R("Inside, the winter fire sits laid in a stove whose flue never drew. The smoke lies down in the firebox and won't go up, and the house is as cold as the yard. You sleep in your coat."
      ,
      sset('houseCold'), meter(warmth=-2), ripple("On the first cold night the flue never drew, and the house was cold.", "fire"), i=F('winterFireLaid')),
    R("Inside, the stove is cold and empty. Nobody laid a fire for this night, and the house is as cold as the yard.",
      sset('houseCold'), meter(warmth=-2), ripple("Nobody laid a fire for the first cold night.", "fire"))]}] + \
    [d for d in fin['do'] if not (isinstance(d, dict) and 'rules' in d)]
win = cfg['win']
if 'houseWarm' not in win['flags']: win['flags'].append('houseWarm')
win.setdefault('flagLabels', {})['houseWarm'] = "A stove that draws on the first cold night"
# the chapter's checklist names the flue as well as the laid fire
for q in cfg['quests']:
    if q.get('title') == 'IX. Before the Frost':
        q['steps'] = [s for s in q['steps'] if s.get('tag') != T] + [{"t": "A flue that draws", "done": DRAWS, "tag": T}]
        q['done'] = ALL(F('winterFireLaid'), DRAWS)
# the cellar's tagline only says empty when it is
for h in K.room('cellar').get('hint', []):
    if isinstance(h, dict) and h.get('text', '').startswith('Empty bins are a promise'):
        h['if'] = {"meter": ["food", "<", 5]}
ch = K.room('cellar').get('hint', [])
for i, h in enumerate(ch):
    if h == "Empty bins are a promise. That's what the summer is for.":
        ch[i] = {"text": h, "if": {"meter": ["food", "<", 5]}}

# ================================================================ 1c / 2. the orchard: one story, with a warning and a window
sign = ev('rk_bearsign')
sign['if'] = {"phaseIs": "Late Summer"}
sign['do'] = [d for d in sign['do'] if d != mark('bearSignAt')] + [mark('bearSignAt')]
K.event({"id": "r10_bearWarn", "room": "orchard",
         "if": ALL({"phase": "Early Fall"}, NF('gotApples'), NF('r10_bearWarned')),
         "text": "The apples are ripe: they come off in your hand at a lift and a twist. Under the oldest tree the grass is flattened again, "
                 "and there's a smell on the air, rank and musky. Something big comes here at night now. It will be back within a day or two.",
         "do": [sset('bearSign', 'r10_bearWarned'), mark('r10_bearWarnAt'), skill('bears_fruit')]})
bear = ev('rk_bear')
bear['if'] = ALL(F('r10_bearWarned'), {"phase": "Early Fall"}, NF('gotApples'), {"elapsed": ["r10_bearWarnAt", 2]})
bear['text'] = ("Something big came through the orchard overnight. A limb torn from the oldest tree, the windfalls gone, the low fruit stripped. "
                "The bear got to the ripe fruit first. What's left hangs high.")
bear['do'] = [d for d in bear['do'] if d != sset('r10_bearAte')] + [sset('r10_bearAte')]
ar = ev('applesRest')
ar['text'] = ("{when r10_bearAte}What the bear left: the high fruit, and a few sound windfalls. You fill what baskets you can.{/when}"
              "{unless r10_bearAte}Baskets full, trees still heavy, windfalls buzzing.{/unless} "
              "By the old tree, a track you don't know: broad, five toes, longer than your hand.")
K.hint('orchard', "The apples are ripe, and the grass under the oldest tree is flattened.", cond=ALL(F('r10_bearWarned'), NF('gotApples'), NF('r10_bearAte')), urgent=True)

# ================================================================ 2. fair timed losses
# ---- the hawk: a sign the day before, the circle comes while you're busy on the land, and the loss never blames the absent
K.event({"id": "r10_hawkSign", "room": "land",
         "if": ALL({"act": 2}, F('barnAwake'), {"phaseIs": ["High Summer", "Late Summer"]}, {"seen": "garden"}, NF('r10_hawkSign'), NF('r9_hawkHere')),
         "text": "On the path by the coop, a barred brown feather, and a little scatter of down. The hens keep close to the barn wall today, one eye up.",
         "do": [sset('r10_hawkSign'), mark('r10_hawkSignAt')], "deed": True})
hk = ev('r9_hawk')
hk['if'] = ALL({"act": 2}, F('barnAwake'), {"phaseIs": ["High Summer", "Late Summer"]}, F('r10_hawkSign'), {"elapsed": ["r10_hawkSignAt", 1]}, NF('r9_hawkHere'))
hk['deed'] = True  # it comes while you're doing something on the land, never as you walk through
hk['text'] = ("The hens are out, scratching along the barn wall. Then the sparrows in the hedge go silent, all at once. Every hen freezes. "
              "High over the pasture, a shape turns one slow circle, and then another, lower.")
tk = ev('r9_hawkTakes')
tk['if'] = ALL(F('r9_hawkHere'), NF('r9_hawkSaved'), NF('r9_hawkTook'), {"room": "land"}, {"stepsSince": ["r9_hawkAt", ">=", 3]})
tk['text'] = ""
tk['do'] = [{"rules": [
    R("A burst of feathers by the barn wall, and a shadow going up heavy. The hens pour under the coop, all but one red one. A few feathers turn over in the dust. "
      "You were watching. Watching was the wrong thing.", i=F('r10_hawkWatched')),
    R("A burst of feathers by the barn wall, and a shadow going up heavy. The hens pour under the coop, all but one red one. A few feathers turn over in the dust. "
      "They froze in the open, and nobody ran them in.")]},
    sset('r9_hawkTook'), meter(spirit=-1), ripple("A hawk took a red hen from the yard after the sparrows went silent.", "hens")]
K.event({"id": "r10_hawkAway", "if": ALL(F('r9_hawkHere'), NF('r9_hawkSaved'), NF('r9_hawkTook'), {"not": {"room": "land"}}),
         "text": "Behind you, from the yard, a squawk cut short. When you next pass the barn the hens are under the coop, all but one red one, "
                 "and a few feathers turn over in the dust. When the sparrows went silent, the hens needed someone to run them in.",
         "do": [sset('r9_hawkTook'), meter(spirit=-1), ripple("A hawk took a red hen from the yard after you left it frozen in the open.", "hens")]})
for v in ('look', 'stay', 'listen', 'soften', 'release'):
    for r in rules_of('land', 'r9_hens', v):
        if r.get('tag') == 'r9verbs':
            r['do'] = [d for d in r.get('do', []) if d != sset('r10_hawkWatched')] + [sset('r10_hawkWatched')]
# ---- the swarm: a home is findable, and the bees tell you before they go
SWARM_HOME = ALL(F('r9_swarmHang'), NF('swarm_boxed'), NF('r9_swarmGone'), NF('swarm_box'))
K.hint('barn', "Up in the loft, faint and sweet on the warm air: old beeswax.", cond=SWARM_HOME, urgent=True)
K.hint('garden', "The old hive stand by the beds is empty, waiting for something.", cond=SWARM_HOME)
for r in rules_of('orchard', 'swarm', 'look'):
    if r.get('text', '').startswith('A beard of bees') and 'empty hive' not in r['text']:
        r['text'] += " They want a home. An empty hive under them would do; there was a stand for one by the garden beds, and the smell of old wax somewhere in the barn."
K.event({"id": "r10_swarmWarn", "if": ALL(F('r9_swarmHang'), NF('swarm_boxed'), NF('r9_swarmGone'), NF('r10_swarmWarned'), {"stepsSince": ["r9_swarmAt", ">=", 8]}),
         "text": "From the orchard, the hum climbs a note, then another. Scouts are coming back to the beard all at once. They've nearly chosen.",
         "do": [sset('r10_swarmWarned')]})
sw2 = ev('r9_swarm2')
sw2['do'] = [d for d in sw2['do'] if d != unset('r10_swarmWarned')] + [unset('r10_swarmWarned')]
# ---- the grass fire: the wind first; a window to fetch water or soil; the woodpile burns only if you're truly gone
K.event({"id": "r10_windCue", "room": "land",
         "if": ALL(F('fireMade'), ANY({"phase": "Late Summer"}, {"phase": "Early Fall"}), NF('r10_windCue'), NF('r9_grassfire')),
         "text": "A warm wind is coming down off the peaks, hard and dry, laying the grass flat in long silver waves. Chinook weather. Not a day to leave an open fire.",
         "do": [sset('r10_windCue')]})
cn = ev('rk_chinook')
cn['if'] = ALL(F('fireMade'), ANY({"phase": "Late Summer"}, {"phase": "Early Fall"}), F('r10_windCue'))
cn['do'] = [d for d in cn['do'] if d != {"markStep": "r10_fireAt"}] + [{"markStep": "r10_fireAt"}]
gb = ev('r9_grassburn')
gb['if'] = ALL(F('r9_grassfire'), NF('r9_fireOut'), ANY({"not": {"room": ["fire", "land"]}}, ALL({"not": {"room": "fire"}}, {"stepsSince": ["r10_fireAt", ">=", 6]})))
gb['text'] = "Behind you, the chinook does what chinooks do. When you get back to the fire circle, the woodpile is burning. You save most of it."
for d in gb['do']:
    if isinstance(d, dict) and 'ripple' in d: d['ripple'] = {"text": "A chinook carried sparks into the woodpile while you were away from the fire.", "thread": "fire"}
OUT_DO = [sset('r9_fireOut', 'ringKilled'), skill('winter_fire'), ripple("When the chinook took the sparks, you put the fire out before it reached the woodpile.", "fire")]
SMOTHER = "You tip the soil along the line of flame and kick it in with your boot. Smothered, the fire has nothing to breathe; it hisses and goes out. You kick dirt over the ring too. On wind days, the fire stays cold."
K.rules('fire', 'r9_grass', 'use',
        R(SMOTHER, swap('clay_soil', 'bucket'), *OUT_DO, w='clay_soil'),
        R(SMOTHER, swap('compost_bucket', 'bucket'), *OUT_DO, w='compost_bucket'),
        R("You beat the line of flame with the wet grass, sodden blow after blow, until it's black stubble and steam. You kick dirt over the ring too. On wind days, the fire stays cold.",
          take('wet_grass'), *OUT_DO, w='wet_grass'))
# ---- fat burns: butter or tallow in the lantern's blackened cup, with a flame to light it
for fat in ('butter', 'tallow'):
    if fat not in ITEMS: continue
    K.rules('cellar', 'lantern', 'use',
            R(f"You smear {'butter' if fat == 'butter' else 'tallow'} into the blackened cup, twist a strip of rag into it for a wick, and touch a coal from the pot to it. "
              "Fat burns. A small, steady, yellow flame, smelling faintly of supper. The cellar shows itself.",
              take(fat), sset('lanternLit'), w=fat, i=ALL(NF('lanternLit'), {"has": "ember_pot"})),
            R("Fat would burn in that blackened cup; it has before. It needs a flame to start it.", w=fat, i=NF('lanternLit')))

# ================================================================ 3. verbs: calling the cat isn't letting go of Take
for r in rules_of('kitchen', 'cat', 'ask'):
    r['do'] = [d for d in r.get('do', []) if not (isinstance(d, dict) and 'letgo' in d and d['letgo'] == ['take', 'cat'])]

# ================================================================ 5. bugs
# ---- the inner verbs' place lines name the thing you touched, never something else in the place
for room_lines in cfg.get('beingLines', {}).values():
    for verb, pool in room_lines.items():
        if verb == 'listen': continue
        keep = [l for l in pool if '{the}' in l or '{The}' in l]
        room_lines[verb] = keep
# ---- the garlic stake stays put, and says what would do for a stick
STAKE = ("You work the stake a little loose and stop. It marks the garlic bed, and its notches are Yoshua's ruler: leave it. "
         "Any straight stick would do for anything else. There's kindling in the woodbox by the stove.")
for v in ('take', 'ask', 'open'):
    K.rules('garden', 'stake', v, R(STAKE))
K.rules('garden', 'stake', 'use', R("It's a marker and a ruler. It stays in the bed.", w='*'))
K.rules('garden', 'digger', 'ask', R("You ask it, without words, what it's after. It doesn't look up. It noses the soil by a seedling and keeps digging: something under there it wants. Watch, and you'll see what."))
K.rules('garden', 'shelf', 'take', R("Seed garlic, fat bulbs from last year's best, braided. For planting, once the ground cools.", sset('gotGarlic'), give('garlic'),
                                      i=ALL({"phase": "Early Fall"}, NF('gotGarlic'))))
K.rules('garden', 'beds', 'ask', R("You ask the beds what they need. A blanket of straw before the ground freezes, and rest. They've done their year.", i={"phase": "Early Fall"}))
K.rules('garden', 'garlicbed', 'look', R("Under its straw, nothing shows yet. Under the ground the cloves are already putting down roots. Whoever is here next July will pull these.", i=ALL(F('garlicPlanted'), {"phase": "First Frost"})))
for r in rules_of('garden', 'garlicbed', 'use'):
    if r.get('with') == 'garlic' and sset('garlicPlanted') in [x for x in r.get('do', []) if isinstance(x, dict)] and 'ripple' not in json.dumps(r.get('do')):
        r['do'].append(ripple("You planted garlic in October for whoever is here next summer.", "garden"))
# ---- the headgate: told once, then the cost, never nagged; and it shuts when you shut it
land = K.room('land')
ol = land.get('onLeave') or []
ol = ol if isinstance(ol, list) else [ol]
ol = [r for r in ol if not (isinstance(r, dict) and 'You left the headgate open' in r.get('text', '')) and not (isinstance(r, dict) and r.get('tag') == T)]
land['onLeave'] = [  # all matching rules run, in order: the latest stage first, so only one speaks
    R("On your way past, you crank the headgate shut. You know now what it does when it's left.",
      unset('headgateOpen'), i=ALL(F('headgateOpen'), F('r10_hgFlooded'))),
    R("<span class=\"down\">You left the headgate open. By evening the lane is a creek, and the neighbor downstream gets no water.</span> You crank it shut on your way back.",
      unset('headgateOpen'), sset('r10_hgFlooded'), meter(spirit=-1), skill('ditch'), i=ALL(F('headgateOpen'), F('r10_hgWarned'), NF('r10_hgFlooded'))),
    R("Behind you the headgate stands open, the ditch running full into the pasture. Your turn won't last forever. Close it when the pasture has drunk.",
      sset('r10_hgWarned'), i=ALL(F('headgateOpen'), NF('r10_hgWarned')))] + ol
for r in land['onLeave'][:3]: r['tag'] = T
# ---- the stove: letting go doesn't clear a choked flue, and it says so
SMOKE_TXT = {"release": "You let go of needing it warm right now. The smoke goes on rolling out of the firebox door instead of up the pipe. Letting go of the heat doesn't clear the flue.",
             "soften": "You stop fighting the stove. It isn't sulking: something is wrong up the pipe. The smoke wants to go up, and can't.",
             "ask": "You ask the stove what it needs. It answers in smoke, rolling out of the door instead of up: a clear way up the flue."}
for v, t in SMOKE_TXT.items():
    K.rules('kitchen', 'stove', v, R(t, i=SMK))
# ---- the fire ring, once it's dead, stays dead to Ask
K.rules('fire', 'ring', 'ask', R("You ask the ring. Dirt and cold ash, and nothing under it. It's dead until someone makes fire here again.", i=F('ringKilled')))
# ---- the Fourth Hand only remembers what you did
if 'st_fh1' in skills:
    skills['st_fh1']['text'] = ["{when starter_risen}The starter rose while I wasn't watching it. I think that was the whole lesson.{/when}"
                                "{unless starter_risen}Something here got done while I wasn't watching it. I think that was the whole lesson.{/unless}"]
# ---- the tomatoes go out on the table, and you're told so
for r in rules_of('garden', 'table', 'use'):
    if r.get('with') == 'bumped' and r.get('text', '').startswith('Out for a few hours in the shade') and 'on the table' not in r['text']:
        r['text'] += " You leave them out on the table to learn the weather. In a couple of days they'll be ready to gather."
# ---- ash, with whatever bucket you're carrying
for r in rules_of('fire', 'ashes', 'take'):
    if r.get('text') == "You scoop a bucket of clean ash.":
        r['text'] = "You scoop up a double handful of clean ash and fold it into a scrap of sacking."
# ---- the shape: staying is staying
for r in rules_of('cellar', 'r9_shape', 'stay'):
    if 'go back up the steps, and you do' in r.get('text', ''):
        r['text'] = ("You stay, facing it. It stays, facing you. Neither of you moves. After a while your heart says you should go back up the steps. "
                     "You don't. You only let your eyes rest on the bins a moment. But you looked at it longer than before.")
# ---- the barn: the grain can is there before the milking, and the bell isn't new if you've rung it
br = K.room('barn')
if 'r9_graincan' not in (br.get('early') or []): br.setdefault('early', []).append('r9_graincan')
for v in ('use', 'ask', 'listen'):
    for r in rules_of('barn', 'bell', v):
        r['do'] = [d for d in r.get('do', []) if d != sset('r10_bellRung')] + [sset('r10_bellRung')]
bw = ev('barnWakes')
bw['text'] = bw['text'].replace("a loft ladder, a bell on the beam, pigs behind the back gate", "a loft ladder, {unless r10_bellRung}a bell on the beam, {/unless}pigs behind the back gate")
# ---- potatoes cure in the days the book says (the screen's days)
for v in ('look', 'take'):
    for r in rules_of('garden', 'shed', v):
        s = json.dumps(r.get('if', {}))
        if '"elapsed": ["cureStart", 5]' in s:
            r['if'] = json.loads(s.replace('"elapsed": ["cureStart", 5]', '"elapsed": ["cureStart", 10]'))

_save('skills.json', skills)
K.save()
print('r10fair: ok')
