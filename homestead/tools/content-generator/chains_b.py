"""Puzzle chains B: the dairy, the barn, the cellar, the cold.

- cheese (34): Cheese That Won't Set. Rennet in spring-cold milk does nothing; the stove top is
  too fierce; the kettle's warm water at the back of the stove brings it to 88-90°F; then the press.
- bramble (42): Bramble's Bad Day. She got into the windfalls and missed her milking. Read her,
  walk her, milk her, then find the open orchard gate.
- icebox (44): Fridge to Icebox. The dead fridge becomes a cold box: clean it, coat it in straw,
  bring it spring water, and keep bringing it.
- kraut (46): Under the Brine. Shred, salt, pack; what floats molds; a leaf and a jar of water
  hold it under.
- cellarlight (56): Light in the Dark Cellar. Soft rush from the ditch, dipped in fat: a rushlight.
  The short days stop the hens; an hour of light brings them back. In the old jars' glass, a face.

Quizzes turned into doing (the old right answer's flags and skills are kept): the cooler (take
skims), the churn (chill it first), the press (warm it gently), the egg crock (water, then lime,
then eggs), the kraut crock (pack, then weight), the gambrel (the low rail sags; move the pulley
to the heavy beam).
Book numbers only (skills: cheese, rennet, butter, kraut, eggs, gambrel). Safe to re-run.
Run after chains.py.
"""
from chainlib import *
K = Kit('chains_b')
CARCASS = ANY(F('carcassBuckling'), F('carcassDeer'))
RENNET = {"hasAny": ["rennet", "nettle_rennet"]}

# ======================= the cooler, the churn (quizzes into doing) =======================
K.rules('dairy', 'cooler', 'take',
    R("You ladle off the thin cream into its own crock, then lift out the skimmed milk. Patience was the trick.",
      unset('milkChilling'), give('cream'), give('cold_milk'), skill('cream'),
      i=ALL(F('milkChilling'), {"elapsed": ["chillStart", 1]})))
K.rules('dairy', 'cooler', 'use',
    R("Already chilling hard. Leave it be.", w='yogurt', i=F('churn_cold')),
    R("You set the crock of cultured cream in the running cold. By morning it's chilled hard, 34 to 38°F.",
      sset('churn_cold'), clock(0.5), w='yogurt'))
K.rules('dairy', 'churn', 'use',
    R("Hard-chilled, it churns: whipped, then all at once broken, white clumps knocking in the buttermilk. Goat butter is white, not yellow. You wash it in cold water until the water runs clear.",
      take('yogurt'), give('butter'), unset('churn_cold'), clock(0.5), skill('butter'), meter(spirit=1), w='yogurt', i=F('churn_cold')),
    R("You churn and churn. Foam, then grease, and it never gathers. Too warm. Cold cream comes together.",
      sset('churn_warmtry'), clock(0.25), w='yogurt'))

# ======================= cheese: Cheese That Won't Set =======================
K.puzzle(id='cheese', order=34, title="Cheese That Won't Set", line='Rennet in the milk. An hour. Still milk.',
    opens=ALL({"seen": "dairy"}, {"phase": "High Summer"}), done=F('cheese_made'), where='dairy',
    nudge=['"Rennet comes from a nursing kid. How warm was that milk, inside its mother?"',
           '"Not spring-cold, not stove-hot. The kettle\'s warm water, at the back of the stove. 88 to 90."'],
    hints={'dairy': 'Milk, rennet, a press. And a room as cold as January. Rennet wants milk warm.',
           'kitchen': 'The kettle keeps its water warm at the back of the stove.'},
    steps=[{"t": "Cold milk and rennet. Nothing sets.", "done": ANY(F('cheese_coldtry'), F('cheese_made'))},
           {"t": "Warm it gently. Not a boil.", "show": F('cheese_coldtry'), "done": ANY(F('cheese_warmed'), F('cheese_made'))},
           {"t": "Rennet, a clean break, the press.", "show": F('cheese_warmed'), "done": F('cheese_made')}])
K.item('cheese_milk', {"name": "Warmed Milk", "look": "Milk brought up slowly in the kettle's water, to 88 to 90°F. Warm as the inside of a goat, a little less.",
    "glyph": {"shape": "water", "color": "#f8eed8"}})
