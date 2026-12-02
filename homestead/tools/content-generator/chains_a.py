"""Puzzle chains, indoors: the kitchen, the pantry, the craft room.

- smoke   The Smoke That Won't Draw: a cold flue, and swifts nesting in the chimney.
- mice    Mice in the Grain: sift, tin, find where they come in. Bigu watches.
- starter The Starter's Line: the starter sulks in the cold; find the gentle warmth.
- soap    The Soap That Won't Trace: lye and tallow, too cold to come together.
- rug     The Rug on the Frame: a rag rug, and a very small sweater at the bottom of the bag.
And the old quizzes, turned into doing: dry beans (pick over, soak, simmer), the lye crock
(settle, pour off the clear, never lean in), the oven (your hand, six inches off the floor,
tells you when), the oats (the mice chain).
Rules gate on the chain's own flags, so the work does what it does whether or not the puzzle
is the one on your mind; the puzzle notices when it's done.
Safe to re-run. Run after chains.py.
"""
from chainlib import *
K = Kit('chains_a')
LIT = F('stoveLit')

# =====================================================================
# smoke, 14: The Smoke That Won't Draw
# =====================================================================
SM_OPEN = ALL(F('smoke_back'), NF('smoke_fixed'))
K.event({"id": "smoke_back", "room": "kitchen", "if": ALL(LIT, F('barnAwake'), NF('smoke_back'), {"phase": "Early Summer"}, ANY(F('breadBaked'), {"skill": "beans"}, {"phase": "High Summer"})),
         "text": "You open the stove to cook. Smoke rolls back out of the firebox, gray and stinging, and hangs under the ceiling. The stove won't draw.",
         "do": [sset('smoke_back')]})
K.event({"id": "smoke_clear", "room": "kitchen", "if": ALL(F('smoke_wait'), NF('smoke_fixed'), {"elapsed": ["smoke_waitAt", 1.5]}),
         "text": "The chimney's gone quiet. The swifts have flown. One twist of lit straw by the flue and the stove draws like a held breath let go.",
         "do": [sset('smoke_fixed'), meter(warmth=1), evo(1)]})
K.art('kitchen', {"if": SM_OPEN, "ellipse": [420, 90, 420, 70], "fill": "#8a8580", "opacity": 0.35, "noEdge": True},
      {"if": SM_OPEN, "ellipse": [300, 140, 200, 50], "fill": "#a8a29a", "opacity": 0.3, "noEdge": True})
K.art('land', {"if": ALL(F('smoke_back'), NF('smoke_fixed', 'smoke_moved')), "brush": "birds", "x": 790, "y": 250, "w": 140, "h": 60, "n": 4})
K.rules('kitchen', 'stove', 'look',
        R("The draft caught, then choked. From high in the pipe, faint: cheeping. Something's up there. Look at the chimney from outside.", i=ALL(SM_OPEN, F('smoke_warm'))),
        R("Smoke seeps from every seam and hangs under the ceiling. A cold flue won't pull. A quick little flame by the pipe would warm it: a twist of straw from the bales in the compost yard. Maybe something more than cold, too.", focus('smoke'), i=SM_OPEN))
