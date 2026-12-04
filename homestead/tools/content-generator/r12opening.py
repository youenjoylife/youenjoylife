"""Round 12, opening: the first screen through the first night. Runs last in the chain (after r11grammar).
unstory.py puts the content back at the start of every chain run, so the in-place edits here are redone
each run; everything added is tagged 'r12opening'.

1. THE INTRO AND THE GATE'S FIRST LINE: rewritten, sharper, lonelier. Yoshua's letter loses its
   leftover best-friend line.
2. THE GATE IS A THREE-STEP OBSERVATION PUZZLE. The key is still where the rain once went (the rust
   tears, the heavy bucket, the silt). Then the padlock: it hangs on the yard side of the bars (whoever
   locked it was standing inside), its keyhole tipped up at the sky, so the rain went in there too. The
   key grates on grit. Turn the padlock keyhole-down and knock it (the bucket's own lesson, the other way
   up), and the key turns. Wrong tries say what they hit; the third points at the keyhole. Nothing at the
   gate can be lost, so it can't soft-lock.
3. AN EARLY STRANGE MOMENT (paced by S.strange): the first thing you do on the land, you glance back, and
   someone is standing at the gate with a rusty bucket, looking up at the house the way you did. Then
   nobody. (The ending sees the gate from the other side.)
4. WHAT YOU NOTICE FIRST shapes the first day: the house (a fourth chair turned to the door), the land
   (a bench worn by someone who watched the road), or the animals (a barred barn, a milking slate whose
   chalk ticks run right up to yesterday, and a goat path that opens the hills first). Each changes the
   arrival lines, the first clue and the order places open. All three meet at the stove; at first light
   the land says one line in the key you started in.
5. ROOM TEXT IS OBSERVATION: the first chapter's arrival lines and Thread notes no longer say what to do.
"""
from chainlib import *

T = 'r12opening'
K = Kit(T)
cfg = K.cfg

# ============================================================== helpers
def rules_of(rid, hid, verb):
    h = K.hs(rid, hid); a = h.setdefault('actions', {}).get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    h['actions'][verb] = a
    return a


def retext_hint(rid, old, new):
    n = 0
    for h in K.room(rid).get('hint', []):
        if isinstance(h, dict) and h.get('text') == old:
            h['text'] = new; n += 1
    assert n, (rid, old)


def retext_rules(rules, old, new):
    n = 0
    for r in rules:
        if isinstance(r, dict) and old in r.get('text', ''):
            r['text'] = r['text'].replace(old, new); n += 1
    return n


# ============================================================== 1. intro, the gate's first line, the letter
cfg['intro'] = [
    "The lights went out in the spring and stayed out. One morning the town was simply empty: bread on the bakery racks, a car door hanging open, a dog's bowl still full on a porch.",
    "Someone had stacked little cairns beside a dirt road into the foothills, one every hundred steps, as if for a person who might lose their nerve. You followed them all day. Twice you were sure you heard steps behind yours. When you stopped, they stopped.",
    "At dusk the cairns end at a gate. Past it, a homestead sits in the failing light, gray as pencil, like a drawing someone started and was called away from.",
    "It's late spring. Up here the nights still freeze, and in the fall the frost comes back for good.",
]
K.room('gate')['first'] = ("The last cairn stands at a five-bar gate, chained and padlocked. Beyond it, a barn and a sod-roofed house, "
                           "no lamp in any window. A note nailed to one post. A rusty bucket upturned on the other.")

BF = " Don't do this alone. Do it with your best friend."
BF_NEW = " You won't be as alone as it looks."
it = K.items['items']['letter']
n = retext_rules(it.get('actions', {}).get('look', []), BF, BF_NEW)
if BF in it.get('look', ''): it['look'] = it['look'].replace(BF, BF_NEW)