WHEEL = "Into the warm milk, a little clabber and the rennet. You wait. It sets like custard, a clean break when you lift it on a knife. Cut the curd, cook it slowly toward 100°F, drain the whey, salt, mold, press: twelve hours, flip, twelve more. A pale wheel, ready to grow its own wild rind."
K.rules('dairy', 'press', 'make',
    R(WHEEL, take('cheese_milk'), give('cheese'), sset(['cheese_made', 'cheese_warmed']), clock(1), skill(['cheese', 'rennet']), skill('raw_milk'), meter(spirit=1),
      ripple('Your first wheel, set down in the cellar to grow its own rind.', 'cheese'),
      i=ALL({"has": "cheese_milk"}, RENNET)),
    R("Warm milk, waiting. It needs rennet: a kid's fourth stomach, or nettles simmered and strained.", i={"has": "cheese_milk"}),
    R("You stir the rennet into the cold milk and wait. An hour. Two. Still milk, cold as the trough it came from. Rennet came out of something warm. Warm the milk first: the kettle's water, at the back of the stove.",
      sset('cheese_coldtry'), focus('cheese'), clock(0.25), i=ALL({"has": "cold_milk"}, RENNET, NF('cheese_coldtry'))),
    R("Still cold. Still milk. It wants warming first: the kettle's water, at the back of the stove, 88 to 90°F.", i=ALL({"has": "cold_milk"}, RENNET)),
    R("Milk, but no rennet. A kid's fourth stomach, or nettles simmered and strained. And warm the milk first, in the kettle's water at the back of the stove.", i={"has": "cold_milk"}),
    R("You need milk, warmed to 88 to 90°F in the kettle's water at the back of the stove, and rennet: from the buckling's fourth stomach, or nettles simmered on a stove and strained.",
      i={"not": {"hasAny": ["cold_milk", "cheese_milk"]}}))
K.rules('dairy', 'press', 'use',
    R("Use Make on the press, with warm milk and rennet. The milk warms in the kettle's water, at the back of the stove.", w='*'))
K.rules('kitchen', 'stove', 'use',
    R("Straight on the hot plate it would scald and skin before the middle warmed. Gentler than that: the kettle's water, at the back of the stove.", w='cold_milk'))
K.rules('kitchen', 'oven', 'use',
    R("Far too hot. Warm as a body, not a loaf. The kettle's water, at the back of the stove.", w='cold_milk'))
K.rules('kitchen', 'kettle', 'use',
    R("The stove's cold. Nothing to warm it with.", w='cold_milk', i=NF('stoveLit')),
    R("You set the jar in the kettle's water at the back of the stove, off the hot plate, and wait, a finger on the glass. The compost thermometer, scrubbed, reads 88, then 90. You lift it out.",
      swap('cold_milk', 'cheese_milk'), sset('cheese_warmed'), focus('cheese'), w='cold_milk', i={"has": "thermometer"}),
    R("You set the jar in the kettle's water at the back of the stove, off the hot plate, and wait. Warm as a body, then a little less. 88 to 90°F, near enough. You lift it out.",
      swap('cold_milk', 'cheese_milk'), sset('cheese_warmed'), focus('cheese'), w='cold_milk'))

# ======================= bramble: Bramble's Bad Day =======================
K.puzzle(id='bramble', order=42, title="Bramble's Bad Day", line='Bramble is bellowing in the barn. Something is wrong.',
    opens=ALL(F('barnAwake'), {"phase": "Late Summer"}, NF('brambleGone')),
    done=F(['bramble_walked', 'bramble_milked', 'bramble_gate']), where='barn',
    fades=ANY(F('brambleGone'), {"phase": "First Frost"}), fadeText='Bramble is herself again. Whatever it was, the day moved past it.',
    nudge=['"A goat in trouble shows you where she\'s been. Look at her lips."',
           '"Walk her. Then take the pail to her where she stands: she\'s too tight to climb the stand. Then find the gate she came through. The orchard."'],
    hints={'barn': 'Bramble stands apart, sides round and tight.', 'orchard': 'Goat prints in the windfalls.'},
    steps=[{"t": "Read her.", "done": F('bramble_seen')},
           {"t": "Walk her.", "show": F('bramble_seen'), "done": F('bramble_walked')},
           {"t": "Milk her where she stands. She's hours late.", "show": F('bramble_seen'), "done": F('bramble_milked')},
           {"t": "Find how she got out.", "show": F('bramble_seen'), "done": F('bramble_gate')}])
