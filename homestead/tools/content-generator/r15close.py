"""Round 15, close: length, and every story you open gets closed. Runs after r14wonder (r14key stays last).
unstory.py puts the content back at the start of every chain run, so the in-place edits here are redone each run;
everything added is tagged 'r15close'. Engine: notYet entries may hold items held out too (`items`) and say their own
"not yet" (`why`); config.seasonDoneText[i] is what the season's "work is done" notice says; once a season's work is
done and told (from config.pzQuietFrom on), no new side puzzle opens in it (it keeps for the next season); every page
with room in the margin says so (config.replyTips); the season's turn counts the pages still waiting
(config.replyWaitingText); from Early Fall an answered page gets a second, later line (config.replyLater).

1. LENGTH. Late Spring is the gate, the fire, the goats, and the compost and cellar if you want them: the carved door
   is swollen in its frame with spring damp until Early Summer; bread and cheese aren't asked of you until Early Summer
   (quests III and IV wait); the seed shelf step of the Thread waits for summer. "Work done" now says what's open will
   keep, and the land stops opening new side puzzles in a season whose work is done. Early Fall's harvest wants the
   squash and two kinds of things put by, not three.
2. CLOSURE. The buckling comes to a choice in Early Fall (meat, a neighbor's herd, or kept); Bramble's bad days end in
   the barn and the hay count says so; the ring and the ending remember the barn you kept; the loupe comes out of its
   drawer for any verb once Open has gone; the trout on the old line comes into your hands in the same breath as the
   tug; the river gives one plain smooth stone for the carved door, and the door says so; the humming seed, the
   cistern, the pale mushrooms, the whistle and the bee gum each close; Bigu is the lost cat off the town notice,
   followed, and FOUND; the sun clock reads the frost.
3. THE ROAD DOE. Stay sits with her and decides nothing; Make, Release, or (if you've hunted or learned the work) Ask
   to dress her, in the words the book and Emma already use.
4. THE STAG. Shooting the late pale stag costs something gentle: the draw stays empty, and he isn't there at the end.
5. MARGINS. Three more pages take an answer; every page with room says so; answers come again in the fall.
"""
from chainlib import *
import json, os

T = 'r15close'
K = Kit(T)
cfg = K.cfg
ES = {"phase": "Early Summer"}
NOT_ES = {"before": "Early Summer"}
EF = {"phaseIs": "Early Fall"}
FF = {"phaseIs": "First Frost"}


def ev(eid):
    return next(e for e in cfg['events'] if e['id'] == eid)


def thread():
    return next(q for q in cfg['quests'] if q.get('tag') == 'thread')


def step_of(prefix):
    return next(s for s in thread()['steps'] if prefix in s['t'])


def append_text(rule, add):
    if add not in rule['text']: rule['text'] = rule['text'] + add


def at_least(n, conds):
    import itertools
    return ANY(*[ALL(*combo) for combo in itertools.combinations(conds, n)])


# ====================================================================== 1. LENGTH
cfg['seasonDoneText'] = [
    "What's still open will keep: the house, the barn and the beds will all be here in Early Summer, with a whole summer to do them in.",
    "What's still open will keep into High Summer.",
    "What's still open will keep into Late Summer.",
    "What's still open will mostly keep; the fall has its own work waiting.",
    "Whatever you still want to bring in or tend, do it now.",
]
cfg['pzQuietFrom'] = 0
# troubles that are happening, and the season's own work, still open after the notice; only side mysteries wait
cfg['pzLoud'] = ['drypile', 'smoke', 'r9_hen', 'r9_swarm', 'r9_shape', 'r9_bramble', 'r9_kite', 'r9_crock', 'r9_doe', 'r9_chair', 'sourcrock', 'crayonwall']

# the carved door is swollen tight with spring damp until Early Summer (and with it the calendar room behind it)
cfg['notYet'] = [n for n in cfg.get('notYet', []) if n.get('tag') != T]
cfg['notYet'].append({
    "tag": T, "room": "frontroom", "hs": "carveddoor", "items": True,
    "verbs": ["use", "open", "make", "take", "ask", "soften", "release", "stay", "close"],
    "if": NOT_ES, "ready": {"not": NOT_ES},
    "lines": ["You press your thumb into the wavy hollow. The whole door is swollen tight in its frame with the spring damp, the hollows beaded cold, and nothing you set in them would sit. Doors like this ease when the house dries out in summer.",
              "Still swollen in its frame, damp to the touch, the hollows beaded with water. Summer will dry it."],
    "tail": ["The carved door, damp and tight. It'll keep till summer."],
    "why": "Not this season. The door eases when the house dries out, in Early Summer. Wait lets the season turn."})

