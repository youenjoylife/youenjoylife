"""Puzzle chains G: the silent bell, the sour crock, the sun clock, the apple press, the echo.

Same pattern as the other chains: the tempting quick way gives a consequence and a clue,
the right way is done with hands, places and things you find, and there's always a second
way so nothing dead-ends. The lines in Yoshua's voice are his own words from the books:
  bell      Conversations With Your Best Friend, p.76 (the sunset poem)
  sourcrock Fermenting With Your Best Friend, the sauerkraut recipe and its notes
  sunclock  Conversations With Your Best Friend, p.190
  press     Conversations With Your Best Friend, p.83
  echowell  Conversations With Your Best Friend, p.111 and p.107
Safe to re-run. Run after chains_f.py.
"""
from chainlib import *
K = Kit('chains_g')


# ---- 13. The silent bell: the clapper's gone; find the old one or carve one; ring at dusk ----
BELL_OPEN = ALL(PZ('bell'), NF('bell_hung'))
BELL_WAIT = ALL(F('bell_hung'), NF('bell_done'))
K.puzzle(id='bell', order=13, title='The Silent Bell', line='The barn bell swings, and says nothing.',
         opens=ALL({"seen": "barn"}, {"phase": "Early Summer"}), done=F('bell_done'), where='barn',
         waiting=ALL(BELL_WAIT, {"notElapsed": ["bell_at", 1]}),
         cues=[{"if": ALL(BELL_WAIT, {"elapsed": ["bell_at", 1]}), "text": "Dusk. The goats are still out on the hill."}],
         nudge=['"A bell is only a cup until something hits it. What fell?"',
                '"Feel through the straw under the bell for the old clapper, or carve one from dry wood at the kitchen knives. Hang it. Ring at dusk."'],
         hints={'barn': 'The bell hangs still. Under it, the straw is trampled flat.', 'kitchen': 'The knives are sharp enough to carve with.'},
         steps=[{"t": "What's missing", "done": ANY(F('bell_empty'), F('bell_hung'))},
                {"t": "A clapper", "done": ANY({"hasAny": ["bell_clapper", "bell_oldclapper"]}, F('bell_hung'))},
                {"t": "Hang it", "done": F('bell_hung')},
                {"t": "Ring at dusk", "show": F('bell_hung'), "done": F('bell_done')}])
K.item('bell_oldclapper', {"name": "Old Iron Clapper", "look": "A tongue of iron with a knob at the end. The loop at the top rusted through, and you bent it closed again.",
  "glyph": {"shape": "bulb", "color": "#5a5048", "color2": "#3a322c"}})
K.item('bell_clapper', {"name": "Carved Clapper", "look": "A stem of dry wood with a knob the size of a goose egg, a hole bored through the top. It knocks on things like a knuckle.",
  "glyph": {"shape": "bulb", "color": "#c8a070", "color2": "#8a6a40"}})
HANG = "You reach up and hook it through the loop inside the bell. It hangs straight. You give the rope the smallest pull: a note, clear, out over the yard. The goats are out on the far hill. It isn't time yet."
K.rules('barn', 'bell', 'use',
  R("As the sun sets in the distance, it dances a sweet delight, gently floating away to make room for night. You ring. One note, then another, out over the pasture. On the hill, two shapes lift their heads, and come, and keep coming, all the way to the door. You watch with open eyes, mind still, heart aligned.",
    sset('bell_done'), evo(1), meter(spirit=1), ripple('You hung a new clapper in the barn bell and rang the goats home at dusk.', 'bell'),
    i=ALL(BELL_WAIT, {"elapsed": ["bell_at", 1]})),
  R("A good clear note. On the far hill the goats lift their heads, and go back to eating. It's the middle of the day. A bell means come home when the day is done.", i=BELL_WAIT),
  R("You pull the rope. The bell swings, and says nothing. You look up into it: an empty loop of iron where the clapper hung.", sset('bell_empty'), focus('bell'), i=BELL_OPEN),
  R(HANG, take('bell_clapper'), sset('bell_hung'), mark('bell_at'), focus('bell'), i=BELL_OPEN, w='bell_clapper'),
  R(HANG, take('bell_oldclapper'), sset('bell_hung'), mark('bell_at'), focus('bell'), i=BELL_OPEN, w='bell_oldclapper'),
  R("A crayon would draw on the bell, not ring it. Too light. A clapper wants weight at the bottom.", i=BELL_OPEN, w='crow_crayon'),
  R("It brushes the inside of the bell without a sound. Pretty, and silent.", i=BELL_OPEN, w='feather'),
  R("It hangs from the loop and clinks. A key's sound, small and tinny. Not a bell's. Too light.", i=BELL_OPEN, w='key'),
  R("Heavy enough, but nothing to hang it by, and it would crack the brass. A clapper has a loop at the top and a knob at the bottom.", i=BELL_OPEN, w='stone'),
  R("A twig ticks against the brass. Too thin. Something thicker, shaped, with a knob on the end.", i=BELL_OPEN, w='kindling'),
  R("The right stuff, the wrong shape. It needs carving: a stem, a knob, a hole for the loop. Something sharp, in the kitchen.", i=BELL_OPEN, w='dry_wood'),
  R("It won't hang there. A clapper wants a loop at the top and weight at the bottom.", i=BELL_OPEN, w='*'))