BR = ALL(PZ('bramble'), F('bramble_seen'))
K.rules('barn', 'goats', 'look',
    R("Bramble stands spraddled, sides round and tight as a drum, apple pulp on her lips. Her udder is hard and hot. She's been in the windfalls, and nobody milked her this morning. Walk her first.",
      sset('bramble_seen'), focus('bramble'), i=ALL(PZ('bramble'), NF('bramble_seen'))),
    R("Bramble, easier now, chewing, a little embarrassed about all of it.", i=ALL(PZ('bramble'), F(['bramble_walked', 'bramble_milked']))))
K.rules('barn', 'goats', 'make',
    R("You walk her slow circles round the paddock. Ten. Twenty. Then a belch, long and loud, and she looks at you as if it was your fault. Her sides soften.",
      sset('bramble_walked'), clock(0.25), i=ALL(BR, NF('bramble_walked'))),
    R("She's walked enough. But her udder is still hard and hot, and she won't climb the stand like this. Take the pail to her.", i=ALL(BR, NF('bramble_milked'))),
    R("She's walked enough. She'd like to lie down now, thank you.", i=BR))
K.rules('barn', 'goats', 'take',
    R("You need the milk pail. It hangs on the hook by the stand. Then milk her right here.", i=ALL(BR, NF('bramble_milked'), {"notHas": "pail"})),
    R("You milk her right there in the straw, no stand, no grain. Hard at first, and she stamps; then soft, and she leans her whole weight into you. Late costs something. This is what it cost. The milk goes to the pigs today.",
      sset('bramble_milked'), meter(spirit=1), clock(0.25), i=ALL(BR, NF('bramble_milked'), {"has": "pail"})))
for verb in ('make', 'use'):
    K.rules('barn', 'stanchion', verb,
        R("Juniper hops up like it's her idea. Bramble hangs back by the wall, udder too tight to climb. Not the stand today. Take the pail to her, where she stands.",
          sset('bramble_standtry'), i=ALL(BR, NF('bramble_milked'), NF('bramble_standtry')), **({"w": 'pail'} if verb == 'use' else {})))
K.rules('barn', 'goats', 'use',
    R("You need the milk pail. It hangs by the stand.", w='bucket', i=ALL(BR, NF('bramble_milked'))),
    R("You milk her right there in the straw, no stand, no grain. Hard at first, and she stamps; then soft, and she leans her whole weight into you. Late costs something. This is what it cost. The milk goes to the pigs today.",
      sset('bramble_milked'), meter(spirit=1), clock(0.25), w='pail', i=ALL(BR, NF('bramble_milked'))))
K.rules('barn', 'goats', 'speak',
    R("\"Where've you been?\" Bramble burps apple at you. That's an answer.", i=ALL(PZ('bramble'), NF('bramble_gate'))))
K.rules('orchard', 'windfalls', 'look',
    R("Trampled, half eaten, goat prints all through them, little split hearts in the mud. They came from the far end, by the gate.", i=PZ('bramble')))
K.hotspot('orchard', {"id": "bramble_gate", "name": "Orchard Gate", "rect": [960, 620, 220, 200], "if": ANY(PZ('bramble'), F('bramble_gate')),
    "actions": {
        "look": [R("Shut, the wire loop over the post. Twice, now that you think of it.", i=F('bramble_gate')),
                 R("The orchard gate hangs open. The wire loop lies in the grass, bent where a clever mouth worked it off the post.")],
        "close": [R("It's shut.", i=F('bramble_gate')),
                  R("You swing it to and drop the loop over the post. Then, because it's Bramble, a second loop, twisted. She'll test it. Every goat tests every gate you ever build.",
                    sset('bramble_gate'), evo(1), ripple('Bramble got into the windfalls. You milked her in the straw and shut the orchard gate twice.', 'goats'))],
        "use": [R("A twist of wire would do it better than anything you're holding. Just close it.", w='*')],
        "take": "It's a gate. It belongs where it is."}})
K.art('orchard', {"if": ANY(PZ('bramble'), F('bramble_gate')), "rect": [985, 700, 12, 110], "fill": "#6a4a30", "r": 3},
      {"if": ANY(PZ('bramble'), F('bramble_gate')), "rect": [1150, 700, 12, 110], "fill": "#6a4a30", "r": 3},
      {"if": F('bramble_gate'), "path": "M997 720 L1150 720 M997 760 L1150 760 M997 800 L1150 800 M997 720 L1150 800", "stroke": "#7a5a3a", "width": 7},
      {"if": ALL(PZ('bramble'), NF('bramble_gate')), "path": "M997 720 L1060 690 M997 760 L1060 740 M997 800 L1060 795 M1060 690 L1060 795", "stroke": "#7a5a3a", "width": 7})

