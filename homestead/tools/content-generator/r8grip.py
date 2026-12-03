"""Round 8, The Grip made central: letting go is the game's visible mechanic, and failure teaches.

Runs LAST (after story.py). story.py keeps whole-file undo copies taken before it runs and
unstory.py (first in the chain) puts them back, so everything here (tagged or not) is undone at the
start of every chain run: this script is idempotent by construction.

What it does:
- A smaller bar. Speak lives inside Ask, Eat inside Use (tap food twice), Close inside Open (Open
  something open and it closes): config.verbMerge. The starting bar is Look, Go, Take, Use, Open, Make.
- Verbs leave in the middle of the year, each when a lesson lands, and hand their work on:
  Take -> Ask (after you ask Juniper instead of pulling her), Make -> Use (after the starter rises
  while nobody watches, or the quiet pile makes itself), Open -> Ask (at the low door).
  Being verbs grow from lessons too (Soften after Juniper, Release after the swifts or the starter).
- Being-solutions for mid-year puzzles: Stay with Juniper; leave the starter alone; sit in the grass
  until the hoppers are cold; let the river carry the bait; sit and watch the chimney till dusk
  (the swifts); the crows won't come while you watch; the low door opens when you stop wanting it to.
- The low door is a reward from Act 3: its hollows say which grips are still held, and where in
  the world each one is let go.
- Being verbs never answer with filler: room lines for every place (config.beingLines), and specific
  lines on the big things.
"""
import json, copy
from chainlib import *

K = Kit('r8grip')
cfg = K.cfg
T = 'r8grip'

def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in list(o.values()): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)

# ------------------------------------------------------------------ the bar
cfg['verbMerge'] = {"speak": "ask", "eat": "use", "close": "open"}
for v in cfg['verbs']:
    if v['id'] == 'ask':
        v['learn'] = "Ask, instead of grabbing or telling. People, animals, things. They answer in their own way."
    if v['id'] == 'use':
        v['learn'] = "Choose something you carry, then what to use it on. Tap food twice to eat it."
    if v['id'] == 'open':
        v['learn'] = "Open things. Open something that's open, and it closes."
    LEARN = {"listen": "Listen to a thing, or to the whole place. Some things only tell you by ear.",
             "stay": "Stay with a thing, and let time pass. Some things only happen when you stop.",
             "soften": "Stop holding a thing to what it should be. See what it is.",
             "release": "Let go of what you want from a thing. Some things come only then."}
    if v['id'] in LEARN and not v.get('learn'): v['learn'] = LEARN[v['id']]
# being verbs grow when their lesson lands (the act is only the fallback)
cfg['verbsGrow'] = [
    {"verb": "ask", "when": ANY(F('barnAwake'), F('friendJoined'), {"act": 2})},
    {"verb": "listen", "when": {"act": 2}},
    {"verb": "stay", "when": {"act": 2}},
    {"verb": "soften", "when": ANY({"act": 3}, F('goatAsked'))},
    {"verb": "release", "when": ANY({"act": 3}, F('smoke_wait'), F('st_starterLeft'), F('oldOneFree'))},
    {"verb": "be", "when": ALL({"act": 5}, {"room": "circle"})},
]
# the acts no longer print their own verb lists: each verb announces itself when it grows
for a in cfg.get('acts', []): a.pop('verbs', None)

# what lets go, when, and who carries its work
QUOTE = "\"let go of any lessons, do not hold onto them once they have served their purpose.\""  # book5.txt 1151-1152 (as in story.py)
cfg['grip'] = [
    {"verb": "take", "heir": "ask",
     "loosen": ANY(F('goatAsked'), F('crow_done'), {"act": 3}),
     "ghostText": "TAKE goes faint on your list. Things have started coming to you without your reaching. Somewhere, in his hand: " + QUOTE,
     "goneText": "TAKE crumbles off your list, letter by letter.",
     "heirText": "From now on you Ask, and what you need comes to your hand. (Ask carries Take now.)"},
    {"verb": "make", "heir": "use",
     "loosen": ANY(F('st_starterLeft'), F('starter_risen'), {"pzDone": "drypile"}, F('winterFireLaid'), {"act": 4}),
     "ghostText": "MAKE goes faint. The dough rose while nobody watched it. The pile heats itself. Things become without you.",
     "goneText": "MAKE crumbles off your list.",
     "heirText": "Your hands still know the work. Use, with nothing in them, and it gets done. (Use carries Make now.)"},
    {"verb": "open", "heir": "ask",
     "loosen": ANY(F('deepOpen'), {"act": 5}),
     "ghostText": "OPEN goes faint. The low door opened for nothing in your hands. Doors have stopped looking like problems.",
     "goneText": "OPEN crumbles off your list.",
     "heirText": "Nothing here is shut to you. Ask, and it opens. (Ask carries Open now.)"},
    {"verb": "use", "loosen": ALL(F('winterFireLaid'), ANY(F('loopClosed'), {"act": 4})),
     "ghostText": "USE goes faint. The loop runs on its own now.", "goneText": "USE is gone. Things are already being used, by each other."},
    {"verb": "clock", "loosen": F('nightVigil'), "ghostText": "The clock goes faint. You stopped counting somewhere in the night.", "goneText": "No clock. Just morning, and then the next one."},
    {"verb": "look", "loosen": F('noticedFine'), "ghostText": "LOOK becomes SEE.", "goneText": "You don't look at things anymore. You see them."},
]
cfg["heirLead"] = {"from_take": "You ask. It comes to your hand.", "from_make": "Empty-handed, your hands remember the work.", "from_open": "You ask, and it opens."}
cfg['patterns'] = [p for p in cfg.get('patterns', []) if p['id'] not in ('pt_starter', 'pt_drift', 'pt_watch')] + [
    {"id": "pt_starter", "glyph": "eye", "title": "It rose while nobody watched", "when": F('st_starterLeft')},
    {"id": "pt_drift", "glyph": "circle", "title": "Stop casting. The river brings it.", "when": F('st_troutDrift')},
    {"id": "pt_watch", "glyph": "eye", "title": "They come when you stop watching", "when": F('st_crowWatch')},
]
# help: the smaller bar
cfg['help'] = [h.replace("To set something down, choose Take and tap it in your pack twice.",
                         "To set something down, choose Take (or later Use) and tap it in your pack twice.")
                .replace("Speak to whoever's working beside you", "Ask whoever's working beside you") for h in cfg.get('help', [])]