K.rules('barn', 'bell', 'look',
  R("Your clapper hangs in the bell, waiting for the end of the day.", i=BELL_WAIT),
  R("Up inside the bell, an empty loop of iron, rusted through where the clapper hung. You think of the crows' gifts: a button, a twig key, a bead. Bright, small, and no use here. A clapper wants weight.",
    sset('bell_empty'), focus('bell'), i=ALL(BELL_OPEN, {"count": ["crow_gifts", ">=", 1]})),
  R("Up inside the bell, an empty loop of iron, rusted through where the clapper hung. Whatever hung there fell.", sset('bell_empty'), focus('bell'), i=BELL_OPEN))
K.rules('barn', 'bedding', 'look',
  R("Under the bell the straw is trampled flat. Something heavy could be lost in there.", i=ALL(BELL_OPEN, NF('bell_found'))))
K.rules('barn', 'bedding', 'take',
  R("You feel through the straw under the bell. Cold, a lost egg, more straw. Then iron: the old clapper, its loop rusted through. You bend the stub of the loop closed. It'll hang.",
    give('bell_oldclapper'), sset('bell_found'), i=ALL(BELL_OPEN, NF('bell_found'))))


# ---- 33. The sour crock: a leaf floated, the top went slick; scoop it, then a clean weight ----
SC_OPEN = ALL(PZ('sourcrock'), NF('sourcrock_weighted'))
SC_WAIT = ALL(F('sourcrock_weighted'), NF('sourcrock_done'))
K.puzzle(id='sourcrock', order=33, title='The Sour Crock', line='A sour, wrong smell from the kraut crock.',
         opens=ALL(F('st_kraut'), {"elapsed": ["kraut_at", 3]}), done=F('sourcrock_done'), where='cellar',
         waiting=ALL(SC_WAIT, {"notElapsed": ["sourcrock_at", 1]}),
         cues=[{"if": ALL(SC_WAIT, {"elapsed": ["sourcrock_at", 1]}), "text": "Down in the cellar, the kraut crock has been bubbling under its new weight."}],
         nudge=['"What floats, spoils. And what holds it under has to be clean."',
                '"Scoop off the slick top. Then a clean weight: a river stone boiled in your clay pot on the stove, or a clean jar of water from the old jars."'],
         hints={'cellar': 'A sour, wrong smell from the kraut crock.', 'river': 'River stones, flat and heavy.', 'kitchen': 'A stove to boil something clean.'},
         steps=[{"t": "Scoop the slick top", "done": ANY(F('sourcrock_scooped'), F('sourcrock_done'))},
                {"t": "A clean weight", "done": ANY(F('sourcrock_weighted'), F('sourcrock_done'))},
                {"t": "Let it sour", "show": F('sourcrock_weighted'), "done": F('sourcrock_done')}])
K.item('sourcrock_rawstone', {"name": "Flat River Stone", "look": "Flat, palm-sized, heavy for its size. Slick with river, and gritty in the pits.",
  "glyph": {"shape": "potato", "color": "#8a8a84", "color2": "#5a5a56"}})
K.item('sourcrock_stone', {"name": "Boiled Stone", "look": "Flat and heavy, boiled clean. Still a little warm. Nothing on it to rust.",
  "glyph": {"shape": "potato", "color": "#c0c0b8", "color2": "#8a8a84"}})