# the cob oven out back is wet through from the spring rains until Early Summer: no bread is asked of Late Spring
cfg['notYet'].append({
    "tag": T, "room": "kitchen", "hs": "oven", "items": True,
    "verbs": ["use", "make", "stay", "ask", "open", "take", "release", "soften"],
    "if": NOT_ES, "ready": {"not": NOT_ES},
    "lines": ["Out back, the cob oven is still dark with the spring wet, soaked through from the rains. A fire in it now would only crack it. "
              "Somebody chalked on its little door: NOT TILL IT'S DRY. Summer will see to that.",
              "Still dark with damp, cold as a cellar wall. NOT TILL IT'S DRY, says the chalk."],
    "tail": ["The cob oven, drying slowly. It'll keep till summer."],
    "why": "Not this season. The oven dries out with the summer, in Early Summer. Wait lets the season turn."})

# bread and cheese aren't asked of you in Late Spring
for q in cfg['quests']:
    if q.get('title', '').startswith('III. Fire and Bread') or q.get('title', '').startswith('IV. Raw and Wild'):
        if 'before' not in json.dumps(q.get('show')): q['show'] = ALL(q['show'], {"not": NOT_ES}) if q.get('show') else {"not": NOT_ES}

# the seed shelf waits for summer on the Next line
st = step_of('Something on the seed shelf')
st['ready'] = {"not": NOT_ES}
st['waitText'] = "The seed shelf can wait for summer. Early Summer is planting time, and whatever is on that shelf will still be there."
st['waitWhy'] = "The beds are fed."

# Early Fall: the squash and two kinds of things put by
STORED = [F('st_potatoes'), F('st_onions'), ANY(F('st_squash'), F('squash_curing')), F('st_apples'), F('st_kraut'), F('st_sauce'), F('st_dryapples')]
hh = ev('r14_harvestHome')
hh['if'] = ALL(EF, F('squashIn'), at_least(2, STORED), NF('harvestHome'))
lead = next(s for s in thread()['steps'] if s.get('tag') == 'r14pace' and s.get('lead'))
lead['why'] = lead['why'].replace("Cured, each goes to its place in the cellar: shelves, bins, hooks.",
                                  "Cured, each goes to its place in the cellar: shelves, bins, hooks. The squash and two kinds put by are enough.")

# ====================================================================== 2. CLOSURE
# --- the buckling: raised to feed the family this fall. In Early Fall, it comes to a choice.
bk = K.hs('barn', 'buckling')
if 'r15_buckGone' not in json.dumps(bk['if']): bk['if'] = ALL(bk['if'], NF('r15_buckGone'))
BK = ALL(F('r15_buckAsk'), NF('r15_buckDone'), NF('bucklingTaken'))
K.event({"id": "r15_buckTime", "room": "barn",
         "if": ALL(EF, F('barnAwake'), NF('bucklingTaken'), NF('r15_buckGone'), NF('r15_buckAsk'),
                   ANY(NF('r11_sick'), F('r11_sickDone')), ANY(NF('r11_hay'), F('r11_hayDone'))),
         "text": ("Bramble's buckling has his father's shoulders now. He stretches his neck and curls his lip at the does, and pees on his own front legs, "
                  "very pleased with himself. A farm can only keep so many bucks; he was raised to feed the family this fall, and the family is you now. "
                  "{Friend} leans on the stall rail and doesn't say anything. It's yours to decide. "
                  "<span class=\"dim\">(Ask {friend} to help you do it right, for meat; Release him down the road to the hay farmer, who's been short a buck since spring; or Stay, and keep him through the winter.)</span>"),
         "do": [sset('r15_buckAsk')]})
