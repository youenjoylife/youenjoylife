"""Round 11, menus: every remaining multiple-choice menu in the content becomes a verb act on a thing,
with consequences you can see and clues in the world (the model: the pale stag, the brooding hen, Amiya's
kite). And the journal takes your own words.

Runs after r10fix (after r11breaks when it's in the chain). unstory.py puts the content back at the start of
every chain run, so the in-place edits here are redone each run; everything added is tagged 'r11menus'.

1. PEOPLE AND ANIMALS (events that used to stop for a question now leave someone or something in the
   scene, and what you do to it is your answer; walk away and the world answers for you):
   - Jeda and Oli at the gate path: Open (or Release the arithmetic) lets them stay, Make fills their pack
     (or Use food or water on them), Close turns them away; Ask, Listen, Soften, Stay are clues. Ignored, they
     go on at dusk. When they come back, the same: Open/Release, or Close/Make.
   - Wendall at the gate: Open (any welcome) "Stay as long as you like"; Close "One night"; ignored, he
     sleeps in the van, and one night becomes a week.
   - The coyote: Close the coop (latch it), Make/Take/Use (a trap), or Stay by the coop till dusk; then she
     comes along the fence with her pups, and Stay/Soften/Release is "Everybody has to eat", reaching drives
     her off. Ignored two days, another hen goes.
   - Bramble off her feed: Stay with her and freshen her water (both, any order) and she comes round, two
     days on the clock. Coaxing with grain fails and teaches. Ask (Wendall, if he's here) is a clue.
   - The hay count: Use food (or Make, from the stores) on the hay to trade; Release Bramble to dry her off;
     Take Bramble twice to butcher her with John. Ignored, both go thin and Bramble dries herself off.
   - The apples: Take the high fruit strips the trees, Release/Stay leaves it for the birds, Make the
     windfalls hauls them to the deer, Take the windfalls cleans them up.
   - The waxwing berries ("who else is the fruit for?"): picking no longer answers it. Leave some (Release),
     set a share back (Use fruit on the bushes, the crow stone), or strip the canes bare (Take again), which
     answers it too, at a cost: the waxwings go over.
   - The old trout and the first trout: Take/Make/Use keeps her, Stay/Soften/Release lets her be.
   - The buckling: Take twice (it's a hand on his neck first), Release is "not today".
   - Juniper balking: Make/Take pulls (and costs), Stay offers the grain, Ask (or Use grain) asks.
2. THINGS: the shelves get one thing per item (lime, salt, flour), the benches are Stay (a day or two) and
   Release (let a week go by), the oats are Make (sift and tin), Close (tie the sack) or leave them, the
   recipe box reads all its cards, the cooler gives cream and milk, the swifts' leftover menu goes (r9depth's
   acts remain), the crayon wall is Be/Stay (yourself), Soften (them), Release (leave it open), the mailbox
   is Open, then Make (your own words if you've written any) or Close.
3. METHODS (the book's numbers stay word for word): a how-to that was a quiz is now done with the hands. Ask
   the thing first (or read the card) and your hands know the method; go at it cold and they do the tempting
   wrong thing, the old wrong answer's result, and then they know. The oven was already felt by hand (chains_a);
   the menu after it was unreachable and goes. The milking stand keeps its hand minigame with one answer (the slow
   ceremony in act 4 if you Stay first). The calendar's old quiz was unreachable and goes.
4. THE CIRCLE: Release (or Be) is "Let go, and go in."; Stay is "Stay, and tend, for whoever comes next.";
   Open/Ask/Use are told the two ways. Walking away is "Not yet".
5. THE JOURNAL: every reply page has a default answer (`typed`) for when you write only your own words.
"""
import json
from chainlib import *
from chainlib import _load, _save

T = 'r11menus'
K = Kit(T)
cfg = K.cfg
DOING = ('take', 'use', 'open', 'make', 'close')
GRASP = lambda v: {"grasp": v}
LETGO = lambda v, key: {"letgo": [v, key]}
ITEMS = K.items['items']
FOOD = [x for x in ['bread', 'beans', 'eggs', 'cheese', 'soft_cheese', 'butter', 'milk', 'cold_milk', 'potatoes', 'squash', 'tomatoes', 'apples',
                    'dried_apples', 'berries', 'dried_berries', 'plums', 'chokecherries', 'greens', 'honey', 'charcuterie', 'backstrap', 'trout'] if x in ITEMS]
WATER = [x for x in ['water_bucket', 'spring_water', 'pond_water'] if x in ITEMS]
EMPTY = {'water_bucket': 'bucket', 'spring_water': 'bucket', 'pond_water': 'bucket'}
LOG = []  # what was turned into what (printed, and listed in SP/r11/menus/menus.md)


def ev(eid):
    return next(e for e in cfg['events'] if e['id'] == eid)


def early(rid, *hids):
    er = K.room(rid).get('early')
    if er is None: return
    for h in hids:
        if h not in er: er.append(h)


def T_(rules):
    """tag rules written in place (inside an untagged rule) so a reader can find them"""
    return [dict(r, tag=T) for r in rules]


def swap_choices(obj, prefix, fn, where):
    """replace every {"choice": {...}} effect whose prompt starts with prefix, anywhere under obj, with fn(choice)"""
    n = 0
    def walk(v):
        nonlocal n
        if isinstance(v, list):
            for i, x in enumerate(v):
                if isinstance(x, dict) and isinstance(x.get('choice'), dict) and str(x['choice'].get('prompt', '')).startswith(prefix):
                    nd = {k: y for k, y in x.items() if k != 'choice'}
                    nd.update(fn(x['choice'])); v[i] = nd; n += 1
                else: walk(x)
        elif isinstance(v, dict):
            for x in v.values(): walk(x)
    walk(obj)
    LOG.append((where, prefix, n))
    return n


def opt(ch, start):
    return next(o for o in ch['options'] if o['text'].startswith(start))


def then_of(ch, start):
    return json.loads(json.dumps(opt(ch, start)['then']))


def thens_do(ch, start):
    """the option's first rule's effects, and its text"""
    th = then_of(ch, start)
    return th[0].get('text', ''), th[0].get('do', [])


ALL_ROOMS = list(K.rooms.values())


def everywhere(prefix, fn, where):
    n = 0
    for r in ALL_ROOMS:
        k = swap_choices(r, prefix, fn, where + ':' + r['id'])
        if not k: LOG.pop()
        n += k
    return n


# ====================================================================== 1. PEOPLE AND ANIMALS
# ---------------------------------------------------------------- Jeda and Oli, the first time
riv = ev('riveras')
ch = riv['do'][1]['choice']
J_STAY_T, J_STAY = thens_do(ch, '"There\'s work')
J_HELP_T, J_HELP = thens_do(ch, '"Let us fill')
J_TURN_T, J_TURN = thens_do(ch, '"I\'m sorry')
J_HELP += [mark('r11_jedaLeft')]; J_TURN += [mark('r11_jedaLeft')]
riv['do'] = [sset('riverasArrived', 'r11_jeda'), mark('r11_jedaAt')]
riv['text'] += " They stop on the path just inside the gate, where you can see them from the house, and wait to be told something."
JEDA1 = ALL(F('r11_jeda'), NF('riverasDone'))
# ---------------------------------------------------------------- and when they come back
jr = ev('jedaReturns')
ch2 = jr['do'][0]['choice']
JB_STAY_T, JB_STAY = thens_do(ch2, '"Stay. There')
JB_NO_T, JB_NO = thens_do(ch2, '"I\'m sorry. Not this')
JB_PACK_T, JB_PACK = thens_do(ch2, '"I\'m sorry. We can\'t keep')
jr['do'] = [sset('r11_jedaBack'), mark('r11_jedaBackAt')]
jr['if'] = ALL(jr['if'], {"room": ["land", "gate", "garden", "barn", "kitchen"]}, ANY({"elapsed": ["r11_jedaLeft", 8]}, {"not": {"marked": "r11_jedaLeft"}}))
jr['text'] += " They wait on the path inside the gate, the way they did before."
JEDA2 = ALL(F('r11_jedaBack'), NF('r11_jedaBackDone'))
JEDA = ANY(JEDA1, JEDA2)
J1 = lambda text, do, **k: R(text, *do, i=JEDA1, **k)
J2 = lambda text, do, **k: R(text, *(do + [sset('r11_jedaBackDone')]), i=JEDA2, **k)
J2_NO = lambda: J2(JB_NO_T, JB_NO, ) if False else None
OPEN1 = "You open the gate the rest of the way and stand back from it. \"There's work here and there's room. Stay.\" " + J_STAY_T
FILL1 = "You go in and fill their pack from the shelves: beans, a loaf, dried berries, and you draw a map to the valley farms on the back of a seed packet. " + J_HELP_T.split('. ', 1)[1]
CLOSE1 = "You close the gate between you, gently, the way you'd close it on anyone. \"I'm sorry. We can't feed anyone else this year.\" " + J_TURN_T
OPEN2 = "You open the gate and leave it open. \"Stay. There's room now.\" " + JB_STAY_T
CLOSE2 = lambda: [R("You close the gate between you. \"I'm sorry. Not this year either.\" " + JB_NO_T, *(JB_NO + [sset('r11_jedaBackDone')]), i=ALL(JEDA2, F('riverasTurned'))),
                  R("You fill their pack again and hand it over the gate, and close it. \"I'm sorry. We can't keep anyone this year.\" " + JB_PACK_T, *(JB_PACK + [sset('r11_jedaBackDone')]), i=JEDA2)]
