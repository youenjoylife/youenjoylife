"""Round 14, builder "fair": playable and fair, from the round 13 playtests (ten testers, whole game).
Runs last in the chain (after r13flow); everything new is tagged 'r14fair'. In-place fixes to other scripts'
rules are substring swaps or checked edits, so the script is safe to re-run.

1. No tool is ever given away for good. Jeda drinks and hands the rusty bucket back; the pail comes back from
   the hay cart and from Jeda; the subsoil bucket comes back from the mouse hole. Safety net: whenever no rusty
   bucket is carried or set down anywhere, it is back on the gatepost (old saves recover too).
2. The hail storm says where the cloth really is (over the tomatoes, in your arms, or on the shed wall).
3. The ending only says what happened: the gate line, beliefs you only felt, Berry, the cellar, the waxwings,
   the flyer, the calendar room; and it names the burned woodpile and the stripped orchard.
4. Threats warn first and have a sensible answer: hawk (warned, Ask works, watching is never the trap), grass fire
   (anything in your hands beats it out), coyotes (the cue says latch it), hail (the warning says cover them).
5. Letting go never destroys a harvest (engine: released things wait in the pile); Ask is taught the moment
   Take and Use leave; instructions stop saying "use X on Y" once Use is gone (grip.js).
6. Bramble: one Bramble at a time; her sickness says plainly what helps, and the recovery says what would have.
7. Small ones: flue after the swifts, soften template, sun-clock stones, the ditch path, make cob, lantern,
   drill on the ring, bucket on cistern/cooler, leaves and grass at the stove, Wendall at the gate (open the gate
   to let a waiting visitor in), narration leaks, starter, skunk, circle hint, Green Wood and Sun Clock close.
"""
import copy
from chainlib import *

T = 'r14fair'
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


BUCKETS = ['bucket', 'manure_bucket', 'compost_bucket', 'water_bucket', 'clay_soil', 'spring_water', 'pig_manure']


def give_back(rule, filled, empty, extra=''):
    """A rule that hands over `filled` keeps the container: take -> swap back to `empty`."""
    do = rule.get('do') or []
    for i, d in enumerate(do):
        if isinstance(d, dict) and d.get('take') == filled:
            do[i] = {"swap": [filled, empty]}
            if extra and extra not in rule.get('text', ''): rule['text'] = rule['text'] + ' ' + extra
            return True
    return any(isinstance(d, dict) and d.get('swap') == [filled, empty] for d in do)


# ============================== 1. NO TOOL GIVEN AWAY FOR GOOD ==============================
BACK = "She drinks, and Oli drinks, and she hands the rusty bucket back over the gate. \"You'll want that.\""
PAIL = "Oli drinks it warm from the pail and hands the pail back, licking his lip."
for r in acts('land', 'r11_jeda', 'use'):
    if r.get('with') in ('spring_water', 'water_bucket'): assert give_back(r, r['with'], 'bucket', BACK)
    if r.get('with') == 'milk': assert give_back(r, 'milk', 'pail', PAIL)
for r in acts('barn', 'r11_hay', 'use'):
    if r.get('with') == 'milk': assert give_back(r, 'milk', 'pail', "You bring the pail home empty, swinging.")
for verb in ('use', 'make'):
    for r in acts('pantry', 'mice_gap', verb):
        if 'clay_soil' in str(r.get('do')): give_back(r, 'clay_soil', 'bucket')
for r in acts('barn', 'pigs', 'use'):
    if r.get('with') == 'clabber': give_back(r, 'clabber', 'crock')
for r in acts('dairy', 'churn', 'use'):
    if r.get('with') == 'cream' and {"give": "butter"} in (r.get('do') or []) and {"give": "crock"} not in r['do']:
        r['do'].append({"give": "crock"})