if not any('Your verbs are your mind' in h for h in cfg['help']):
    cfg['help'].insert(2, "<b>Your verbs are your mind.</b> Open something open and it closes. Tap food twice with Use to eat it. As you learn, doing verbs crumble off the bar and being verbs grow; whatever left hands its work on, and the game says to whom.")

# ------------------------------------------------------------------ being-solutions, acts 2 and 3
# 1. Juniper: she won't be pulled; Stay with her, or Ask (story.py), and she comes up on her own.
ASKED = "You stop trying. You sit on the edge of the stand with grain in your open hand and just stay. A long minute. Then Juniper steps up beside you, as if it were her idea. It was."
# only after she has balked once (the refusal is the clue); before that, staying is just staying
K.rules('barn', 'goats', 'stay', R(ASKED, sset('goatAsked'), evo(1), i=ALL(F('barnAwake'), F('st_juniperBalk'), NF('goatAsked'))))
K.rules('barn', 'stanchion', 'stay', R(ASKED, sset('goatAsked'), evo(1), i=ALL(F('barnAwake'), F('st_juniperBalk'), NF('goatAsked'))))
K.rules('barn', 'goats', 'look', R("Juniper stands with her feet planted, eyeing the stand, then you. She isn't being stubborn. She's waiting for something you haven't done yet.",
                                   i=ALL(F('barnAwake'), {"act": 2}, NF('goatAsked'), F('st_juniperBalk'))))
# the refusal remembers itself, so the look above can point at it
def balk(d):
    if isinstance(d.get('choice'), dict) and "Juniper won't" in d['choice'].get('prompt', ''):
        for op in d['choice']['options']:
            th = (op.get('then') or [{}])[0]
            th.setdefault('do', [])
            if {"set": "st_juniperBalk"} not in th['do']: th['do'].append({"set": "st_juniperBalk"})
walk(K.room('barn'), balk)
# soften on the goats once milking is learned: the hands, not the grip
K.rules('barn', 'goats', 'soften',
        R("You soften your hands before you touch her. Juniper's ears drop sideways, the way they do when she's content. Close, squeeze, release: you never pull again.", evo(1), sset('r8_goatSoft'), i=ALL(F('milkLearned'), NF('r8_goatSoft'))),
        R("Your hands are soft on her now without your having to think about it."))
K.rules('barn', 'goats', 'release',
        R("You let go of needing the milk today. Juniper turns her head and looks at you a long moment. Bramble burps. Somehow it's the most relaxed the barn has been."))

# 2. The starter: watched, it sulks; left alone, it rises
K.rules('kitchen', 'starter', 'look',
        R("You watch it. Not a bubble while you look. You watch harder. Nothing. Somewhere you read that bread is mostly waiting.",
          i=ALL(F('starter_warm'), NF('starter_risen'), NF('st_starterLeft'), {"notElapsed": ["fedAt", 0.5]})))
LEFT = "You stop watching it. You wipe the table, sweep, sit on the step in the sun, think about nothing much. When you come back the crock has doubled, domed and sour-sweet, as if it had only been waiting for you to leave."
for v in ('stay', 'release'):
    K.rules('kitchen', 'starter', v,
            R(LEFT, sset('st_starterLeft'), clock(0.5), evo(1), i=ALL(F('starterFed'), F('starter_warm'), NF('starter_risen'), NF('st_starterLeft'))),
            R("You leave it and come back. Still flat, still cold as the stone wall behind it. Leaving it alone isn't enough if it has nowhere warm to be.", i=ALL(F('starterFed'), NF('starter_warm'), NF('starter_risen'))),
            R("It's working in its own time, bubbles rising slow as thoughts. Nothing you need to do.", i=F('starterFed')),
            R("Flat and hungry. Whatever it wants, it wants from your hands first: flour and water."))
K.rules('kitchen', 'starter', 'listen', R("You put your ear to the crock. A faint ticking: bubbles breaking, thousands of tiny somethings breathing.", i=F('starterFed')),
        R("Silence in the crock. It's waiting to be fed."))

# 3. The hoppers: grab and they're gone; sit until the cold makes them still
K.rules('river', 'trout_grass', 'stay',
        R("You stop grabbing and sit down in the grass. The clicking goes on all around you, then thins as the light goes, then stops. You sleep on the bank. At first light the grasshoppers sit stiff with dew on the stems, and you cup one like picking a berry.",
          sset('trout_bait'), clock(0.5), evo(1), i=ALL(F('trout_hopMiss'), NF('trout_bait'))))
# 4. The trout: stop casting at them; let the river carry it
w = K.hs('river', 'water')
win = next(r for r in w['actions']['use'] if r.get('with') == 'trout_line' and r.get('if') == {"pz": "trout"})
drift = copy.deepcopy(win)
drift.pop('with', None)
drift['if'] = ALL({"pz": "trout"}, F('trout_bait'), {"has": "trout_line"})
drift['text'] = "You stop casting at the shadows. You walk up to the riffle, open your hand, and let the grasshopper go into the current with the line slack behind it, like anything else the river brings. A shadow lifts. A tug, hard."
drift['do'] = [sset('st_troutDrift')] + drift.get('do', [])
K.rules('river', 'water', 'release', drift,
        R("You open your hands over the water. Whatever you wanted from the river, it takes downstream, and doesn't bring it back. You feel lighter."))