WEIGHT = " The brine rises up over everything. Just whatever you do, keep all the cabbage submerged."
K.rules('cellar', 'krautcrock', 'look',
  R("Sour and alive under the brine, nothing above it but the weight. You taste a little of the juice. Tang. There is no right way to kraut. This one is yours.",
    sset('sourcrock_done'), meter(food=1), evo(1), ripple('Your kraut went slick on top. You scooped it and weighed it down clean.', 'kraut'),
    i=ALL(SC_WAIT, {"elapsed": ["sourcrock_at", 1]})),
  R("Under its clean weight, the brine just over the top. Leave it be a day.", i=SC_WAIT),
  R("Scooped back to where it's fresh. Now it needs holding under, flat and clean.", i=ALL(SC_OPEN, F('sourcrock_scooped'))),
  R("A sour, wrong smell. The jar of water has slid off to one side, and a fold of outer leaf has floated up past it into the air. Around it the top has gone slick and slimy. Below, it looks wet and fine. The top has to come off.",
    focus('sourcrock'), i=SC_OPEN))
K.rules('cellar', 'krautcrock', 'take',  # 'take' the slick top off (make belongs to chains_b)
  R("You scoop the slimy top and the floating leaf into the compost pail, down to where it's fresh below. Sometimes you can save a ferment that way. It all depends. Your nose knows, and your nose says the rest is fine. Now it needs holding under.",
    sset('sourcrock_scooped'), focus('sourcrock'), i=ALL(SC_OPEN, NF('sourcrock_scooped'))),
  R("Scooped already. It needs a weight now, flat and clean.", i=ALL(SC_OPEN, F('sourcrock_scooped'))))
K.rules('cellar', 'krautcrock', 'use',
  R("Not on top of that. Scoop off the slick part first.", i=ALL(SC_OPEN, NF('sourcrock_scooped')), w='*'),
  R("You lay a fresh leaf flat over the top and set the boiled stone on it. It sits flat, and heavy, and clean." + WEIGHT,
    take('sourcrock_stone'), sset('sourcrock_weighted'), mark('sourcrock_at'), i=ALL(SC_OPEN, F('sourcrock_scooped')), w='sourcrock_stone'),
  R("A fresh leaf over the top, and the clean jar of water on it, in the middle this time." + WEIGHT,
    take('kraut_jar'), sset('sourcrock_weighted'), mark('sourcrock_at'), i=ALL(SC_OPEN, F('sourcrock_scooped')), w='kraut_jar'),
  R("Straight from the river? Slick, gritty, alive with who knows what. Clean it first. Glass gets boiled; so can a stone.", i=SC_OPEN, w='sourcrock_rawstone'),
  R("Not that one. That stone is spoken for. The river has plenty.", i=SC_OPEN, w='stone'),
  R("Something heavy, flat and clean, that won't rust. A stone boiled clean, or a jar of water.", i=SC_OPEN, w='*'))
K.rules('river', 'stones', 'take',
  R("You pick a flat one, palm-sized, heavy for its size. Slick with river. You keep it this time.",
    give('sourcrock_rawstone'), i=ALL(SC_OPEN, {"notHas": ["sourcrock_rawstone", "sourcrock_stone"]})))
K.rules('kitchen', 'stove', 'use',
  R("The stove's cold. Light it first.", i=ALL(SC_OPEN, NF('stoveLit')), w='sourcrock_rawstone'),
  R("Boil it in what? The kettle's mouth is too narrow and the skillet's too shallow. Something deep, that's yours. Or skip the stone: a clean glass jar of water does the same work.",
    i=ALL(SC_OPEN, {"notHas": "claypot_fired"}), w='sourcrock_rawstone'),
  R("You set the stone in your own clay pot, fill it from the pitcher, and put it on the stove. It comes to a rolling boil, the stone knocking against the clay. A pot from the hill, cleaning a stone from the river.",
    swap('sourcrock_rawstone', 'sourcrock_stone'), clock(0.25), i=SC_OPEN, w='sourcrock_rawstone'))
K.rules('kitchen', 'kettle', 'use',
  R("The kettle's mouth is too narrow for a stone. Something deep, with a wide mouth.", i=SC_OPEN, w='sourcrock_rawstone'))