# The safety net: no rusty bucket carried or set down anywhere means it is back on the gatepost.
NOBUCKET = ALL(F('bucketLifted'), {"lost": BUCKETS}, {"before": "First Frost"})
HOME = "The rusty bucket, upside down on the gatepost where you first found it. Somebody brought it home."
K.hotspot('gate', {"id": "r14_bucket", "name": "Rusty Bucket, Back on the Post", "rect": [1150, 400, 110, 90], "if": NOBUCKET,
                   "art": [{"ellipse": [1205, 452, 44, 36], "fill": "#8a5a3a"}, {"ellipse": [1205, 420, 46, 10], "fill": "#6a4028"}],
                   "actions": {
                       "look": [R(HOME + " Rust tears down the wood, the same as the first day.")],
                       "take": [R("You lift it off the post. The same rusty bucket. It's good to have it back in your hand.", give('bucket'))],
                       "ask": [R("You ask for it, and lift it off the post. The same rusty bucket, back where buckets go home.", give('bucket'))],
                       "open": [R("You turn it right way up and take it. Empty, and yours again.", give('bucket'))],
                       "use": [R("You lift it off the post. The same rusty bucket. It's good to have it back in your hand.", give('bucket'))],
                       "stay": [R("It sits on the post the way it sat on your first evening. Then you take it down. There's water to carry.", give('bucket'))]}})
K.event({"id": "r14_bucketHome", "if": NOBUCKET,
         "text": "Somewhere behind you, a bucket knocks once against wood. Later you'll find it: the rusty bucket, upside down on the gatepost where you first found it. Whoever had it brought it home. (It's waiting at the gate.)"})

# ============================== 2. THE HAIL SAYS WHERE THE CLOTH IS ==============================
hf = ev('st_hailFear')
hf['text'] = "<span class=\"down\">The sky goes green-black.</span> The first stones crack off the shed roof like thrown gravel. Your heart is going hard."
hf['do'] = [d for d in hf['do'] if not (isinstance(d, dict) and 'rules' in d)] + [{"rules": [
    R("The hail cloth is pinned over the tomatoes on its hoops, already drumming. Its corners lift in the wind.", i=F('hailCover')),
    R("The hail cloth is in your arms. The tomatoes are out in the open.", i={"has": "hailcloth"}),
    R("The hail cloth is still stretched over the hardening table. The tomatoes are out in the open.", i=F('cloth_on_table')),
    R("The hail cloth is still rolled on the shed wall. The tomatoes are out in the open.")]}]
K.rules('garden', 'r10_hail', 'look',
        R("White stones the size of marbles, bouncing knee-high off the paths. The tomatoes are out in the open, and the hail cloth is in your arms. Run.",
          i=ALL(F('r10_hailNow'), NF('st_hailFaced'), NF('hailCover'), {"has": "hailcloth"})),
        R("White stones the size of marbles, bouncing knee-high off the paths. The tomatoes are out in the open, and the hail cloth is still over the hardening table. Run.",
          i=ALL(F('r10_hailNow'), NF('st_hailFaced'), NF('hailCover'), F('cloth_on_table'))))
hw = ev('hailWarn')
everywhere("The crows have gone quiet. The air smells like a struck match.",
           "The crows have gone quiet. The air smells like a struck match. A hail sky, by tomorrow: anything tender in the garden wants covering before it breaks.")

# ============================== 3. THE ENDING ONLY SAYS WHAT HAPPENED ==============================
everywhere("Behind you the gate stands open. You never did shut it again.",
           "Behind you the gate stands open, the way you learned to leave it.")
# beliefs you came to by doing something (stay or soften on the hills), not by answering: the ending says so
for verb in ('soften', 'stay', 'release'):
    for r in acts('gate', 'hills', verb):
        for d in r.get('do') or []:
            if isinstance(d, dict) and 'believe' in d: d['believe']['felt'] = True
# Berry: the season-long stay is said only if you said it
for d in ev('r13_berryIn')['do']:
    if isinstance(d, dict) and 'ripple' in d: d['ripple']['text'] = "Berry came up the ditch humming, and stayed."
