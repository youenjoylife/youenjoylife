"""Round 5, deepen: the ending carries your year, the mystery holds together, places show more
as you change, Listen and Stay belong to their places, and the text stops contradicting itself.

1. The Fold. "Let go, and go in" gathers what this player actually did: the swifts, the old trout,
   the crows' crayon, the small one waving, the heron, Bigu's stone, the woodpile knock, Oli's
   laugh, the small cap, the radio, the plug, the sun clock, the skunk. Aja's line stays last.
2. The mystery. The refrigerator plug on the floor gets a second detail later (the cellar's main
   switch, thrown to OFF, taped over in Yoshua's hand), which supports two readings: they turned
   it off before they went, or the lights went out here first, on purpose. Text that contradicted
   itself is fixed (Walt's tag, pages found in the wrong room, opinion questions quoting lines
   the player never saw, the coyote, the collar, the ring after the chinook, the stag, the fridge,
   the bell, the trout line, Delia's letter, the A. initials, em dashes).
3. Noticing. Second looks that only come once you've changed: the heron, the stones, the pond,
   the north field, the woodpile, the table, the old jars, the lantern, the hills.
4. Listen and Stay, specific to each place.
5. Your answers get remembered: the clipping. The act 3 margin no longer claims you slowed down.
6. The Sun Clock: the tin holds the sunset poem; the knock points at the cellar; its look no
   longer goes back to noon-watching.
7. Kids: a gentler, honest first look at the buckling; warmer lines for the animals.
Safe to re-run. Runs last.
"""
import json, os, re
from chainlib import *

K = Kit('deepen')
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')
SK = json.load(open(os.path.join(C, 'skills.json')))


def walk_replace(o, old, new):
    """Replace text in every string under o. Idempotent as long as `new` doesn't contain `old`."""
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str): o[k] = v.replace(old, new)
            else: walk_replace(v, old, new)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, str): o[i] = v.replace(old, new)
            else: walk_replace(v, old, new)

def everywhere(old, new):
    assert old not in new
    for root in [K.cfg, K.items, SK] + list(K.rooms.values()): walk_replace(root, old, new)

def ev(eid): return next(e for e in K.cfg['events'] if e['id'] == eid)

def add_missing(rid, hid, verb, *rules):
    """Only give a hotspot a verb it doesn't have yet, so nothing that works is shadowed."""
    if verb not in K.hs(rid, hid).get('actions', {}): K.rules(rid, hid, verb, *rules)


# ================================================================ 1. the Fold carries your year
YEAR = [
    (F('smoke_wait'), "Every dusk the swifts pour out of your chimney and stitch the sky together. You are in the stitches."),
    (F('oldOneFree'), "On the clean gravel, the old trout turning, and turning, sweeping a place for what comes next."),
    (F('diggerWatched'), "The skunk in the garlic at dawn, eating what would have eaten the garden."),
    (F('wood_knock'), "Wood split for a winter you won't see, ringing like a bell in somebody else's hands."),
    (F('heron_done'), "High on thin legs, looking down at someone standing very still in the river. It was always going to be you."),
    (F('bigu_done'), "Bigu on the warm stone, eyes half closed, purring the same note as everything else. Thank you master Bigu."),
    (F('crow_done'), "A blue crayon, the blue of every sky in her drawings, passed from beak to hand to hand."),
    (F('riverasStay'), "Oli laughing in the barn, the way he hadn't since before the lights went out."),
    (F('sunclock_done'), "A stick, a stone, and the sun on its way back down the year."),
    (F('radio4'), "Under everything, the dead radio, so softly: \"We are not leaving.\""),
    (F('sawSwitch'), "A plug on a kitchen floor, a switch taped to OFF. Somebody's hands. Maybe yours, next year."),
    (F('ajaClue1'), "A knitted cap no bigger than your fist. Someone smaller is on the way, or already here."),
    (F('waved'), "Three shapes at the tree line. The small one waves. You're already waving back."),
]
for e in K.cfg['endingList']:
    if e.get('id') != 'through': continue
    more = [m for m in e.get('more', []) if m.get('tag') != 'deepen']
    chord = [m for m in more if 'Aja is singing' in m.get('text', '')]
    rest = [m for m in more if m not in chord]
    e['more'] = rest + [{"tag": "deepen", "if": c, "text": t} for c, t in YEAR] + chord