# ======================= icebox: Fridge to Icebox =======================
K.puzzle(id='icebox', order=44, title='Fridge to Icebox', line='A box built to hold cold, holding nothing.',
    opens=ALL({"seen": "icebox"}, {"phase": "High Summer"}), done=F('icebox_kept'), where='icebox',
    fades={"phase": "First Frost"}, fadeText='Frost on the window. The whole world is an icebox now.',
    nudge=['"The motor\'s dead. The walls still know how to hold cold. What would you bring them?"',
           '"Clean it, coat it in straw, fill it with cold spring water. Then keep bringing it."'],
    hints={'icebox': 'Thick walls, a tight door, and nothing cold inside.'},
    steps=[{"t": "Make it clean.", "done": F('iceClean')},
           {"t": "Give the walls a coat.", "show": F('iceClean'), "done": F('icebox_straw')},
           {"t": "Bring the cold.", "show": F('icebox_straw'), "done": F('iceCold')},
           {"t": "Put something in it that would spoil.", "show": F('iceCold'), "done": F('icebox_stored')},
           {"t": "Keep it cold.", "show": F('icebox_stored'), "done": F('icebox_kept')}],
    cues=[{"if": ALL(F('icebox_stored'), NF('icebox_kept'), {"elapsed": ["icebox_at", 1]}), "text": "A day on. In the icebox the jugs will have gone warm. It wants fresh spring water."}],
    waiting=ALL(F('icebox_stored'), NF('icebox_kept'), {"notElapsed": ["icebox_at", 1]}))
ICE_DUE = ANY(F('icebox_warm'), ALL(F('icebox_stored'), {"elapsed": ["icebox_at", 1]}))
LEAK = "The jugs sweat. By noon the shelves are warm again; the cold leaks out through walls the motor used to fight for. It needs a coat."
K.rules('icebox', 'interior', 'use',
    R(LEAK, sset('icebox_leak'), focus('icebox'), w='spring_water', i=ALL(F('iceClean'), NF('iceCold'), NF('icebox_straw'))),
    R("Straw packed into the door bins, along the walls, under the shelves. A coat for a box that never needed one.",
      take('straw'), sset('icebox_straw'), focus('icebox'), w='straw', i=ALL(F('iceClean'), NF('icebox_straw'))),
    R("Clean it first. It smells like August.", w='straw', i=NF('iceClean')),
    R("Wrapped in a damp cloth, onto the coldest shelf. The door shut, quickly.", take('butter'), sset(['icebox_stored', 'icebox_butter']), mark('icebox_at'),
      w='butter', i=ALL(F('iceCold'), NF('icebox_stored'))),
    R("Wrapped in a damp cloth, onto the coldest shelf. The door shut, quickly.", take('cheese'), sset(['icebox_stored', 'icebox_cheese']), mark('icebox_at'),
      w='cheese', i=ALL(F('iceCold'), NF('icebox_stored'))),
    R("Still cold in there. Open it as little as you can. Tomorrow.", w='spring_water', i=ALL(F('icebox_stored'), NF('icebox_warm'), NF('icebox_kept'), {"notElapsed": ["icebox_at", 1]})),
    R("Out with the warm jugs, in with cold spring water. The shelf is cold again under your palm. Swapped every day, it holds. Cold isn't a thing you have. It's a thing you keep bringing.",
      swap('spring_water', 'bucket'), sset('icebox_kept'), unset('icebox_warm'), meter(food=1), evo(1),
      ripple('The dead fridge became a cold box, and you kept bringing it the cold.', 'cold'), w='spring_water', i=ALL(ICE_DUE, NF('icebox_kept'))))
K.rules('icebox', 'interior', 'make',
    R(LEAK, sset('icebox_leak'), focus('icebox'), i=ALL(F('iceClean'), NF('iceCold'), NF('icebox_straw'), {"has": "spring_water"})))
WARM = R("The jugs have gone warm as the room. The edges of what you left are softening. The cold was only ever on loan.",
         sset('icebox_warm'), i=ALL(F('icebox_stored'), NF('icebox_kept'), {"elapsed": ["icebox_at", 1]}))