K.rules('river', 'pool', 'release', R("You stop trying to see into the pool. The glare goes off the water, and there they are, a dozen trout, holding in the current, facing upstream, waiting for what drifts down."))

# 5. The swifts: sit and watch the chimney till dusk, and there's nothing to decide
house = K.hs('land', 'house')
look0 = next(r for r in house['actions']['look'] if 'Swifts' in (r.get('text') or ''))
waitdo = next(o for o in look0['do'][-1]['choice']['options'] if o['text'].startswith('Let them be'))['then'][0]['do']
SWIFTS = "You sit on the chopping block and watch the chimney until dusk. Small dark birds circle it, closer and closer, and then they pour into the flue like smoke going backward. Swifts, nesting in your chimney. There's nothing to fix. Suppers at the fire circle, then, until they fly."
for v in ('stay', 'release'):
    K.rules('land', 'house', v, R(SWIFTS, sset('smoke_nest'), {"focus": "smoke"}, *copy.deepcopy(waitdo),
                                  i=ALL(F('smoke_back'), ANY(F('smoke_warm'), F('r8_heardSwifts')), NF('smoke_fixed'), NF('smoke_wait'))))
    K.rules('land', 'house', v, R("You watch the chimney a while. Smoke seeps out at the top, thin and sulky. Whatever's wrong is inside the flue, and you haven't heard it yet.",
                                  i=ALL(F('smoke_back'), NF('smoke_warm', 'r8_heardSwifts'), NF('smoke_fixed'), NF('smoke_wait'))))