# ============================================================== 2. the gate: three things to notice
HAS_KEY = {"has": "key"}
LOCKED = NF('unlocked')
CLEAR = F('r12_lockClear')
UNLOCK_TEXT = ("You reach through the bars. The key slides all the way in, turns stiffly, then all at once, and the shackle springs. "
               "You unwind the chain from the yard side, three turns, the way it was wound. Whoever locked this gate locked it from inside. "
               "You leave the key in the lock. The gate swings wide with a long, dry creak.")
UNLOCK = [take('key'), sset('unlocked', 'gateOpen', 'r12_gateDone')]
GRIT = [
    R("You reach through the bars and fit the key to the padlock. It goes in a finger's width and grates to a stop. Grit. "
      "You stop before anything snaps: an old key breaks before an old lock gives.",
      {"inc": "r12_keyTries"}, i=ALL(LOCKED, NF('r12_lockClear'), {"count": ["r12_keyTries", "<", 1]})),
    R("A finger's width, and the same grating stop. Whatever is in that keyhole is packed hard, and it's been there a long time.",
      {"inc": "r12_keyTries"}, i=ALL(LOCKED, NF('r12_lockClear'), {"count": ["r12_keyTries", "<", 2]})),
    R("It grates to a stop again. You crouch and look up at the padlock: its keyhole faces straight up at the sky, rimmed with dried mud. "
      "Every rain for years has gone in there, and stayed, and dried.",
      {"inc": "r12_keyTries"}, sset('r12_lockSeen'), i=ALL(LOCKED, NF('r12_lockClear'))),
]

# the padlock, on the latch post, yard side
K.hotspot('gate', {
    "id": "r12_padlock", "name": "Padlock and Chain", "rect": [1108, 560, 100, 96], "if": LOCKED,
    "actions": {
        "look": [
            R("The padlock hangs keyhole-down now, its brass rubbed clean where you knocked it. Under it in the dirt, a small dry cone of silt.", i=CLEAR),
            R("Keyhole-down now. A few grains have trickled out of it and stopped. It's packed tight in there.", i=F('r12_lockTurned')),
            R("A brass padlock gone green, on a chain wound three times round the latch post. It hangs on the far side of the bars, the yard side: "
              "whoever snapped it shut was standing in there, not out here on the road. Its keyhole is tipped straight up at the sky, "
              "rimmed with a crust of dried mud.", sset('r12_lockSeen')),
        ],
        "take": [
            R("It's as clean as it's going to get.", i=CLEAR),
            R("You lift it on its chain and knock it against the post, once, twice, three times. Dry silt runs out of the keyhole in a thin stream, "
              "like an hourglass, and stops. You can see daylight through the keyway.", sset('r12_lockClear'), i=F('r12_lockTurned')),
            R("It won't come off the chain, but it turns on it. You turn it keyhole-down. A few grains of dry silt trickle out, and stop.",
              sset('r12_lockTurned', 'r12_lockSeen')),
        ],
        "open": [R(UNLOCK_TEXT, *UNLOCK, i=ALL(HAS_KEY, CLEAR))] + [dict(g, **{"if": ALL(HAS_KEY, g['if'])}) for g in GRIT] + [
            R("It's locked. The keyhole is crusted with dried mud anyway.", i=NF('r12_lockClear')),
            R("It's locked, and the keyhole is clear now."),
        ],
        "use": [
            R("You turn the bucket right way up and bang it on the post. A cake of old dried silt drops out of the bottom, years of rain gone to dust, "
              "and in it, rusted to the same color: an iron key.", sset('r9_silt', 'tookKey'), give('key'),
              w='bucket', i=ALL(NF('tookKey'), LOCKED)),
            R("It's as clean as it's going to get.", w='bucket', i=CLEAR),
            R("You rap the padlock with the bucket's rim, keyhole-down, once, twice, three times. Dry silt runs out of the keyhole in a thin stream, "
              "like an hourglass, and stops. You can see daylight through the keyway.", sset('r12_lockClear'), w='bucket', i=F('r12_lockTurned')),
            R("You rap the padlock with the bucket's rim. Grit shifts inside and settles deeper. Knocked from above, it only packs tighter.",
              w='bucket'),
            R(UNLOCK_TEXT, *UNLOCK, w='key', i=CLEAR),
        ] + [dict(g, **{"with": "key"}) for g in GRIT] + [R("That won't open a padlock.", w='*')],
    },
})

