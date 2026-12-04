"""Round 10, the clues: the family's trail stops handing out answers.

Runs after r9verbs (chain: ... r9verbs r10clues r10acts r10fair). In-place edits here are undone at the
start of every chain run (story.py's whole-file undo, put back by unstory.py); the rules it adds are
tagged 'r10clues'. Idempotent.

1. The Thread notes (th1..th9) and their notebook pages say what Yoshua, Aja and Amiya SAW, FEARED or
   WONDERED, never the task or the place to do it. Two are Amiya's crayon drawings (an observation, not
   a solution). The player reads the land to work out what to do.
2. The Next line (the Thread's steps) shows an observation or a question tied to the step, never a
   place-and-verb instruction. (It can be switched off in the Menu: js/ui.js b-nextline.) The friend's
   nudges, which you ask for, go riddle first, then a pointer, not the whole answer.
3. Room text that gave answers away: the dry grass ("Tinder."), the fire ring's recipe, the trough named
   in the milking text, the low door "waiting for you to stop pushing", the jar's "test your soil",
   scene hints that named the place and the method.
4. Natural verbs work too, the poetic ones stay: bumping the udder (Ask the goats, Use or Ask the stand),
   the oven hand test (Stay or Ask, besides Make and Use), priming the pump (Use the kettle; Take the tin
   cup at the sink), the ditch (Listen hears the river), the sun clock's stick (the drawing shows kindling).
   Generic lines that answered for the wrong thing (the garden's bees, the hills on Soften, the stove's
   "iron is already warming") now fit what you asked.
"""
import copy, json
from chainlib import *
from chainlib import _load, _save

K = Kit('r10clues')
cfg = K.cfg
T = 'r10clues'
skills = _load('skills.json')


# ---------- in-place text replacement across all content ----------
def _rep_in(o, old, new):
    n = 0
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str):
                if old in v: o[k] = v.replace(old, new); n += 1
            else: n += _rep_in(v, old, new)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, str):
                if old in v: o[i] = v.replace(old, new); n += 1
            else: n += _rep_in(v, old, new)
    return n


def rep(old, new, at_least=1):
    n = _rep_in(cfg, old, new) + _rep_in(K.items, old, new) + _rep_in(skills, old, new)
    for r in K.rooms.values(): n += _rep_in(r, old, new)
    assert n >= at_least, f"r10clues: text not found: {old[:70]!r}"
    return n