K.rules('icebox', 'interior', 'look', WARM)
K.rules('icebox', 'interior', 'open', WARM, R("Still cold. You shut it fast.", i=ALL(F('icebox_stored'), NF('icebox_kept'))))
K.rules('icebox', 'interior', 'take',
    R("Butter, firm and cold, out of the dark.", give('butter'), unset(['icebox_stored', 'icebox_butter']), i=ALL(F('icebox_butter'), F('icebox_kept'))),
    R("The wheel, cool to the touch.", give('cheese'), unset(['icebox_stored', 'icebox_cheese']), i=ALL(F('icebox_cheese'), F('icebox_kept'))),
    R("Leave it a day. See if the cold holds.", i=ALL(F('icebox_stored'), NF('icebox_kept'))))

# ======================= kraut: Under the Brine (the kraut crock quiz into doing) =======================
K.puzzle(id='kraut', order=46, title='Under the Brine', line='Kraut keeps all winter. If it stays under.',
    opens=ANY({"has": "cabbage"}, F('kraut_packed')), done=F('st_kraut'), where='cellar',
    nudge=['"The brine itself is the protection. What happens to anything above it?"',
           '"A folded outer leaf, and something heavy on it. A jar of water would do."'],
    hints={'cellar': 'The kraut crock, waiting for cabbage and salt.'},
    steps=[{"t": "Shred, salt, pack it hard.", "done": ANY(F('kraut_packed'), F('st_kraut'))},
           {"t": "Hold it under.", "show": F('kraut_packed'), "done": F('st_kraut')}])
KP = ALL(F('kraut_packed'), NF('st_kraut'))
K.rules('cellar', 'krautcrock', 'use',
    R("You slice the cabbage thin, weigh it, and salt it at 2 to 3 percent of its weight. You work it with your hands, five minutes, ten, until it's limp and wet, then pack it hard into the crock. The brine just covers it. You keep the big outer leaf aside. Something has to hold it all under.",
      take('cabbage'), sset('kraut_packed'), mark('kraut_at'), focus('kraut'), w='cabbage', i=ALL({"has": "salt"}, NF('kraut_packed'), NF('st_kraut'))),
    R("One crock at a time. This one isn't settled yet.", w='cabbage', i=KP),
    R("The outer leaf folded over the top, the jar of water on the leaf. The brine rises up around it and the last shreds go under. The brine itself is the protection.",
      take('kraut_jar'), sset('st_kraut'), unset('kraut_mold'), meter(food=1), skill('kraut'), clock(0.5), w='kraut_jar', i=KP),
    R("Something heavy, but clean, and nothing that rusts. Glass would do.", w='*', i=KP))
K.rules('cellar', 'krautcrock', 'look',
    R("The top shreds have floated up out of the brine and gone gray and furred. Beneath, it's wet and sour and fine. Above the brine, it molds.",
      sset('kraut_mold'), i=ALL(KP, {"elapsed": ["kraut_at", 1]}, NF('kraut_mold'))),
    R("Packed hard, brine just over the top, and the shreds already lifting. Nothing holds them down.", i=KP))
K.rules('cellar', 'krautcrock', 'make',
    R("You skim the furred top layer into the compost pail and push the rest back under. It needs holding down.", unset('kraut_mold'), mark('kraut_at'), i=ALL(KP, F('kraut_mold'))),
    R("You push the floating shreds back down. They rise again, slow as breath.", i=KP))
K.rules('cellar', 'krautcrock', 'close',
    R("You clamp the lid down tight. Then think of the gas with nowhere to go. Cover it loosely; the book is clear. And the shreds still float.", i=KP))
K.item('kraut_jar', {"name": "Jar of Water", "look": "A clean jar, filled with water and capped. Heavy enough to hold things under.",
    "glyph": {"shape": "water", "color": "#b8d0d8"}})
K.rules('cellar', 'oldjars', 'take',
    R("You take a clean empty jar from the back of the shelf and fill it with water. Heavy, and glass. Nothing to rust.",
      give('kraut_jar'), i=ALL(KP, {"notHas": "kraut_jar"})))