# the gate itself: the key won't turn until the keyhole is clear; other things in hand aren't keys
K.rules('gate', 'gate', 'open', R(UNLOCK_TEXT, *UNLOCK, i=ALL(HAS_KEY, LOCKED, CLEAR)),
        *[dict(g, **{"if": ALL(HAS_KEY, g['if'])}) for g in GRIT])
K.rules('gate', 'gate', 'use', R(UNLOCK_TEXT, *UNLOCK, w='key', i=ALL(LOCKED, CLEAR)),
        *[dict(g, **{"with": "key"}) for g in GRIT],
        R("That won't open a padlock.", i=ALL(HAS_KEY, LOCKED)))
K.rules('gate', 'gate', 'look', R("Weathered pine, five bars, an old sag. The chain is wound round the latch post and padlocked on the yard side.",
                                  i=ALL(LOCKED, NF('gateOpen'))))
# the padlock, drawn on the latch post until the gate is open
SHOWLOCK = LOCKED
K.art('gate',
      {"path": "M1150 590 q-10 14 0 28 q10 14 0 28", "stroke": "#5a5048", "width": 7, "fill": "none", "if": SHOWLOCK},
      {"path": "M1166 588 q-10 14 0 28 q10 14 0 28", "stroke": "#6a6058", "width": 7, "fill": "none", "if": SHOWLOCK},
      {"path": "M1145 622 q13 -22 26 0", "stroke": "#7a6a48", "width": 6, "fill": "none", "if": SHOWLOCK},
      {"rect": [1140, 620, 36, 30], "fill": "#8a7a40", "r": 4, "if": SHOWLOCK},
      {"circle": [1158, 624, 3.4], "fill": "#3a3020", "if": ALL(SHOWLOCK, NF('r12_lockTurned'))},
      {"circle": [1158, 646, 3.4], "fill": "#3a3020", "if": ALL(SHOWLOCK, F('r12_lockTurned'))})

# the Thread's first step: a nudge at the gate looks, it doesn't tell
th = next(q for q in cfg['quests'] if q.get('tag') == 'thread')
st0 = th['steps'][0]
st0['stallHere'] = ["Rain has run down both gateposts for years. Only one of them wept rust.",
                    "A meadowlark lands on the chain, pecks once at the padlock's upturned face, and flies off."]

# ============================================================== 3. the first strange moment: someone at the gate
K.event({"id": "r12_lookback", "room": "land", "deed": True, "strange": True,
         "if": ALL(F('unlocked'), NF('stoveLit'), NF('r12_lookback')),
         "text": "You glance back down the track. Someone is standing at the gate, a rusty bucket in one hand, looking up at the house "
                 "the way you did. You blink. The gatepost. The long shadow of the gate across the road. Nobody.",
         "do": [sset('r12_lookback')]})

# ============================================================== 4. what you notice first
FIRST = NF('r12_first')
DAY1 = NF('stoveLit')
NOBRANCH = {"not": ANY(F('r12_fHouse'), F('r12_fLand'), F('r12_fBeasts'))}
# the land on arrival offers all three, until one of them has your eye
K.hint('land', "A cob house, its chimney cold. A red barn, doors shut, something shifting inside. A pond holding the last of the light.",
       ALL(FIRST, DAY1, {"not": {"seen": "kitchen"}}), urgent=True)