MEAT = R("Calm, quick, grateful, {friend} beside you. You carry him to the butchery shed. You'll use all of him, even the fourth stomach, for rennet.",
         sset('bucklingTaken', 'carcassBuckling', 'r15_buckDone', 'r15_buckMeat'), clock(0.5), meter(spirit=-1),
         ripple("Bramble's buckling fed the family, the way he was raised to.", "goats"), i=ALL(BK, {"friend": True}))
ALONE = R("A two-person job, done with care. Not alone.", i=ALL(BK, {"friend": False}))
for verb in ('ask', 'take'):
    K.rules('barn', 'buckling', verb, ALONE, MEAT)
K.rules('barn', 'buckling', 'release',
        R("You put a rope on him and walk him down Gate Road, Bramble calling after him twice and then not. The hay farmer looks him over, teeth and feet and shoulders, "
          "and nods: his old buck died in the spring. A handshake, and a promise of the pick of the kids off him, come spring. On the walk home your hand keeps closing on a rope that isn't there.",
          sset('r15_buckGone', 'r15_buckTraded', 'r15_buckDone'), clock(0.5), meter(spirit=1), {"letgo": ["take", "buckling"]},
          ripple("You walked Bramble's buckling down the road to a herd that needed a buck.", "goats"), i=BK))
K.rules('barn', 'buckling', 'stay',
        R("You stay by the stall a long while, your hand on his neck, and he leans into it, warm and solid. Not this year. "
          "He'll winter here, and eat more hay than he's worth, and next fall he'll be the herd's buck, and somebody will have this choice again. Maybe you.",
          sset('r15_buckKept', 'r15_buckDone'), meter(food=-1), ripple("You kept Bramble's buckling through the winter.", "goats"), i=BK))
K.rules('barn', 'buckling', 'look',
        R("Bramble's buckling, half grown, curling his lip at the does. He was raised to feed the family this fall. "
          "<span class=\"dim\">(Ask {friend} to help you, for meat; Release him to the hay farmer's herd; or Stay, and keep him.)</span>", i=BK))

# --- Bramble's bad days end, and the hay count says she's eating again
hm = ev('hayMath')
if 'back at the rack' not in hm['text']:
    hm['text'] = ("{when r11_sickDone}Bramble is back at the rack, eating like the bad days never happened, shoving your hip to get at the good hay. {/when}" + hm['text'])

# --- the loupe: out of its drawer for any verb, once Open has gone (Ask carries Take, and Take's drawing came first)
LOUPE = ("The little drawer slides out at a touch. A brass loupe on a faded ribbon. Around the rim: LOOK CLOSER. EVERYTHING HERE IS ALIVE. It's warm.")
for verb in ('take', 'ask', 'release', 'soften', 'use', 'listen'):
    K.rules('herbs', 'loupe', verb, R(LOUPE, sset('gotLoupe'), give('loupe'), i=NF('gotLoupe')))
# a mushroom picked before the puzzle opened still goes on the page
K.rules('kitchen', 'table', 'use',
        R("You cut the stem and set the cap gills-down on a clean page, half white paper and half dark, and turn a bowl over it so no air moves. You leave it overnight.",
          take('mushroom'), sset('myc_print'), clock(0.5), w='mushroom', i=NF('myc_print')))
mu = K.hs('hills', 'mushroom')
if isinstance(mu['actions']['look'], str) and 'name it' not in mu['actions']['look']:
    mu['actions']['look'] += " You don't eat what you can't name. Someone in this house knew how to ask a mushroom its name without eating it: a cap, a clean page, a night."

# --- the trout on the old line: the tug, and then she's in your hands
for h in (K.hs('river', 'water'),):
    for r in h['actions']['use'] + h['actions']['release']:
        if isinstance(r, dict) and r.get('text', '').endswith('A shadow lifts. A tug, hard.'):
            append_text(r, " The line goes heavy and alive, and you walk her down into the shallows by hand: a brown trout, gold-bellied, gills working, "
                           "in your wet hands. She isn't fighting. She's waiting to see what you'll do: keep her for supper, or let her go.")