# a stove that won't draw doesn't boil a kettle
K.rules('kitchen', 'kettle', 'look', R("The kettle sits cold on a stove that won't draw. All smoke, no heat.", i=ALL(SM_OPEN, NF('smoke_wait'))))
K.rules('kitchen', 'kettle', 'use', R("Not on a stove that won't draw. All smoke, no heat. The stove first.", i=ALL(SM_OPEN, NF('smoke_wait'))))
WARM = "You light a twist of straw and hold it up inside the firebox, by the flue. A hollow whoomp as the draft catches... then it chokes again. From somewhere up the pipe, faint: cheeping."
K.rules('kitchen', 'stove', 'use',
        R(WARM, take('straw'), sset('smoke_warm'), focus('smoke'), w='straw', i=ALL(SM_OPEN, NF('smoke_warm'))),
        R(WARM, take('dry_grass'), sset('smoke_warm'), focus('smoke'), w='dry_grass', i=ALL(SM_OPEN, NF('smoke_warm'))),
        R("More fuel, more smoke. The flue is cold. Warm the air in it first: a quick little flame, up by the pipe. A twist of straw. The bales are in the compost yard.", w='dry_wood', i=ALL(SM_OPEN, NF('smoke_warm'))),
        R("More fuel, more smoke. The flue is cold. Warm the air in it first: a quick little flame, up by the pipe. A twist of straw. The bales are in the compost yard.", w='kindling', i=ALL(SM_OPEN, NF('smoke_warm'))),
        R("Put it out and you'll have a wet, smoky stove instead of a dry, smoky one.", w='water_bucket', i=SM_OPEN),
        R("The flue's warm now. It isn't cold that's stopping it. Something's up there. Go and look at the chimney from outside.", w='straw', i=ALL(SM_OPEN, F('smoke_warm'))))
NEST = {"choice": {"prompt": "The swifts' nest, down in your chimney.", "options": [
    {"text": "Let them be. Cook at the fire circle until they fly.", "then": [
        {"text": "Suppers at the fire circle, then. Every dusk they pour out of the chimney and stitch the sky together, and every dawn they drop back in.",
         "do": [sset('smoke_wait'), mark('smoke_waitAt'), meter(spirit=1), ripple("You let the swifts finish growing up in your chimney.", "swifts")]}]},
    {"text": "Lift the nest out, gently, and wedge it under the barn eaves.", "then": [
        {"text": "You lift it out on a long-handled scoop, nestlings and all, and wedge it under the barn eaves. The parents scold you for an hour, then find it. One more twist of lit straw, and the stove draws clean.",
         "do": [sset('smoke_fixed', 'smoke_moved'), meter(warmth=1), evo(1), ripple("You moved the swifts' nest to the barn eaves. They found it.", "swifts")]}]}]}}
DECIDE = ALL(F('smoke_back'), NF('smoke_fixed', 'smoke_wait'))
K.rules('land', 'house', 'look',
        R("On the chimney cap, small dark birds. One folds its wings and drops straight down the flue like a dropped glove. Swifts. Nesting in your chimney.",
          sset('smoke_nest'), focus('smoke'), NEST, i=DECIDE),
        R("Swifts pour out of the chimney at dusk, like smoke going the right way.", i=ALL(F('smoke_wait'), NF('smoke_fixed'))))
for verb in ('open', 'make', 'take', 'speak', 'listen'):
    K.rules('land', 'house', verb,
            R("The swifts, down in your chimney. What do you do?", NEST, i=ALL(F('smoke_nest'), DECIDE)),
            R("Up on the chimney cap, small dark birds. Look at the chimney first.", i=ALL(DECIDE, NF('smoke_nest'))))
K.rules('land', 'house', 'use', R("The swifts, down in your chimney. What do you do?", NEST, i=ALL(F('smoke_nest'), DECIDE), w='*'))
K.puzzle(id='smoke', order=14, title="The Smoke That Won't Draw", line="Smoke rolls back into the kitchen. The stove won't draw.",
         opens=F('smoke_back'), done=F('smoke_fixed'), where='kitchen',
         doneText="Smoke goes up again, the way smoke is supposed to.",
         nudge=['"Cold air sits in a cold pipe. And what else lives in chimneys, in spring?"', '"Warm the flue with a lit twist of straw, from the bales in the compost yard. Then look at the chimney from outside."'],
         hints={'kitchen': 'Smoke hangs under the ceiling. The stove won\'t draw.', 'land': 'Small dark birds circle the cob house chimney.'},
         steps=[{"t": "Warm the flue.", "done": F('smoke_warm')}, {"t": "Find what's in the chimney.", "done": F('smoke_nest')},
                {"t": "Decide about the nest.", "done": ANY(F('smoke_wait'), F('smoke_fixed'))}])