# the cellar is "full" only when it is
ff = ev('frostFinale')
for d in ff['do']:
    if isinstance(d, dict) and 'rules' in d:
        for r in d['rules']:
            if 'and the cellar is full' in r.get('text', '') and 'sk_cellarGood' not in str(r.get('if')):
                r['if'] = ALL(r['if'], F('sk_cellarGood'))
# the ring: waxwings only if the orchard wasn't stripped after; losses named too
slots = cfg['textSlots']
for x in slots['arc_ring']:
    if x.get('text', '').startswith('Fruit left high on the old trees') and 'applesStripped' not in str(x.get('if')):
        x['if'] = ALL(x['if'], NF('applesStripped'))
slots['arc_ring'] = [x for x in slots['arc_ring'] if x.get('tag') != T] + [
    {"tag": T, "text": "An orchard picked to the last apple, and the waxwings going on over.", "if": F('applesStripped')},
    {"tag": T, "text": "A warm wind, a line of sparks, and half a woodpile going up while you were somewhere else.", "if": ALL(F('r9_fireOut'), NF('ringKilled'))},
    {"tag": T, "text": "Bramble in the corner with her head low, and the days it took.", "if": F('sk_bramNeglect')},
]
for e in cfg.get('endingList', []):
    e['text'] = [t.replace("finds a flyer on the refrigerator, and follows", "finds a hand-lettered flyer with a crayon goat in the corner, and follows") if isinstance(t, str) else t for t in e['text']]
for x in cfg.get('epilogue', []):
    if x.get('text', '').startswith('<b>The calendar room</b> still holds') and 'calendar' not in str(x.get('if')):
        x['if'] = ALL(x['if'], {"seen": "calendar"})

# ============================== 4. THREATS: A WARNING AND A FAIR ANSWER ==============================
# --- hawk
everywhere("The hens keep close to the barn wall today, one eye up.",
           "The hens keep close to the barn wall today, one eye up. If the sparrows in the hedge ever go quiet all at once, they'll freeze in the open, and someone will have to run them in.")
everywhere("High over the pasture, a shape turns one slow circle, and then another, lower.",
           "High over the pasture, a shape turns one slow circle, and then another, lower. The hens won't move on their own. Someone has to run them in, now.")
everywhere("You were watching. Watching was the wrong thing.", "They froze in the open, and nobody ran them in.")
# watching is never the trap: the branch that read r10_hawkWatched (no longer set) says the same as the plain one; drop it
for e in cfg['events']:
    for d in e.get('do') or []:
        if isinstance(d, dict) and isinstance(d.get('rules'), list):
            d['rules'] = [r for r in d['rules'] if r.get('if') != {"flag": "r10_hawkWatched"}]
hen = K.hs('land', 'r9_hens')
RUN_IN = acts('land', 'r9_hens', 'take')[0]
for verb in ('look', 'stay', 'listen', 'soften', 'release'):
    for r in acts('land', 'r9_hens', verb):
        r['do'] = [d for d in (r.get('do') or []) if d != {"set": "r10_hawkWatched"}] or None
        if r.get('do') is None: r.pop('do')
K.rules('land', 'r9_hens', 'look', R("The hens are frozen along the barn wall, every head cocked to one side, one eye on the sky. Nobody is moving. That's the trouble: they need running in, and only you can do it."))
K.rules('land', 'r9_hens', 'ask', R("You ask them with your whole body: arms wide, running at them, shouting nonsense, " + RUN_IN['text'].split('shouting nonsense, ', 1)[1], *RUN_IN['do']))
K.rules('land', 'r9_hens', 'speak', R("You holler and run at them, arms out wide, " + RUN_IN['text'].split('shouting nonsense, ', 1)[1], *RUN_IN['do']))
for verb, t in (('stay', "You watch the shape turn. It's beautiful, the way it turns. The hens don't move, and neither do you. They won't, on their own. Someone has to run them in."),
                ('listen', "Nothing. That's what's wrong. The sparrows in the hedge have stopped, all at once, and the silence has a shape in it, turning. The hens need running in, now."),
                ('release', "You let it be what it is. The shape tightens its circle. Letting it be is for the hawk; the hens still need running in."),
                ('soften', "You stop seeing a hawk and a hen. You see a hungry thing and a frozen one. The frozen one still needs someone to run it in.")):
    K.rules('land', 'r9_hens', verb, R(t))