JEDA_ART = [{"ellipse": [1240, 820, 26, 70], "fill": "#6a5a7a"}, {"circle": [1240, 738, 18], "fill": "#c89a78"}, {"rect": [1210, 760, 22, 60], "fill": "#5a4a3a", "r": 6},
            {"ellipse": [1300, 845, 18, 48], "fill": "#4a6a8a"}, {"circle": [1300, 788, 14], "fill": "#c89a78"}]
K.hotspot('land', {"id": "r11_jeda", "name": "Jeda and Oli, at the Gate Path", "rect": [1180, 700, 170, 210], "if": JEDA, "art": JEDA_ART, "actions": {}})
early('land', 'r11_jeda')
H = 'r11_jeda'
K.rules('land', H, 'open', R(OPEN1, *J_STAY, i=JEDA1), R(OPEN2, *(JB_STAY + [sset('r11_jedaBackDone')]), i=JEDA2))
K.rules('land', H, 'release', R("You stop counting: two more mouths, a dry summer, the hay. The numbers go quiet. \"There's work here and there's room. Stay.\" " + J_STAY_T, *J_STAY, i=JEDA1),
        R("You let go of last year's arithmetic. \"Stay. There's room now.\" " + JB_STAY_T, *(JB_STAY + [sset('r11_jedaBackDone')]), i=JEDA2))
K.rules('land', H, 'make', R(FILL1, *J_HELP, i=JEDA1), *CLOSE2())
K.rules('land', H, 'close', R(CLOSE1, *J_TURN, i=JEDA1), *CLOSE2())
for it in FOOD + WATER:
    K.rules('land', H, 'use', R("You hand it over the gate, and then go and fill the rest of their pack: beans, a loaf, a map to the valley farms. " + J_HELP_T.split('. ', 1)[1],
                                take(it), *J_HELP, w=it, i=JEDA1))
K.rules('land', H, 'use', R("Jeda looks at it, and at you, kindly. \"We can't eat that,\" she says. \"Or drink it.\"", w='*', i=JEDA))
K.rules('land', H, 'take', R("You reach for the strap of Oli's pack, to carry it in. Jeda's hand gets there first. She doesn't know you yet, and nobody's said anything.", i=JEDA))
K.rules('land', H, 'look', R("A woman and a boy, one pack between them, dust to the knees. The boy is watching the barn. The gate is half open behind them and half shut in front, the way you left it.", i=JEDA1),
        R("Jeda and Oli again, thinner. The same pack, lighter. The gate between you is a gate, that's all.", i=JEDA2))
K.rules('land', H, 'ask', R("\"Water,\" Jeda says again. \"Directions. Maybe work.\" She doesn't say the rest. Oli does: \"Can I see the goats?\" Three things you could do, and none of them is asking.", i=JEDA1),
        R("\"The valley farms had no room,\" Jeda says. \"I'm not asking twice.\" She means it. She's waiting for the gate to open, or to close.", i=JEDA2))
K.rules('land', H, 'speak', R("You say hello. Jeda says hello. Oli says, \"Do the goats have names?\" The gate stays exactly as open as it was.", i=JEDA))
K.rules('land', H, 'listen', R("Oli, whispering to Bigu through the gate rails: \"We had a goat. Her name was Pepper.\" Jeda's stomach, loud in the quiet. Nobody mentions it.", i=JEDA))
K.rules('land', H, 'stay', R("You stand with them a while. Nobody decides anything. The gate is still between you, half open, half shut, and it's yours.", i=JEDA))
K.rules('land', H, 'soften', R("You stop seeing two more mouths. You see a tired woman and a boy who looks at goats like they're the first good thing in weeks. The gate is only a gate.", i=JEDA))
K.event({"id": "r11_jedaGo", "if": ALL(JEDA1, {"elapsed": ["r11_jedaAt", 1]}),
         "text": "By dusk Jeda and Oli have filled their bottle at the trough and gone on down the road. Nobody said no. Nobody said anything.",
         "do": [sset('riverasTurned', 'riverasDone'), mark('r11_jedaLeft'), meter(spirit=-1), ripple("Jeda and Oli waited at the gate path, and went on.", "riveras")]})
K.event({"id": "r11_jedaGo2", "if": ALL(JEDA2, {"elapsed": ["r11_jedaBackAt", 1]}),
         "text": "When you look again the path is empty. This time Jeda didn't wait to be told.",
         "do": [sset('r11_jedaBackDone'), meter(spirit=-2)]})
LOG.append(('events:riveras, jedaReturns', 'Jeda and Oli: open/release, make/use food, close; ignored', 2))

# ---------------------------------------------------------------- Wendall
we = ev('wendallArrives')
ch = we['do'][0]['choice']
W_STAY_T, W_STAY = thens_do(ch, '"Stay as long')
W_ONE_T, W_ONE = thens_do(ch, '"One night')
we['do'] = [sset('r11_wendall'), mark('r11_wendallAt')]
we['if'] = ALL(we['if'], {"room": ["land", "gate", "barn", "kitchen", "garden", "compost"]})
we['text'] += " He stands on his side of the gate with his cap in his hands, and waits."
WEN = ALL(F('r11_wendall'), NF('wendallHere'))
WSTAY = lambda pre: R(pre + "\"Stay as long as you like.\" " + W_STAY_T, *W_STAY, i=WEN)
K.hotspot('land', {"id": "r11_wendall", "name": "Wendall, at the Gate", "rect": [1180, 700, 170, 210], "if": WEN,
                   "art": [{"rect": [1290, 760, 160, 90], "fill": "#8a8a7a", "r": 14}, {"ellipse": [1235, 830, 30, 72], "fill": "#6a5a48"},
                           {"circle": [1235, 745, 20], "fill": "#d8b898"}, {"ellipse": [1235, 760, 16, 10], "fill": "#e8e8e0"}], "actions": {}})