K.combo('claypot_fired', 'sourcrock_rawstone', "It fits in your pot. Now water, and a fire under it.", [], cond=SC_OPEN)
K.rules('cellar', 'oldjars', 'take',
  R("You take a clean empty jar from the back of the shelf and fill it with water. Glass. Nothing to rust.",
    give('kraut_jar'), i=ALL(SC_OPEN, F('sourcrock_scooped'), {"notHas": "kraut_jar"})))


# ---- 23. The sun clock: a stick, a river stone at the noon shadow, and the right day ----
SU = ANY(PZ('sunclock'), F('sunclock_done'))
SU_WAIT = ALL(F('sunclock_marked'), NF('sunclock_open'))
SU_STONES = ['sunclock_stone', 'sourcrock_rawstone', 'sourcrock_stone']
K.puzzle(id='sunclock', order=23, title='Sun Clock', line="On the land, a bare patch of dirt in full sun, and a drawing under a pebble.",
         opens=ALL({"phase": "High Summer"}, {"seen": "cellar"}, {"seen": "river"}), done=F('sunclock_done'), where='land',
         waiting=ALL(SU_WAIT, {"notElapsed": ["sunclock_at", 2]}),
         cues=[{"if": ALL(SU_WAIT, {"elapsed": ["sunclock_at", 2]}), "text": "Noon. On the bare patch, the shadow of your stick is reaching for the stone."}],
         nudge=['"A stick tells the time if you sit with it. When is a shadow shortest?"',
                '"On the bare patch: plant kindling for a stick, stay to catch noon, set a river stone at the shadow\'s tip. Some days later, look again."'],
         hints={'land': 'A bare, level patch of dirt in full sun.', 'river': 'Stones, round and flat.', 'cellar': 'The packed floor, cool and even.'},
         steps=[{"t": "Her drawing", "done": ANY(F('sunclock_seen'), F('sunclock_done'))},
                {"t": "Plant a stick", "done": ANY(F('sunclock_stick'), F('sunclock_done'))},
                {"t": "Mark the noon shadow", "done": ANY(F('sunclock_marked'), F('sunclock_done'))},
                {"t": "The right day", "show": F('sunclock_marked'), "done": ANY(F('sunclock_open'), F('sunclock_done'))},
                {"t": "What opens", "show": F('sunclock_open'), "done": F('sunclock_done')}])
K.item('sunclock_stone', {"name": "Round River Stone", "look": "Round, fits your palm. Warm on top, cold beneath.",
  "glyph": {"shape": "potato", "color": "#a09888", "color2": "#6a6458"}})