K.rules('land', 'house', 'listen', R("From the top of the chimney, faint and constant: cheeping. Something is living in your flue.", sset('r8_heardSwifts'),
                                     i=ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_nest'))))

# 6. The crows: they won't come while you watch (failure that teaches)
for v in ('stay', 'look'):
    K.rules('land', 'crow_stone', v,
            R("You sit by the post to see them come. They don't. The whole flock waits in the cottonwood exactly as long as you do, and their patience is longer. You get up and walk away without looking back. Behind you, wings.",
              sset('st_crowWatch'), i=ALL(F('crow_left'), {"notElapsed": ["crow_at", 1]}, NF('st_crowWatch'))))
K.rules('land', 'crowpost', 'release', R("You stop needing the crow to like you. It hops one step closer along the post.", i=F('crowsFed')))

# 7. The bell and the fiddle, played
K.rules('barn', 'bell', 'listen', R("You flick it with a fingernail. One bright note, and every goat head in the barn comes up together, ears forward. A sound that means: someone's here."))
K.rules('barn', 'bell', 'ask', R("You ring it, once, gently. The goats come trotting, sure it means grain. It always means grain.", meter(spirit=1)))
K.rules('barn', 'bell', 'stay', R("You stand under the bell until it stops swaying. The rope is worn pale in two places: a tall person's grip and a small one, low down."))
fid = K.hs('frontroom', 'fiddlepeg')
for r in fid['actions'].get('take', []):
    if r.get('text') == "It lives on that peg. Play it here.":
        r['text'] = "It lives on that peg. Play it here: Use it, with empty hands."
K.rules('frontroom', 'fiddlepeg', 'listen', R("You pluck each string and listen. Three agree. The fourth is a hole in the air where a note should be.", i=ALL({"pz": "chord"}, NF('chord_strung'))),
        R("You pluck each string and let it ring. They agree with each other, and with the stove ticking, and with the wind at the window.", i=F('chord_strung')),
        R("You pluck a string. It hangs in the room a long time. Somebody tuned this by ear, and well."))
K.rules('frontroom', 'fiddlepeg', 'ask', R("You take it down and ask it for a tune. It gives you an old one your fingers almost know. The goats complain from the barn. Best night in weeks.",
                                          {"mark": "fiddleAt"}, meter(spirit=2), clock(0.25), {"sound": "fiddle"}, i=ALL(NF('chord_drying'), {"not": {"notElapsed": ["fiddleAt", 5]}})))

# 8. The low door: a reward from Act 3, never a wall
dd = K.hs('cellar', 'deepdoor')
def act4to3(o):
    for k in ('all', 'any'):
        if isinstance(o.get(k), list):
            o[k] = [{"act": 3} if c == {"act": 4} else c for c in o[k]]
for verb, rules in dd['actions'].items():
    for r in (rules if isinstance(rules, list) else []):
        if not isinstance(r, dict): continue
        if r.get('if') == {"act": 4}: r['if'] = {"act": 3}
        elif isinstance(r.get('if'), dict): walk(r['if'], act4to3)
for a in K.room('cellar').get('art', []):
    if a.get('if') == {"act": 4}: a['if'] = {"act": 3}
for e in K.room('cellar').get('exits', []):
    if e.get('to') == 'underhill' and isinstance(e.get('show'), dict): walk(e['show'], act4to3)
# story.py's soften/stay rules give way to these (the same key lines)
for verb in ('soften', 'stay'):
    dd['actions'][verb] = [r for r in dd['actions'].get(verb, []) if r.get('tag') != 'story']
READY = ALL({"act": 3}, NF('deepOpen'), {"gripGone": "take"}, {"verbsLeft": ["<=", 2]})
HELD_TAKE = ALL({"act": 3}, NF('deepOpen'), {"not": {"gripGone": "take"}})
HELD_MAKE = ALL({"act": 3}, NF('deepOpen'), {"gripGone": "take"}, {"not": {"verbsLeft": ["<=", 2]}})
OPENS = "You stop wanting it open. You only rest your palm on the wood, the way you'd rest it on a goat's warm side. Nothing in you is reaching for anything. It was never shut. It swings inward, silent, onto earth-warm light."
TELL_TAKE = "Your mind is still full: TAKE is still in it, still reaching. You rest your hand on the wood and it feels like pushing, even though you aren't. The door waits. One of the hollows over it is still full of dust."
TELL_MAKE = "Your mind is still full: MAKE is still in it, still busy. Even resting your palm on the wood, part of you is building a way through. The door waits. One of the hollows over it is still full of dust."
for verb in ('release', 'soften', 'stay'):
    K.rules('cellar', 'deepdoor', verb, R(OPENS, sset('deepOpen'), evo(5), i=READY),
            R(TELL_TAKE, sset('st_doorTold'), i=HELD_TAKE), R(TELL_MAKE, sset('st_doorTold'), i=HELD_MAKE))
# looking shows the hollows: what's still held, and where it's let go
LOOKS = [R("Behind the bins, set into the hillside: a low door, no handle, no lock. Over it, five small hollows. Four are clean. One is still packed with dust in the shape of a word: TAKE. Beside it, scratched small, a goat on a milking stand. No rope. No hand on her.", i=HELD_TAKE),
         R("Behind the bins, set into the hillside: a low door, no handle, no lock. Over it, five small hollows. One is still packed with dust in the shape of a word: MAKE. Beside it, scratched small, a crock with a sun over it, and a little figure walking away.", i=HELD_MAKE),
         R("The hollows over the low door are clean. The wood is warm under your hand, and it isn't waiting for a push. It's waiting for you to stop pushing.", i=READY)]
# the act-4 quote stays first when it's due
looks = dd['actions']['look']
qi = next((i for i, r in enumerate(looks) if r.get('tag') == 'story' and 'see right through' in (r.get('text') or '')), -1)
looks[qi + 1:qi + 1] = [dict(r, tag=T) for r in LOOKS]
K.rules('cellar', 'deepdoor', 'listen', R("Behind the low door, the knock again. Then a pause, like someone on the other side holding a door for you. You don't have to do anything. That's the whole trick.", i=READY),
        R("Warm air moves through the open door, slow, in and out, like the hill breathing.", i=F('deepOpen')))
K.event({"id": "r8_doorReady", "room": "cellar", "if": ALL(READY, NF('r8_doorReady')),
         "text": "From behind the low door, a knock. Patient. Not asking to be let in. Asking you to stop knocking.",
         "do": [sset('r8_doorReady')]})
# the lesson as a failure that teaches: Open pushes, and the harder you push the more solid it gets (story.py, act 3 now)

# ------------------------------------------------------------------ specific being lines on the big things
SPEC = {
    ('gate', 'gate'): {"soften": "You stop seeing the gate as something between you and the land. It's a place to stop and decide. You decide.",
                       "release": "You let go of the hope that someone will come down the road and open it for you. The gate creaks in the wind, as if it heard.",
                       "stay": "You lean on the gate. A meadowlark lands on the far post, looks at you, and sings anyway."},
    ('gate', 'road'): {"release": "You let go of the town behind you, the empty street, the dead lights. The road looks shorter. It was always only a road.",
                       "soften": "The road isn't telling you to go back. It's only showing you how far you came."},
    ('gate', 'mailbox'): {"listen": "The mailbox ticks as it warms in the sun. Something inside shifts, paper on tin.",
                          "stay": "You wait by the mailbox the way you'd wait for the post. The flag twitches in the wind and settles."},
    ('kitchen', 'stove'): {"soften": "You stop fighting the stove for heat and just feed it what it asks: small wood, air, time. It answers with a low tick.",
                           "release": "You let go of needing it warm right now. Funny: the iron is already warming.",
                           "ask": "You ask the stove what it needs. Dry wood, says the hiss of the last stick. Air, says the damper."},
    ('kitchen', 'table'): {"soften": "Knife scars, a burn ring, a child's initials gouged in a corner. Somebody let this table be used.",
                           "stay": "You sit at the table. Four chairs. You take the one with the least wear, and it creaks as if it's surprised."},
    ('kitchen', 'cat'): {"soften": "You stop wanting the cat to come to you. She gets up, stretches, and comes.",
                         "release": "You let her be a cat. She lets you be whatever you are."},
    ('barn', 'stanchion'): {"soften": "Polished pale where a hundred necks rested and a hundred hands worked. Nothing about it is harsh.",
                            "release": "You let go of the idea that milking is something you do to her. The stand looks different: a place she comes to.",
                            "listen": "The stanchion creaks as Juniper shifts on it. Under that, the hiss of milk into the pail, if she's on it, or the hush if she isn't."},
    ('barn', 'pigs'): {"soften": "You stop holding your nose. The pigs smell like earth and apples and hard work. They grunt approval.",
                       "release": "You let the pigs root where they root. By evening they've turned a whole bed of sod for you."},
    ('dairy', 'churn'): {"listen": "You work the dasher with your ear close. Slosh, slosh, a long time. When the butter breaks, the sound changes: a thump, and a thinner slosh around it. That's how you know.",
                         "stay": "You churn slowly, not hurrying it. Your arms get the rhythm before your head does."},
    ('dairy', 'cooler'): {"listen": "Cold water trickling in and out of the trough, over the crocks. It never stops. That's the whole trick of it."},
    ('cellar', 'bins'): {"listen": "Earth all around you, so close the quiet has a texture. Something settles in a bin of potatoes.",
                         "soften": "Bins of dirt and roots. Nothing here is pretty. Everything here is winter, and eating."},
    ('cellar', 'lantern'): {"listen": "The wick hisses softly. Beyond the light, the earth walls swallow every other sound.",
                            "stay": "You sit with the lantern until your eyes open to the dark around it. The cellar is bigger in the dark than in the light."},
    ('cellar', 'shelves'): {"listen": "Jars click against each other when you breathe near them. Under that, the deep quiet of the hill."},
    ('cellar', 'krautcrock'): {"listen": "You put your ear to the crock. A faint, steady fizz, and now and then a gulp of gas finding its way out. It's alive in there.",
                               "stay": "You leave it be. Under the cloth it goes on souring without you, the way it's supposed to."},
    ('frontroom', 'carveddoor'): {"listen": "Behind the carved door, nothing. Then, very faint, the house breathing in."},
    ('frontroom', 'radio'): {"release": "You let go of wanting it to speak. The dial glows, very faint, for a second, though there's no power to anything."},
    ('land', 'pond'): {"soften": "You stop seeing the scum on the pond and see the frogs under it, and the dragonflies over it.",
                       "release": "You drop a pebble and let the rings go where they go. They reach every edge of the pond.",
                       "ask": "You ask the pond what it's for. A heron flies over without stopping. Ducks, it says. Frogs. Rain, held."},
    ('land', 'pasture'): {"release": "You let go of wanting it to be greener. The grass goes on growing at exactly its own speed."},
    ('land', 'northfield'): {"release": "You stop waiting for whatever comes here to come. The grass leans all one way, like a bow."},
    ('land', 'cistern'): {"listen": "You lean over the cistern lip. Your breath comes back to you a little late, a little bigger."},
    ('land', 'wood_stack'): {"stay": "You sit by your stack in the wind. The pale ends are a shade paler than this morning. It's drying while you sit. It was always going to."},
    ('garden', 'beds'): {"soften": "You stop seeing weeds and see who's growing: nettle, lambsquarters, a volunteer squash from last year's pile.",
                         "release": "You let go of the garden you planned. The one that's here is doing fine.",
                         "ask": "You ask the beds what they need. Water, in the dry corner. Shade, for the lettuce bolting in the sun."},
    ('garden', 'aphids'): {"soften": "You stop hating them. Up close they're green as glass, and a ladybug larva is already walking the stem toward them."},
    ('compost', 'hotbay'): {"soften": "Steam, rot, sweetness. You stop flinching at the smell. It smells like something being turned back into ground.",
                            "release": "You let the pile do what piles do. It doesn't need you watching. It's working."},
    ('compost', 'buildbay'): {"listen": "Flies, a beetle in the straw, and, under it, the faint crackle of a pile getting to work."},
    ('fire', 'ring'): {"soften": "Black stones, white ash, a ring of bare earth from years of feet. A lot of evenings happened here.",
                       "release": "You let go of making a fire happen. You sit by the cold ring as if it were lit. After a while the evening feels warm anyway."},
    ('river', 'heron'): {"release": "You let go of wanting a fish. The heron, still as a post, turns one gold eye toward you, as if you'd finally said something interesting."},
    ('river', 'stones'): {"listen": "Water over stones: a hundred small voices, each a different pitch. Where it's deep, a hush."},
    ('orchard', 'apples'): {"release": "You let go of the apple you were reaching for. A breath later it drops into the grass by your foot."},
    ('hills', 'spring'): {"soften": "You stop and let your eyes adjust. The spring isn't a trickle. It's a whole slope of seeps, shining.",
                          "release": "You drink with your hands and let the rest run downhill to the land, where it was going anyway."},
}
for (rid, hid), verbs in SPEC.items():
    try: h = K.hs(rid, hid)
    except StopIteration: continue
    for verb, text in verbs.items():
        cur = h.get('actions', {}).get(verb)
        if cur and any(not (isinstance(r, dict) and r.get('if')) for r in (cur if isinstance(cur, list) else [cur])):
            continue  # it already has an answer for everyone
        K.rules(rid, hid, verb, R(text), last=True)

# ------------------------------------------------------------------ room lines: every place answers in its own voice
BL = {
 '*': {"soften": ["You stop holding {the} to what it should be. It looks older at once, and more itself.", "You loosen something in your shoulders, looking at {the}. It loosens too."],
       "release": ["You let go of whatever you wanted from {the}. What's left is just {the}, and it's enough.", "You open your hands. {The} goes on without needing anything from you."],
       "ask": ["You ask {the}, without words, what it needs. You wait. It shows you, if you keep watching.", "You ask {the} a question you can't put into words. The answer is how it already is."],
       "stay": ["You stay with {the} a while. The light moves an inch. A fly lands, considers, and leaves.", "You stay with {the}, and your breathing slows down to the speed of the place."],
       "be": ["{The}, and you, and nothing between you that needs doing."]},
 'gate': {"soften": ["You stop bracing against the wind at the gate. It's only wind, coming down off the hills the way it always has.", "{The}, weathered silver. Years of weather, and it's still here. So are you."],
          "release": ["You let go of the road behind you, one more time. {The} doesn't mind.", "You put down whatever you were carrying in your head about {the}. The air at the gate gets bigger."],
          "ask": ["You ask {the} who passed this way before you. A gust lifts dust off the road in a long low ribbon, going uphill.", "You ask {the}, quietly. The chain on the gate clinks once, though there's no wind."],
          "stay": ["You stay at the gate with {the}. A long way below, the town's windows catch the sun and go dark again, one by one.", "You stand by {the} long enough to hear the hills: wind, a hawk, your own heart slowing."],
          "listen": ["Wind in the dry grass, and the chain at the gate ticking against the post.", "A hawk, very high, and the far hiss of the road wind."]},
 'land': {"soften": ["You stop seeing all the work {the} needs. You see what's already growing.", "Looked at kindly, {the} isn't neglected. It's resting."],
          "release": ["You let go of how {the} ought to be by summer. A swallow cuts past your ear.", "You let go of your plans for {the}. The wind goes on moving the grass in long silver waves."],
          "ask": ["You ask {the} what it wants. The wind turns, and you smell the river.", "You ask, and wait. A meadowlark answers from the fencepost, which may be the answer."],
          "stay": ["You stay with {the}. Clouds walk their shadows across the pasture, slow as cattle.", "You stay by {the} until the light changes. A hawk circles twice and leaves."],
          "listen": ["Meadowlarks, wind in the grass, a fence wire humming.", "The creek far off, and closer, bees in the clover."]},
 'kitchen': {"soften": ["You stop scrubbing at {the} in your mind. It's a kitchen thing, worn by use, the best kind of worn.", "Flour in the cracks, smoke on the ceiling. You soften, and {the} looks like somebody's home."],
             "release": ["You let go of needing {the} to be clean, or ready, or yours. The kitchen goes on smelling of woodsmoke and bread.", "You let go. The kettle ticks. Light lies across the floor like a cat."],
             "ask": ["You ask {the} what it's for. The answer is in the wear on it: thousands of mornings.", "You ask {the}. The answer is where it sits: close to the stove, close to the table, where a hand would reach without looking."],
             "stay": ["You stay in the kitchen with {the}. The light moves across the floor. The house settles around you, one board at a time.", "You sit by {the} a while. The stove ticks. A fly walks the windowsill and gives up."],
             "listen": ["The stove ticking, and a board easing in the floor.", "The kettle's faint singing, and the cat's breathing."]},
 'barn': {"soften": ["You stop smelling the barn and start smelling hay, goat, warm wood. {The} looks like it's been loved.", "You soften. Up close, {the} is patched and patched again by hands that cared more about goats than looks."],
          "release": ["You let go of getting anything done in the barn. Juniper sighs, as if she'd been waiting for that.", "You let go of whatever you came in for. Straw rustles. A goat chews, slow and steady."],
          "ask": ["You ask {the}. Bramble answers instead, loudly, about grain.", "You ask {the} what it needs. A goat leans on the gate, which is an answer of a kind."],
          "stay": ["You stay in the barn with {the}. Dust turns in the light from the high window. A hen walks through like she owns it.", "You sit on an upturned bucket near {the}. The goats get used to you and go back to chewing."],
          "listen": ["A goat chewing, slow and steady, and straw rustling under a hoof.", "Hens muttering, and the barn creaking as the sun warms the boards."]},
 'dairy': {"soften": ["Cool stone, the smell of milk and cold water. {The} isn't fussy. It's just clean.", "You stop rushing. The dairy is the coolest, slowest room on the land."],
           "release": ["You let the milk do what milk does. Cream rises. It always has.", "You let go of the next job. Water trickles through the trough."],
           "ask": ["You ask {the}. Cold water runs over your wrists, which is what it has to say.", "You ask, and the dairy answers the only way it knows: cool, cool, cool."],
           "stay": ["You stay in the cool with {the}. The trickle of the trough slows your heart.", "You sit on the stone bench by {the}. Somewhere outside, the goats. In here, only water."],
           "listen": ["Water trickling through the cold trough, steady as breath.", "A drip, and the stone ticking as it cools."]},
 'cellar': {"soften": ["Earth walls, root smell, the lantern's small circle. You stop being afraid of the dark past {the}. It's only the hill, holding things.", "You soften. Down here everything is waiting, and it's in no hurry."],
            "release": ["You let go of whatever you were looking for down here. The cellar holds still around you, the way the earth does.", "You let go of {the}. The cold comes up through your soles, and that's fine."],
            "ask": ["You ask {the}. The cellar answers with its one note: the hill, breathing, very slow.", "You ask the dark beyond {the}. It doesn't answer. It doesn't need to."],
            "stay": ["You stay in the cellar with {the} until your eyes open to the dark. The walls are closer than you thought, and kinder.", "You sit on the bottom step near {the}. The cold is the old kind, the kind that keeps things."],
            "listen": ["Water drips somewhere in the dark, and the earth walls swallow every other sound.", "The lantern hissing, and very far in, something that might be the hill settling."]},
 'garden': {"soften": ["You stop seeing what's wrong with {the} and see what's alive in it: worms, a beetle, one bright weed.", "You soften. The garden isn't a test. It's a conversation."],
            "release": ["You let go of the perfect garden. The real one buzzes and rustles and gets on with it.", "You let go of {the}. A ladybug walks the back of your hand and flies off."],
            "ask": ["You ask {the} what it needs. The soil under your palm is dry in one place and wet in another. That's what it needs.", "You ask, and listen. The bees go on working, which is their answer."],
            "stay": ["You stay by {the}. Bees work the flowers. A beetle crosses the path and takes its time about it.", "You kneel by {the} a while. The longer you stay, the more is moving."],
            "listen": ["Bees in the flowers, and the soft tick of seed heads drying.", "A wren scolding from the fence, and leaves moving."]},
 'compost': {"soften": ["You stop flinching at the smell. {The} smells like something being turned back into ground.", "You soften. Rot is just the land breathing out."],
             "release": ["You let the pile do what piles do. It doesn't need you watching.", "You let go of {the}. Steam curls up off the heap into the cold air and disappears."],
             "ask": ["You ask {the}. A thread of steam answers, and a smell like bread and earth.", "You ask what the pile needs. Air, says the crusted side. Water, says the dry corner."],
             "stay": ["You stay with {the}. Flies, a beetle, and a warmth you can feel from a step away.", "You sit by the pile a while. It's working. You can hear it, almost."],
             "listen": ["Flies, a beetle in the straw, and under it the faint crackle of a pile at work.", "Steam ticking off the heap, and a wren in the straw."]},
 'fire': {"soften": ["You stop needing the fire to catch. The clearing looks different: a place people sat together.", "Black stones, white ash. You soften, and see how many evenings happened here."],
          "release": ["You let go of making fire happen. The clearing is warm anyway, in the evening light.", "You let go of {the}. Smoke from somewhere you can't see drifts through the trees."],
          "ask": ["You ask {the}. A coal you hadn't noticed, deep in the ash, glows once and goes dark.", "You ask the clearing what it remembers. Smoke, and singing, and feet on the benches."],
          "stay": ["You stay by {the}. The trees close in a little, the friendly way. Somewhere a squirrel scolds.", "You sit on a bench by {the}. The light goes gold, then blue."],
          "listen": ["Wind in the pines around the clearing, and a log settling somewhere in old ash.", "A squirrel in the pines, and the far river."]},
 'river': {"soften": ["You stop seeing {the} as a thing to get across. It's a thing that's always leaving and always here.", "You soften, and the river gets louder: a hundred small voices over the stones."],
           "release": ["You let go of {the}. The current takes the thought downstream with everything else.", "You let go. A leaf goes by, turning, in no hurry."],
           "ask": ["You ask {the}. The water goes on saying the one thing it says.", "You ask the river what it carries. Snowmelt, soil, light, and everything you let go of."],
           "stay": ["You stay by {the}. A trout rises, and the rings spread to your feet.", "You sit on the bank by {the}. The water is always leaving, and it's always here."],
           "listen": ["Water over stones, and a fish jumping somewhere downstream.", "The river talking to itself over the gravel."]},
 'orchard': {"soften": ["You stop counting what needs pruning. {The} is old and crooked and covered in fruit.", "You soften. The orchard smells like warm fruit and bees."],
             "release": ["You let go of the harvest. A windfall drops in the grass, and wasps find it before you do.", "You let go of {the}. The trees go on leaning toward the sun."],
             "ask": ["You ask {the}. A branch bends, heavy with fruit, closer to your hand.", "You ask the old trees what they need. Room, they say, and time, and someone to eat what falls."],
             "stay": ["You stay under the trees near {the}. Bees, a breeze, and the tick of a falling apple.", "You stay by {the}. Light comes through the leaves in coins and moves over your hands."],
             "listen": ["Bees in the branches, and the soft thud of a windfall.", "Leaves moving, and a robin in the high branches."]},
 'hills': {"soften": ["You stop seeing the hills as far. They're close. They're right here, under you.", "You soften, and the slope is full of things growing between the rocks."],
           "release": ["You let go of the way back down. The view does the rest.", "You let go of {the}. The wind takes it over the ridge."],
           "ask": ["You ask {the}. A hawk tilts once on the wind and slides away down the valley.", "You ask the hills what they remember. Snow, and snow, and snow, and then this."],
           "stay": ["You stay on the hillside by {the}. The whole land below you looks small and held.", "You sit in the grass by {the}. Grasshoppers click. The wind finds you and keeps you company."],
           "listen": ["Wind over the ridge, and a hawk's thin whistle.", "Grasshoppers clicking, and water trickling somewhere under the grass."]},
 'frontroom': {"soften": ["Faded quilts, a braided rug, a lamp with a scorched shade. You soften, and the room looks lived in, not left.", "You stop looking for clues in {the}. It's just theirs. It was just home."],
               "release": ["You let go of solving this room. The light from the window does the work of a lamp.", "You let go. A board eases in the floor, somewhere you aren't standing."],
               "ask": ["You ask {the} where they went. The house is quiet in a way that isn't empty.", "You ask {the}. Somewhere in the walls, a soft knock, like someone setting down a cup."],
               "stay": ["You sit in the front room with {the}. The clock that isn't there ticks anyway.", "You stay with {the}. Dust turns slowly in the window light."],
               "listen": ["The house settling, a board easing, and the wind at the window.", "Quiet. Then a faint tick from the walls, like the house thinking."]},
 'bedroom': {"soften": ["You stop feeling like a trespasser. {The} is only a bedroom, and somebody slept well here.", "You soften. The quilt is mended in a dozen colors."],
             "release": ["You let go of needing to know what happened in this room. It feels like nothing bad did.", "You let go of {the}. The curtain moves, though the window's shut."],
             "ask": ["You ask {the}. It smells faintly of lavender and woodsmoke, which is answer enough.", "You ask the room. A drawer slides an inch, on its own, and stops."],
             "stay": ["You stay with {the}. The light from the window goes from white to gold.", "You sit on the edge of the bed by {the}. It's very quiet, the good kind."],
             "listen": ["The window glass ticking as it warms, and the house breathing.", "Nothing at all. Then your own heartbeat, slow."]},
 'amiya': {"soften": ["Crayon on every wall. You soften, and they stop looking strange and start looking happy.", "You soften. A child was safe here, and busy."],
           "release": ["You let go of reading every drawing as a clue. Some of them are just horses.", "You let go of {the}. A crayon rolls off the table and stops against your shoe."],
           "ask": ["You ask {the}. A drawing on the wall seems to point, though it's only a stick-figure arm.", "You ask, the way you'd ask a child: kindly, and not expecting the answer you'd give."],
           "stay": ["You sit on the floor with {the}, at a child's height. From down here the drawings make more sense.", "You stay with {the}. The room smells of wax crayon and sun-warm paper."],
           "listen": ["A crayon rolling slowly off the table edge, and the house quiet around it.", "Paper rustling on the wall in a draft that isn't there."]},
 'pantry': {"soften": ["Jars, sacks, strings of chiles. You soften, and see the whole year stored on these shelves.", "You stop counting what's missing. Look what's here."],
            "release": ["You let go of running out. The shelves look fuller when you're not afraid.", "You let go of {the}. A mouse rustles, unconcerned."],
            "ask": ["You ask {the}. Honey, says the crock. Patience, says the vinegar.", "You ask what the pantry needs. Dry, dark, and someone to remember what's in it."],
            "stay": ["You stay in the pantry with {the}. It smells of dust, honey and chiles. A mouse decides you're furniture.", "You stand among the jars by {the}. The quiet in here is full."],
            "listen": ["A mouse in the oats, and jars ticking on the shelf as the house cools.", "The vinegar crock fizzing faintly, a sound like rain far off."]},
 'herbs': {"soften": ["Bundles drying head-down from the beams. You soften, and the room smells green and gold.", "You stop needing to know the names of everything here. They know what they are."],
           "release": ["You let go of {the}. A dry leaf drops from a bundle and spins to the floor.", "You let go. Lavender, sage, something bitter: the room breathes for you."],
           "ask": ["You ask {the}. The smell answers: mint, sharp and clean.", "You ask the herbs what they're for. Every one of them is for something."],
           "stay": ["You stay in the herb room with {the}. Your breathing slows to match the drying.", "You stay by {the}. Light comes through the hanging bundles in green bars."],
           "listen": ["Dry leaves whispering on the beams, and a moth's wings.", "Paper-dry bundles ticking against each other in the draft."]},
 'build': {"soften": ["Clay, straw, sand, timbers. You soften, and it stops being a job and starts being a shape.", "You stop judging {the}. It's earth, learning to be a wall."],
           "release": ["You let go of finishing today. Cob dries at its own speed.", "You let go of {the}. Mud on your hands, sun on your neck. That's enough."],
           "ask": ["You ask {the} what it wants to become. The straw in the clay holds it together, which is a kind of answer.", "You ask the site. The wind dries the top layer while you wait."],
           "stay": ["You stay at the build by {the}. Swallows dip for the mud at the edge of the trough.", "You sit by {the}. The wall dries a shade lighter while you watch."],
           "listen": ["Swallows at the mud, and the wind drying everything.", "Clay ticking as it dries, and a fly at the trough."]},
 'calendar': {"soften": ["The whole year on one wall. You soften, and it stops being a schedule and starts being a story.", "You stop counting days on {the}. The pages look like seasons, not deadlines."],
              "release": ["You let go of keeping track. The wall keeps track for you.", "You let go of {the}. A page lifts in a draft and settles."],
              "ask": ["You ask {the} what day it is. Every day, it seems to say.", "You ask the calendar. One square is a little brighter than the rest."],
              "stay": ["You stay in the calendar room with {the}. Pages stir in no wind.", "You sit by {the}. The year is quieter all at once, when you see it whole."],
              "listen": ["Paper stirring on the wall, page after page.", "A pencil rolling, somewhere, and stopping."]},
 'craft': {"soften": ["Wool, tallow, a loom. You soften, and see the hands that used them, patient and quick.", "You stop needing to be good at {the}. You only need to start."],
           "release": ["You let go of making something. The loom holds its half-done rug like a held breath.", "You let go of {the}. The room smells of wax and lanolin."],
           "ask": ["You ask {the} what it's for. Winter, it says. Long evenings.", "You ask the room. A spindle turns once on its own and stops."],
           "stay": ["You stay in the craft room with {the}. The afternoon goes slow and golden.", "You sit by {the}. Your hands want to make something. You let them want."],
           "listen": ["The loom creaking as the house warms, and wax ticking as it cools.", "A spindle tapping the table in the draft."]},
 'butchery': {"soften": ["You stop flinching. {The} is clean, and sharp, and respectful. Somebody did this carefully.", "You soften. It's hard here, and it's honest."],
              "release": ["You let go of the life that ended. It feeds the life that goes on. You say thank you, out loud.", "You let go of {the}. Salt, cold air, and quiet."],
              "ask": ["You ask {the}. The answer is in the care: nothing wasted.", "You ask, quietly. The cold room keeps its own counsel."],
              "stay": ["You stay in the cold room with {the}. Your breath shows. It's very still.", "You stay by {the}. Salt crystals glint in the lamp."],
              "listen": ["Your own breath, and salt crackling in the barrel.", "Very quiet. A drip, and the cold."]},
 'circle': {"soften": ["Everything here is soft already. You only notice it.", "You soften, and the light softens too, as if you'd been the hard thing."],
            "release": ["You let go. There is nothing left to hold, and nobody holding it.", "You let go of {the}. It doesn't go anywhere. Neither do you."],
            "ask": ["You ask {the}. The answer is the question, turned inside out.", "You ask. The light answers by being light."],
            "stay": ["You stay. There is nowhere else.", "You stay with {the}, and the staying is the whole of it."],
            "listen": ["One long note, very low, from everywhere.", "Four notes, one chord, very far and very close."]},
 'underhill': {"soften": ["The crayon walls go soft in the warm light. You soften with them.", "You soften, and the room under the hill feels bigger inside than out."],
               "release": ["You let go of looking for them. The walls are full of them anyway.", "You let go of {the}. The warmth stays."],
               "ask": ["You ask {the} where they went. Every drawing on the wall answers at once: here.", "You ask, and the warm air moves, as if someone turned to listen."],
               "stay": ["You stay under the hill with {the}. It's warm here, like the inside of a held hand.", "You sit with {the}. The light doesn't come from anywhere. It's just here."],
               "listen": ["Far off, a child humming. Then only the hill.", "Warm quiet, and your own breath, and something like a heartbeat in the earth."]},
 'range': {"soften": ["You stop aiming. The field gets wider.", "You soften, and {the} looks less like a test."],
           "release": ["You let go of hitting anything. The wind is the only thing moving.", "You let go of {the}. A meadowlark sits on the backstop."],
           "ask": ["You ask {the}. The wind turns, and the grass bows toward the north field.", "You ask, and wait. The field doesn't hurry."],
           "stay": ["You stay at the range by {the}. The grass stops moving when the wind does.", "You stand by {the} until you stop wanting anything from it."],
           "listen": ["Wind in the grass, and a bowstring, somewhere, humming without being touched.", "A meadowlark, and the grass hissing."]},
}
cfg['beingLines'] = BL
# rooms the old sound pool got wrong (a fly at the window in the cellar): their own listen lines are above

# ------------------------------------------------------------------ "close" folds into Open: the coop gets a state so Open can toggle it
coop = K.hs('barn', 'coop')
K.rules('barn', 'coop', 'open',
        R(None, {"rules": coop['actions'].get('close', [])}, {"unset": "coopOut"}, i=F('coopOut')),
        R("The hens file out like a committee after a long meeting.", sset('coopOut')))
K.save()
print('r8grip ok:', len(cfg['grip']), 'grips;', len(BL), 'rooms of being lines;', len(SPEC), 'specific things')