# =====================================================================
# mice, 16: Mice in the Grain (the oats quiz, done with your hands)
# =====================================================================
K.rules('pantry', 'oats', 'make',
        R("Tinned and safe.", i=F('oatsTinned')),
        R("Sifted. Clean oats in one pile, waiting for somewhere a mouse can't follow.", i=F('mice_sifted')),
        R("You sift the whole sack. Clean oats in one pile, the chewed and spoiled in another. Now, where do the clean ones go, that a mouse can't follow?",
          sset('mice_sifted'), focus('mice'), {"clock": 0.25}))
K.rules('pantry', 'oats', 'close',
        R("You tie the hole shut with string. By morning there's a new hole, right beside the string. The mouse appreciated the gesture.", i=NF('oatsTinned')))
K.rules('pantry', 'oats', 'look',
        R("Sifted oats in a heap on the sack. Sacks don't stop mice.", i=ALL(F('mice_sifted'), NF('oatsTinned'))))
K.rules('pantry', 'jars', 'take',
        R("Behind last year's jars: empty tins with tight lids, and two crocks. You decant the clean oats and press each lid down hard.",
          sset('oatsTinned', 'mice_tinned'), meter(food=1), skill('pantry'), {"clock": 0.25}, focus('mice'), i=ALL(F('mice_sifted'), NF('oatsTinned'))),
        R("Empty tins back here, with tight lids. Good for something a mouse wants.", i=ALL(NF('mice_sifted'), NF('oatsTinned'))))
GAP_SEEN = ANY(PZ('mice'), F('mice_tinned'))
K.art('pantry', {"if": GAP_SEEN, "ellipse": [380, 850, 16, 11], "fill": "#2a1c12"},
      {"if": F('mice_plugged'), "rect": [362, 838, 36, 24], "fill": "#9a9a98", "r": 3})
PLUG = [sset('mice_plugged'), evo(1), ripple("You patched the mouse hole. Bigu keeps it company.", "mice")]
K.hotspot('pantry', {"id": "mice_gap", "name": "Hole by the Baseboard", "rect": [300, 800, 160, 90], "if": GAP_SEEN, "actions": {
    "look": [R("A flattened tin lid, tacked tight. Bigu sits in front of it sometimes, keeping it company.", i=F('mice_plugged')),
             R("Low on the wall, a hole the size of your thumb, worn smooth by small bodies. A draft comes through. So does everyone.", sset('mice_found'), focus('mice'))],
    "make": [R("It's patched.", i=F('mice_plugged')),
             R("One of the tins had a dented lid you didn't use. You flatten it under your heel and tack it over the hole.", *PLUG, i=F('mice_tinned')),
             R("Patch it with what? Something a mouse can't chew through by Tuesday.")],
    "use": [R("Clay, pressed in hard and smoothed with a wet thumb. When it dries, nothing small gets past.", take('clay_soil'), *PLUG, w='clay_soil', i=NF('mice_plugged')),
            R("They'd eat that, and then come through anyway.", w='straw'), R("They'd eat that, and then come through anyway.", w='dry_grass'),
            R("They'd eat that, and then come through anyway.", w='scraps'), R("They'd eat that, and then come through anyway.", w='leaves'),
            R("Something hard, that won't chew. Clay. Or a flattened tin.", w='*')],
    "speak": "\"Not in here,\" you tell the hole. The hole has heard this before.",
    "take": "It's a hole. It's very attached to the wall."}})
K.rules('kitchen', 'cat', 'speak',
        R("You explain about the mice. Bigu listens with total attention, then washes one paw. Not her department.", sset('mice_bigu'), i=ALL(PZ('mice'), NF('mice_bigu'))))
K.rules('kitchen', 'cat', 'look',
        R("A mouse runs the length of the kitchen right past Bigu's nose. She opens one eye, watches it go, and closes the eye again, satisfied, as if it had done something well.", i=PZ('mice')))
