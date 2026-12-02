"""Puzzle chains G: the sour crock, the sun clock, the echo.

Same pattern as the other chains: the tempting quick way gives a consequence and a clue,
the right way is done with hands, places and things you find, and there's always a second
way so nothing dead-ends. The lines in Yoshua's voice are his own words from the books:
  sourcrock Fermenting With Your Best Friend, the sauerkraut recipe and its notes
  sunclock  Conversations With Your Best Friend, p.190
  echowell  Conversations With Your Best Friend, p.111 and p.107
Safe to re-run. Run after chains_f.py.
"""
from chainlib import *
K = Kit('chains_g')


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
print('chains_g: sour crock, sun clock, echo')