K.rules('river', 'pool', 'take',
        R("She's already in your hands, in the shallows below the riffle: the brown trout off the old line, gills working, waiting to see what you'll do.",
          i=ALL(F('r11_trout'), NF('trout_done'))),
        R("Not with your hands; they're too slow for the pool. The old line is the way: bait the trout would want, drifted down from the riffle above, like anything else the river brings.",
          i=ALL(PZ('trout'), F('trout_gotLine'), NF('r11_trout'), NF('trout_done'))),
        R("Not with your hands; they're too slow for the pool. Somebody fished here once: an old line is snagged in the willow roots where the bank is cut.",
          i=ALL(PZ('trout'), NF('trout_gotLine'), NF('trout_done'))))

# --- the carved door's water-worn stone: a fair clue on the door, and one plain pickup at the river
cd = K.hs('frontroom', 'carveddoor')
for r in cd['actions']['look']:
    t = r if isinstance(r, str) else r.get('text', '')
    if 'Three small hollows' in t and isinstance(r, dict): append_text(r, " The wavy hollow is polished smooth, the way running water polishes a stone.")
cd['actions']['look'] = [({"text": r + " The wavy hollow is polished smooth, the way running water polishes a stone."} if isinstance(r, str) and 'Three small hollows' in r else r) for r in cd['actions']['look']]
K.rules('river', 'stones', 'take',
        R("You turn them over until one fits your palm the way the wavy hollow on the carved door is shaped: flat, gray, worn smooth by the water. You keep this one.",
          give('stone'),
          i=ALL(NF('tokStone'), {"seen": "frontroom"}, {"notHas": "stone"}, NF('calendarOpen'),
                {"not": ALL(PZ('sunclock'), NF('sunclock_marked'))}, {"not": ALL(PZ('sourcrock'), NF('sourcrock_weighted'))})))
for verb in ('ask', 'soften'):
    K.rules('river', 'stones', verb,
            R("One of them, flat and gray and worn smooth, is the exact shape of the wavy hollow on the carved door. You keep it.",
              give('stone'), i=ALL(NF('tokStone'), {"seen": "frontroom"}, {"notHas": "stone"}, NF('calendarOpen'))))
K.items['items']['stone']['look'] = "A smooth gray stone, worn round by running water."
sc = K.hs('land', 'sunclock_spot')
for r in sc['actions']['use']:
    if isinstance(r, dict) and r.get('with') == 'stone':
        r['text'] = "Not this one: the smooth stone is spoken for, a hollow by the carved door is waiting for it. The river has plenty of plain round stones."

# --- the humming seed wants soil
K.rules('land', 'crow_stone', 'use',
        R("You set the striped seed on the flat stone. The crow tips its head at it and walks away. When you pick it back up it's humming against your palm, louder than before. "
          "It doesn't want a stone. It wants soil: a bed you've fed.", w='humseed'))
hs_it = K.items['items']['humseed']
if 'wants to be in the ground' not in hs_it['mystery']['look']:
    hs_it['mystery']['look'] += " It sounds like something that wants to be in the ground."

# --- the cistern: how it's cleaned, said where you'd look; and the Use ritual doesn't claim it filled the bucket unless it did
ci = K.hs('land', 'cistern')
for r in ci['actions']['look']:
    if isinstance(r, dict) and r.get('text', '').startswith('A concrete cistern, its lid cracked.') and 'if' not in r:
        append_text(r, " Cleaning it is a job for two: one down the ladder bailing, one hauling up. With somebody beside you, you could Make a start.")
for g in cfg['grip']:
    if g['verb'] == 'use' and 'The cistern filled it;' in g.get('ritualText', ''):
        g['ritualText'] = g['ritualText'].replace('The cistern filled it;', '{when cisternClean}The cistern filled it;{/when}{unless cisternClean}The spring filled it;{/unless}')

# --- the elk-bone whistle, blown up the draw where the stag went
K.item_rules('whistle', 'use',
             R("One thin note up the draw. For a long moment nothing. Then from far up, past the trees, something answers: not a bugle, lower, an old buck's grunt, once. The trail north is still his.",
               sset('r15_whistleStag'), meter(spirit=1), i=ALL({"room": "range"}, F('stagFollowed'), NF('r15_whistleStag'))))

# --- Bigu: the cat off the town notice, followed, and FOUND
K.rules('kitchen', 'cat', 'look',
        R("A gray tabby, one ear tracking you. Her collar says Bigu. The cat off the notice board in town: LOST CAT (GRAY, ANSWERS TO BIGU). "
          "She doesn't look lost. She looks like the one thing in the house that knows exactly where it is.",
          sset('r15_bigu1'), i=ALL(F('readBoard'), NF('r15_bigu1'), {"not": ALL(PZ('bigu'), NF('bigu_1'))})))