K.puzzle(id='mice', order=16, title='Mice in the Grain', line='A chewed sack. A trail of oats behind the shelf.',
         opens=ALL({"seen": "pantry"}, ANY(F('tallyRead'), {"phase": "Early Summer"})), done=ALL(F('oatsTinned'), F('mice_plugged')), where='pantry',
         doneText="Bigu takes up a post by the patched hole. Not to hunt. To watch. Somebody has to.",
         nudge=['"A sack is a suggestion, to a mouse. What isn\'t?"', '"Sift the oats, tin them (there are tins behind the jars), then patch the hole by the baseboard."'],
         hints={'pantry': 'Oats spilled behind the shelf. Small, busy footprints in the dust.', 'kitchen': 'Bigu, asleep. A mouse is not her concern.'},
         steps=[{"t": "Sift what they've touched.", "done": ANY(F('mice_sifted'), F('oatsTinned'))}, {"t": "Somewhere a mouse can't follow.", "done": F('oatsTinned')},
                {"t": "Find how they get in.", "done": F('mice_plugged')}])

# =====================================================================
# starter, 24: The Starter's Line
# =====================================================================
WARMED = [{"clock": 0.5}, mark('fedAt'), sset('starterFed', 'starter_warm'), focus('starter')]
NOT_WARM = NF('starter_warm')
K.rules('kitchen', 'stove', 'use',
        R("On the warming shelf, not over the fire. Warm as a hand. By afternoon the crock has domed up and smells of yogurt and green apples.", *WARMED, w='starter', i=ALL(LIT, NOT_WARM)),
        R("Cold iron. Light it, and then the warming shelf, not the fire.", w='starter', i=ALL({"not": LIT}, NOT_WARM)))
K.combo('starter', 'warmstone', "You set the crock on the hearthstone. The stone gives its warmth as if it had been waiting to. By afternoon, bubbles all the way down.", WARMED, NOT_WARM)
K.rules('kitchen', 'starter', 'use',
        R("You set the hearthstone under the crock. The stone gives its warmth as if it had been waiting to. By afternoon, bubbles all the way down.", *WARMED, w='warmstone', i=NOT_WARM))
K.rules('kitchen', 'starter', 'look',
        R("Flat as a pond. Not a bubble. The crock sits against the stone wall, cold to the touch.", focus('starter'), i=ALL(PZ('starter'), NOT_WARM)))
K.item_rules('starter', 'look', R("Flat. Cold to the touch, like the wall it sat against.", i=ALL(PZ('starter'), NOT_WARM)))
K.rules('kitchen', 'oven', 'use', R("Bread's heat, not a starter's. You'd cook it. Warm, not hot.", w='starter', i=NOT_WARM))
K.rules('dairy', 'cooler', 'use', R("Colder still. It wants the opposite.", w='starter', i=ALL(PZ('starter'), NOT_WARM)))
RISEN = [take('flour'), give('dough'), unset('starterFed'), {"clock": 0.5}, meter(spirit=1), skill('sourdough'), sset('starter_risen'), evo(2),
         ripple("You found the warm place for the starter, and the bread rose.", "bread"), {"hands": "sourdough"}]
K.rules('kitchen', 'table', 'make',
        R("Starter, flour, water, salt, folded every half hour. This time it rises like breath. Pressing it down, you see the bubbles catch the light, and in them, for a second, hands. Many hands, folding, over many years. A small pair among them, flour to the wrist. Community: common unity.",
          *RISEN, i=ALL(PZ('starter'), {"has": "flour"}, F('starter_warm'), NF('starter_risen'), {"elapsed": ["fedAt", 0.5]})),
        R("Not yet. The starter's still waking up on the warm. Give it till it bubbles.", i=ALL(PZ('starter'), F('starter_warm'), NF('starter_risen'), {"notElapsed": ["fedAt", 0.5]})),
        R("The starter's ready. You need flour too.", i=ALL(PZ('starter'), F('starter_warm'), NF('starter_risen'), {"not": {"has": "flour"}})),
        R("You mix it and wait. By morning the dough has hardly moved: dense, cold, sulking. The starter sits flat in its crock, cold as the stone wall behind it.",
          sset('starter_cold'), focus('starter'), i=ALL(PZ('starter'), {"has": "flour"}, NOT_WARM)))