# the hens are by the barn wall: from the barn you can run them in too, and the hawk waits while you're there
HENS = K.hs('land', 'r9_hens')
bh = {k: copy.deepcopy(v) for k, v in HENS.items() if k not in ('tag', 'id') and not k.startswith('_verbs_')}
bh['id'] = 'r14_hens'; bh['name'] = 'Hens, Frozen by the Wall'
for verb, rl in list(bh.get('actions', {}).items()):
    if isinstance(rl, list): bh['actions'][verb] = [untagged(x) if isinstance(x, dict) else x for x in rl]
K.hotspot('barn', bh)
for e in (ev('r9_hawkTakes'), ev('r10_hawkAway')):
    conds = [c for c in e['if']['all'] if not (isinstance(c, dict) and 'stepsSince' in c)
             and c not in ({"room": ["land", "barn"]}, {"not": {"room": ["land", "barn"]}})]
    if e['id'] == 'r9_hawkTakes': conds = [c for c in conds if c != {"room": "land"}] + [{"room": ["land", "barn"]}]
    if e['id'] == 'r10_hawkAway': conds = [c for c in conds if c != {"not": {"room": "land"}}] + [{"not": {"room": ["land", "barn"]}}]
    e['if']['all'] = conds + [{"stepsSince": ["r9_hawkAt", ">=", 4]}]
# --- grass fire: anything you hold, or your coat, beats it out
GF = acts('fire', 'r9_grass', 'use')
coat = next(r for r in GF if not r.get('with') and r.get('do'))
for r in GF:
    if r.get('with') == '*':
        r['text'] = "No time to think about what's in your hands. You drop it and beat the line of flame with your coat, blow after blow, then kick dirt over the ring until it's black stubble and smoke. On wind days, the fire stays cold."
        r['do'] = copy.deepcopy(coat['do'])
K.rules('fire', 'r9_grass', 'ask', R(coat['text'], *copy.deepcopy(coat['do'])))
K.rules('fire', 'r9_grass', 'listen', R("A dry crackle, quick as rain, moving away from you toward the wood. Smother it: dirt, water, your coat, anything. Now."))
K.rules('fire', 'r9_grass', 'look', R("A line of small flames walks through the dry grass, low and quick, toward the woodpile. Anything that smothers it will do: dirt, water, your coat."))
everywhere("and a low line of flame starts walking toward the woodpile.",
           "and a low line of flame starts walking toward the woodpile. Smother it, now: dirt, water, your coat.")
# --- coyotes: the cue says what to do, the first loss says it plainly, the latch line doesn't cite a river you haven't seen
everywhere("and the coop door swings on its hinge, unlatched.",
           "and the coop door swings on its hinge, unlatched. Whatever is out there yipping can push an unlatched door.")
everywhere("The trail of feathers goes out under the fence toward the north field.",
           "The trail of feathers goes out under the fence toward the north field. The coop door hangs open on its hinge. Latch it at dusk, or they'll be back.")
everywhere("Something about the tracks by the river made you think of it.", "Whatever was yipping at dusk can try it all it likes.")