early('land', 'r11_wendall')
H = 'r11_wendall'
K.rules('land', H, 'open', WSTAY("You lift the latch and swing the gate wide. "))
K.rules('land', H, 'release', WSTAY("You let go of being careful with strangers. "))
K.rules('land', H, 'take', WSTAY("You put out your hand. He shakes it with a hand like a bark mitten. "))
K.rules('land', H, 'make', WSTAY("You push the gate open with your boot and point at the woodpile. "))
K.rules('land', H, 'use', R("He looks at it and grins. \"Keep it. I'm only after a place to park.\" He's still on his side of the gate.", w='*', i=WEN))
K.rules('land', H, 'close', R("You keep the gate where it is, half shut. \"One night. Then we'll see.\" " + W_ONE_T, *W_ONE, i=WEN))
K.rules('land', H, 'look', R("An old man with white in his beard and sawdust in the white, cap in his hands, on the far side of a gate that isn't latched. He hasn't touched it. He won't.", i=WEN))
K.rules('land', H, 'ask', R("You ask what he's after. \"A roof to put over somebody,\" he says. \"Mine's a van. I don't come in where I'm not let in.\"", i=WEN))
K.rules('land', H, 'speak', R("\"Nice place,\" he says. \"Somebody built it right.\" He looks at the gate latch, and not at you. Waiting.", i=WEN))
K.rules('land', H, 'listen', R("The van ticking as it cools. Wendall humming something old. He doesn't reach for the gate.", i=WEN))
K.rules('land', H, 'stay', R("You stay where you are. So does he. It could go on all day. It's your gate.", i=WEN))
K.rules('land', H, 'soften', R("You stop seeing a stranger. You see an old man who has been let in and turned away enough times to know to wait. The latch is up to you.", i=WEN))
K.event({"id": "r11_wendallIn", "if": ALL(WEN, {"elapsed": ["r11_wendallAt", 1]}),
         "text": "Nobody opened the gate, and nobody told him to go. Wendall slept in the van. In the morning there's split kindling by the woodpile that wasn't there. One night becomes a week. By the end of it, nobody remembers there was a question.",
         "do": W_ONE})
LOG.append(('events:wendallArrives', 'Wendall: open/release/take/make, close; ignored', 1))

# ---------------------------------------------------------------- the coyote
hen = ev('henTaken')
ch = hen['do'][1]['choice']
TRAP_T, TRAP = thens_do(ch, 'Set a trap')
LATCH_T, LATCH = thens_do(ch, 'Latch the coop')
WATCH_T, WATCH = thens_do(ch, 'Sit by the coop')
hen['do'] = [hen['do'][0], sset('r11_coy'), mark('r11_coyAt')]
hen['text'] += " The trail of feathers goes out under the fence toward the north field."
COY = ALL(F('r11_coy'), NF('r11_coyDone'), NF('coopHabit'), NF('coyoteTrap'))
DUSK = ALL(COY, F('r11_coyDusk'))
WATCH_MEET = WATCH_T.split(' Everybody has to eat.')[0]
EVERY = "Everybody has to eat. She goes on. After that you latch the coop at dusk, not against her exactly. For both of you."
K.hotspot('barn', {"id": "r11_feathers", "name": "Feathers at the Coop Door", "rect": [700, 580, 280, 70], "if": COY,
                   "art": [{"ellipse": [740 + i * 40, 610 + (i % 2) * 14, 9, 4], "fill": "#b04a30" if i % 3 else "#e8e0d0"} for i in range(6)], "actions": {}})
early('barn', 'r11_feathers')
for hid in ('r11_feathers', 'coop'):
    TRAPR = R("You set a snare at the gap where the trail goes under the fence. " + TRAP_T, *TRAP, sset('r11_coyDone'), GRASP('take'), i=ALL(COY, NF('r11_coyDusk')))
    CHASE = R("You grab for a stone and she's gone, low and fast, and the grass behind her shivers in three places and is still. You latch the coop after that. She doesn't come back. Neither do the small ones.",
              sset('coopHabit', 'coyoteTrap', 'r11_coyDone'), meter(spirit=-1), GRASP('take'), ripple("You threw a stone at the coyote. She didn't come back. Neither did the pups.", "coyote"), i=DUSK)
    for v in ('take', 'make'):
        K.rules('barn', hid, v, CHASE, TRAPR)
    K.rules('barn', hid, 'use', dict(CHASE, **{"with": "*"}), dict(TRAPR, **{"with": "*"}))
    K.rules('barn', hid, 'close', R("You latch the coop door, and check it, and latch it again. " + LATCH_T, *LATCH, sset('r11_coyDone'), i=COY))
    K.rules('barn', hid, 'stay',
            R("You stay where you are, and look back at her. " + EVERY, *WATCH, sset("r11_coyDone"), i=DUSK),
            R("You sit down in the grass by the coop door and stay there while the light goes long. The hens mutter and settle. Near dark she comes along the fence line, thin through the ribs, and behind her in the tall grass, three pups. She stops and looks at you for a long moment.",
              sset('r11_coyDusk'), i=COY))
    K.rules('barn', hid, 'soften', R("You let her be what she is. " + EVERY, *WATCH, sset('r11_coyDone'), i=DUSK),
            R("You stop seeing a thief. Somewhere out past the fence, something thin is feeding something small. The trail of feathers says where she'll come, and when: at dusk.", i=COY))
    K.rules('barn', hid, 'release', R("You let the hen go, and the anger with her. " + EVERY, *WATCH, sset('r11_coyDone'), i=DUSK),
            R("You let the hen go. The feathers are still there, and the gap under the fence is still there, and she'll be back at dusk.", i=COY))
    K.rules('barn', hid, 'listen', R("From the north field, thin and high, a yip. Then smaller ones, more than one, all talking at once, and then quiet.", i=COY))
    K.rules('barn', hid, 'ask', R("You ask the trail where it goes. It goes under the fence, toward the north field, where something is feeding someone.", i=COY))
K.rules('barn', 'r11_feathers', 'look', R("She's still out there, watching you, and the grass behind her is moving in three places.", i=DUSK),
        R("Red feathers, and a trail of them into the grass. In the dust: four toes, a neat oval, claws showing. At the gap under the fence, smaller prints, tumbling over each other.", i=COY))
K.event({"id": "r11_coyAgain", "if": ALL(COY, {"elapsed": ["r11_coyAt", 2]}, {"not": {"room": "barn"}}),
         "text": "Feathers at the coop door again at dawn. Another hen. You latch the coop every night after that, for whatever it's worth now.",
         "do": [sset('coopHabit', 'r11_coyDone'), meter(spirit=-1, food=-1), ripple("You lost two hens before you latched the coop.", "coyote")]})
LOG.append(('events:henTaken', 'coyote: close coop, make/take/use (trap), stay till dusk then stay/soften/release or reach; ignored', 1))

# ---------------------------------------------------------------- Bramble off her feed
gs = ev('goatSick')
ch = gs['do'][0]['choice']
SIT_T, SIT = thens_do(ch, 'Sit with her')
COAX_T, COAX = thens_do(ch, 'Coax her')
WEN_T, WEN_DO = thens_do(ch, 'Ask Wendall')
gs['do'] = [sset('r11_sick'), mark('r11_sickAt')]
gs['text'] += " Her water bucket has a skin of chaff on it."
SICK = ALL(F('r11_sick'), NF('r11_sickDone'))
SAT, WET = F('r11_sickSat'), F('r11_sickWater')
WELL = SIT_T.replace("Two days of sitting in the straw.", "Two days of sitting in the straw, and fresh water twice a day.")
WELL_DO = SIT + [sset('r11_sickDone'), clock(2), ripple("Bramble was off her feed. You sat with her, and kept her water fresh.", "goats")]
K.hotspot('barn', {"id": "r11_bramsick", "name": "Bramble, in the Corner", "rect": [240, 660, 210, 110], "if": SICK,
                   "art": [{"ellipse": [345, 720, 80, 34], "fill": "#7a5a40"}, {"ellipse": [280, 735, 24, 16], "fill": "#7a5a40"}, {"rect": [400, 700, 36, 40], "fill": "#6d7070", "r": 4}], "actions": {}})
early('barn', 'r11_bramsick')
H = 'r11_bramsick'
K.rules('barn', H, 'stay', R(WELL, *WELL_DO, i=ALL(SICK, WET)),
        R("You sit on. She's no worse. Her water still has chaff on it.", i=ALL(SICK, SAT)),
        R("You sit down in the straw beside her. She doesn't look at you, but she doesn't move away either. Her water bucket has a skin of chaff on it, and she won't touch it.",
          sset('r11_sickSat'), i=SICK))
for w in WATER:
    K.rules('barn', H, 'use', R("You tip out the stale water and fill her bucket fresh, and sit down beside it. " + WELL, swap(w, EMPTY[w]), *WELL_DO, w=w, i=ALL(SICK, SAT)),
            R("You tip out the stale water and fill her bucket fresh. She sniffs it, and looks at you, and doesn't drink while you're standing over her.", swap(w, EMPTY[w]), sset('r11_sickWater'), w=w, i=SICK))