K.puzzle(id='starter', order=24, title="The Starter's Line", line='The bread won\'t rise. The starter is sulking in the cold.',
         opens=ALL(F('breadBaked'), {"phase": "Early Summer"}), done=F('starter_risen'), where='kitchen',
         doneText="It rises every time now. You keep it where it's warm.",
         nudge=['"Warm, not hot. Where does this kitchen keep its gentle heat?"', '"The stove\'s warming shelf, once it\'s lit. Or a stone that holds warmth."'],
         hints={'kitchen': 'The starter crock sits against the cold stone wall.'},
         steps=[{"t": "Find out why it won't rise.", "done": ANY(F('starter_cold'), F('starter_warm'))}, {"t": "Somewhere warm, not hot.", "done": F('starter_warm')},
                {"t": "Make the dough again.", "done": F('starter_risen')}],
         cues=[{"if": ALL(F('starter_warm'), NF('starter_risen'), {"elapsed": ["fedAt", 0.5]}), "text": "The starter has domed up, bubbles all the way down. Flour, and the kitchen table."}],
         waiting=ALL(F('starter_warm'), NF('starter_risen'), {"notElapsed": ["fedAt", 0.5]}))

# =====================================================================
# soap, 48: The Soap That Won't Trace (and the lye crock, done with care)
# =====================================================================
SETTLED = F('lye_settled')
K.rules('kitchen', 'lyecrock', 'use',
        R("Ash is already settling in it. Let it be.", w='ash', i=SETTLED),
        R("You stir the ash into the water and leave it overnight. By morning it has settled: clear water on top, gray ash below.",
          take('ash'), swap('water_bucket', 'bucket'), sset('lye_settled'), {"clock": 0.5}, w='ash', i={"has": "water_bucket"}),
        R("You tilt the crock slowly, away from your face, and pour the clear water off into a jar. The gray ash stays behind. Caustic. Careful.",
          give('lye_water'), unset('lye_settled'), skill('nixtamal'), w='bucket', i=SETTLED),
        R("Ash and all? Gritty, gray corn that tastes like a fireplace. Pour off the clear water first.", w='corn', i=SETTLED))
K.rules('kitchen', 'lyecrock', 'look',
        R("Clear water on top, gray ash settled below. Caustic. Not something to put your face over.", i=SETTLED))
K.rules('kitchen', 'lyecrock', 'take',
        R("You tilt the crock slowly, away from your face, and pour the clear water off into a jar. The gray ash stays behind. Caustic. Careful.",
          give('lye_water'), unset('lye_settled'), skill('nixtamal'), i=SETTLED),
        R("It's a crock. It makes lye water from wood ash and water."))
K.rules('kitchen', 'lyecrock', 'make',
        R("You stir it all back up. Gray and cloudy again. Now it has to settle all over again.", {"clock": 0.5}, i=SETTLED))
K.rules('kitchen', 'lyecrock', 'open',
        R("You lean close over the crock to see if it's clear...", {"die": "lye_eyes"}, i=SETTLED))

K.item('soap_pot', {"name": "Pot of Unset Soap", "look": "Lye and tallow, thin as milk and separating. Caustic. It wants gentle heat and patience.",
                    "glyph": {"shape": "pots", "color": "#d8d0b0"}})
K.item('soap_traced', {"name": "Pot of Traced Soap", "look": "Thick as custard. A drizzle sits on top a moment before it sinks. Ready for the mold.",
                       "glyph": {"shape": "pots", "color": "#efe6d0"}})
K.rules('craft', 'soap', 'make',
        R("Gloves on, slowly, away from your face. Lye water into the tallow, and stir. And stir. Twenty minutes, and it's still thin as milk, a cold skin of fat floating up. It won't come together.",
          take('lye_water'), take('tallow'), give('soap_pot'), sset('soap_cold'), focus('soap'), i=ALL(NF('soap_done'), {"has": ["lye_water", "tallow"]})),
        R("The pot is still thin as milk. It needs gentle heat before it'll come together.", i={"has": "soap_pot"}),
        R("Pour it into the cloth-lined mold.", i={"has": "soap_traced"}))