DRAWING = "Pressed into the dirt under a pebble: a crayon drawing. A stick standing in the ground, its shadow a short gray line, a stone at the shadow's tip, and a sun at the very top of the sky, smiling. Under the ground, an arrow down to a small dark door. Along the bottom, in big letters: NOON."
MARK = "You set the stone at the tip of the noon line. Stick, shadow, stone, sun at the top. Just like her drawing. Now the drawing wants a day."
mk = [R(MARK, take(s), sset('sunclock_marked'), mark('sunclock_at'), focus('sunclock'), i=ALL(PZ('sunclock'), F('sunclock_noon'), NF('sunclock_marked')), w=s) for s in SU_STONES]
early = [R("Where? The shadow's still moving. Sit and watch it, and catch it at its shortest.", i=ALL(PZ('sunclock'), F('sunclock_stick'), NF('sunclock_noon')), w=s) for s in SU_STONES]
nostick = [R("A stone at the tip of what? There's no shadow here yet but yours. The drawing has a stick.", i=ALL(PZ('sunclock'), NF('sunclock_stick')), w=s) for s in SU_STONES]
NOON = "You sit and watch the shadow of the stick. It shortens, and shortens, and stops, and begins to grow. There. Noon. You scratch its tip into the dirt with a fingernail."
K.hotspot('land', {"id": "sunclock_spot", "name": "Bare Patch", "rect": [520, 600, 110, 70], "if": ANY(SU, F('sunclock_marked')),
  "art": [{"ellipse": [575, 640, 52, 22], "fill": "#c8b48a", "opacity": 0.8},
          {"line": [575, 645, 575, 605], "width": 3, "stroke": "#7a5a3a", "if": F('sunclock_stick')},
          {"ellipse": [596, 648, 9, 6], "fill": "#8a8478", "if": F('sunclock_marked')}],
  "actions": {
    "look": [R("A stick and a stone. Noon comes here every day.", i=F('sunclock_done')),
             R("Noon. The shadow of the stick has grown a finger past the stone since you set it. The sun is on its way back down the year. You feel it under your feet more than hear it: somewhere under the house, a soft knock, like a held breath let go.",
               sset('sunclock_open'), i=ALL(SU_WAIT, {"elapsed": ["sunclock_at", 2]})),
             R("The stone at the tip of your noon line. Not yet. The drawing has a whole sky in it. Give it some days.", i=SU_WAIT),
             R("Your stick, and its noon scratch in the dirt. The drawing has a stone right there.", i=ALL(F('sunclock_noon'), NF('sunclock_marked'))),
             R("Your stick, its shadow swinging slow across the dirt. Shortest at noon.", i=F('sunclock_stick')),
             R("The bare patch, and her drawing in your head: stick, shadow, stone, sun at the top.", i=F('sunclock_seen')),
             R(DRAWING, sset('sunclock_seen'), focus('sunclock'))],
    "use": mk + early + nostick + [
             R("You push a straight stick of kindling into the hard dirt, upright as you can. Its shadow lies long and thin across the patch.", take('kindling'), sset('sunclock_stick'), focus('sunclock'),
               i=ALL(PZ('sunclock'), NF('sunclock_stick')), w='kindling'),
             R("Not that one. That stone is spoken for. The river has plenty.", w='stone'),
             R("The drawing has a stick and a stone. That's all.", w='*')],
    "stay": [R("You sit by the stick a while. The shadow moves. You don't have to.", meter(spirit=1), i=ANY(F('sunclock_marked'), F('sunclock_done'))),
             R(NOON, sset('sunclock_noon'), clock(0.25), i=ALL(F('sunclock_stick'), NF('sunclock_noon'))),
             R("You sit in the sun. Your own shadow pools under you. A stick would hold still better than you can.", i=NF('sunclock_stick'))],
    "take": [R("You leave the stick where it is. It's doing its job.", i=F('sunclock_stick')),
             R("You leave the drawing where she put it, under its pebble.")]}})
K.rules('river', 'stones', 'take',
  R("You choose a round one that fits your palm. Warm on top, cold beneath. You keep it this time.",
    give('sunclock_stone'), i=ALL(PZ('sunclock'), NF('sunclock_marked'), {"notHas": SU_STONES})))
NOTE = ("You lift the clay lid. A tin, and in the tin a folded paper in Yoshua's tall slanted hand: "
        "<i>All we can experience is this moment. We can think about the past, we can worry about what might come in the future, but all we have is now, whether we think we do or not.</i> "
        "Under it, in crayon, a sun with a smile.")
K.hotspot('cellar', {"id": "sunclock_hollow", "name": "Hollow in the Floor", "rect": [860, 790, 220, 90], "if": ANY(F('sunclock_open'), F('sunclock_done')),
  "art": [{"ellipse": [970, 835, 90, 28], "fill": "#3a2e24", "opacity": 0.85}, {"ellipse": [970, 830, 40, 12], "fill": "#a8704a", "if": NF('sunclock_done')}],
  "actions": {
    "look": [R("The hollow in the floor, empty but for the round print of the tin.", i=F('sunclock_done')),
             R("Out in the packed floor, the earth has settled into a shallow round hollow. In it, a lid of fired clay, like the lid of a pot.")],
    "open": [R("Empty now. The shape of the tin in the dirt.", i=F('sunclock_done')),
             R(NOTE, sset('sunclock_done'), evo(2), meter(spirit=1), ripple("You marked noon with a stick and a stone, and the cellar floor opened on the right day.", 'sun'))],
    "take": [R("Empty now. The shape of the tin in the dirt.", i=F('sunclock_done')),
             R(NOTE, sset('sunclock_done'), evo(2), meter(spirit=1), ripple("You marked noon with a stick and a stone, and the cellar floor opened on the right day.", 'sun'))],
    "use": R("It doesn't want anything. It wants opening.", w='*')}})