# the barn, before the first dawn: shut, barred, counted
land = K.room('land')
bh = K.hs('land', 'barnhouse')
K.hotspot('land', {
    "id": "r12_barn", "name": "The Red Barn", "rect": list(bh['rect']), "if": NF('dawnDone'),
    "actions": {
        "look": [
            R("The red barn, shut and barred. Inside, the goats shift and settle. On the door the chalk slate, its ticks running on past April, "
              "the last one bright and fresh.", i=F('r12_slate')),
            R("The red barn, doors shut and barred from outside. Inside, something heavy shifts its weight, and a bell clanks once. "
              "On the door hangs a chalk slate: a tick for every milking, rows and rows of them, past the end of April, past May, the same "
              "hand all the way. The last tick is fresh. Chalk dust still sits on the ledge under it. "
              "Behind the barn, a goat path climbs the slope toward the hills, tufts of white hair snagged on the yucca.",
              sset('r12_sawBarn', 'r12_slate')),
        ],
        "open": "The bar won't lift: it's swollen into its brackets. Through the crack between the doors, warm dark, the smell of goat, and two pale faces turning toward you.",
        "take": "The bar is swollen tight into its brackets. It isn't coming out tonight.",
        "use": [R("The bar is swollen tight into its brackets. Nothing you're holding will shift it tonight.", w='*')],
    },
})
if 'r12_barn' not in land['early']: land['early'].append('r12_barn')
for e in land['exits']:
    if e['to'] == 'hills' and 'r12_barn' not in e['hidden']['by']: e['hidden']['by'].append('r12_barn')

# the house from outside
K.rules('land', 'house', 'look', R("A small cob house, the color of the hillside, under a shaggy living roof. No smoke from the chimney. "
                                   "The door is shut, but not latched.", sset('r12_sawHouse'), i=ALL(DAY1, FIRST)))

# which one had your eye: whichever comes first (no text, a flag)
K.event({"id": "r12_firstHouse", "if": ALL(FIRST, ANY({"seen": "kitchen"}, F('r12_sawHouse'))), "do": [sset('r12_first', 'r12_fHouse')]})
K.event({"id": "r12_firstLand", "if": ALL(FIRST, ANY(F('looked_land_pond'), {"skill": "read_land"}, {"skill": "firewood"}, {"has": "kindling"},
                                                       {"seen": "fire"})), "do": [sset('r12_first', 'r12_fLand')]})
K.event({"id": "r12_firstBeasts", "if": ALL(FIRST, ANY(F('r12_sawBarn'), {"seen": "hills"})), "do": [sset('r12_first', 'r12_fBeasts')]})

# the house first: a fourth chair, turned to the door
K.rules('kitchen', 'table', 'look', R("A long table scarred by years of bread and talk. Four chairs. Three are worn pale where someone sat every day. "
                                      "The fourth is new wood, never sat in, pulled out a little and turned to face the door, the way you'd leave "
                                      "a chair for someone you were expecting.", sset('r12_chair'), i=ALL(DAY1, F('r12_fHouse'))))
# the land first: a bench worn by someone who watched the road
K.rules('fire', 'benches', 'look', R("Log benches worn smooth. On the one that faces down the slope toward the road, a hollow worn pale in the wood, "
                                     "the width of someone who sat here a long time, watching the way you came up.",
                                     sset('r12_bench'), i=ALL(DAY1, F('r12_fLand'))))

# arrival lines take the color of what you noticed first (the plain ones go observational below)
K.hint('kitchen', "A cold stove. A tin matchbox on the shelf. Through the deep window, across the pond, a ring of stones.",
       ALL(DAY1, F('r12_fLand'), NF('readMatches'), {"notHas": "ember_pot"}), urgent=True)
K.hint('kitchen', "A cold stove. A tin matchbox on the shelf. Through the back wall, faintly, the goats shifting in their straw.",
       ALL(DAY1, F('r12_fBeasts'), NF('readMatches'), {"notHas": "ember_pot"}), urgent=True)