# ============================== 5. HARVESTS AND THE WAY ASK CARRIES THINGS ==============================
for g in cfg['grip']:
    if g['verb'] == 'take':
        g['heirText'] = ("From now on you Ask. Things answer in their own time, and not always yes. (Ask carries Take now: "
                         "to gather something, a harvest, an egg, a thing on a shelf, Ask it.)")
    if g['verb'] == 'use':
        g['heirText'] = ("Your hands still carry things to where they're needed. (Choose Ask, tap a thing in your pack to hold it out, "
                         "then tap where it goes: the shelf, the bed, the stove. Release only sets a thing down, in the pile, where it waits.)")

# ============================== 6. BRAMBLE ==============================
old = K.hs('barn', 'r11_bramold')
if 'r11_sick' not in str(old['if']): old['if'] = ALL(old['if'], ANY(NF('r11_sick'), F('r11_sickDone')))
K.rules('barn', 'r11_bramsick', 'ask', R("You ask her what's wrong. She closes her eyes, then opens them on her own water bucket in the corner, scummed with chaff, and back on you. Fresh water, then. And somebody nearby.",
                                         i=ALL(F('r11_sick'), NF('r11_sickDone'), NF('wendallHere'))))
K.rules('barn', 'r11_bramsick', 'look', R("Bramble in the corner, head low. Fresh water by her, untouched while you watch. Maybe if you sat with her a while, and stopped watching.",
                                          i=ALL(F('r11_sick'), NF('r11_sickDone'), F('r11_sickWater'))))
everywhere("Some things won't be hurried. On the third day she eats on her own, and looks at you as if it was her idea.",
           "Some things won't be hurried. On the third day she eats on her own, and looks at you as if it was her idea. Her water bucket still wears its skin of chaff; fresh water and somebody sitting nearby might have brought her round sooner.")

# ============================== 7. SMALL ONES ==============================
# --- the flue after the swifts: say it plainly when they go, and when the winter fire is laid on a cold flue
for eid in ('smoke_clear', 'smoke_south'):
    e = ev(eid)
    if 'warming' not in e['text']:
        e['text'] = e['text'].replace("The stove sits cold, its flue empty.",
                                      "The stove sits cold, its flue empty and cold all the way up. A flue that cold won't draw on its own: before any fire goes up it, it will want warming, with a flare of tinder held up inside the firebox.")
COLDFLUE = ALL(F('smoke_flown'), NF('smoke_fixed'))
for verb in ('use', 'make', 'ask', 'open', 'take', 'close'):
    for r in acts('kitchen', 'stove', verb):
        if 'A fire you could light in the dark' in r.get('text', '') and not any(isinstance(d, dict) and d.get('tag') == T for d in r.get('do') or []):
            r.setdefault('do', []).append({"tag": T, "rules": [R("But the pull dies as soon as it starts. Since the swifts left, the flue has been cold all the way up, and a cold flue won't draw. Warm it first: a flare of tinder, held up inside by the flue.", i=COLDFLUE)]})
K.hint('kitchen', "The stove's flue is cold all the way up since the swifts left. It wants a flare of tinder held up inside before it will draw.", COLDFLUE, urgent=True)
# --- soften on the land reads for any thing
everywhere("You stop seeing all the work {the} needs. You see what's already growing.",
           "You stop seeing a list of work. You see {the}, and what's already growing around it.")
# --- the sun clock: the right message for the right stone, and for things that aren't stones
for r in acts('land', 'sunclock_spot', 'use'):
    if r.get('with') == 'stone':
        r['text'] = "Not this one: the smooth stone from the spring is spoken for, a hollow by the carved door is waiting for it. The river has plenty of plain round stones."
K.rules('land', 'sunclock_spot', 'use',
        R("Not the white-veined one: it holds warmth, and the stone in her drawing is plain and round and gray, with blue wavy lines under it. A river stone. The river has plenty.", w='warmstone'))
for r in acts('land', 'sunclock_spot', 'use'):
    if r.get('with') == '*' and 'if' not in r: r['if'] = F('sunclock_stick')