# the waving shapes set a flag, so the Fold can remember it
K.rules('land', 'northfield', 'speak',
        R("You lift your hand to the shapes in the trees. The small one waves back.", evo(2), sset('waved'), i=ALL({"act": 4}, NF('waved'))))


# ================================================================ 2. the mystery: the plug, then the switch
K.rules('icebox', 'cord', 'look',
        R("The plug, on the floor. Not yanked out: the cord is coiled once around it, neatly, the way you'd set something down to come back to.",
          sset('sawPlug'), i=NF('sawPlug')),
        R("The plug, coiled neat on the floor. You keep coming back to it. Pulled before the lights went out, or after?", i=ALL(F('sawSwitch'))),
        R("The plug, coiled neat on the floor, where somebody set it.", i=F('sawPlug')))
SWITCH = ALL(F('sawPlug'), {"act": 3})
K.hotspot('cellar', {"id": "mainswitch", "name": "Main Switch", "rect": [212, 150, 110, 120], "if": SWITCH,
  "art": [{"rect": [232, 168, 70, 86], "fill": "#6a6a6a", "r": 4, "if": SWITCH},
          {"rect": [258, 200, 18, 34], "fill": "#2a2a2a", "if": SWITCH},
          {"rect": [244, 212, 46, 10], "fill": "#e8dcb0", "if": SWITCH}],
  "actions": {
    "look": [R("The main switch, thrown to OFF. Across the handle, a strip of tape, and on it in Yoshua's tall slanted hand: LEAVE IT.", sset('sawSwitch'), i=NF('sawSwitch')),
             R("OFF, and the tape: LEAVE IT. Either they shut the house down before they went, tidy as the plug upstairs. Or this hill went dark first, on purpose. Delia wrote that on her last Tuesday the hill was bright as noon at dusk. A switch that's off doesn't do that.", i={"skill": "v_delia2"}),
             R("OFF, and the tape: LEAVE IT. They shut the house down before they went, tidy as the plug upstairs. Or the hill went dark first, on purpose. The switch doesn't say which.")],
    "use": R("Your hand rests on it. LEAVE IT, the tape says. You leave it.", sset('sawSwitch'), w='*'),
    "take": R("Your hand rests on it. LEAVE IT, the tape says. You leave it.", sset('sawSwitch')),
    "open": R("The cover swings. Old fuses, every one whole. Nothing burned out. Somebody turned it off.", sset('sawSwitch')),
    "listen": R("No hum. A switch that's off makes the same sound as one that never was."),
    "speak": R("\"Why?\" The tape says what it says.")}})
K.hint('cellar', "On the wall by the dark doorway, something gray and square you've never looked at.", ALL(SWITCH, NF('sawSwitch')))

# text that disagreed with itself
everywhere("and weeks of smell.", "and months of smell.")
SK['page_juniper']['text'] = [t.replace("On the back of the drawing on the refrigerator: a crayon picture",
                                        "Taped behind the drawing on the refrigerator, a second crayon picture") for t in SK['page_juniper']['text']]
for k in ('v_walt',):
    SK[k]['hand'] = "One person's account of this hill, from long before the family. Not the truth; his."
ev('yj_common')['text'] = ev('yj_common')['text'].replace("Nailed inside the tool chest lid, a page from long ago.",
                                                            "Folded in your coat pocket, where you didn't put it: a page from long ago.")
everywhere("Everybody has to eat. You latch the coop, and she goes on.",
           "Everybody has to eat. She goes on. After that you latch the coop at dusk, not against her exactly. For both of you.")
K.cfg['visions']['asking']['steps'][0] = K.cfg['visions']['asking']['steps'][0].replace(
    "You let go of the collar. Your palm rests on her flank,", "Your hand finds her flank instead of the collar. Your palm rests there,")
everywhere("After the stag, the deer stayed away.", "After you took the deer, the others kept their distance a while.")
everywhere("the stove draws like a held breath let go.", "the stove draws like a long breath out.")
everywhere("Your line is in your hand.", "You stand very still.")
everywhere("You wind in. She drifts to the clean gravel", "You keep still. She drifts to the clean gravel")
everywhere("{Friend} comes up from the gate slowly, reading, and hands you a second letter from Delia without a word.",
           "{Friend} comes up from the gate with a letter, still sealed, and holds it out to you. Delia's handwriting again.")