# ---- 45. Apple press by moonlight: carve the missing pin, press when the wasps sleep ----
PR = PZ('press')
PR_NOPIN = ALL(PR, NF('press_pinned'))
PR_PINNED = ALL(F('press_pinned'), NF('press_pressed'))
PR_PAT = ANY(F('press_measured'), {"has": "press_twig"})
K.puzzle(id='press', order=45, title='Apple Press by Moonlight', line="In the long grass, an old apple press with its pin gone.",
         opens=ALL({"phase": "Early Fall"}, {"seen": "orchard"}), done=F('press_done'), where='orchard',
         waiting=ALL(PR_PINNED, {"notElapsed": ["press_at", 1]}),
         cues=[{"if": ALL(PR_PINNED, {"elapsed": ["press_at", 1]}), "text": "Night, and a big white moon over the orchard. The wasps have gone to sleep."}],
         nudge=['"A pin is the shape of the hole it fills. What already has that shape?"',
                '"Measure the empty hole in the press, or use the crows\' twig key for a pattern. Carve dry wood at the kitchen knives. Fit the pin, then press the apples at night, when the wasps sleep. Cider to the cellar."'],
         hints={'orchard': 'In the long grass, an old wooden press, its screw block loose.', 'kitchen': 'The knife block. Dry wood carves clean.', 'cellar': 'Cool shelves, with room on them.'},
         steps=[{"t": "The missing pin", "done": ANY(F('press_seen'), F('press_pinned'))},
                {"t": "A pattern", "done": ANY(PR_PAT, {"has": "press_pin"}, F('press_pinned'))},
                {"t": "Carve a pin", "done": ANY({"has": "press_pin"}, F('press_pinned'))},
                {"t": "Fit it", "done": F('press_pinned')},
                {"t": "Press by moonlight", "show": F('press_pinned'), "done": ANY(F('press_pressed'), F('press_done'))},
                {"t": "Cider to the cellar", "show": F('press_pressed'), "done": F('press_done')}])
K.item('press_twig', {"name": "Crows' Twig Key", "look": "A twig, stripped and bent into the shape of a key. Its stem is just the thickness of the press's empty hole.",
  "glyph": {"shape": "key", "color": "#8a6a40", "color2": "#5a4428"}})
K.item('press_pin', {"name": "Press Pin", "look": "A peg of dry wood, pale and hard, whittled to the shape of a hole.",
  "glyph": {"shape": "thermo", "color": "#e0c890", "color2": "#a08050"}})
K.item('press_windfalls', {"name": "Basket of Windfalls", "look": "Bruised apples, the soundest of the windfalls. Cider doesn't mind bruises.", "size": 2,
  "glyph": {"shape": "tomato", "color": "#c04a30", "color2": "#7a9a3a"}})
K.item('press_cider', {"name": "Jug of Cider", "look": "Cold, cloudy, sweet. It smells like the whole orchard at once.",
  "glyph": {"shape": "water", "color": "#d8a040", "color2": "#a87020"}})
MOON = ("Night, and a big white moon. No wasps. You fill the tub and turn the screw down, and down, and the cider comes, a cold sweet thread into the jug, silver in the moonlight. "
        "Like a finger pointing at the moon: do not get caught up in the finger that is doing the pointing, or you'll never get to the moon.")
press_use = []
for a in ['apples', 'press_windfalls']:
    press_use += [
      R("You tip them in the tub and lean on the screw. It spins, free, and nothing presses. The pin.", i=PR_NOPIN, w=a),
      R("You lift the lid. Wasps, dozens, drunk on the juice and cross about it, all over the tub and you. You back off. They'll sleep when it's dark.",
        i=ALL(PR_PINNED, {"notElapsed": ["press_at", 1]}), w=a),
      R(MOON, swap(a, 'press_cider'), sset('press_pressed'), meter(spirit=1), i=PR_PINNED, w=a)]