K.hint('hills', "Goat hair on the yucca all the way up. Dry grass rattles everywhere. Down at the creek bend, the wind pulls something pale "
                "off last year's brown heads and carries it off like smoke.",
       ALL(F('r12_fBeasts'), NF('fireMade'), {"notHas": "tinder_bundle"}), urgent=True)
K.hint('fire', "A ring of stones, a grooved board, a hard stick. Three benches, one worn pale.",
       ALL(F('r12_fLand'), NF('fireMade'), {"notHas": "tinder_bundle"}), urgent=True)

# first light: the land says one line in the key you started in, and everything meets at the barn
DAWN = ALL(F('dawnDone'), NF('barnAwake'), NF('r12_dawn'))
K.event({"id": "r12_dawnHouse", "room": "land", "if": ALL(DAWN, F('r12_fHouse')),
         "text": "Smoke stands straight up from your chimney into the still morning. Through the window you can see the fourth chair, still turned to the door. You leave it that way.",
         "do": [sset('r12_dawn')]})
K.event({"id": "r12_dawnLand", "room": "land", "if": ALL(DAWN, F('r12_fLand')),
         "text": "Mist lies on the pond. Across it, the ring where you made your fire, and the benches around it white with frost, all but the worn one.",
         "do": [sset('r12_dawn')]})
K.event({"id": "r12_dawnBeasts", "room": "land", "if": ALL(DAWN, F('r12_fBeasts')),
         "text": "The goats are shouting now. On the slate by the barn door, with the stub of chalk on its ledge, you add a tick of your own. It's crooked next to the others.",
         "do": [sset('r12_dawn')]})

# ============================================================== 5. observation, not instruction
retext_hint('land', "The chimney is still cold. The house is waiting for fire.", "The chimney is cold. Nothing moves on the whole slope but the grass.")
retext_hint('fire', "A ring of stones, a grooved board, a hard stick. What would catch a coal?", "A ring of stones, a grooved board, a hard stick.")
retext_hint('fire', "You have tinder. Now the hard part, with both arms.", "The board, the stick, and the dry bundle against your ribs.")
retext_hint('fire', "Fire you can carry: there's a clay pot with a wire bail.", "By the ring, a clay pot with a wire bail, its bottom black from coals.")
retext_hint('fire', "A fire you made yourself, in a ring of stones. Keep it fed, or carry embers home in the clay pot.", "A fire you made yourself, in a ring of stones.")
retext_hint('kitchen', "Embers alone sulk in a cold firebox. Out by the pond, two woodpiles: one gray and split, one still weeping sap.",
            "The firebox is bare iron and old ash. Out by the pond, two woodpiles: one gray and split, one still weeping sap.")
retext_hint('kitchen', "Embers and dry wood. The stove is waiting.", "The firebox door hangs open on cold ash.")
retext_hint('kitchen', "A cold stove. A matchbox on the shelf, empty except for a note.", "A cold stove. A tin matchbox on the shelf.")
fr = K.room('fire')
OLD = "Yoshua's note: \"The book teaches four ways to make fire. Start with the hand drill. It's the oldest, and it teaches the most.\""
if OLD in fr['first']: fr['first'] = fr['first'].replace(OLD, "Yoshua's note: \"The book teaches four ways to make fire. This is the oldest.\"")
for s in th['steps']:
    if s.get('why') == "A warm house first. Everything else can wait a night.":
        s['why'] = "Up here the cold comes through the walls after dark."
    if s.get('why') == "Their udders are full and aching. Milk is food, every single day.":
        s['why'] = "Their udders are full and aching. Somebody milked them every morning. This morning, nobody did."
    if s.get('stall') == ["The kitchen is cold enough to see your breath. The cookstove's door hangs open, waiting."]:
        s['stall'] = ["The kitchen is cold enough to see your breath. The cookstove's door hangs open on old ash."]

K.save()
print('r12opening: ok')