for hid in ('bigu_sun', 'bigu_wood'):
    K.rules('land', hid, 'look',
            R("Bigu gets up, stretches front, then back, and walks off along the path without looking at you. At the turn she stops, and looks back once.",
              sset('bigu_1'), {"focus": "bigu"}, i=ALL(PZ('bigu'), NF('bigu_1'))))
bp = next(p for p in cfg['puzzles'] if p['id'] == 'bigu')
bp['opens'] = ALL(ALL(ES, {"seen": "kitchen"}), {"verb": "stay"})
K.event({"id": "r15_biguFound", "room": "land", "if": ALL(F('bigu_done'), NF('r15_biguFound')),
         "text": ("<span class=\"found\">✦</span> Where Bigu was curled, a scrap of paper is tucked under the warm stone's edge, folded small and soft with weather. "
                  "You know it before you open it: LOST CAT (GRAY, ANSWERS TO BIGU), off the board in town. Across it, in a child's careful capitals: FOUND. SHE FOUND US."),
         "do": [sset('r15_biguFound'), meter(spirit=1), ripple("Under Bigu's warm stone: the town's LOST CAT notice, with FOUND across it in a child's hand.", "bigu")]})

# --- the sun clock: what the scratches are for
TIN_ADD = (" On the back, in Aja's rounder hand: <i>She marked noon out there every week of our last summer, a scratch at the shadow's tip. "
           "When the shadow reached her last one, we went.</i>")
sh = K.hs('cellar', 'sunclock_hollow')
for verb in ('open', 'take', 'release', 'soften'):
    for r in sh['actions'].get(verb, []):
        if isinstance(r, dict) and r.get('text', '').endswith('smiling anyway.'): append_text(r, TIN_ADD)
GATE4 = cfg['seasonGates'][4]
SCR = "Along your noon line, past the stone, small scratches you didn't make, a week apart, and at the end of them one deep one, with a word pressed into the dirt beside it in crayon: GO."
K.rules('land', 'sunclock_spot', 'look',
        R(SCR + " The stick's shadow lies past it now. The year has gone where it was going.", sset('r15_sunRead'), i=ALL(F('sunclock_done'), FF)),
        R(SCR + " Today the stick's noon shadow reaches it, exactly. Whatever the year wanted of you, it has.", sset('r15_sunRead'), i=ALL(F('sunclock_done'), EF, GATE4)),
        R(SCR + " Today the stick's noon shadow falls a hand short of it. The year isn't done with you yet.", sset('r15_sunRead'), i=ALL(F('sunclock_done'), EF)))
for verb in ('stay', 'listen'):
    K.rules('land', 'sunclock_spot', verb,
            R(SCR + " Today the stick's noon shadow falls a hand short of it. The year isn't done with you yet.", sset('r15_sunRead'),
              i=ALL(F('sunclock_done'), EF, {"not": GATE4})))

# ====================================================================== 3. THE ROAD DOE
DEER = ALL(F('r10_roadDeer'), NF('roadDeerUsed'), NF('r10_deerLeft'), NF('r10_deerBuried'))
HUNTER = ANY(F('r14_shot1'), F('stagTaken'), {"skill": "hunt"}, F('r14_meatHung'))
DRESS = R("Your hands know this now. You roll her onto her back on the gravel and field dress her right there and quick, before the sun gets on her: heat's the enemy. "
          "You prop the cavity open so she cools, and carry her home in pieces wrapped in sacking, the hide rolled for later. Nothing wasted. It's a strange thing, to be grateful to a road.",
          meter(food=2), sset('roadDeerUsed', 'r15_deerDressed'), ripple("You dressed the doe by the road, the way your hands had learned.", "road"),
          i=ALL(DEER, HUNTER, NF('emmaRoadkill')))
for verb in ('ask', 'take', 'open'):
    K.rules('gate', 'r10_roaddeer', verb, DRESS)