# ---------- 1. the notes themselves ----------
NOTES = {
    'th1': ("Under a stone in the empty feed tray, a scrap of paper. On one side, in Yoshua's quick, slanting hand: "
            "<b>JUNE 9. LEFT THE PAIL ON THE STEP THROUGH THE MORNING CHORES. BY NOON IT SMELLED SHARP. BY SUPPER, CLABBER.</b> "
            "On the back, in crayon: a pail under a huge yellow sun, green stink lines rising off it, and a goat holding her nose.",
            "In Yoshua's quick, slanting hand, and Amiya's crayon on the back.",
            "1. By noon the milk smelled sharp.",
            ["Under a stone in the empty feed tray, a scrap of paper.",
             "\"JUNE 9. LEFT THE PAIL ON THE STEP THROUGH THE MORNING CHORES. BY NOON IT SMELLED SHARP. BY SUPPER, CLABBER.\"",
             "On the back, in crayon: a pail under a huge yellow sun, green stink lines rising off it, and a goat holding her nose."]),
    'th2': ("Folded into a jar lid on the cooler's ledge, a note, in Aja's round, looping hand: "
            "<b>THE GOATS WASTE HALF THEIR HAY. THE HENS SCRATCH THE REST INTO THE MUD. AMIYA ASKED WHERE IT ALL GOES WHEN IT ROTS. "
            "I SAID: INTO EVERYTHING ELSE. SHE ASKED WHERE THAT IS.</b>",
            "In Aja's round, looping hand.",
            "2. Where does it all go, when it rots?",
            ["Folded into a jar lid on the cooler's ledge, a note.",
             "\"THE GOATS WASTE HALF THEIR HAY. THE HENS SCRATCH THE REST INTO THE MUD. AMIYA ASKED WHERE IT ALL GOES WHEN IT ROTS. I SAID: INTO EVERYTHING ELSE. SHE ASKED WHERE THAT IS.\""]),
    'th3': ("In the split handle of the old fork, a note, in Yoshua's quick, slanting hand: "
            "<b>IT'LL COOK NOW. I LOST THE CELLAR KEY THE SPRING AMIYA WAS FOUR. TWO SUMMERS LATER IT CAME BACK UP IN A FORKFUL OF BLACK DIRT, "
            "CLEAN AS A SPOON. NOTHING IS LOST HERE. IT'S JUST BEING FINISHED.</b>",
            "In Yoshua's quick, slanting hand.",
            "3. Nothing is lost here. It's just being finished.",
            ["In the split handle of the old fork, a note.",
             "\"IT'LL COOK NOW. I LOST THE CELLAR KEY THE SPRING AMIYA WAS FOUR. TWO SUMMERS LATER IT CAME BACK UP IN A FORKFUL OF BLACK DIRT, CLEAN AS A SPOON. NOTHING IS LOST HERE. IT'S JUST BEING FINISHED.\""]),
    'th4': ("On the underside of the trapdoor, where only someone coming down would see it, a note, in Aja's round, looping hand: "
            "<b>THE CELLAR IS A PROMISE. BUT EVERY SPRING THE BEDS GO GRAY AND TIRED, LIKE DOUGH THAT FORGOT TO RISE. "
            "AMIYA PUT HER EAR TO ONE AND SAID IT WAS GROWLING.</b>",
            "In Aja's round, looping hand.",
            "4. Amiya says the beds are growling.",
            ["On the underside of the trapdoor, where only someone coming down would see it, a note.",
             "\"THE CELLAR IS A PROMISE. BUT EVERY SPRING THE BEDS GO GRAY AND TIRED, LIKE DOUGH THAT FORGOT TO RISE. AMIYA PUT HER EAR TO ONE AND SAID IT WAS GROWLING.\""]),
    'th5': ("Over the seed shelf, a crayon drawing: the garden at the top of the page, and a blue line running from it down and down, "
            "off the bottom edge. Where the blue goes wide and wiggly, a big gray fish, and a tall someone with no face, waving. "
            "Under it, in Amiya's careful crayon capitals: <b>WHERE DOES THE DITCH GO ALL DAY? SOMEBODY IS DOWN THERE.</b>",
            "In Amiya's careful crayon capitals.",
            "5. Where does the ditch go all day?",
            ["Over the seed shelf, a crayon drawing: the garden at the top of the page, and a blue line running from it down and down, off the bottom edge. Where the blue goes wide and wiggly, a big gray fish, and a tall someone with no face, waving.",
             "\"WHERE DOES THE DITCH GO ALL DAY? SOMEBODY IS DOWN THERE.\""]),
    'th6': ("Under a flat stone at the water's edge, a jar with a note, in Aja's round, looping hand: "
            "<b>OUR FIRST AUGUST WE PICKED THE OLD TREES BARE, EVERY LAST ONE. THAT WINTER THE WAXWINGS NEVER CAME, AND IN MARCH "
            "THERE WERE CLAW MARKS ON THE CELLAR DOOR. AMIYA SAID THE TREES WERE SAD. I'M NOT SURE SHE WAS WRONG.</b>",
            "In Aja's round, looping hand.",
            "6. The winter the waxwings didn't come.",
            ["Under a flat stone at the water's edge, a jar with a note.",
             "\"OUR FIRST AUGUST WE PICKED THE OLD TREES BARE, EVERY LAST ONE. THAT WINTER THE WAXWINGS NEVER CAME, AND IN MARCH THERE WERE CLAW MARKS ON THE CELLAR DOOR. AMIYA SAID THE TREES WERE SAD. I'M NOT SURE SHE WAS WRONG.\""]),
    'th7': ("Under the cheesecloth on the drying screen, a note, in Yoshua's quick, slanting hand: "
            "<b>THE LAST WEEK OF SUMMER, SOMETHING PALE STOOD AT THE FAR END OF THE NORTH FIELD. I HAD AN ARROW ON THE STRING "
            "BEFORE I'D EVEN SEEN IT PROPERLY. IT WAITED, VERY PATIENT, UNTIL I WAS ASHAMED OF THAT.</b>",
            "In Yoshua's quick, slanting hand.",
            "7. Something pale, and an arrow on the string.",
            ["Under the cheesecloth on the drying screen, a note.",
             "\"THE LAST WEEK OF SUMMER, SOMETHING PALE STOOD AT THE FAR END OF THE NORTH FIELD. I HAD AN ARROW ON THE STRING BEFORE I'D EVEN SEEN IT PROPERLY. IT WAITED, VERY PATIENT, UNTIL I WAS ASHAMED OF THAT.\""]),
    'th8': ("Where the pale one stood, carved small in the backstop post, in Yoshua's quick, slanting hand: "
            "<b>OUR FIRST WALL CRACKED IN ITS FIRST FROST, TOP TO BOTTOM. I BUILT IT FROM WHATEVER WAS UNDER MY BOOTS AND NEVER "
            "ASKED THE EARTH WHAT IT WAS MADE OF. AJA SAYS EARTH WILL TELL YOU, IF YOU LET IT SETTLE.</b>",
            "In Yoshua's quick, slanting hand.",
            "8. The wall that cracked in its first frost.",
            ["Where the pale one stood, carved small in the backstop post.",
             "\"OUR FIRST WALL CRACKED IN ITS FIRST FROST, TOP TO BOTTOM. I BUILT IT FROM WHATEVER WAS UNDER MY BOOTS AND NEVER ASKED THE EARTH WHAT IT WAS MADE OF. AJA SAYS EARTH WILL TELL YOU, IF YOU LET IT SETTLE.\""]),
    'th9': ("Scratched inside the jar's lid with a nail, in Aja's round, looping hand: "
            "<b>YOU'RE LEARNING THE YEAR. AMIYA WON'T GO PAST THE BINS ANYMORE. SHE SAYS SOMETHING SITS BACK THERE IN THE DARK, "
            "VERY STILL. YOSHUA TOOK A LIGHT DOWN TO SHOW HER THERE WAS NOTHING. HE CAME BACK UP QUIET.</b>",
            "In Aja's round, looping hand.",
            "9. Something sits very still, past the bins.",
            ["Scratched inside the jar's lid with a nail.",
             "\"YOU'RE LEARNING THE YEAR. AMIYA WON'T GO PAST THE BINS ANYMORE. SHE SAYS SOMETHING SITS BACK THERE IN THE DARK, VERY STILL. YOSHUA TOOK A LIGHT DOWN TO SHOW HER THERE WAS NOTHING. HE CAME BACK UP QUIET.\""]),
}
for ev in cfg['events']:
    if ev.get('id') in NOTES and ev.get('tag') == 'thread':
        ev['text'] = '<span class="found">✦</span> ' + NOTES[ev['id']][0]