K.rules('land', 'sunclock_spot', 'use', R("Not that. Her drawing starts with a stick: something straight, standing up in the dirt, to throw a shadow.", w='*', i=ALL(NF('sunclock_stick'), NF('sunclock_done'))), last=True)
look_open = next(r for r in acts('land', 'sunclock_spot', 'look') if 'sunclock_open' in str(r.get('do')))
for verb in ('stay', 'listen'):
    K.rules('land', 'sunclock_spot', verb, untagged(look_open))
tin = next(r for r in acts('cellar', 'sunclock_hollow', 'open') if r.get('do'))
for verb in ('release', 'soften'):
    K.rules('cellar', 'sunclock_hollow', verb, R(tin['text'], *copy.deepcopy(tin['do']), i=NF('sunclock_done')))
# --- Green Wood: the act-five bell on your own stack counts as the knock (and r14_woodKnock below closes it earlier)
knock = next(r for r in acts('land', 'wood_stack', 'use') if 'wood_knock' in str(r.get('do')))
for r in acts('land', 'wood_stack', 'listen'):
    if r.get('text', '').startswith('You knock a split you stacked green') and {"set": "wood_knock"} not in (r.get('do') or []):
        r.setdefault('do', []).append({"set": "wood_knock"})
# --- the ditch walks to the river, not into the garden
for e in K.room('land')['exits']:
    if e['to'] == 'garden' and 'headgate' in (e.get('via') or []): e['via'] = [v for v in e['via'] if v != 'headgate']
    if e['to'] == 'river' and 'headgate' not in (e.get('via') or []): e['via'] = (e.get('via') or []) + ['headgate']
# --- make cob at the wall does what it does at the tarp
for r in acts('build', 'tarp', 'make'):
    K.rules('build', 'wall', 'make', untagged(r), last=True)
# --- the lantern: silent until it's lit
K.rules('cellar', 'lantern', 'listen', R("Nothing. The old wick in the lantern's cup is cold and dry. Without a flame it has nothing to say.", i=NF('lanternLit')))
# --- the hand drill: a glazed tip scuffs on the ring's rough stones too
scuff = next(r for r in acts('fire', 'stone', 'use') if r.get('with') == 'fire_plough' and 'drillRough' in str(r.get('do')))
K.rules('fire', 'ring', 'use', R("You turn the drill over. The spindle's tip is glazed shiny, and so is its socket. The ring's stones are rough as a file: you scrub both against one until they're soft, raw wood again. Your thumbnail dents it now.",
                                 *copy.deepcopy(scuff['do']), w='fire_plough', i=ALL(F('drillGlazed'), NF('drillRough'), NF('fireMade'))))
# --- buckets at the cistern and the cooler
K.rules('land', 'cistern', 'use',
        R("You dip the bucket through the patched lid. It comes up full, clean and cold.", swap('bucket', 'water_bucket'), w='bucket', i=F('cisternClean')),
        R("Not this water: leaves, muck and a drowned mouse under a cracked lid. Nobody should drink it until it's cleaned, and that takes two. The spring and the pump give clean water.", w='bucket'),
        R("It's full already. The cistern doesn't need it back.", w='water_bucket'),
        R("Spring water in the cistern? It would only go stale in there. Carry it where it's wanted.", w='spring_water'))
K.rules('dairy', 'cooler', 'use',
        R("The cooler's water runs through from the spring and out under the wall, cold as it comes. It's busy chilling. Fill a bucket at the spring itself.", w='bucket'),
        R("The cooler has all the water it can use, running through. Yours is for somewhere else.", w='water_bucket'),
        R("The cooler has all the water it can use, running through. Yours is for somewhere else.", w='spring_water'))
# --- the stove and loose tinder
K.rules('kitchen', 'stove', 'use',
        R("Dry leaves flare and curl and are gone, faster than a coal can catch. Leaves are for the compost. Tinder wants dry grass, or cattail fluff in a grass nest.", w='leaves'))