COAXR = R("You hold out a handful of grain. " + COAX_T.split(' On the third day')[0] + " She shuts her eyes.", *COAX, sset('r11_coaxed'), GRASP('take'), i=ALL(SICK, NF('r11_coaxed')))
COAX2 = R("Another handful. She turns her whole head away this time, toward the wall.", i=SICK)
for v in ('take', 'make', 'open'):
    K.rules('barn', H, v, COAXR, COAX2)
K.rules('barn', H, 'use', dict(COAXR, **{"with": "*"}), dict(COAX2, **{"with": "*"}))
K.rules('barn', H, 'ask', R(WEN_T.replace(" He's right. On the third day she's herself again.", ""), sset('r11_askedWen'), i=ALL(SICK, F('wendallHere'))),
        R("You ask her what's wrong. She closes her eyes. Whatever it is, it isn't something you can hand her.", i=SICK))
K.rules('barn', H, 'soften', R("You stop seeing a problem to fix. You see an old goat having a low day. She doesn't need handling. She needs somebody nearby, and water that isn't stale.", i=SICK))
K.rules('barn', H, 'listen', R("Her breathing, slow and even. Her cud, not moving. From the pen, Juniper calls her once, low.", i=SICK))
K.rules('barn', H, 'look', R("Bramble in the corner, head low, ignoring everything. Her water bucket has a skin of chaff on it.", i=ALL(SICK, NF('r11_sickWater'))),
        R("Bramble in the corner, head low. Fresh water by her, untouched while you watch.", i=SICK))
K.rules('barn', H, 'release', R("You let go of fixing her. You're still here, though. That might be the part that counts.", i=SICK))
K.event({"id": "r11_sickWell", "if": ALL(SICK, {"elapsed": ["r11_sickAt", 3]}),
         "text": COAX_T.split('. ', 1)[1] if '. ' in COAX_T else COAX_T,
         "do": [sset('r11_sickDone'), meter(food=-1), ripple("Bramble went off her feed, and came round on her own.", "goats")]})
LOG.append(('events:goatSick', 'Bramble off her feed: stay + fresh water; coax fails; ask (Wendall); ignored 3 days', 1))

# ---------------------------------------------------------------- the hay count
hm = ev('hayMath')
ch = hm['do'][1]['choice']
TRADE_T, TRADE = thens_do(ch, 'Keep them both')
DRY_T, DRY = thens_do(ch, 'Dry Bramble')
BUTCH_T, BUTCH = thens_do(ch, 'Butcher Bramble')
hm['do'] = [sset('hayDone', 'r11_hay'), mark('r11_hayAt')]
hm['text'] += " There's a sack of beans in the pantry and kraut in the cellar, and a hay farmer down the county road who trades."
HAY = ALL(F('r11_hay'), NF('r11_hayDone'))
HD = [sset('r11_hayDone')]
K.hotspot('barn', {"id": "r11_hay", "name": "The Hay, Counted", "rect": [30, 280, 330, 90], "if": HAY,
                   "art": [{"rect": [40 + i * 64, 300 + (i % 2) * 8, 58, 40], "fill": "#c8b060", "r": 4} for i in range(5)], "actions": {}})
K.hotspot('barn', {"id": "r11_bramold", "name": "Bramble, Tapering Off", "rect": [60, 560, 170, 110], "if": HAY, "actions": {}})
early('barn', 'r11_hay', 'r11_bramold')
TRADER = R("You load the cart: two sacks of beans and a crock of kraut, and walk it down the county road. " + TRADE_T.split('. ', 1)[1], *(TRADE + HD))
for it in FOOD:
    K.rules('barn', 'r11_hay', 'use', R("You put it in the cart, and two sacks of beans and a crock of kraut with it, and walk it down the county road. " + TRADE_T.split('. ', 1)[1], take(it), *(TRADE + HD), w=it, i=HAY))
K.rules('barn', 'r11_hay', 'use', R("Nobody's trading hay for that.", w='*', i=HAY))
K.rules('barn', 'r11_hay', 'make', dict(TRADER, **{"if": HAY}))
K.rules('barn', 'r11_hay', 'take', R("You can't take more hay than there is. You count it again. Same number.", i=HAY))
K.rules('barn', 'r11_hay', 'look', R("Bales along the loft edge, fewer than the winter is long. You count them twice and get the same number both times.", i=HAY))
K.rules('barn', 'r11_hay', 'ask', R("You ask the hay how long it will last. For two does in milk, not till spring. A dry doe eats a lot less than a milker. And beans buy hay, down the county road.", i=HAY))
K.rules('barn', 'r11_hay', 'listen', R("Hay settling. Two goats chewing, one slower than the other.", i=HAY))
K.rules('barn', 'r11_hay', 'stay', R("You sit on a bale and do the arithmetic again. It doesn't change. Something has to.", i=HAY))
K.rules('barn', 'r11_hay', 'release', R("You let go of the full loft you wanted. That still leaves the loft you have.", i=HAY))
BOLD = 'r11_bramold'
K.rules('barn', BOLD, 'release', R("You let her milk go. " + DRY_T, *(DRY + HD), i=HAY))
K.rules('barn', BOLD, 'take', R(BUTCH_T, *(BUTCH + HD), GRASP('take'), i=ALL(HAY, F('r11_butchThink'))),
        R("You put a hand on her neck and think about John and his knives. She leans her whole weight into your hand, the way she does.", sset('r11_butchThink'), i=HAY))
K.rules('barn', BOLD, 'look', R("Bramble, the older doe, grayer at the muzzle than in spring. Her udder is half what Juniper's is. She's tapering off on her own.", i=HAY))
K.rules('barn', BOLD, 'soften', R("You see her the way she is: an old doe drying off with the season, the way she'd do anyway if you let her. A dry doe needs less hay.", i=HAY))
K.rules('barn', BOLD, 'ask', R("You ask her. She looks at the hay, and at you, and goes back to chewing. Goats don't do arithmetic. That's your job.", i=HAY))
K.rules('barn', BOLD, 'stay', R("You sit with her. She leans on your knee. She's old, and the winter is long, and both of those things are true.", i=HAY))
K.rules('barn', BOLD, 'listen', R("She chews slower than Juniper. Her breath whistles a little, the way an old goat's does.", i=HAY))
for v in ('make', 'open', 'close'):
    K.rules('barn', BOLD, v, R("Bramble watches you. Whatever you're deciding, it isn't that.", i=HAY))
K.rules('barn', BOLD, 'use', R("She eats it, and looks for more. It doesn't change the hay.", w='*', i=HAY))
K.event({"id": "r11_hayThin", "if": ALL(HAY, {"elapsed": ["r11_hayAt", 4]}),
         "text": "You never decided, so the hay decided. You ration it. Both goats go thin into the cold, and Bramble dries herself off.",
         "do": [sset('brambleDry', 'r11_hayDone'), meter(spirit=-1), skill('hay_math'), ripple("You let the hay run short, and Bramble dried herself off.", "goats")]})
LOG.append(('events:hayMath', 'hay: use food/make on hay (trade), release Bramble (dry off), take Bramble twice (butcher); ignored 4 days', 1))

# ---------------------------------------------------------------- the rest of the apples
ar = ev('applesRest')
ch = ar['do'][2]['choice']
STRIP_T, STRIP = thens_do(ch, 'Pick every last')
LEAVE_T, LEAVE = thens_do(ch, 'Leave the high fruit')
FED_T, FED = thens_do(ch, 'Haul the bruised')
ar['do'] = ar['do'][:2] + [sset('r11_rest')]
ar['text'] += " The tops of the old trees are still red with fruit nobody's ladder reaches."
REST = ALL(F('r11_rest'), NF('applesStripped'), NF('applesLeft'), NF('applesFed'))
K.hotspot('orchard', {"id": "r11_high", "name": "The High Fruit", "rect": [300, 170, 820, 90], "if": REST,
                      "art": [{"circle": [330 + (i * 97) % 780, 200 + (i * 37) % 50, 9], "fill": "#c8402a"} for i in range(12)], "actions": {}})