for k, (_, hand, title, text) in NOTES.items():
    sk = skills[k]
    sk['title'] = title; sk['text'] = text
    sk['hand'] = hand + (' A draft awaiting the family\'s own words.' if 'draft' in sk.get('hand', '') else '')
assert all(any(e.get('id') == k and e['text'].endswith(v[0]) for e in cfg['events']) for k, v in NOTES.items())

# ---------- 2. the Next line: what they saw, never where and how ----------
thread = next(q for q in cfg['quests'] if q.get('tag') == 'thread')
WAITS = iter([  # the 'waiting' steps, in order: a small thing out of place where you just worked (distinct titles)
    "The old fork leans just so, as if someone set it down mid-thought.",
    "A brass key tagged CELLAR, warm from your pocket.",
    "The beds are fed. Something on the seed shelf wasn't there this morning.",
    "At the water's edge, one flat stone sits too neatly.",
    "The cheesecloth on the drying screen is weighted down at one corner.",
    "Where the pale one stood, the backstop post has fresh marks.",
    "The jar's lid has scratches on the inside.",
])
WHY_WAIT = "They always left the next note where you'd just been working."
STEPS = {  # old step text (start) -> new fields
    "Open the gate.": {"t": "The gate is chained. Someone left a note on the post.",
                       "why": "The family's letter said the land would feed you, if you fed it first."},
    "The house is cold.": {"t": "The house is cold enough to see your breath.", "why": "The nights still freeze up here."},
    "Make fire the old way": {"t": "No matches anywhere. Someone here kept a fire for years without one.",
                              "why": "Fire is warmth, cooking and light, and the whole year needs it."},
    "Carry the fire home": {"t": "A fire out under the sky, and a cold stove in the house.",
                            "why": "A warm house first. Everything else can wait a night."},
    "The goats are calling.": {"t": "The goats are calling from the barn, udders tight.",
                               "why": "Their udders are full and aching. Milk is food, every single day."},
    "\"Warm milk, cold water.": {"t": "\"By noon the milk smelled sharp. By supper, clabber.\"",
                                 "why": "Milk keeps its sweetness only as long as it keeps its cool.",
                                 "nudge": ["\"Where on this land does water stay cold in July?\"",
                                           "\"Somewhere near the goats, you can hear water running. Follow the cold.\""]},
    "\"What the goats don't eat": {"t": "\"Amiya asked where the old hay goes, when it rots.\"",
                                   "why": "Nothing on this land is thrown away. Not even the rot.",
                                   "nudge": ["\"Feed the land first. What does land eat?\"",
                                             "\"Somewhere uphill of the garden, the air smells like a forest floor. Look at the old piles there.\""]},
    "\"Dig in the old finished heap.": {"t": "\"The key came back up in a forkful of black dirt, clean as a spoon.\"",
                                         "why": "Nothing is lost here. It's just being finished.",
                                         "nudge": ["\"Something of theirs, waiting inside something finished.\"",
                                                   "\"Which pile in the yard is the oldest and darkest? Bring something to carry it in.\""]},
    "\"The beds come first.": {"t": "\"Every spring the beds go gray and tired. Amiya swore one was growling.\"",
                               "why": "What goes in the ground now is what fills the cellar by First Frost.",
                               "nudge": ["\"Hungry beds. What have you got that's dark and crumbly?\"",
                                         "\"What did the yard give you, besides a key?\""]},
    "\"Follow the water down.": {"t": "\"Where does the ditch go all day? Somebody is down there.\"",
                                 "why": "What does water know about going downhill?",
                                 "nudge": ["\"All that ditch water is going somewhere. Does it know the way better than you?\"",
                                           "\"Sit by the ditch a while, and listen past it. Watch what it carries off.\""]},
    "\"Fruit is coming on the old trees.": {"t": "\"The winter we picked the old trees bare, the waxwings never came.\"",
                                            "why": "Who else is the fruit for?",
                                            "nudge": ["\"Who else is watching that fruit ripen?\"",
                                                      "\"Watch the old trees at dusk. Then take what you'll keep, and no more.\""]},
    "Sit up all night by the fire": {"t": "\"The year turns at night. We always sat up to watch it go.\"",
                                     "why": "Where would you sit, to watch a whole night go by?",
                                     "nudge": ["\"Where did they sit, nights? The benches are worn smooth.\"",
                                               "\"A fire, after dark, and nowhere else to be until the sky grays.\""]},
    "Lay the winter fire": {"t": "The first freeze will come at night, when your hands are too cold to fumble.",
                            "why": "What would you want ready, waiting, in the dark?",
                            "nudge": ["\"What would you want ready, the first night it freezes?\"",
                                      "\"The same three things your first fire needed, laid ahead of time where the house needs it.\""]},
    "\"Something pale comes to the north field": {"t": "\"I had an arrow on the string before I'd even seen it properly.\"",
                                                  "why": "What do you see when you stop aiming? (Until summer's end, the year is yours: the river, the garden, whatever calls.)"},
    "\"The cold comes whether": {"t": "\"Our first wall cracked in its first frost, top to bottom.\"",
                                 "why": "He never asked the earth what it was made of.",
                                 "nudge": ["\"Cold is coming. What keeps it out, and what is a wall made of?\"",
                                           "\"There's a jar on a post where they built. Empty, but for a ring of old mud.\""]},
    "\"When you're ready, light the lantern": {"t": "\"Amiya won't go past the bins. Something sits back there, very still.\"",
                                               "why": "Yoshua took a light down to show her. He came back up quiet.",
                                               "nudge": ["\"Where the light doesn't go.\"",
                                                         "\"Past the bins, at the back. What did Yoshua take down with him?\""]},
    "Go through the low door": {"t": "The low door stands open. Warm light, and a smell of bread and earth.", "why": "It was never shut."},
    "Sit on the worn floor": {"t": "Under the hill, the floor is worn smooth in one place.",
                              "why": "Not by walking. Everyone who came before you was here a long time.",
                              "nudge": ["\"Under the hill, the floor is worn smooth in one place.\"",
                                        "\"What wears a floor smooth like that? Not feet.\""]},
    "Wait for the first frost.": {"t": "The air smells of a frost that hasn't come yet.",
                                  "why": "The fire is laid. You've sat where they sat. Let the days go by; go where you like; listen to things."},
    "Up on the hill, the light is waiting.": {"t": "On the hill, at night, a light that isn't fire.",
                                              "why": "Whatever they found, they found it there."},
}
used = set()
for st in thread['steps']:
    if st['t'].startswith('Something of theirs is waiting'):
        st.update({"t": next(WAITS), "why": WHY_WAIT}); continue
    for old, new in STEPS.items():
        if st['t'].startswith(old):
            st.update(new); used.add(old); break