K.rules('gate', 'r10_roaddeer', 'use', dict(DRESS, **{"with": "*"}), DRESS)
CHOICES = ("{Friend} doesn't hurry you. When you get up, she's still yours to decide about: a grave at the field's edge (Make), or the crows and the coyote (Release)"
           "{when r15_canDress}, or what she can still give, if your hands know the work (Ask){/when}.")
K.rules('gate', 'r10_roaddeer', 'stay',
        R("You sit down on the gravel beside her a while, a hand on her flank, still warm where the sun has been on it. A crow lands, considers you, and leaves. " + CHOICES,
          sset('r15_deerSat'), i=ALL(DEER, NF('r15_deerSat'))),
        R("You sit with her a while longer, until the shadows of the cottonwoods have moved across the road. Nothing about it has to be decided this minute. "
          "<span class=\"dim\">(Make a grave, Release her to the crows{when r15_canDress}, or Ask what she can still give{/when}.)</span>", i=DEER))
K.event({"id": "r15_canDress", "if": ALL(F('r10_roadDeer'), ANY(HUNTER, F('emmaRoadkill')), NF('r15_canDress')), "do": [sset('r15_canDress')]})
gd = K.hs('gate', 'r10_roaddeer')
for r in gd['actions']['look']:
    if isinstance(r, dict) and "It's yours to decide: use what she gives, bury her, or leave her to the crows." in r.get('text', ''):
        r['text'] = r['text'].replace("It's yours to decide: use what she gives, bury her, or leave her to the crows.",
                                      "It's yours to decide: Make her a grave at the field's edge, Release her to the crows, or, if your hands know the work, Ask what she can still give.")

# ====================================================================== 4. THE STAG (the existing lines stay as they are)
ring = cfg['textSlots']['arc_ring']
ring[:] = [x for x in ring if x.get('tag') != T]


def ring_add(cond, text, after=None):
    e = {"if": cond, "text": text, "tag": T}
    if after:
        i = next((k for k, x in enumerate(ring) if after(x)), None)
        if i is not None: ring.insert(i + 1, e); return
    ring.append(e)


ring_add(F('stagTaken'), "And after him the draw stayed empty all fall. Some evenings you stood at the range where he'd stood, and nothing came up out of the mist.",
         after=lambda x: x.get('if') == {"flag": "stagTaken"})
thr = cfg['textSlots']['arc_through']
thr[:] = [x for x in thr if x.get('tag') != T]
thr.append({"if": F('stagFollowed'), "tag": T,
            "text": "Up the draw behind the house, something pale stands in the dusk and watches you go, the way it watched you come."})
K.event({"id": "r15_drawEmpty", "room": "range", "if": ALL(F('stagTaken'), {"elapsed": ["stagDay", 3]}, NF('r15_drawEmpty')),
         "text": "The salt lick at the range has a rim of untouched white. No tracks in the draw, no trail north. The mist that used to lie in the north field at dusk doesn't come.",
         "do": [sset('r15_drawEmpty')]})

# ====================================================================== the ring and the ending remember what you kept, and closed
ring_add(ALL(F('barnAwake'), NF('brambleGone')), "Juniper and Bramble chewing in the dark of the barn, both of them, the whole year through.")
ring_add(F('brambleGone'), "Bramble, let go in the fall so the hay would stretch, and Juniper calling after her a night or two.")
ring_add(ALL(F('r11_sickDone'), F('r11_sickSat')), "Bramble off her feed, and you in the straw beside her until she shoved you off the stool.")
ring_add(ALL(F('barnAwake'), NF('sk_barnBad'), NF('r9_hawkTook')), "Every hen on the roost bar at dusk, counted, and the count always right.")
ring_add(F('carcassBuckling'), "Bramble's buckling, raised for the family's table, and the family fed.")
ring_add(F('r15_buckTraded'), "Bramble's buckling going down Gate Road on a rope, to a herd that needed him.")
ring_add(F('r15_buckKept'), "A young buck in the barn for the winter, kept one more year.")
ring_add(F('r10_deerBuried'), "A grave at the field's edge for a doe of this spring.")
ring_add(F('r15_deerDressed'), "A doe from the road, dressed quick in the cool of the morning, and nothing wasted.")
ring_add(ALL(F('r10_deerLeft'), NF('r15_deerSat')), "A doe by the road, given to the crows, and in a week almost nothing left.")
ring_add(ALL(F('r10_deerLeft'), F('r15_deerSat')), "A doe by the road you sat with a while, before you gave her to the crows.")
ring_add(F('r15_biguFound'), "A LOST CAT notice, folded small under a warm stone, with FOUND across it in crayon.")
ring_add(F('sunclock_done'), "A stick's noon shadow growing past a stone, toward a scratch marked GO.")
ring_add(F('r11_gumDone'), "One comb from an old bee gum, lifted after listening.")
ring_add(F('r15_whistleStag'), "An elk-bone whistle up the draw, and something old answering, once.")
ring_add(F('myc_done'), "A mushroom's print under a brass loupe, forking like the painted beam.")
BARN = ALL(F('barnAwake'), NF('brambleGone'), NF('sk_barnBad'), ANY(NF('sk_barnGood'), F('sk_cellarGood'), F('sk_woodGood'), F('sk_pileGood'), F('sk_gardenGood')))
for slot in ('stakes_through', 'stakes_stay'):
    L = cfg['textSlots'][slot]
    L[:] = [x for x in L if x.get('tag') != T]
    i = next((k for k, x in enumerate(L) if x.get('group') == 'close'), len(L))
    L.insert(i, {"if": BARN, "tag": T, "group": "barn",
                 "text": "In the barn, Juniper and Bramble steaming in the cold, and every hen on the roost. Nobody you kept is missing."})