for it in ('dry_grass', 'straw'):
    K.rules('kitchen', 'stove', 'use',
            R("A twist of it in the firebox is only a flare on its own. A fire goes in small to big: a tinder nest, a coal into it, kindling over that.", w=it), last=True)
# --- Wendall waits at the gate, and opening the gate lets a waiting visitor in
wen = K.hs('land', 'r11_wendall')
WAIT_W = wen['if']
gw = copy.deepcopy({k: v for k, v in wen.items() if k not in ('tag',) and not k.startswith('_verbs_')})
gw['id'] = 'r14_wendall'
for verb, rl in list(gw.get('actions', {}).items()):
    if isinstance(rl, list): gw['actions'][verb] = [untagged(x) if isinstance(x, dict) else x for x in rl]
K.hotspot('gate', gw)
JEDA1 = ALL(F('r11_jeda'), NF('riverasDone'))
JEDA2 = ALL(F('r11_jedaBack'), NF('r11_jedaBackDone'))
w_open = untagged(acts('land', 'r11_wendall', 'open')[0])
j_open = [untagged(r) for r in acts('land', 'r11_jeda', 'open') if r.get('if') in (JEDA1, JEDA2)]
let_in = [dict(w_open, **{"if": ALL(WAIT_W, F('unlocked'))})] + [dict(r, **{"if": ALL(r['if'], F('unlocked'))}) for r in j_open]
for rid, hid in (('land', 'landgate'), ('gate', 'gate')):
    K.rules(rid, hid, 'open', *[dict(r, do=(r.get('do') or []) + [sset('gateOpen')]) for r in copy.deepcopy(let_in)])
# --- narration that leaked other places
everywhere("You sit down on the chopping block and look at your hands", "You sit down where you are and look at your hands")
everywhere("Passing the gate, you lay your palm flat on the top rail, the way the low door taught you, and leave the latch alone. It swings a hand's width on its own, toward you, and stops.",
           "You lay your palm flat on the nearest wall, the way the low door taught you, and push nothing. Far off, at the gate, you know without seeing it, the latch lifts a hand's width on its own, and stops.")
everywhere("The fire ring, the benches, the hand drill under its rock, a clay pot for carrying embers.",
           "The fire ring, the benches, the flat rock where the hand drill was kept, a clay pot for carrying embers.")
# --- the starter, just fed
K.rules('kitchen', 'starter', 'look', R("Fed not long ago. A few bubbles are only starting to come up the sides. Give it a few hours.",
                                        i=ALL(F("starterFed"), {"notElapsed": ["fedAt", 0.5]}, {"not": {"pz": "starter"}})))
# --- the skunk digs in the beds, whatever is in them
everywhere("eyes holding a little light. Nose-deep in the garlic.", "eyes holding a little light. Nose-deep in the beds.")
# --- the circle: the hint names the edge and the way, not See
everywhere("Almost. At the edge of the light, something is waiting for you to see it. You can feel it the way you feel someone looking.",
           "Almost. Not the light itself: its edge. Something is waiting at the edge of the light, to be stayed with. You can feel it the way you feel someone looking.")
# --- the fire circle's hint after the fire went out
K.hint('fire', "A ring of stones, dirt kicked over its ashes since the chinook.", F('ringKilled'))

# ============================== more, round 14 (second pass) ==============================
# --- the ring names neglect plainly too: squash gone soft, kraut gone over
slots['arc_ring'] += [
    {"tag": T, "text": "Squash gone soft on the shelf, weeping onto the plank, because nobody cured them first.", "if": ALL(F('squash_soft'), NF('squash_rescued'))},
    {"tag": T, "text": "A kraut crock never weighted, gone gray to the rim in the cold.", "if": F('sk_krautOff')},
    {"tag": T, "text": "Potatoes tipped into the bins with their skins still thin, and a week later the smell of it.", "if": F('r14_potMush')},
]
for r in acts('cellar', 'bins', 'use'):
    if r.get('with') == 'potatoes' and {"die": "potato_mush"} in (r.get('do') or []) and {"set": "r14_potMush"} not in r['do']:
        r['do'].insert(0, {"set": "r14_potMush"})