assert used == set(STEPS), set(STEPS) - used
assert next(WAITS, None) is None
assert len({st['t'] for st in thread['steps']}) == len(thread['steps'])
rep("The note said: start with the compost.", "The note asked where it all goes, when it rots.")
# the journal's checklists name the goal, not the method
for q in cfg['quests']:
    for st in q.get('steps', []):
        if st.get('t') == 'Spread finished compost on the beds': st['t'] = 'Feed the hungry beds'
        if st.get('t') == 'Make a tinder bundle that will catch a coal': st['t'] = 'Find something a coal would catch in'

# ---------- 3. room text that handed out answers ----------
REP = [
    # the tinder: the grass says what it is, not what it's for; the ring isn't a recipe card
    ("Bleached, bone-dry grass and shreddy bark from a dead juniper. Tinder.",
     "Bleached, bone-dry grass and shreddy bark from a dead juniper. It would crackle in your fist like paper."),
    ("Cold ash. A fire needs the hand drill for a coal, a tinder bundle to catch it, kindling to feed it. Then Make, on the ring.",
     "Cold ash in a ring of blackened stones. Someone kept fire here for years without a match. The ash is fine as flour, and at the edge, half burned, a twist of something that went up fast and bright."),
    # the milk: the cold is found, not named
    ("You strain it through cloth, for the cold trough in the dairy.", "You strain it through cloth. The pail is warm against your leg."),
    ("Clabber now, not cheese milk. The cold trough in the dairy, next time, straight after milking.",
     "Clabber now, not cheese milk. It wanted cold, and it wanted it fast."),
    ("Warm milk thickens fast. Behind the milking stand, a door to the dairy, where spring water runs through a stone trough.",
     "Warm milk, in a warm barn. Somewhere behind the stand, water is running."),
    ("The spring box is the source, but it's a long walk from the barn, and the milk warms in the pail while you stand here. The same spring runs down to the dairy, behind the milking stand: a stone trough, cold all year.",
     "The spring is cold enough to ache your wrist, but it's a long walk from the barn, and the milk warms in the pail while you stand here. All this cold water runs off downhill somewhere."),
    # the cellar key, the compost
    ("Empty bays, dry leaves, straw, scraps. The note said start here. A pile wants the right mix of brown and green.",
     "Empty bays, dry leaves, straw, scraps. In the far bay, the ghost of an old pile, banded pale and dark."),
    # the stove's wood
    ("Embers won't catch a cold firebox alone. It wants dry split wood, from the seasoned woodpile by the pond.",
     "Embers alone sulk in a cold firebox. Out by the pond, two woodpiles: one gray and split, one still weeping sap."),
    # the ditch
    ("Water knows the way down. Follow the ditch, and listen.", "The ditch runs downhill all day, toward the willows, and never comes back."),
    # the river, the seedlings, the build, the light
    ("Mud at the edge, printed all over. Crouch by the tracks long enough and you'll meet one.",
     "Mud at the edge, printed all over. Last night's visitors came one at a time, and took their time."),
    ("Pale, leggy seedlings lean at the cold frame's glass. Plants raised indoors must be toughened before they go out.",
     "Pale, leggy seedlings lean at the cold frame's glass, soft as wet paper. They've never felt wind."),
    ("A half-built wall, a glass jar on a post. Before you build with earth, know what's in it. The clay bank is in the hills.",
     "A half-built wall, cracked top to bottom. A glass jar on a post, a ring of old mud dried in its bottom."),
    ("A glass jar on a post. Yoshua's note: TEST YOUR SOIL BEFORE YOU BUILD WITH IT.",
     "A glass jar on a post, empty but for a ring of dried mud at the bottom. Scratched into the post beside it: three lines, one over another. Thick, thin, thick."),
    ("In the middle, the light. Stay with it, when you're ready, and choose.", "In the middle, the light, as patient as you are."),
    # the low door doesn't say which verb it wants
    ("The wood is warm under your hand, and it isn't waiting for a push. It's waiting for you to stop pushing.",
     "The wood is warm under your hand, warm as something asleep."),
    ("Then a pause, like someone on the other side holding a door for you. You don't have to do anything. That's the whole trick.",
     "Then a pause, like someone on the other side, listening back."),
    # generic lines that answered for the wrong thing
    ("You ask, and listen. The bees go on working, which is their answer.",
     "You ask {the}, and listen. Around you the bees go on working. Whatever {the} has to say, it isn't saying it yet."),
    ("You stop seeing the hills as far. They're close. They're right here, under you.",
     "You stop seeing {the} as something far off, out there. It's close. It's right here, with you."),
]
for old, new in REP: rep(old, new)