# ======================= the egg crock (quiz into doing) =======================
K.rules('cellar', 'eggcrock', 'use',
    R("Eggs in a dry crock are just eggs in a crock. They keep in water glass: clean water, and lime.",
      w='eggs', i=ALL(NF('st_eggs'), NF('eggs_lime'))),
    R("Pointy end down, one by one, into the cloudy water, a few inches below the rim. Lid on, tight against air. They'll keep for months.",
      take('eggs'), sset('st_eggs'), meter(food=1), skill('eggs'), w='eggs', i=ALL(NF('st_eggs'), F('eggs_lime'))),
    R("Clean spring water into the crock, a few inches below the rim.", swap('spring_water', 'bucket'), sset('eggs_water'),
      w='spring_water', i=ALL(NF('st_eggs'), NF('eggs_water'))),
    R("Pond water, for something meant to keep a year? Clean water. The spring.", w='water_bucket', i=NF('st_eggs')),
    R("More lime makes plaster, not water glass. 1 ounce a quart is right.", w='lime', i=F('eggs_lime')),
    R("You weigh the lime on the pantry scale, 1 ounce for every quart, and whisk it into the water until it clouds.",
      sset('eggs_lime'), w='lime', i=ALL(NF('st_eggs'), F('eggs_water'))),
    R("You ladle clean water across from the drinking crocks, then weigh the lime, 1 ounce for every quart, and whisk it in until it clouds.",
      sset(['eggs_water', 'eggs_lime']), w='lime', i=ALL(NF('st_eggs'), F('st_water1'))),
    R("Dry lime in a dry crock: plaster, not water glass. Clean water first.", w='lime', i=NF('st_eggs')))

# ======================= the gambrel (quiz into doing) =======================
K.rules('butchery', 'gambrel', 'make',
    R("You set the gambrel through the hind legs, at the tendons, and haul on the low rail's pulley. The rail bows. The carcass swings, and its shoulders still drag the floor. Grit, and no cold air under it.",
      sset('gam_low'), i=ALL(CARCASS, NF('hung'), {"friend": True}, NF('gam_moved'))),
    R("Gambrel through the hind legs, the pulley on the heavy beam, and you haul together. It hangs straight, clear of the floor, in the cool air.",
      sset('hung'), clock(0.5), skill('gambrel'), i=ALL(CARCASS, NF('hung'), {"friend": True}, F('gam_moved'))))
K.hotspot('butchery', {"id": "gam_beam", "name": "Heavy Beam", "rect": [300, 40, 900, 100], "if": F('gam_low'),
    "actions": {
        "look": [R("Oak, a foot through, bolted to the posts. The pulley hangs from it now.", i=F('gam_moved')),
                 R("Above the low rail, a beam of oak a foot through, bolted to the posts. This would hold a horse.")],
        "make": [R("The pulley's on the beam. It'll hold.", i=F('gam_moved')),
                 R("You climb onto the table and move the pulley from the low rail to the heavy beam, and test it with your weight. It doesn't even creak.", sset('gam_moved'))],
        "use": [R("Just move the pulley up to it. Use Make.", w='*')]}})
K.art('butchery', {"if": F('gam_low'), "rect": [300, 70, 900, 46], "fill": "#5a3a22", "r": 4},
      {"if": F('gam_moved'), "rect": [742, 112, 16, 40], "fill": "#8a8a90", "r": 3})

# ======================= cellarlight: Light in the Dark Cellar =======================
K.puzzle(id='cellarlight', order=56, title='Light in the Dark Cellar', line='The days are short. The nest boxes are empty.',
    opens=ALL({"phase": "Early Fall"}, {"seen": "cellar"}, F('barnAwake')), done=F(['cl_face', 'cl_eggs']), where='barn',
    fades={"phase": "First Frost"}, fadeText='The hens rest for the winter now. They know what they\'re doing.',
    nudge=['"They count the daylight. What could you give them, an hour before dawn?"',
           '"Soft rush from the ditch bank, peeled and dipped in fat: a rushlight. Try the cellar first. Then the coop."'],
    hints={'barn': 'The hens settle earlier every night.', 'land': 'Round green stems among the ditch grass.',
           'cellar': 'The back of the cellar, where no light reaches.'},
    steps=[{"t": "Find something that burns slow.", "done": ANY({"has": "cl_rush"}, {"has": "cl_rushlight"}, F('cl_lit'))},
           {"t": "Make a light.", "show": F('cl_gotRush'), "done": ANY({"has": "cl_rushlight"}, F('cl_lit'))},
           {"t": "Into the dark, at the back of the cellar.", "show": F('cl_gotRush'), "done": F('cl_face')},
           {"t": "An hour of light for the hens.", "show": F('cl_gotRush'), "done": F('cl_eggs')}],
    cues=[{"if": ALL(F('cl_lit'), NF('cl_eggs'), {"elapsed": ["cl_litAt", 2]}), "text": "Out in the coop, a hen is talking about something. Go and see."}],
    waiting=ALL(F('cl_lit'), F('cl_face'), NF('cl_eggs'), {"notElapsed": ["cl_litAt", 2]}))