K.hotspot('orchard', {"id": "press_press", "name": "Old Apple Press", "rect": [720, 790, 200, 150], "if": ANY(PR, F('press_done'), F('press_pinned')),
  "art": [{"rect": [745, 905, 150, 18], "fill": "#6a5440", "r": 4},
          {"rect": [755, 815, 14, 92], "fill": "#7a6048", "r": 3}, {"rect": [871, 815, 14, 92], "fill": "#7a6048", "r": 3},
          {"rect": [748, 805, 144, 16], "fill": "#8a6e52", "r": 4},
          {"rect": [784, 852, 72, 52], "fill": "#9a7a54", "r": 6},
          {"rect": [814, 818, 12, 40], "fill": "#5a4a3a", "r": 3},
          {"rect": [802, 834, 36, 10], "fill": "#8a6e52", "r": 3},
          {"circle": [820, 812, 5], "fill": "#e0c890", "if": F('press_pinned')}],
  "actions": {
    "look": [R("The old press, its new pin pale against the gray wood. It smells of cider.", i=ANY(F('press_done'), F('press_pressed'))),
             R("The pin sits snug. In the heat of the day, wasps walk all over the slatted tub.", i=PR_PINNED),
             R("An old cider press in the long grass: a slatted tub, a big wooden screw, a cross block. Through the screw block, an empty hole where the pin should go. Without it, the screw just spins.",
               sset('press_seen'), focus('press'))],
    "make": [R("You measure the empty hole with a grass stem and notch it: a thumb thick, a hand and a half long. You'll remember.", sset(['press_measured', 'press_seen']), focus('press'), i=ALL(PR_NOPIN, NF('press_measured'))),
             R("You've measured it. Now a pin, carved to that.", i=PR_NOPIN),
             R("Apples go in the tub. The screw does the rest.", i=PR_PINNED)],
    "use": press_use + [
             R("You tap the pin through the screw block. Snug. The screw bites now. Wasps drone over the windfalls in the midday heat.",
               take('press_pin'), sset('press_pinned'), mark('press_at'), focus('press'), i=PR_NOPIN, w='press_pin'),
             R("The twig key slides into the hole, nearly. It's a pattern, not a pin. Too thin to take the pressure. Carve one to its shape.", i=PR_NOPIN, w='press_twig'),
             R("Wood, yes. Shaped first. The knives are in the kitchen.", i=PR_NOPIN, w='dry_wood'),
             R("Too thin. It would snap under the screw. A pin wants a thick, straight piece, carved.", i=PR_NOPIN, w='kindling'),
             R("That won't take the pressure. A wooden pin, carved to the hole.", i=PR_NOPIN, w='*'),
             R("Apples, for a press.", i=PR_PINNED, w='*')],
    "take": R("Too heavy to move, and it belongs here, by the trees.")}})
K.rules('orchard', 'windfalls', 'take',
  R("You gather the soundest windfalls into a basket. Bruised, but cider doesn't mind bruises.", give('press_windfalls'),
    i=ALL(PR, NF('press_pressed'), {"notHas": ["apples", "press_windfalls"]})))
K.rules('land', 'crow_stone', 'take',
  R("In the grass behind the stone, where the crows left it: the twig bent into the shape of a key. Its stem is the thickness of the press's empty hole, near enough.",
    give('press_twig'), sset('press_twig_got'), i=ALL(PR_NOPIN, {"count": ["crow_gifts", ">=", 2]}, NF('press_twig_got'))))
CIDER = "A jug of cider on the cool shelf, with room around it. Cider for the cellar."
K.rules('cellar', 'shelves', 'use',
  R(CIDER, take('press_cider'), sset('press_done'), meter(food=1), evo(1), ripple('You carved a pin for the old press and made cider by moonlight.', 'cider'), w='press_cider'))
K.rules('cellar', 'limeshelf', 'use',
  R(CIDER, take('press_cider'), sset('press_done'), meter(food=1), evo(1), ripple('You carved a pin for the old press and made cider by moonlight.', 'cider'), w='press_cider'))
# the kitchen knives: carve a press pin (with a pattern), a clapper, or say what's missing
K.rules('kitchen', 'knives', 'use',
  R("You split a straight-grained piece from the dry wood and whittle it down, turning it, checking it against your pattern, until it's the shape of the hole. A pin, pale and hard.",
    swap('dry_wood', 'press_pin'), clock(0.25), i=ALL(PR_NOPIN, PR_PAT, {"notHas": "press_pin"}), w='dry_wood'),
  R("Carve it to what size? Measure the press's empty hole first, or find something that already has its shape.", i=ALL(PR_NOPIN, {"focus": "press"}, {"notHas": "press_pin"}), w='dry_wood'),
  R("You split a straight piece from the dry wood and carve: a stem, a knob at the end the size of a goose egg, a hole bored through the top with the knife point. Shavings all over the floor. It knocks on the table like a knuckle.",
    swap('dry_wood', 'bell_clapper'), clock(0.25), i=ALL(BELL_OPEN, {"notHas": ["bell_clapper", "bell_oldclapper"]}), w='dry_wood'),
  R("Carve it to what size? Measure the press's empty hole first, or find something that already has its shape.", i=ALL(PR_NOPIN, {"notHas": "press_pin"}), w='dry_wood'),
  R("Too thin to carve anything that has to take a blow. A thicker piece of dry wood.", i=ANY(BELL_OPEN, PR_NOPIN), w='kindling'),
  R("Green wood. It would shrink as it dries, and whatever you carved would work loose.", i=ANY(BELL_OPEN, PR_NOPIN), w='wet_wood'))