# the bell is on the beam, by the door; and once you've found what was behind it, the hint lets go
K.hs('barn', 'bell')['actions']['look'] = [{"text": "A small brass bell on the beam by the door, its rope worn pale where hands have pulled it."}]
for h in K.room('barn').get('hint', []):
    if isinstance(h, dict) and h.get('text', '').startswith('The old bell on the beam has something tucked'):
        h['if'] = ALL({"secretLeft": "bell"}, {"not": {"skill": "page_bramble"}})
# the ring after you killed it in the chinook
for o in ev('rk_chinook')['do'][0]['choice']['options']:
    if o['text'].startswith('Smother it'):
        d = o['then'][0].setdefault('do', [])
        if {"set": "ringKilled"} not in d: d.append({"set": "ringKilled"})
K.rules('fire', 'ring', 'look', R("Black stubble around the ring, and dirt over the ashes. On wind days, the fire stays cold.", sset('ringSeenDead'), i=ALL(F('ringKilled'), NF('ringSeenDead'))))
# signatures, not em dashes; Amiya signs her notebook, Aja signs the rule board
everywhere("SO DO THE PAGES YOU FIND. — A.", "SO DO THE PAGES YOU FIND. LOVE, AMIYA.")
everywhere("Ask someone who's lived here longer than you. — A.", "Ask someone who's lived here longer than you. Aja.")
everywhere("FOLLOW THE CAIRNS. — Y.", "FOLLOW THE CAIRNS. Y.")
def undash(v):
    v = re.sub(r'(?<=[.!?])\s*—\s*', ' ', v)  # a signature after a sentence: just the name
    return re.sub(r'\s*—\s*', ', ', v)
def no_dashes(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str) and '—' in v: o[k] = undash(v)
            else: no_dashes(v)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, str) and '—' in v: o[i] = undash(v)
            else: no_dashes(v)
for root in [K.cfg, K.items, SK] + list(K.rooms.values()): no_dashes(root)

# an opinion question asks about a line you've just been shown
def show_line(eid, skill, line):
    e = ev(eid)
    if line not in e['text']:
        e['text'] += f' <span class="account"><i>“{line}”</i></span>'
show_line('vo_wren', 'v_wren', "Town called it a cult. A cult of compost, maybe.")
show_line('vo_walt', 'v_walt', "Listen to the person who wants to stay.")
show_line('vo_delia2', 'v_delia2', "I thought I saw shapes walking up into it. Three, maybe. Maybe it was the dusk and my eyes.")


# ================================================================ 3. noticing: places show more as you change
K.rules('river', 'heron', 'look', R("The heron, in its place. When you look at it now it looks back, once, like someone checking you're still there.", i=F('heron_done')))
K.rules('river', 'stones', 'look', R("Shadows holding in the seam below the stones. In the mud at the edge, two cold footprints, yours, filling slowly with water.", sset('n_stones'), i=ALL(F('heron_done'), NF('n_stones'))))
K.rules('land', 'pond', 'look', R("The pond holds the sky so still you can see where the flat stone is warm. In the moss beside it, Bigu's shape, and a bigger hollow next to it. Yours.", sset('n_pond'), i=ALL(F('bigu_done'), F('looked_land_pond'), NF('n_pond'))))
K.rules('land', 'northfield', 'look',
        R("Where the bare footprints stopped, the grass grows a shade greener, in a small round. Like something stood there a long time, and is still standing.", i=ALL(F('sawPrints'), {"actIs": [3]})))
K.rules('land', 'seasoned', 'look',
        R("The old stack, bark up, gray, every end squared. You catch yourself squaring yours the same way, and wonder whose habit it was first.", sset('n_seasoned'),
          i=ALL(F('wood_knock'), NF('n_seasoned'), ANY(F('bigu_3'), NF('bigu_2')))))
K.rules('kitchen', 'table', 'look',
        R("A long table scarred by years of bread and talk. At the end, in the same pale pine, a chair with very long legs: a high chair, half built. The sanding stops halfway down one leg.", i=F('ajaClue1')))
K.rules('cellar', 'oldjars', 'look',
        R("In the curve of the old jars the cellar bends. For a breath there are more shelves than there are, more jars, and a hand that isn't yours resting on one of them.", i={"act": 4}))