early('orchard', 'r11_high')
STRIPR = R("You go back up the ladder, and then up the tree past the ladder. " + STRIP_T, *STRIP, GRASP('take'), i=REST)
LEAVER = R(LEAVE_T + " By the time you've folded the ladder, the first waxwings are in them.", *LEAVE, i=REST)
for v in ('take', 'make', 'open'):
    K.rules('orchard', 'r11_high', v, STRIPR)
K.rules('orchard', 'r11_high', 'use', dict(STRIPR, **{"with": "*"}))
for v in ('release', 'stay'):
    K.rules('orchard', 'r11_high', v, LEAVER)
K.rules('orchard', 'r11_high', 'soften', R("You stop seeing apples you haven't picked. You see a table set high up, for somebody with wings.", i=REST))
K.rules('orchard', 'r11_high', 'look', R("Red at the tops of the trees, past where any ladder reaches. A flock of something small and sleek is already working the far tree, talking all at once.", i=REST))
K.rules('orchard', 'r11_high', 'ask', R("Who else is it for? Waxwings, by the sound. And by the broad five-toed track at the old tree, something that eats a lot more than a waxwing.", i=REST))
K.rules('orchard', 'r11_high', 'listen', R("A thin, high trilling from the treetops, hundreds of voices, like a creaking gate made of glass.", i=REST))
K.rules('orchard', 'windfalls', 'make', R("You barrow the bruised seconds up the far draw and heap them at the edge of the trees. " + FED_T.split('. ', 1)[1], *FED, i=REST))
K.rules('orchard', 'windfalls', 'use', R("You barrow the bruised seconds up the far draw and heap them at the edge of the trees. " + FED_T.split('. ', 1)[1], *FED, w='*', i=REST))
K.rules('orchard', 'windfalls', 'take', R("You rake up every windfall, bruised or not, into baskets. Then the ladder. " + STRIP_T, *STRIP, GRASP('take'), i=REST))
K.rules('orchard', 'windfalls', 'look', R("Bruised apples in the grass, buzzing with wasps. Deer prints come down the far draw to the edge of them and stop, the way deer stop when someone's been working nearby.", i=REST))
K.event({"id": "r11_restGo", "if": ALL(REST, {"elapsed": ["applesDay", 2]}, {"not": {"room": "orchard"}}),
         "text": "You left the rest of the apples where they were. By morning the windfalls are gone, and the grass under the old tree is flattened in a broad round bed.",
         "do": [sset('applesLeft'), skill('bears_fruit'), ripple("You left the rest of the apples. Something big finished the windfalls.", "apples")]})
LOG.append(('events:applesRest', 'apples: take/make high fruit (strip), release/stay (leave for birds), make windfalls (deer), take windfalls (strip); ignored', 1))

# ---------------------------------------------------------------- the waxwing berries: picking doesn't answer it
PICKED = {"any": [{"flag": "berriesDrying"}, {"flag": "gotBerries"}, {"flag": "gotApples"}]}
OLD_FRUIT = {"any": [PICKED, {"flag": "orchardWatched"}]}
NEW_FRUIT = {"any": [{"flag": "r9_shared"}, {"flag": "r11_bare"}]}
nfr = 0
def fix_fruit(v):
    global nfr
    if isinstance(v, dict):
        for k, x in list(v.items()):
            if x == OLD_FRUIT: v[k] = NEW_FRUIT; nfr += 1
            else: fix_fruit(x)
    elif isinstance(v, list):
        for i, x in enumerate(v):
            if x == OLD_FRUIT: v[i] = NEW_FRUIT; nfr += 1
            else: fix_fruit(x)
fix_fruit(cfg)
for r in ALL_ROOMS: fix_fruit(r)
LOG.append(('config: thread step "The winter we picked the old trees bare" + th7', 'picking no longer answers "Who else is the fruit for?"; share/leave/strip bare do', nfr))
BARE = ("You go back for the rest, and the rest after that, until the canes are stripped bare and your basket won't close. On the fence the waxwings watch you finish. "
        "Then they lift all at once and go over the house, and don't come down.")
BARE_DO = [sset('r11_bare'), meter(spirit=-1, food=1), GRASP('take'), ripple("You picked the canes bare. The waxwings went over and didn't stop.", "orchardShare")]
UNSHARED = ALL(NF('r9_shared'), NF('r11_bare'))
K.rules('orchard', 'berries', 'take', R(BARE, *BARE_DO, i=ALL(F('gotBerries'), UNSHARED, F('r11_bareWarn'))),
        R("You reach into the canes for the rest. On the fence rail the waxwings go still, every one of them, watching your hand.", sset('r11_bareWarn'), i=ALL(F('gotBerries'), UNSHARED)))
K.rules('orchard', 'berries', 'stay', R("You sit by the canes a while. Waxwings drop onto the fence one by one, sleek, masked, polite, and wait for you to finish. What you leave is what they get.", i=ALL(F('gotBerries'), UNSHARED)))
K.rules('orchard', 'berries', 'look', R("Picked over, but not bare. Waxwings line the fence rail, masked like bandits, waiting to see what you leave them.", i=ALL(F('gotBerries'), UNSHARED)))
K.rules('orchard', 'berries', 'soften', R("You stop seeing your berries. You see a bush that feeds whoever comes, this year a basket and a fence full of birds.", i=ALL(F('gotBerries'), UNSHARED)))
K.rules('orchard', 'berries', 'look', R("Bare canes. Not a berry, not a bird.", i=F('r11_bare')))
# what the waxwings remember
K.rules('orchard', 'apples', 'look', R("No waxwings this year. You keep looking up for them anyway.", i=ALL(F('r11_bare'), {"phase": "Early Fall"})), last=True)

# ---------------------------------------------------------------- the old trout
oo = ev('oldOne')
ch = oo['do'][2]['choice']
OT_T, OT = thens_do(ch, 'Take her')
OF_T, OF = thens_do(ch, 'Let her be')
oo['do'] = oo['do'][:2]
OLD = F('oldOneHere')
K.hotspot('river', {"id": "r11_oldone", "name": "The Old One, Under the Cut Bank", "rect": [560, 600, 300, 70], "if": OLD,
                    "art": [{"ellipse": [700, 640, 90, 18], "fill": "#4a5a48", "opacity": 0.8}, {"circle": [660, 636, 3], "fill": "#c03a2a"}, {"circle": [720, 640, 3], "fill": "#c03a2a"}], "actions": {}})
early('river', 'r11_oldone')
H = 'r11_oldone'
TAKER = R("You ease in below her, slow as weed. " + OT_T, *OT, GRASP('take'), i=OLD)
for v in ('take', 'make', 'open'):
    K.rules('river', H, v, TAKER)
K.rules('river', H, 'use', dict(TAKER, **{"with": "*"}))
for v in ('stay', 'release', 'soften'):
    K.rules('river', H, v, R(OF_T, *OF, i=OLD))
K.rules('river', H, 'look', R("Long as your arm, hook-jawed, spotted like a night sky with red stars. She holds in the current without seeming to move, heavy in the belly. Below her the gravel is clean, as if swept.", i=OLD))
K.rules('river', H, 'ask', R("You ask her. She holds there. Not a no. She has somewhere to be, and she's already there.", i=OLD))
K.rules('river', H, 'listen', R("Water over stones. Under it, nothing at all, which is what an old fish sounds like.", i=OLD))
K.event({"id": "r11_oldGo", "if": ALL(OLD, {"not": {"room": "river"}}),
         "do": [unset('oldOneHere'), sset('oldOneFree'), skill('old_fish'), ripple("You left the old trout to her gravel.", "river")]})
LOG.append(('events:oldOne', 'old trout: take/make/use keep, stay/soften/release let be; walk away', 1))

# ---------------------------------------------------------------- the first trout on the line
def trout_fn(c):
    kt, kd = thens_do(c, 'Keep her')
    lt, ld = thens_do(c, 'Let her go')
    return {"set": "r11_trout"}