# ====================================================================== 5. MARGINS
cfg['replyTips'] = [
    "There's room under the last line of this one too, and the pencil's still on its string. (Tap here to write back.)",
    "Another page with a margin wide enough for an answer. (Tap here to write back, or leave it blank.)",
    "Under the last line, room for one more. Somebody always seems to leave room. (Tap here to write back.)",
]
cfg['replyWaitingText'] = "{n} in your Notebook still have room under the last line, waiting for a word from you. (The writing desk in the front room opens the next one.)"
cfg['replyLaterFrom'] = 4
cfg['replyLaterText'] = "A page you wrote on earlier in the year has another line under the answer now, lower down, as if somebody came back to it in the fall."
cfg['replyLater'] = {
    "y_me1": "<b>Me:</b> Crossed \"scared\" off the list today. Goats are still on it.",
    "y_me2": "<b>Me:</b> Aja asked again who I'm talking to. I said the one reading. She said, which one? I said both of us. She let it go at that.",
    "y_me3": "<b>Me:</b> I measured my boot against the tracks by the river. Too big. I measured them again this fall, and they fit.",
    "y_me4": "<b>Me:</b> Laid the winter fire tonight, small to big. It caught the first time. I think you showed me that.",
    "y_me5": "<b>Me:</b> Still here. Still writing. You can stop answering whenever you like. I'll know you were here.",
    "y_mecoat": "<b>Me:</b> A year on, like I said. I asked him. He only held up his hand, the one with the pencil callus, same as mine. Same as yours, I'd bet.",
    "y_meknock": "<b>Aja:</b> It knocks from the inside now, under my hand, and only when you're near the low door. Amiya says it's saying hello back.",
    "y_meblue": "<b>Amiya:</b> THE CROW STILL HAS IT. OR YOU DO. SAME THING.",
    "y_meswitch": "<b>Me:</b> We sat on the step tonight with every light in the valley out, and there it was, on the hill. You'll see it. Leave the switch.",
    "y_r9pocket": "<b>Amiya:</b> I LOOKED TWICE. ITS A COAT. AND ALSO NOT.",
    "y_r9crock": "<b>Me:</b> Tried it again today with something bigger than a pickle. Same answer. Same forty years, give or take.",
    "y_quake": "<b>Me:</b> The third one came today, sitting on the step with the goats. I didn't do anything. That seems to be how it comes.",
    "y_plum": "<b>Amiya:</b> THE PLUM IS TALLER THAN ME NOW. IT SAW EVERYTHING.",
    "y_bear": "<b>Me:</b> She came for the low apples last night and left the high ones. Better manners than me. You'd have liked her.",
}
R_NEW = {
    "y_quake": {"on": "y_quake", "options": [
        {"text": "\"It came for me, a little.\"", "past": "<b>You:</b> It came for me, a little.<br><b>Me:</b> Then I'll keep waiting. Tell me what it felt like, if you can."},
        {"text": "\"I'm still on the first one.\"", "past": "<b>You:</b> I'm still on the first one.<br><b>Me:</b> Most mornings, so am I. The second comes in through the window if you leave it open."},
        {"text": "\"What does trust feel like?\"", "past": "<b>You:</b> What does trust feel like?<br><b>Me:</b> Like the goats, when they finally lean on you."}],
        "typed": "<b>Me:</b> I pinned your line by the door, so I'd see it going out."},
    "y_plum": {"on": "y_plum", "options": [
        {"text": "\"Is it watching me?\"", "past": "<b>You:</b> Is it watching me?<br><b>Amiya:</b> YES. IT SAYS YOU ARE DOING FINE."},
        {"text": "\"How tall is it now?\"", "past": "<b>You:</b> How tall is it now?<br><b>Me:</b> Up to Amiya's chin. By the time you read this, past mine, I hope."},
        {"text": "\"I'll water it.\"", "past": "<b>You:</b> I'll water it.<br><b>Me:</b> Down by the river, past the willows. It likes a bucket at dusk. Thank you."}],
        "typed": "<b>Amiya:</b> I READ YOUR WORDS TO THE PLUM."},
    "y_bear": {"on": "y_bear", "options": [
        {"text": "\"Did the bear come?\"", "past": "<b>You:</b> Did the bear come?<br><b>Me:</b> Every fall. She takes the low apples and leaves the high ones for the waxwings."},
        {"text": "\"Everyone includes me, then.\"", "past": "<b>You:</b> Everyone includes me, then.<br><b>Me:</b> It always did. Pull up a chair."},
        {"text": "\"I'm learning that one too.\"", "past": "<b>You:</b> I'm learning that one too.<br><b>Me:</b> Slowest lesson on the place. Take your time; the bear does."}],
        "typed": "<b>Me:</b> Aja read your line and laughed, and then didn't."},
}
cfg['replies'].update(R_NEW)
cfg['replyWritten'].update({
    "y_quake": "You write it under the line about the third one, and find you've pressed hard enough to dent the page behind.",
    "y_plum": "You write it small, beside the word plum, the way you'd write a name on a seed packet.",
    "y_bear": "You write it under the bear, and for no reason at all you glance at the window."})