# the stove that won't draw: letting go doesn't warm it, and the flue says why
K.rules('kitchen', 'stove', 'release',
        R("You let go of needing it warm right now. Smoke curls out around the lids and hangs under the ceiling. High up the pipe, something small shifts, and goes still.",
          i=ALL(F('smoke_back'), NF('smoke_fixed'))))

# ---------- 4. the natural verb works too ----------
# bumping the udder: Ask the goats, or Use / Ask the stand, once you've watched the buckling
goats = K.hs('barn', 'goats')['actions']
bump = copy.deepcopy(next(r for r in goats['take'] if r.get('do') == [{"set": "r9_letdown"}]))
sidestep = copy.deepcopy(next(r for r in goats['take'] if r.get('text', '').startswith('Juniper sidesteps your hand')))
for r in (bump, sidestep): r.pop('tag', None)
K.rules('barn', 'goats', 'ask', bump, sidestep)
K.rules('barn', 'stanchion', 'ask', bump, sidestep)
K.rules('barn', 'stanchion', 'use', bump)  # empty hands; the pail still milks
K.rules('barn', 'goats', 'soften', bump)

# the oven: your hand tells you, whichever way you put it there
oven = K.hs('kitchen', 'oven')['actions']
hand = [copy.deepcopy(r) for r in oven['make'] if r.get('if') and 'ovenHot' in json.dumps(r['if'])]
assert len(hand) == 3
for r in hand: r.pop('tag', None)
K.rules('kitchen', 'oven', 'stay', *hand)
K.rules('kitchen', 'oven', 'ask', *hand)