n = swap_choices(K.room('river'), 'A brown trout, gold-bellied', trout_fn, 'river:water (use trout_line, release)')
# the choice's options, from the generator source (they're gone from the content now): rebuild them here
KEEP_T = "You thank her, and mean it. Supper, and a story of how."
KEEP = [sset('trout_done'), meter(food=2), {"inc": "fish"}, skill('old_fish'), ripple("You caught your first trout on an old line, and thanked it.", "river")]
LETT = ("You hold her facing upstream until she kicks. For one breath you are looking up through bright moving water at a huge, wobbling face, kind and strange, "
        "and then she's gone and it's your own face, and your hands are cold.")
LETD = [sset('trout_done'), evo(2), meter(spirit=1), skill('old_fish'), ripple("You let your first trout go, and for a breath you saw out of her eye.", "river")]
TR = ALL(F('r11_trout'), NF('trout_done'))
K.hotspot('river', {"id": "r11_trout", "name": "A Brown Trout, in Your Wet Hands", "rect": [420, 560, 220, 80], "if": TR,
                    "art": [{"ellipse": [530, 600, 70, 16], "fill": "#a8803a"}, {"ellipse": [530, 606, 60, 7], "fill": "#e8c060"}], "actions": {}})
early('river', 'r11_trout')
for v in ('take', 'make', 'open', 'eat'):
    K.rules('river', 'r11_trout', v, R(KEEP_T, *KEEP, i=TR))
K.rules('river', 'r11_trout', 'use', R(KEEP_T, *KEEP, w='*', i=TR))
for v in ('release', 'soften'):
    K.rules('river', 'r11_trout', v, R(LETT, *LETD, i=TR))
K.rules('river', 'r11_trout', 'stay', R("You hold her in the shallows. Her gills open and close, open and close. She's waiting to see what your hands decide.", i=TR))
K.rules('river', 'r11_trout', 'look', R("A brown trout, gold-bellied, gills working, in your wet hands in the shallows. She isn't fighting. She's waiting.", i=TR))
K.rules('river', 'r11_trout', 'ask', R("You ask her. Her eye rolls to look at you, gold and black. Hands decide this, not questions.", i=TR))
K.event({"id": "r11_troutGo", "if": ALL(TR, {"not": {"room": "river"}}),
         "text": "You couldn't carry a live fish up the hill in your hands. You set her back in the shallows on your way, and she went.",
         "do": [sset('trout_done'), skill('old_fish'), ripple("You let your first trout go.", "river")]})

# ---------------------------------------------------------------- the buckling
def buck_fn(c):
    yt, yd = thens_do(c, 'Yes')
    return {"rules": T_([R(yt, *yd, unset('r11_buckThink'), i=F('r11_buckThink')),
                         R("You kneel and put your hand on his neck. He stands for it, and leans into it, warm and solid. {Friend} looks at you, and doesn't say anything. Is it time?",
                           sset('r11_buckThink'))])}
swap_choices(K.room('barn'), 'Is it time?', buck_fn, 'barn:buckling take')
K.rules('barn', 'buckling', 'release', R("Not today. You take your hand away. He goes back to butting the fence post.", unset('r11_buckThink'), i=F('r11_buckThink')))
K.rules('barn', 'buckling', 'stay', R("You stay with your hand on him a while longer. Nothing about it has to be decided this minute.", i=F('r11_buckThink')))

# ---------------------------------------------------------------- Juniper balks
JUN_PULL = JUN_ASK = None
def jun_fn(c):
    global JUN_PULL, JUN_ASK
    pull = then_of(c, 'Take her collar')[0]
    if JUN_ASK is None:  # the make rule's own answers (the milking with them) speak for both
        JUN_PULL, JUN_ASK = pull, then_of(c, 'Stand beside her')[0]
    return {"rules": T_([R(pull['text'], *pull['do'], i=F('r11_balk')),
                         R("Juniper won't get up on the stand today. She plants her feet and looks at you.", sset('r11_balk'))])}
swap_choices(K.room('barn'), "Juniper won't get up", jun_fn, 'barn:stanchion make/use')
BALK = ALL(F('r11_balk'), NF('goatAsked'))
for hid in ('stanchion', 'goats'):
    K.rules('barn', hid, 'ask', R(JUN_ASK['text'], *JUN_ASK['do'], i=BALK))
    K.rules('barn', hid, 'take', R(JUN_PULL['text'], *JUN_PULL['do'], i=BALK))
    K.rules('barn', hid, 'look', R("Juniper, all four feet planted, looking at you. Not at the stand. At you. The grain can is right there.", i=BALK))
K.rules('barn', 'stanchion', 'stay', R("You stand beside her with grain in your open hand. She looks at the grain, and then at you, a long time. She's waiting to be asked.", i=BALK))
K.rules('barn', 'r9_graincan', 'use', R(JUN_ASK['text'], *JUN_ASK['do'], i=BALK))
K.rules('barn', 'r9_graincan', 'take', R(JUN_ASK['text'], *JUN_ASK['do'], i=BALK))

# ---------------------------------------------------------------- the milking stand: the hand minigame stays, the menu goes
def milk_fn(c):
    c1 = dict(c, options=[o for o in c['options'] if o['text'].startswith('Settle her')])
    c2 = dict(c, options=[dict(o, **{"if": None}) for o in c['options'] if o['text'].startswith('Slowly')])
    for o in c2['options']: o.pop('if', None)
    return {"rules": T_([R(None, {"choice": c2}, unset('r11_slow'), i=ALL({"act": 4}, F('r11_slow'))), R(None, {"choice": c1})])}
everywhere('Juniper hops up onto the stand', milk_fn, 'stanchion make/use')
K.rules('barn', 'stanchion', 'stay', R("You stand with a hand on her warm flank and don't hurry anything. She sighs. So do you. Next time you milk, it'll be slow.", sset('r11_slow'), i=ALL({"act": 4}, NF('r11_slow'))))


# ====================================================================== 2. THINGS
# ---------------------------------------------------------------- the shelves: one thing each
def shelf(rid, hid, things, base_rect):
    x, y, w, h = base_rect
    k = len(things)
    r = K.hs(rid, hid)
    acts = r['actions']['take']
    acts = acts if isinstance(acts, list) else [acts]
    names = ', '.join(n.lower() for _, n, _ in things)
    for i, x0 in enumerate(acts):
        if isinstance(x0, dict) and '"choice"' in json.dumps(x0.get('do', '')):
            acts[i] = {"tag": T, "text": f"On the shelf: {names}. Each where it's always been."}
    r['actions']['take'] = acts
    for i, (iid, name, txt) in enumerate(things):
        hid2 = f"r11_{iid}_{rid}"
        K.hotspot(rid, {"id": hid2, "name": name, "rect": [x + i * w // k, y, w // k, h], "actions": {
            "look": f"{name}, on the shelf.", "take": [R(txt, give(iid))], "ask": [R(txt, give(iid))]}})
        early(rid, hid2)
    LOG.append((f'{rid}:{hid} take', 'one hotspot per thing', len(things)))
shelf('cellar', 'limeshelf', [('lime', 'Tin of Pickling Lime', 'You take the tin of pickling lime.'), ('salt', 'Sack of Salt', 'You take a sack of salt.'),
                              ('flour', 'Flour Crock', 'You scoop a sack of flour.')], K.hs('cellar', 'limeshelf')['rect'])
shelf('pantry', 'spices', [('salt', 'Salt Sack', 'You take a sack of salt.'), ('flour', 'Flour Sack', 'You take a sack of flour.')], [50, 200, 300, 70])

# ---------------------------------------------------------------- the benches: Stay a day or two, Release a week
def bench(rid, hid, prefix, day_rules, week_rules, where):
    def fn(c):
        return {"rules": T_([R(None, {"rules": day_rules})])}
    swap_choices(K.room(rid), prefix, fn, where)
    K.rules(rid, hid, 'stay', *T_(day_rules), last=True)
    K.rules(rid, hid, 'release', *T_(week_rules), last=True)
bench('compost', 'bench', 'Sit awhile?',
      [R("You and {friend} sit on the bench and talk about nothing much. The light moves across the hills. The days slip by.", clock(1), meter(spirit=1), i={"friend": True}),
       R("You sit on the bench with your thoughts. The light moves across the hills. The days slip by.", clock(1))],
      [R("You let a week go by: small chores and long evenings, nothing held onto.", clock(3.5))], 'compost:bench use')