K.item('cl_rush', {"name": "Soft Rushes", "look": "Round green stems from the ditch. Peel back the skin and the white pith inside is a wick.",
    "glyph": {"shape": "straw", "color": "#7a9a5a", "color2": "#e8e0c8"}})
K.item('cl_rushlight', {"name": "Rushlights", "look": "Peeled rush pith dragged through warm fat and left to set. A small, honest flame, a little smoky.",
    "glyph": {"shape": "thermo", "color": "#e8dcb0", "color2": "#a88a40"}})
K.rules('land', 'ditchbank', 'take',
    R("Among the ditch grass: soft rush, round green stems. You split one with a thumbnail. The pith inside is white and spongy, like a wick waiting for a reason.",
      give('cl_rush'), sset('cl_gotRush'), focus('cellarlight'), i=ALL(PZ('cellarlight'), NF('cl_gotRush'))))
K.rules('land', 'ditchbank', 'look',
    R("Green grass on the damp ditch bank, and among it, round dark-green stems standing in clumps. Rush.", i=ALL(PZ('cellarlight'), NF('cl_gotRush'))))
DIP = "You peel the rushes, leaving one thin rib of green to hold each pith, and drag them slowly through the warm fat, again, again. Set and stiff, they burn small and steady, a little smoky. Rushlights."
K.combo('cl_rush', 'tallow', DIP, [take('cl_rush'), give('cl_rushlight')])
K.combo('cl_rush', 'skillet', "You warm the skillet's old drippings on the stove. " + DIP, [take('cl_rush'), give('cl_rushlight')])
K.rules('cellar', 'oldjars', 'use',
    R("You lift the small flame toward the old jars at the back. In the curve of the glass, a face that isn't quite yours: a beard you don't have, eyes that know this cellar by heart. It looks tired, and glad. You blink. Just you, and a jar of peaches.",
      sset('cl_face'), evo(2), focus('cellarlight'), w='cl_rushlight', i=NF('cl_face')),
    R("Just you in the glass, and the small flame.", w='cl_rushlight'))
K.rules('barn', 'coop', 'take',
    R("The nest boxes are empty. Three days now. Short days; they count the daylight, and they've stopped counting.",
      sset('cl_noeggs'), focus('cellarlight'), i=ALL(PZ('cellarlight'), NF('cl_noeggs'))),
    R("An egg in the straw, still warm. Then, under it, another. They're counting again.",
      give('eggs'), mark('eggsAt'), sset('cl_eggs'), meter(food=1), ripple('In the short days you gave the hens an hour of light, and they laid again.', 'hens'),
      i=ALL(F('cl_lit'), NF('cl_eggs'), {"elapsed": ["cl_litAt", 2]}, {"notHas": "eggs"})),
    R("An egg in the straw, still warm. Then another. They're counting again. Your basket's already full of eggs; these can wait for morning.",
      sset('cl_eggs'), meter(food=1), ripple('In the short days you gave the hens an hour of light, and they laid again.', 'hens'),
      i=ALL(F('cl_lit'), NF('cl_eggs'), {"elapsed": ["cl_litAt", 2]})),
    R("Still nothing. The light's only been up a day or so. Give it a few days.", i=ALL(PZ('cellarlight'), F('cl_lit'), NF('cl_eggs'))),
    R("Still nothing. They're waiting for light. An hour before dawn would do it.", i=ALL(PZ('cellarlight'), F('cl_noeggs'), NF('cl_eggs'))))
K.rules('barn', 'coop', 'use',
    R("A rushlight in a tin holder on the coop wall, lit an hour before dawn. The hens wake into it, muttering, and get on with their day a little early.",
      sset('cl_lit'), mark('cl_litAt'), focus('cellarlight'), w='cl_rushlight', i=NF('cl_lit')),
    R("It's burning there already, every dawn.", w='cl_rushlight'))

K.save()
print('chains_b: cheese, bramble, icebox, kraut, cellarlight; cooler, churn, press, egg crock, kraut crock, gambrel by hand')