TRACE = "You stir, and stir. Slowly it thickens, until a drizzle off the spoon sits on the surface a moment before it sinks. Trace."
K.rules('kitchen', 'stove', 'use',
        R("On the back of the stove, gentle. " + TRACE, swap('soap_pot', 'soap_traced'), w='soap_pot', i=LIT),
        R("The stove's cold. It needs gentle heat.", w='soap_pot'))
K.rules('craft', 'vat', 'use',
        R("You light the dye pot's little stove, low, and set the soap over it. " + TRACE, swap('soap_pot', 'soap_traced'), w='soap_pot'))
K.rules('kitchen', 'oven', 'use', R("Far too hot. It would seize into lumps. Gentle heat.", w='soap_pot'))
K.rules('craft', 'soap', 'use',
        R("Poured thin like this, it'll split in the mold: fat on top, lye beneath. It has to trace first.", w='soap_pot'),
        R("Into the cloth-lined mold, smoothed flat. It cures four to six weeks somewhere cool and dry. Ash-lye soap stays soft: better for laundry than for skin.",
          take('soap_traced'), give('soap'), skill('soap'), sset('soap_done'), {"clock": 0.5}, evo(1), w='soap_traced'))
K.puzzle(id='soap', order=48, title="The Soap That Won't Trace", line='Lye and tallow, stirred and stirred. It stays thin as milk.',
         opens=ALL({"phase": "Late Summer"}, {"skill": "tallow"}), done=F('soap_done'), where='craft',
         doneText="Bars in the mold, curing. Fat and ash, and patience.",
         nudge=['"Soap is fat plus an alkali. And cold fat doesn\'t want to meet anyone."', '"Lye water comes from the crock by the stove. Then warm the pot gently: the stove, or the dye pot\'s little burner."'],
         hints={'craft': 'The soap mold waits, cloth-lined.', 'kitchen': 'The lye crock sits by the stove, for ash and water.'},
         steps=[{"t": "Lye water and tallow.", "done": ANY(F('soap_cold'), F('soap_done'))}, {"t": "It won't come together. Warm it, gently.", "done": ANY({"has": "soap_traced"}, F('soap_done'))},
                {"t": "Into the mold.", "done": F('soap_done')}])

# =====================================================================
# rug, 50: The Rug on the Frame
# =====================================================================
BAG = ANY(PZ('rug'), F('rug_bag'))
K.art('craft', {"if": BAG, "ellipse": [1465, 540, 48, 70], "fill": "#8a7a68"}, {"if": BAG, "path": "M1430 478 Q1465 450 1500 478", "stroke": "#5a4a3a", "width": 5},
      {"if": BAG, "ellipse": [1450, 520, 18, 12], "fill": "#a85a4a"}, {"if": BAG, "ellipse": [1480, 560, 16, 10], "fill": "#5a7aa8"})
K.item('rug_rags', {"name": "Rag Strips", "look": "Worn clothes torn into long strips. A rug, if they were braided.", "glyph": {"shape": "leaves", "color": "#a85a4a", "color2": "#5a7aa8"}})
K.item('rug_braided', {"name": "Braided Rug", "look": "A coil of braided rags, stitched round and round with wool. Warm underfoot.", "size": 2,
                       "glyph": {"shape": "leaves", "color": "#8a6a8a", "color2": "#a85a4a"}})
K.hotspot('craft', {"id": "rug_bag", "name": "Rag Bag", "rect": [1400, 430, 130, 200], "if": BAG, "actions": {
    "look": [R("The bag hangs lighter. At the bottom, the small parcel in its paper.", i=F('rug_bag')),
             R("A cloth bag on a nail, stuffed with clothes worn past mending.", focus('rug'))],
    "take": [R("Just the small sweater, in its paper. You leave it where it is.", i=F('rug_bag')),
             R("Work shirts, faded jeans, a child's dress with the knees gone, all torn into strips. Under them, wrapped in paper, a sweater no bigger than your two hands. Half knit, needles still in it. New wool. You put it back just as it was, and take the rags.",
               give('rug_rags'), sset('rug_bag', 'rug_sweater'), evo(1), focus('rug'))],
    "open": [R("Rags, and at the bottom, the small sweater in its paper.", i=F('rug_bag')), R("Clothes worn past mending. Rug makings. Take them.")]}})