# priming the pump: the kettle, or the tin cup that someone always kept full
PRIME = "You carry the kettle to the sink, pour a little down the top of the pitcher pump and work the handle. Gurgle, cough, then a cold, steady gush. The kettle goes back on the stove."
COUGH = "You carry the kettle to the sink and pour a little down the top of the pitcher pump. Gurgle, cough, a gasp of water... and it sinks away with a sigh. Something down there isn't holding. The kettle goes back on the stove."
K.rules('kitchen', 'kettle', 'use',
        R(PRIME, sset('pumpPrimed'), skill('pump'), i=ALL(NF('pumpPrimed'), F('pump_fixed'), {"notHas": "milk"}, {"notHas": "cold_milk"})),
        R(COUGH, sset('pump_coughed'), i=ALL(NF('pumpPrimed'), NF('pump_fixed'), ANY(F('pump_coughed'), F('pump_open')), {"notHas": "milk"}, {"notHas": "cold_milk"})))
K.rules('kitchen', 'sink', 'take',
        R("You take the tin cup off its nail, fill it from the kettle, and pour it down the top of the pump. Work the handle: gurgle, cough, then a cold, steady gush. You fill the cup again and hang it back, full, the way someone always kept it.",
          sset('pumpPrimed'), skill('pump'), i=ALL(NF('pumpPrimed'), F('pump_fixed'))),
        R("You take the tin cup off its nail, fill it from the kettle, and pour it down the top. Gurgle, cough, a gasp of water... and it sinks away with a sigh. Something down there isn't holding.",
          sset('pump_coughed'), i=NF('pumpPrimed')),
        R("You take the tin cup down, drink, and hang it back on its nail, full."))