K.rules('gate', 'win_lantern', 'look',
        R("Clear glass, cold. But on the inside, very faint, a second drawing has fogged and dried: the gate, YOU, and beside you a much smaller figure, holding your hand.",
          i=ALL(F('win_drawn'), {"phase": "Early Fall"})))
K.rules('gate', 'hills', 'look',
        R("Behind the second hill, the smoke is still there, thin as a pencil line. On still evenings it smells, very faintly, like bread.", sset('n_hills'),
          i=ALL(F('win_hills'), NF('n_hills'), {"phase": "Late Summer"})))


# ================================================================ 4. Listen and Stay, per place
LISTEN = [
    ('gate', 'road', "Not one engine, all day. You've never heard a road this empty. Wind in the ditch grass, and far off, a dog that belongs to nobody now."),
    ('gate', 'hills', "The hills don't make a sound. Then, once, very far, a screen door."),
    ('land', 'pond', "Frogs, then not frogs. The ducks muttering. A fish turning over in the warm top water."),
    ('land', 'pasture', "Teeth tearing grass, a steady rip and chew. Somewhere in it a bell that isn't on any goat."),
    ('land', 'hillside', "Wind coming down off the snow, and under it the creek, telling the same story it told yesterday."),
    ('kitchen', 'stove', "Tick, tick, as the iron warms. The fire talking to itself."),
    ('kitchen', 'woodbox', "A dry scratch. Bigu's ears turn toward it before yours do."),
    ('barn', 'loft', "Hay settling. Swallows. Something small turning over in its sleep up there."),
    ('barn', 'beam', "The beam creaks once, the way old wood does when somebody leans on it. Nobody is leaning on it."),
    ('dairy', 'crocks', "The cream rising makes no sound at all. You listen to it anyway."),
    ('dairy', 'cooler', "Spring water running through the stone trough, cold, and never in a hurry."),
    ('garden', 'sky', "Swallows low over the beds. When the crows go quiet, look west."),
    ('garden', 'barrel', "A drip from the downspout, slow, like a clock that doesn't care what time it is."),
    ('compost', 'finished', "Nothing. Finished compost is quiet. All the noise went into making it."),
    ('orchard', 'apples', "A wasp. A thud in the long grass. Another. The trees letting go, one at a time."),
    ('river', 'willow', "The willow combing the current. Every leaf turned the same way."),
    ('river', 'stones', "Fast water on one side, slow on the other. The seam between them hums."),
    ('river', 'heron', "Nothing. The heron is very good at nothing."),
    ('hills', 'spring', "Water out of the hill, the same note it's held for a hundred years. Under it, once, you'd swear, a child laughing."),
    ('hills', 'grass', "Grasshoppers, and the dry tick of seed heads. The hill is busy without you."),
    ('fire', 'benches', "The log benches creak as they cool. Three of them, and for a moment, three people sitting."),
    ('fire', 'stone', "Wind over the carved letters. It makes a low sound, like someone reading slowly."),
    ('cellar', 'deepdoor', "From behind the far wall, very faint, something like a knock, patient, not asking to be let in."),
    ('cellar', 'shelves', "Jars ticking as the cellar cools. Ten degrees cooler, and you can hear it."),
    ('pantry', 'jars', "A lid pings, sealing. Somewhere, last year's work is still keeping."),
    ('craft', 'frame', "The frame creaks under nothing. Taut things remember being pulled."),
    ('herbs', 'drawers', "Tiny scratches, like pencil on paper, from the little drawers. When you hold your breath, they stop."),
    ('build', 'wall', "Mud drying makes a sound if you put your ear close: a fine, dry crackle, like it's thinking."),
    ('range', 'target', "Straw, and wind through straw. The arrows that missed are somewhere in the grass, listening too."),
    ('butchery', 'chamber', "The cold room ticks. Salt draws water out of meat, very quietly, and the work goes on without you."),
]
for rid, hid, line in LISTEN:
    add_missing(rid, hid, 'listen', R(line))