# ---- 53. Echo in the cistern: say nothing all night; let it speak first ----
EC = PZ('echowell')
EC_SIT = ALL(F('echo_sitting'), NF('echo_done'))
K.puzzle(id='echowell', order=53, title='Echo in the Cistern', line='The cistern says your name back. Not in your voice.',
         opens=ALL({"act": 3}, {"phase": "Late Summer"}), done=F('echo_done'), where='land',
         waiting=ALL(EC_SIT, {"notElapsed": ["echo_at", 1]}),
         cues=[{"if": ALL(EC_SIT, {"elapsed": ["echo_at", 1]}), "text": "Deep night at the cistern. The water is very still."}],
         nudge=['"In a conversation with the dark, who speaks first?"',
                '"Sit by the cistern and say nothing. Let the night go by. Then listen."'],
         hints={'land': 'The cistern lid, as if it were holding its breath.'},
         steps=[{"t": "Your name, coming back", "done": ANY(F('echo_heard'), F('echo_done'))},
                {"t": "Sit, and say nothing", "done": ANY(F('echo_sitting'), F('echo_done'))},
                {"t": "Let it speak first", "show": F('echo_sitting'), "done": F('echo_done')}])
K.item('echo_page', {"name": "Damp Page", "look": "Dry on top, damp beneath, in a hand you don't know. One line: each part of existence contains the whole of everything.",
  "glyph": {"shape": "paper", "color": "#e8e4d8", "color2": "#9aa8b0"}})
SPEAKS = R("Near dawn, before you can think of a word, from under the lid: your name, in a child's voice. Then, slowly, as if read aloud: <i>So long as I am conscious, I am.</i> The water stirs. A page floats up against the stone, dry on top.",
           give('echo_page'), sset('echo_done'), unset('echo_sitting'), evo(2), meter(spirit=1), ripple('You sat silent by the cistern all night, and it spoke first.', 'echo'),
           i=ALL(EC_SIT, {"elapsed": ["echo_at", 1]}))
K.rules('land', 'cistern', 'speak',
  R("You ask, out loud, who's there. Your own voice comes back, only yours, and the night goes ordinary. You spoke first.", unset('echo_sitting'), i=EC_SIT),
  R("You say your name into the dark of it. It comes back. Not in your voice: a child's, close, as if from just under the lid. Then nothing.",
    sset('echo_heard'), focus('echowell'), i=ALL(EC, NF('echo_heard'))),
  R("You say your name again. Only your voice comes back now. It won't be called.", i=ALL(EC, F('echo_heard'))))
K.rules('land', 'cistern', 'listen',
  SPEAKS,
  R("Water dripping somewhere. Your heart. Nothing else, yet. Don't fill the quiet.", i=EC_SIT),
  R("Water, far down. Then, very faint, something like breath. Say something?", i=ALL(EC, NF('echo_heard'))),
  R("Water, far down. It's waiting for you to be quiet longer than you can. Sit with it.", i=ALL(EC, F('echo_heard'))))
K.rules('land', 'cistern', 'stay',
  SPEAKS,
  R("You stay. The stars wheel. You say nothing.", i=EC_SIT),
  R("You sit with your back to the cool concrete, and say nothing. The light goes. Frogs, then no frogs. Your breath, swept away into the silence.",
    sset('echo_sitting'), mark('echo_at'), focus('echowell'), i=ALL(EC, F('echo_heard'))),
  R("You sit by it. Nothing. Maybe it needs a word to start.", i=ALL(EC, NF('echo_heard'))))
K.rules('land', 'cistern', 'look',
  SPEAKS,
  R("Black water under the lid, very still. Your own face, faint, looking up.", i=ANY(EC_SIT, ALL(EC, NF('echo_heard')))))

K.save()
print('chains_g: bell, sour crock, sun clock, apple press, echo')