K.rules('craft', 'frame', 'use', R("That frame is for stretching hides. Rags want braiding.", w='rug_rags'))
K.rules('craft', 'rugspot', 'use',
        R("Loose rags on the floor are just a mess. Braid them first, and stitch the braid.", w='rug_rags'),
        R("Down by the stove, coiled like a sleeping cat. The floor stops stealing your warmth.", take('rug_braided'), sset('rug_laid'), meter(warmth=1, spirit=1),
          ripple("You braided a rug from worn clothes.", "rug"), w='rug_braided'))
BRAID = "Three strands, over and under, until the braid is as long as the room. You coil it flat and stitch it round and round with the spun wool."
SLEEVE = "Without quite deciding to, you take the small sweater out of its paper and knit the other sleeve. Small stitches, careful ones. Someone is going to need this before the snow."
K.rules('craft', 'wool', 'use',
        R(BRAID, swap('rug_rags', 'rug_braided'), {"clock": 0.5}, w='rug_rags'))
for verb in ('take', 'make'):
    K.rules('craft', 'wool', verb,
            R(SLEEVE, sset('rug_sleeve'), evo(2), ripple("You finished a sleeve on a very small sweater.", "rug"), i=ALL(F('rug_sweater'), NF('rug_sleeve'))),
            R(BRAID, swap('rug_rags', 'rug_braided'), {"clock": 0.5}, i={"has": "rug_rags"}))
K.puzzle(id='rug', order=50, title='The Rug on the Frame', line='Cold floor. A bag of worn clothes on a nail.',
         opens=ALL({"phase": "Late Summer"}, ANY({"skill": "tallow"}, F('lanternLit'), F('soap_done'))), done=ALL(F('rug_laid'), F('rug_sleeve')), where='craft',
         doneText="A rug by the stove, and a very small sweater, finished, folded on the chair. You don't know who it's for. Your hands seem to.",
         nudge=['"Worn out isn\'t used up. What do three strands make?"', '"Take the rags from the bag, braid them with the wool, lay it by the stove. And the sweater wants finishing."'],
         hints={'craft': 'A bag of worn clothes hangs on a nail. The floor is cold.'},
         steps=[{"t": "The rag bag.", "done": F('rug_bag')}, {"t": "Braid, coil, stitch.", "done": ANY({"has": "rug_braided"}, F('rug_laid'))},
                {"t": "By the stove.", "done": F('rug_laid')}, {"t": "The small sweater.", "show": F('rug_bag'), "done": F('rug_sleeve')}])

# =====================================================================
# Beans: pick over, soak, simmer (was a quiz)
# =====================================================================
K.item('beans_soaked', {"name": "Soaked Beans", "look": "Beans soaked overnight, doubled and smooth. Ready for a slow simmer.", "size": 2,
                        "glyph": {"shape": "bucket", "color": "#9a8a78", "fill": "#b88a6a"}})
K.rules('kitchen', 'table', 'use',
        R("Picked over already. Clean.", w='beans', i=F('beans_picked')),
        R("You spread the beans across the table and pick them over. Three pebbles and a very small twig.", sset('beans_picked'), w='beans'))
SOAK = [take('beans'), swap('water_bucket', 'bucket'), give('beans_soaked'), unset('beans_picked'), {"clock": 0.5}]
K.combo('beans', 'water_bucket', "Beans in the bucket, plenty of water over them, overnight. By morning they've doubled, skins smooth.", SOAK, F('beans_picked'))
K.combo('beans', 'water_bucket', "Pebbles soak just as well as beans do. Pick them over first: spread them out on the table.", [], NF('beans_picked'))
K.combo('beans', 'spring_water', "Beans in the bucket, plenty of water over them, overnight. By morning they've doubled, skins smooth.",
        [take('beans'), swap('spring_water', 'bucket'), give('beans_soaked'), unset('beans_picked'), {"clock": 0.5}], F('beans_picked'))