STAY = [
    ('gate', 'road', "You stand in the road a long time. Nobody comes. That used to be the scary part."),
    ('land', 'pond', "You sit at the edge. Water striders. A dragonfly hitches a ride on a reed. Your breathing slows to the pond's.", meter(spirit=1)),
    ('kitchen', 'stove', "You sit with your back to the warm iron. The kettle starts to talk, stops, starts again.", meter(spirit=1)),
    ('dairy', 'cooler', "You let the cold water run over your wrists until your whole body slows down."),
    ('garden', 'sky', "You lie down between the beds and watch the clouds. The beans keep growing. Nobody needs you for a minute."),
    ('orchard', 'apples', "You sit under the oldest tree. An apple falls, then another. The tree doesn't hurry and doesn't stop."),
    ('river', 'willow', "You sit in the willow shade. The river is always leaving, and it's always here."),
    ('hills', 'spring', "You sit by the spring with your hands in the cold. The hill holds still around you.", meter(spirit=1)),
    ('fire', 'benches', "You sit on the middle bench. The other two seem less empty than they did."),
    ('cellar', 'shelves', "You sit on the cellar step in the cool and the dark. Everything in here is keeping. So are you."),
    ('pantry', 'jars', "You sit among the jars. Summer, in rows, waiting for winter."),
    ('herbs', 'drawers', "You sit in the herb smell until you can't tell which jar is which. Then you can tell all of them."),
    ('build', 'wall', "You sit with your back against the wall you built. It's warm. It held the day's sun for you."),
]
for rid, hid, line, *do in STAY:
    add_missing(rid, hid, 'stay', R(line, *do))


# ================================================================ 5. your answers are remembered
cl = next(e for e in K.cfg['events'] if 'newspaper clipping from before the lights went out' in e.get('text', ''))
FLAGS = ['op_clip_cult', 'op_clip_family', 'op_clip_open']
for o, f in zip(next(d for d in cl['do'] if 'choice' in d)['choice']['options'], FLAGS):
    d = o['then'][0].setdefault('do', [])
    if {"set": f} not in d: d.append({"set": f})
K.event({"id": "op_clip_echo1", "if": ALL(F('op_clip_cult'), {"skill": "v_wren"}),
         "text": "You think of the clipping, and the word you gave it. Cult. Wren didn't call it that. Wren said they handed over a shovel. Maybe both are true. Maybe neither."})
K.event({"id": "op_clip_echo2", "if": ALL(F('op_clip_family'), {"skill": "v_wren"}),
         "text": "A family doing things differently, you told the clipping. Wren says the same thing with a shovel in their hands. You were nearer than the paper."})
K.event({"id": "op_clip_echo3", "if": ALL(F('op_clip_open'), {"skill": "v_wren"}),
         "text": "You said you'd keep reading. You have. The accounts don't agree with each other, and somehow that helps."})
# the margin invites; it doesn't tell you what you did
K.cfg['acts'][2]['margin'] = "You can stop hurrying now."
# Trevor says who he is the first time you're in the barn together
K.event({"id": "trevor_meet", "room": "barn", "if": ALL({"phase": "Early Summer"}, {"count": ["talk_trevor", "==", 0]}),
         "do": [{"inc": "talk_trevor"}, {"meter": {"spirit": 1}}, {"evo": 1}],
         "text": "Someone's in the barn: a tall man in a wide-brimmed hat, filling the trough as if he's done it a thousand times. \"Trevor,\" he says, not stopping. \"I was the first apprentice up here. I come by to check on the animals.\" Juniper already has her chin on his arm."})


# ================================================================ 6. the sun clock
SUN = ("You lift the clay lid. A tin, and in the tin a folded paper in Yoshua's tall slanted hand: "
       "<i>As the sun sets in the distance, it dances a sweet delight, gently floating away to make room for night. "
       "I watch with open eyes, mind still, heart aligned. Suddenly all is clear, the way to exist exists right here.</i> "
       "Under it, in crayon, a sun sitting on a hill, half down, smiling anyway.")
OLD = "<i>All we can experience is this moment. We can think about the past, we can worry about what might come in the future, but all we have is now, whether we think we do or not.</i> Under it, in crayon, a sun with a smile."
for h in K.room('cellar')['hotspots']:
    if h['id'] == 'sunclock_hollow':
        walk_replace(h, "You lift the clay lid. A tin, and in the tin a folded paper in Yoshua's tall slanted hand: " + OLD, SUN)
everywhere("somewhere under the house, a soft knock, like a held breath let go.",
           "somewhere under the house, down where the cellar is, a soft knock, like a lid settling.")
K.rules('land', 'sunclock_spot', 'look',
        R("The stone sits a finger behind the noon shadow now. The sun has turned for the year. Under the house, down in the cellar, something knocked.",
          i=ALL(F('sunclock_open'), NF('sunclock_done'))))