# --- harvests: the drying screen points to where each one really goes; the squash vines don't regrow
for it, t in (('onions', "Not in the sun. Onions cure in shade where the air moves: the dark corner of the shed, two or three weeks, until the necks are dry."),
              ('squash', "Not on the screen. Squash cure hot: 80 to 85°F, under glass. The cold frame in the garden, lid down."),
              ('potatoes', "Not in the sun: light turns them green. Potatoes cure in the dark corner of the shed, unwashed, one layer deep."),
              ('garlic', "That's seed garlic, for planting, not drying. The garlic bed in the garden, once the soil is cold.")):
    K.rules('orchard', 'screen', 'use', R(t, w=it))
K.rules('garden', 'squash', 'look', R("Vines going gold and ragged, cut short. The squash are in; the vines are only vines now.", i=ALL(F('squashIn'), NF('sk_squashFrost'))))
# --- Bramble: anything else offered points at her water, and Wendall says it plainly
for verb in ('use', 'take', 'make', 'open'):
    for r in acts('barn', 'r11_bramsick', verb):
        if r.get('text', '').startswith('Another handful.') and 'water' not in r['text']:
            r['text'] = "Another handful. She turns her whole head away this time, toward the wall, and her nose ends up over her own water bucket, scummed with chaff. It isn't food she wants."
for r in acts('barn', 'r11_bramsick', 'ask'):
    if r.get('text', '').startswith('Wendall rubs her jaw') and 'chaff' not in r['text']:
        r['text'] += " He tips her bucket with his boot. \"And not that water. Fresh, then sit with her.\""
K.rules('barn', 'r11_bramsick', 'use', R("The pail's for milk. Her water wants the rusty bucket, filled fresh at the spring or the pump.", w='pail', i=ALL(F('r11_sick'), NF('r11_sickDone'))))
# --- the fire circle is across the pond: say so on the path
for e in K.room('land')['exits']:
    if e['to'] == 'fire': e['label'] = 'The fire circle, across the pond'

# --- Green Wood: by Late Summer the stack says plainly how to finish (the knock itself stays yours to do)
K.event({"id": "r14_woodKnock", "room": "land", "if": ALL(F('wood_stacked'), NF('wood_knock'), {"phase": "Late Summer"}, {"not": {"act": 5}}),
         "text": "Your pale stack has had a season of wind through it. Wood tells you when it's ready, if you ask it the old way: a dry split from the gray stack, knocked against one of yours. Listen to the two of them.",
         "do": [sset('r14_knockCue')]})

# --- asking the lantern says what it wants before your hands answer
K.rules('cellar', 'lantern', 'ask', *[dict(untagged(r), text="You ask the lantern what it wants. Fire, its cold cup says, carried down from somewhere that has some. " + r['text'])
                                      for r in acts('cellar', 'lantern', 'ask') if r.get('tag') != T and r.get('do') and 'lanternLit' in str(r.get('if'))])
# --- the hand drill at the sun clock is for fire, not for the drawing
K.rules('land', 'sunclock_spot', 'use', R("The drill is for fire. Her drawing wants something plainer: a straight stick standing up in the dirt, and later a round river stone.", w='fire_plough', i=NF('sunclock_done')))

# --- Jeda and Oli appear once at the edge of the light: staying wins over helped-on-their-way
for x in slots['arc_people']:
    if x.get('text', '').startswith('Jeda and Oli, dusty from the valley road') and x.get('if') == F('riverasHelped'):
        x['if'] = ALL(F('riverasHelped'), NF('riverasStay'))

K.save()