K.rules('kitchen', 'stove', 'use',
        R("A rinse, fresh water, and half a day at a low simmer on the back of the stove. Creamy, smoky, filling. A pot of beans goes a long way.",
          take('beans_soaked'), meter(food=1, spirit=1), {"clock": 1}, skill('beans'), w='beans_soaked', i=LIT),
        R("The stove is cold. Light it first.", w='beans_soaked'),
        R("Into the pot, and a pebble clicks against the iron. Then another. You fish the beans back out. They want picking over first, on the table.", w='beans', i=ALL(LIT, NF('beans_picked'))),
        R("An hour later: beans like gravel. Two more hours: beans like gravel that's tired. You fish them out. Soak them first. It saves fuel.", {"clock": 1}, w='beans', i=LIT))

# =====================================================================
# The oven: your hand tells you (was a quiz)
# =====================================================================
K.rules('kitchen', 'oven', 'use',
        R("Dry wood in the oven's mouth for hours, until the dome glows. Rake out the coals, swab the floor.",
          take('ember_pot'), take('dry_wood'), sset('ovenHot'), {"reset": "oven_t"}, {"clock": 0.5}, w='ember_pot', i={"has": "dry_wood"}))
BURN = [take('dough'), unset('ovenHot'), skill('sourdough')]
K.rules('kitchen', 'oven', 'use',
        R("Too cool now. The loaf bakes pale and dense, with no crust to speak of. Still bread. Barely. Next time, bake when your hand says three or four seconds.",
          take('dough'), give('bread'), unset('ovenHot'), skill('sourdough'), sset('breadBaked'), w='dough', i=ALL(F('ovenHot'), {"count": ["oven_t", ">=", 3]})),
        R("Just right. In goes the loaf. The kitchen yard fills with the smell of bread. Out comes a crackling, chestnut-brown loaf that sings as it cools.",
          take('dough'), give('bread'), unset('ovenHot'), skill('sourdough'), meter(spirit=1), sset('breadBaked'), w='dough', i=ALL(F('ovenHot'), {"count": ["oven_t", "==", 2]})),
        R("You bake it anyway, into a heat your hand just told you was fierce. The crust blackens before the middle sets. You eat the inside, crusts to the hens. Next time, wait till your hand says three or four seconds.",
          *BURN, w='dough', i=ALL(F('ovenHot'), {"count": ["oven_t", "==", 1]})),
        R("Heat pours out of the oven's mouth. Too hot, or just right? You can't tell by looking. Your hand can: hold it six inches off the oven floor, and count.",
          w='dough', i=ALL(F('ovenHot'), {"count": ["oven_t", "==", 0]})))
HAND = [R("Ten seconds, easy. It's gone soft. Bake now and the loaf comes out pale.", {"inc": "oven_t"}, i=ALL(F('ovenHot'), {"count": ["oven_t", ">=", 2]})),
        R("You hold your hand six inches off the floor. Three, four seconds before you have to pull it back. That's the heat. There is no exact, just as there are no exacts in life.", {"inc": "oven_t"}, i=ALL(F('ovenHot'), {"count": ["oven_t", "==", 1]})),
        R("You hold your hand six inches off the oven floor. One second, and it pulls back on its own. Fierce. You leave the door open a while to let it breathe.", {"inc": "oven_t"}, i=F('ovenHot'))]
for verb in ('make', 'use'):
    K.rules('kitchen', 'oven', verb, *HAND)
K.rules('kitchen', 'oven', 'look', R("Heat shimmers in its mouth. Your hand would know how hot.", i=ALL(F('ovenHot'), {"count": ["oven_t", "==", 0]})))

K.save()
print('chains_a: smoke, mice, starter, soap, rug; beans, lye, oven done by hand')