cfg['replyBack'].update({
    "y_quake": "Under your line on the panic page, an answer, in his hand, steadier than the lines above it.",
    "y_plum": "Under your line on the plum page, an answer. Some of it is in crayon.",
    "y_bear": "On the bear page, under your line, an answer. A smudge of apple on the corner."})
# the pages themselves show the answer under your line
SK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content', 'skills.json')
sk = json.load(open(SK))
for pid in R_NEW:
    t = sk[pid]['text']
    if isinstance(t, list):
        if '{reply:' + pid + '}' not in t[-1]: t[-1] = t[-1] + '{reply:' + pid + '}'
    elif '{reply:' + pid + '}' not in t: sk[pid]['text'] = t + '{reply:' + pid + '}'
with open(SK, 'w') as f: json.dump(sk, f, indent=2, ensure_ascii=False); f.write('\n')

# merge with r15clear: the oven's look and a spring loaf agree that the oven waits for summer
K.rules('kitchen', 'oven', 'look', R("Out back, a domed cob oven, still dark with the spring wet. Somebody chalked on its little door: NOT TILL IT'S DRY. "
                                     "Come summer it's fired with embers carried out from the stove in the ember pot, and an armload of dry wood fed in for hours, until the dome is hot through.",
                                     i=ALL(NOT_ES, NF('ovenHot'))))
for hid in ('table', 'breadbox'):
    lst = K.hs('kitchen', hid)['actions']['make']
    for r in [r for r in lst if 'Tomorrow: the oven.' in (r.get('text') or '') and r.get('tag') != T]:
        spring = json.loads(json.dumps(r)); spring['tag'] = T
        spring['text'] = r['text'].replace('Tomorrow: the oven.', "The oven out back is still wet from the spring, so the loaf waits, wrapped, in the cool of the bread box until summer dries the oven.")
        spring['if'] = ALL(r['if'], NOT_ES) if r.get('if') else NOT_ES
        lst.insert(lst.index(r), spring)

K.save()
print('r15close ok')