K.rules('kitchen', 'sink', 'use',
        R("Air. The leather grips the iron now, you can feel it, but there's nothing in the pipe for it to hold. On its nail, the tin cup is bone dry.",
          i=ALL(NF('pumpPrimed'), F('pump_fixed'))))

# the ditch: Listen hears where it goes (the river is found by following it, not by being told)
RIVERQ = ALL(ANY(F('th5'), {"phase": "High Summer"}), NF('r9_followed'), {"not": {"seen": "river"}})
LISTEN_DITCH = R("Under the ditch's small talk, far off downhill past the willows, a bigger water: a hush that never stops for breath. The ditch is on its way to it.", i=RIVERQ)
K.rules('land', 'ditchbank', 'listen', LISTEN_DITCH)
K.rules('land', 'headgate', 'listen', LISTEN_DITCH)

# the sun clock: her drawing shows what kind of stick
STICK = R("You leave the drawing where she put it, under its pebble. The stick in it is thin and straight and split small, like the ones in a kindling box.",
          i=ALL({"pz": "sunclock"}, NF('sunclock_stick')))
K.rules('land', 'sunclock_spot', 'take', STICK)
K.rules('land', 'sunclock_spot', 'ask', STICK)

K.save()
_save('skills.json', skills)
print('r10clues: ok')