K.hint('cellar', "Out in the packed floor, something's different. A round hollow where there wasn't one.", ALL(F('sunclock_open'), NF('sunclock_done')), urgent=True)


# ================================================================ 7. kids: honest, and warm
K.hs('barn', 'buckling')['actions']['look'] = [
    {"tag": "deepen", "if": {"notFlag": "bucklingSeen"},
     "text": "Bramble's buckling, all ears and bounce, butting the fence post for fun. A farm can only keep so many bucks, and this one is being raised to feed the family this fall. On a homestead, nothing is pretend. For now, he's busy being a goat.",
     "do": [{"set": "bucklingSeen"}]},
    {"text": "Bramble's buckling, louder every week. Come fall, he'll feed the family. For now he's busy being a goat."}]
add_missing('land', 'ducks', 'listen', R("Three ducks, talking about it. The drake has the most to say and the least to add."))

# ================================================================ save
# the note on the gatepost, in the user's words: start at the end
NOTE_REPL = [("Start with the compost. The key is where the rain would go, if it ever rained enough.", "Start at the end. The beginning never was. The key is where the rain once went."),
             ("The key is where the rain would go, if it ever rained enough.", "The key is where the rain once went."),
             ("Where the rain would go, if it ever rained enough...", "Where the rain once went..."),
             ("Start with the compost. I like", "Start at the end. The beginning never was. I like"), ("feed it first. Start with the compost.", "feed it first. Start at the end. The beginning never was.")]
def _note(v):
    if isinstance(v, str):
        for a, b in NOTE_REPL: v = v.replace(a, b)
        return v
    if isinstance(v, list): return [_note(x) for x in v]
    if isinstance(v, dict): return {k: _note(x) for k, x in v.items()}
    return v
for r in K.rooms.values():
    for k in list(r): r[k] = _note(r[k])
K.items['items'] = _note(K.items['items'])
K.cfg = _note(K.cfg)
import json as _json, os as _os
_sp = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..', 'content', 'skills.json')
_sk = _json.load(open(_sp)); _sk2 = _note(_sk)
if _sk2 != _sk:
    with open(_sp, 'w') as _f: _json.dump(_sk2, _f, indent=2, ensure_ascii=False); _f.write('\n')

# one vinegar: Yoshua's last batch sits in the crock; take a jug from it, then start your own
for h in K.room('pantry')['hotspots']:
    if h['id'] == 'vinegarjug': h['if'] = {"flag": "__never"}
K.rules('pantry', 'vinegarcrock', 'look',
    R("Yoshua's last batch under a cloth, cloudy and alive, a rubbery mother floating on top. Chalked on the lid: SCRAPS + WATER + TIME = VINEGAR. A SPLASH OF THE OLD MOTHER HELPS.",
      i=ALL(NF('vinegarTaken'), NF('vinegarStarted'))))
K.rules('pantry', 'vinegarcrock', 'take',
    R("You fill a jug from Yoshua's last batch and leave the mother in the crock, for the next one.", give('vinegar'), sset('vinegarTaken'),
      i=ALL(NF('vinegarTaken'), NF('vinegarStarted'), {"notHas": "vinegar"})))
START = "You draw off a jug of Yoshua's batch and keep the mother. Then your scraps go in, water sweetened a little, a tablespoon of honey to the cup, a cloth tied over the top. Four to six weeks, stirring now and then."
for w in ('scraps', 'apples'):
    K.rules('pantry', 'vinegarcrock', 'use',
        R(START, take(w), give('vinegar'), sset('vinegarTaken', 'vinegarStarted'), mark('vinegarAt'), skill('wild_vinegar'), w=w, i=ALL(NF('vinegarTaken'), NF('vinegarStarted'))))
K.rules('pantry', 'vinegarcrock', 'take',
    R(START, take('scraps'), give('vinegar'), sset('vinegarTaken', 'vinegarStarted'), mark('vinegarAt'), skill('wild_vinegar'),
      i=ALL(NF('vinegarTaken'), NF('vinegarStarted'), {"has": "scraps"})))

K.save()
json.dump(SK, open(os.path.join(C, 'skills.json'), 'w'), indent=2, ensure_ascii=False); open(os.path.join(C, 'skills.json'), 'a').write('\n')
print('deepen: the Fold carries your year; the plug and the switch; second looks; listen and stay; voices remembered')