bench('garden', 'shed', 'Sit on the shed step',
      [R("You sit on the shed step shelling beans, talking. A day or two goes by.", clock(1))],
      [R("You let a week go: weeding and watering, the days running together.", clock(3.5))], 'garden:shed make')

# ---------------------------------------------------------------- the oats: what your hands do to the sack
def oats_fn(c):
    a = then_of(c, 'Sift out')[0]
    return {"rules": T_([R(a['text'], *a['do'])])}
OATS_TIE = ("You tie the hole shut with string. The next morning there's a new hole, right next to the string. The mouse appreciated the gesture. Sacks don't stop mice. Tins do.")
OATS_LEAVE = ("You leave it. A mouse can't eat much. A family of mice can, and does. Plus what they spoil. The empty tins on the shelf have tight lids.")
swap_choices(K.room('pantry'), 'Mice are in the oats', oats_fn, 'pantry:oats make')
OATS_ON = ALL(NF('oatsTinned'))
K.rules('pantry', 'oats', 'close', R(OATS_TIE, sset('r11_oatsTied'), i=ALL(OATS_ON, NF('r11_oatsTied'))), R("The string's still there. So is the new hole beside it.", i=OATS_ON))
for v in ('release', 'stay'):
    K.rules('pantry', 'oats', v, R(OATS_LEAVE, i=ALL(OATS_ON, F('r11_oatsSeen'))), last=True)

# ---------------------------------------------------------------- the recipe box: you read the cards
def box_fn(c):
    cards = [o['then'][0]['text'] for o in c['options'] if o['then'] and o['then'][0].get('text', '').startswith('"')]
    return {"rules": T_([R("You thumb through the cards, one after another, in a hand that isn't always the same hand:<br>" + "<br>".join(cards) +
                           "<br><span class=\"dim\">You close the box. The cards smell like cinnamon and smoke.</span>",
                           sset('r11_card_oven', 'r11_card_nixtamal', 'r11_card_butter', 'r11_card_beans'))])}
swap_choices(K.room('kitchen'), 'You thumb through the cards', box_fn, 'kitchen:recipebox open')

# ---------------------------------------------------------------- the cooler: the cream, and the milk
def cool_fn(c):
    a = then_of(c, 'Skim off')[0]
    return {"rules": T_([R(a['text'], *a['do'])])}
swap_choices(K.room('dairy'), 'The milk is chilled', cool_fn, 'dairy:cooler take')

# ---------------------------------------------------------------- the swifts: r9depth's acts stay; chains_a's leftover menu goes
hs = K.hs('land', 'house')
nsw = 0
for v, rules in list(hs['actions'].items()):
    if isinstance(rules, list):
        keep = [r for r in rules if not (isinstance(r, dict) and '"choice"' in json.dumps(r.get('do', '')))]
        nsw += len(rules) - len(keep); hs['actions'][v] = keep
LOG.append(('land:house (swifts)', 'menu rules removed; r9depth acts (take/open/make lift the nest, stay/release/soften let them be)', nsw))

# ---------------------------------------------------------------- the crayon wall: who stands in the outline
CRAY = ALL(F('crayon_gap'), NF('crayon_done'))
WALL = {}
def wall_fn(c):
    for k, start in (('me', 'Yourself'), ('them', 'Them'), ('open', 'Leave it open')):
        WALL[k] = then_of(c, start)[0]
    return {"rules": T_([R("You stand at the outline with the blue stub in your fingers. The crayon won't go where you push it. It's waiting for you to know who stands there.", sset('r11_crayonUp'))])}
swap_choices(K.room('underhill'), 'Who do you draw in the outline?', wall_fn, 'underhill:walls use crayon')
UP = ALL(CRAY, F('r11_crayonUp'))
def wall_do(k):
    d = [x for x in WALL[k]['do'] if 'take' not in x]
    return [take('crow_crayon'), take('crayon_stub')] + d
K.rules('underhill', 'walls', 'be', R(WALL['me']['text'], *wall_do('me'), i=UP))
K.rules('underhill', 'walls', 'stay', R(WALL['me']['text'], *wall_do('me'), i=UP))
K.rules('underhill', 'walls', 'soften', R(WALL['them']['text'], *wall_do('them'), i=UP))
K.rules('underhill', 'walls', 'release', R(WALL['open']['text'], *wall_do('open'), i=UP))
K.rules('underhill', 'walls', 'ask', R("Under the outline, in blue capitals, very small: WHO IS HOLDING MY HAND. Under that, in a rounder hand: WHOEVER STANDS THERE. Under that, nothing yet.", i=CRAY))
for v in ('make', 'take', 'open'):
    K.rules('underhill', 'walls', v, R("Your hand hovers at the outline. It won't draw until you know who stands there: you, or them, or nobody yet.", i=UP))

# ---------------------------------------------------------------- the mailbox: a letter for whoever comes next
LETTER = ALL({"act": 4}, F('gotLetter'), NF('r9_noteLeft'), NF('r9_noteDeclined'), {"not": ALL(F('crayon_gap'), NF('crayon_got'))})
mb = K.hs('gate', 'mailbox')
for v in ('ask', 'open', 'use'):
    rl = mb['actions'].get(v)
    if isinstance(rl, list): mb['actions'][v] = [r for r in rl if not (isinstance(r, dict) and '"choice"' in json.dumps(r.get('do', '')))]
LOG.append(('gate:mailbox open/ask/use', 'open, then make (your own words, or a line from your year) or close', 3))
OPENED = ALL(LETTER, F('r11_mailOpen'))
SENT = "You fold it twice, write TO WHOEVER COMES NEXT on the outside, and put the flag up."
NOTE_DO = [evo(2), meter(spirit=1)]
WRITE = [R(None, {"leaveNote": "own"}, {"text": "You write it in your own words, the ones you wrote in his margins: \"{leftNote}\" " + SENT}, *NOTE_DO, i=ALL(OPENED, F('r11_ownLine'))),
         R("You write what the year taught you first: \"Juniper is kind and Bramble is not. Ask before you take. Something always says no first.\" " + SENT, {"leaveNote": 0}, *NOTE_DO, i=ALL(OPENED, F('goatAsked'))),
         R("You write the first thing anyone needs to know up here: \"The key is where the rain once went.\" " + SENT, {"leaveNote": 2}, *NOTE_DO, i=OPENED)]
K.rules('gate', 'mailbox', 'open', R("You open it. Empty, the flag down. You have the notebook's pencil and the back of a seed packet. Whoever comes up this road next will open this.", sset('r11_mailOpen'), i=ALL(LETTER, NF('r11_mailOpen'))))
K.rules('gate', 'mailbox', 'make', *WRITE)
K.rules('gate', 'mailbox', 'use', *[dict(r, **{"with": "*"}) for r in WRITE], *WRITE)
K.rules('gate', 'mailbox', 'close', R("You close it empty and put the flag down. They'll find their own way. The road is quiet.", sset('r9_noteDeclined'), i=OPENED))
K.rules('gate', 'mailbox', 'release', R("You leave it empty. They'll find their own way. The road is quiet.", sset('r9_noteDeclined'), i=OPENED))
K.rules('gate', 'mailbox', 'ask', R("Who's it for? Whoever comes up the road next with a rusty bucket, afraid. You remember what you'd have wanted to read.", i=LETTER))
K.rules('gate', 'mailbox', 'look', R("The mailbox door hangs open, empty. The pencil is in your hand.", i=OPENED))


# ====================================================================== 3. METHODS (book numbers word for word)
def method(rid, hid, prefix, right, wrong, key, clue, where, skill_known=None):
    """a how-to: ask first (or know the card or the page) and your hands do it right; cold, they do the
    tempting wrong thing (the old wrong answer, and its result), and then they know"""
    flag = 'r11_k_' + key
    knows = [F(flag)] + ([{"skill": skill_known}] if skill_known else []) + ([F('r11_card_' + key)] if key in ('oven', 'nixtamal', 'butter', 'beans') else [])
    KN = ANY(*knows)
    def fn(c):
        rt = then_of(c, right)
        wt = then_of(c, wrong)
        rr = [dict(x, **{"if": ALL(KN, x['if']) if x.get('if') else KN}) for x in rt]
        wr = [dict(x, do=list(x.get('do', [])) + [sset(flag)]) for x in wt]
        return {"rules": T_(rr + wr)}
    n = swap_choices(K.room(rid), prefix, fn, where)
    if n:
        K.rules(rid, hid, 'ask', R(clue, sset(flag), i=NF(flag)))
    return n
method('butchery', 'gambrel', 'How do you hang it?', 'By the hind legs', 'Hang it by the neck', 'gambrel',
       "You ask the shed how it's done. Chalked on the strong overhead beam, in Yoshua's slant: BY THE HIND LEGS, ON THE GAMBREL, CLEAR OF THE GROUND. THE LOW RAIL SAGS.", 'butchery:gambrel make', 'gambrel')
method('cellar', 'eggcrock', 'Water-glassing: how much', 'About 1 oz', 'A whole tin', 'eggs',
       "You ask the crock. Scratched inside the lid: 1 OZ LIME TO A QUART. NOT MORE. MORE IS PLASTER.", 'cellar:eggcrock use eggs', 'eggs')
method('cellar', 'krautcrock', 'How do you make the kraut?', 'Shred the cabbage', 'Pack it loose', 'kraut',
       "You ask the crock. A paper tied to its neck with twine: SHRED. SALT. POUND TILL IT WEEPS. KEEP IT UNDER ITS OWN BRINE.", 'cellar:krautcrock use cabbage', 'kraut')
method('dairy', 'churn', 'Cultured butter', 'Chilled hard', 'Just cool', 'butter',
       "You ask the churn. Burned into the paddle handle: COLD. 34 TO 38. COLDER THAN YOU THINK.", 'dairy:churn use yogurt', 'butter')
method('dairy', 'press', 'Milk and rennet', 'Warm the raw milk', 'Boil the milk', 'cheese',
       "You ask the press. Pinned to the follower board, in Aja's round hand: WARM, NEVER BOIL. 88-90. A SPOON OF CLABBER. RENNET. WAIT. CUT, DRAIN, SALT, MOLD, PRESS.", 'dairy:press make/use', 'cheese')
method('kitchen', 'stove', 'Dry beans', 'Pick out the pebbles', 'Straight into boiling', 'beans',
       "You ask the stove about beans. The bean pot on the back of it has a pebble glued to its lid, and under it, in pencil: SOAK FIRST.", 'kitchen:stove use beans', 'beans')
method('kitchen', 'lyecrock', 'You stir the ash into water', 'Gently pour off', 'Stir it all back up', 'nixtamal',
       "You ask the crock. Painted on its shoulder: POUR OFF ONLY THE CLEAR. AWAY FROM YOUR FACE.", 'kitchen:lyecrock use ash', 'nixtamal')
# the oven: felt, not chosen
OVEN_CH = {}
def oven_fn(c):
    for k, s in (('hot', 'About a second'), ('right', 'Three or four'), ('cool', 'Ten seconds')): OVEN_CH[k] = then_of(c, s)[0]
    clr = [unset('r11_ov1', 'r11_ov2', 'r11_ov3')]
    return {"rules": T_([R(OVEN_CH['cool']['text'], *(OVEN_CH['cool']['do'] + clr), i=F('r11_ov3')),
                         R(OVEN_CH['right']['text'], *(OVEN_CH['right']['do'] + clr), i=F('r11_ov2')),
                         R("You slide the loaf in without testing the heat. " + OVEN_CH['hot']['text'], *(OVEN_CH['hot']['do'] + clr))])}
# (an earlier felt-heat act, chains_a's oven_t count, already answers before this rule; the menu after it was unreachable)
swap_choices(K.room('kitchen'), 'Before the loaf goes in', oven_fn, 'kitchen:oven use dough (unreachable; the oven is already felt by hand)')
# the eggs: washing them is the act
for c in K.items['combos']:
    if c.get('items') == ['eggs', 'water_bucket'] and '"choice"' in json.dumps(c.get('do', '')):
        c['text'] = "You scrub every egg in the bucket until it shines. They look cleaner. They'll keep worse: the bloom that sealed them is gone."
        c['do'] = [swap('eggs', 'washed_eggs')]
        LOG.append(('items:combo eggs+water_bucket', 'the act washes them (and the bloom goes)', 1))
# the calendar's old quiz was unreachable (an earlier rule always answers) and goes
ch_rules = K.hs('calendar', 'chart')['actions']['make']
before = len(ch_rules)
K.hs('calendar', 'chart')['actions']['make'] = [r for r in ch_rules if not (isinstance(r, dict) and '"choice"' in json.dumps(r.get('do', '')))]
LOG.append(('calendar:chart make', 'unreachable 8-card quiz removed (the cards pin as you live them)', before - len(K.hs('calendar', 'chart')['actions']['make'])))


# ====================================================================== 4. THE CIRCLE
LIGHT = K.hs('circle', 'light')
GOIN = R("<i>Let go, and go in.</i>", sset('ascended'), skill('t_circle'), {"ending": "through"})
TEND = R("<i>Stay, and tend, for whoever comes next.</i>", sset('ascended'), skill('t_circle'), {"ending": "stay"})
TWO = ("There is nowhere to go, nowhere to get to. The door has been here the whole time. You could stay, and tend, for whoever comes next. "
       "Or let go, and go in. Or not yet: the path back is right behind you.")
for v in ('stay', 'open', 'ask', 'be', 'release'):
    rl = LIGHT['actions'].get(v)
    rl = rl if isinstance(rl, list) else [rl] if rl else []
    LIGHT['actions'][v] = [r for r in rl if not (isinstance(r, dict) and '"choice"' in json.dumps(r.get('do', '')))]
K.rules('circle', 'light', 'release', GOIN)
K.rules('circle', 'light', 'stay', TEND)
K.rules('circle', 'light', 'open', R("It's already open. It always was. " + TWO))
K.rules('circle', 'light', 'ask', R("You ask it what to do. It doesn't answer, because it isn't a question. " + TWO))
LIGHT['actions']['use'] = [R("You can't use the light. " + TWO, tag=None) if False else {"tag": T, "text": "You can't use the light. " + TWO}]
K.rules('circle', 'light', 'look', R(None, i={"flag": "__never"}))  # (look stays as it was)
LOG.append(('circle:light stay/open/ask/be/release', 'release/be: "Let go, and go in."; stay: "Stay, and tend, for whoever comes next."; open/ask/use name both; walking away is not yet', 5))


# ====================================================================== 5. THE JOURNAL: an answer for your own words alone
TYPED = {
    'y_me1': "<b>Me:</b> I read it three times. Then I put it on the list. Under goats.",
    'y_me2': "<b>Me:</b> I read your line out loud to Aja. She said, \"Write that down.\" I said somebody already had.",
    'y_me3': "<b>Me:</b> Your words, in my book, in pencil. I didn't rub them out. I'm not going to.",
    'y_me4': "<b>Me:</b> I found your line this morning, by the river page. I sat with it a long time. Then I went and banked the fire.",
    'y_me5': "<b>Me:</b> There you are. In your own words. I'd know your hand anywhere now.",
    'y_mecoat': "<b>Me:</b> I read it twice. Then I went and stood in the north field and waved, in case.",
    'y_meknock': "<b>Me:</b> I read it with my ear to the cellar wall. It stopped knocking while I read.",
    'y_meblue': "<b>Amiya:</b> I READ IT. PAPA HELPED WITH THE BIG WORDS.",
    'y_meswitch': "<b>Me:</b> I read it in the dark, which is how I knew it was for me.",
    'y_r9crock': "<b>Me:</b> Aja read it over my shoulder and laughed. She says you sound like me.",
    'y_r9pocket': "<b>Me:</b> I read it twice. Ask me again in a year.",
}
for k, r in cfg.get('replies', {}).items():
    r['typed'] = TYPED.get(k, "<b>Me:</b> I read it. I'm keeping it.")
cfg['replyPrompt'] = "There's room under the last line, in pencil. What do you say back? Your own words, or a line of theirs, or both."

K.save()
for w, p, n in LOG: print(f"  {w}: {p} ({n})")
print('r11menus ok')
