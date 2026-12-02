import json
"""Puzzle chains F: the clay pot, following Bigu, the berry screen, the hide, the crayon wall.

Same pattern as the other chains: the tempting quick way gives a consequence and a clue,
the right way is done with hands, places and things you find. Safe to re-run.
Run after chains_e.py (or chains_d.py).
"""
from chainlib import *
K = Kit('chains_f')

# ---- 25. The clay pot: shaped, dried slow in shade, fired in the coals ----
K.puzzle(id='claypot', order=25, title='A Pot of Your Own', line='The clay bank in the hills holds its shape.',
         opens=ALL({"phase": "Early Summer"}, {"seen": "hills"}, {"seen": "fire"}), done=F('claypot_done'), where='hills',
         nudge=['"Clay hates hurry. Where is there shade, and moving air, and no hurry at all?"', '"Pinch a pot at the clay bank. Dry it in shade, under the fire circle bench. Then into the coals."'],
         hints={'hills': 'The clay bank is cool and smooth where the rain cut it.', 'fire': 'Under the benches, the shade never moves much.'},
         steps=[{"t": "Pinch a pot", "done": ANY(F('claypot_made'), F('claypot_done'))}, {"t": "Dry it slow", "done": ANY(F('claypot_dried'), F('claypot_done'))},
                {"t": "Into the fire", "done": F('claypot_done')}],
         cues=[{"if": ALL(F('claypot_drying'), {"elapsed": ["claypotAt", 2]}), "text": "Under the fire circle bench, your pot has gone pale. Bone dry."}],
         waiting=ALL(F('claypot_drying'), {"notElapsed": ["claypotAt", 2]}))
K.rules('cellar', 'shelves', 'use',
  R("Shade, yes, but damp and still. Down here it would sit wet for weeks. It wants shade and moving air: under the fire circle bench.", w='claypot_wet'))
K.rules('barn', 'loft', 'use',
  R("Dusty and close up here, and the hay breathes damp. Shade and moving air: under the fire circle bench.", w='claypot_wet'))
K.item('claypot_wet', {"name": "Wet Clay Pot", "look": "Small, lopsided, still cold and soft. Your thumbprints in the rim.", "glyph": {"shape": "pots", "color": "#a85a3a"}})
K.item('claypot_dry', {"name": "Bone-Dry Clay Pot", "look": "Pale and light now. Room-warm against your cheek. Ready for fire.", "glyph": {"shape": "pots", "color": "#d0a080"}})
K.item('claypot_fired', {"name": "Your Clay Pot", "look": "Lopsided, smoke-mottled, yours. It rings when you flick it.", "glyph": {"shape": "pots", "color": "#b4552c"},
  "actions": {"look": [R("Lopsided, smoke-mottled, yours. It rings when you flick it. Somewhere in it, the hill it came from.")]}})
K.rules('hills', 'clay', 'make',
  R("You already have one going.", i=ALL(PZ('claypot'), {"hasAny": ["claypot_wet", "claypot_dry"]})),
  R("You knead a fist of red clay until it stops cracking at the edges, press your thumb into it, and pinch the walls up, turning, turning. A small pot. Lopsided. Yours.",
    give('claypot_wet'), sset('claypot_made'), unset('claypot_cracked'), focus('claypot'), i=PZ('claypot')))
K.rules('hills', 'clay', 'look',
  R("Where the rain cut the bank, the clay is smooth as skin. It holds a thumbprint.", i=ALL(PZ('claypot'), NF('claypot_made'))))
K.rules('fire', 'ring', 'use',
  R("You set it in the coals. A hiss, then a crack like a knuckle. Steam inside it burst it open. Clay has to be bone dry before it meets fire.", take('claypot_wet'), sset('claypot_cracked'), w='claypot_wet'),
  R("Cold ash. It needs a fire first, and a bed of coals.", i=NF('fireMade'), w='claypot_dry'),
  R("You nestle it in the hot coals, heap more over it, and feed the fire until dark. In the morning, in the cold ash, it rings when you flick it.",
    take('claypot_dry'), give('claypot_fired'), sset('claypot_done'), evo(2), meter(spirit=1), ripple('You made a pot from the hill, and it held.', 'clay'), w='claypot_dry'))
K.rules('kitchen', 'sill', 'use',
  R("You set it in the window sun. By evening it's pale on the sunny side, dark on the other, and a crack runs between them. Too fast, and unevenly.", take('claypot_wet'), sset('claypot_cracked'), w='claypot_wet'))
K.rules('fire', 'benches', 'use',
  R("Under the bench, in the shade, out of sun and wind. Slow is the only speed clay knows.", take('claypot_wet'), sset('claypot_drying'), clock(0.5), mark('claypotAt'), w='claypot_wet'))
K.rules('fire', 'benches', 'take',
  R("You touch it to your cheek. Still cool. Wet clay feels cold. Leave it.", i=ALL(F('claypot_drying'), {"notElapsed": ["claypotAt", 2]})),
  R("Pale and light, and room-warm against your cheek. Bone dry.", give('claypot_dry'), unset('claypot_drying'), sset('claypot_dried'), i=ALL(F('claypot_drying'), {"elapsed": ["claypotAt", 2]})))
K.rules('fire', 'benches', 'look',
  R("Under the bench, your pot, drying in the shade.", i=F('claypot_drying')))
K.rules('land', 'pond', 'use',
  R("You dip it full and hold it up. Not a drop through. Water in a piece of the hill, in your hands.", meter(spirit=1), w='claypot_fired'))

# ---- 35. Following Bigu ----
K.puzzle(id='bigu', order=35, title='Following Bigu', line='Bigu gets up, and looks back once.',
         opens=ALL({"act": 3}, {"seen": "kitchen"}), done=F('bigu_done'), where='land',
         nudge=['"She isn\'t going anywhere. She\'s going somewhere. Look where she sits."', '"Look at Bigu in the kitchen, then follow: the path, the woodpile, the pond\'s edge. Then stay."'],
         hints={'kitchen': 'Bigu is up early, sitting by the door as if it were open.', 'land': 'A gray tail, disappearing around something.'},
         steps=[{"t": "Bigu gets up", "done": F('bigu_1')}, {"t": "The sun on the path", "done": F('bigu_2')}, {"t": "The woodpile", "done": F('bigu_3')}, {"t": "Where she stops", "done": F('bigu_done')}])
K.rules('kitchen', 'cat', 'look',
  R("Bigu stands, stretches front, then back, and walks out the door without looking at you. At the step she stops, and looks back once.", sset('bigu_1'), focus('bigu'), i=ALL(PZ('bigu'), NF('bigu_1'))))
K.hotspot('land', {"id": "bigu_walk", "name": "Bigu on the Path", "rect": [300, 935, 120, 60], "if": ALL(PZ('bigu'), F('bigu_1'), NF('bigu_2')),
  "art": [{"brush": "cat", "x": 360, "y": 975, "s": 0.7, "color": "#8a8a90"}],
  "actions": {"look": R("She sits in the first patch of sun on the path, washing a paw as if nothing else were happening. When you come close she gets up and walks toward the woodpile.", sset('bigu_2')),
              "take": R("Bigu becomes liquid and pours out of your arms. She sits a little farther off and waits."),
              "speak": R("\"Where are we going?\" She keeps walking. Questions aren't the point."),
              "stay": R("You wait. So does she. Then she gets up and walks toward the woodpile.", sset('bigu_2'))}})
K.art('land', {"brush": "cat", "x": 170, "y": 955, "s": 0.6, "color": "#8a8a90", "if": ALL(PZ('bigu'), F('bigu_3'), NF('bigu_done'))})
K.rules('land', 'seasoned', 'look',
  R("Bigu on top of the woodpile, eyes half closed. She looks at you once, a long look, and drops down the far side, toward the pond.", sset('bigu_3'), i=ALL(PZ('bigu'), F('bigu_2'), NF('bigu_3'))))
K.hotspot('land', {"id": "bigu_rock", "name": "Flat Warm Stone", "rect": [80, 925, 140, 70], "if": ANY(ALL(PZ('bigu'), F('bigu_3')), F('bigu_done')),
  "art": [{"ellipse": [150, 965, 58, 18], "fill": "#a8a090"}],
  "actions": {
    "look": [R("A flat stone at the pond's edge, still warm. You come back here sometimes.", i=F('bigu_done')),
             R("Bigu is curled on a flat stone at the pond's edge, half in the early sun. There's room beside her.")],
    "make": R("There's nothing to make here. That seems to be the point."),
    "use": R("She opens one eye at it, and closes it again. Not that.", w='*'),
    "take": R("Bigu becomes liquid and pours out of your arms, back onto the stone."),
    "listen": R("Her purr slows until it matches your breathing. Or yours slows. She's waiting for something. Maybe for you to stop."),
    "speak": R("She doesn't answer. The pond doesn't either. It seems to be the same answer."),
    "stay": [R("You sit again. It's still here.", meter(spirit=1), i=F('bigu_done')),
             R("You sit. You don't do anything. A dragonfly lands on your knee and leaves. The pond does its work. The grass does its work. Bigu breathes. Somewhere in the middle of it you stop being the one who is sitting, and there's just the sitting, and the sun moving over all of it. Thank you master Bigu.",
               sset('bigu_done'), evo(3), meter(spirit=2), clock(0.5), ripple('You followed Bigu to the pond and sat. The land did the rest.', 'bigu'))]}})

# ---- 41. The berry screen: one layer, shade, moving air, a cloth, and turning ----
K.puzzle(id='berryscreen', order=41, title='Fuzz on the Screen', line='Berries should dry sweet. These are going gray.',
         opens=ALL({"phase": "Early Summer"}, F('gotBerries')), done=ANY(F('berry_done'), F('berriesDrying')), where='orchard',
         fades=ALL({"phase": "Late Summer"}, NF('berry_heaped')), fadeText='The berries are long gone, eaten fresh or by the birds. Next year.',
         nudge=['"What does fruit need to dry, that a heap doesn\'t give it?"', '"One layer. Shade, not sun, where the air moves. A thin cloth against the birds. Then turn them."'],
         hints={'orchard': 'Over the drying screen, a cloud of small flies.'},
         steps=[{"t": "On the screen", "done": ANY(F('berry_heaped'), F('berry_done'))}, {"t": "One layer", "done": ANY(F('berry_spread'), F('berry_done'))},
                {"t": "Shade and air", "done": ANY(F('berry_shade'), F('berry_done'))}, {"t": "Against the birds", "done": ANY(F('berry_covered'), F('berry_done'))},
                {"t": "Turn them", "done": F('berry_done')}],
         cues=[{"if": ALL(F('berry_heaped'), NF('berry_spread'), {"elapsed": ["berryAt", 1]}), "text": "Out at the drying screen, a cloud of small flies over the berries."}],
         waiting=ALL(F('berry_heaped'), NF('berry_spread'), {"notElapsed": ["berryAt", 1]}))
K.item('berry_gauze', {"name": "Cheesecloth", "look": "Thin as breath. Keeps the birds and flies off, lets the air through.", "glyph": {"shape": "paper", "color": "#f0ece0", "color2": "#d8d0b8"}})
K.rules('orchard', 'screen', 'use',
  R("You tip the basket out onto the screen in one deep, glossy heap, right out in the sun. Done, you think.", take('berries'), sset('berry_heaped'), mark('berryAt'), clock(0.5), focus('berryscreen'), i=ALL(PZ('berryscreen'), NF('berry_heaped')), w='berries'),
  R("Too heavy. It would hold the damp in. Something thin, that breathes.", i=PZ('berryscreen'), w='hailcloth'),
  R("The cloth keeps the birds off. But the top layer is still cooking black in the sun.", sset('berry_covered'), take('berry_gauze'), i=ALL(F('berry_spread'), NF('berry_shade')), w='berry_gauze'),
  R("You lay the cheesecloth over them and weigh the corners with stones. The jays complain from the apple tree.", take('berry_gauze'), sset('berry_covered'), i=F('berry_spread'), w='berry_gauze'),
  R("Spread them first. A cloth over a heap is just a lid.", w='berry_gauze'))
K.rules('orchard', 'screen', 'look',
  R("One layer, in the moving shade, under the cloth. They're shriveling the right way.", i=ALL(F('berry_covered'), F('berry_shade'), NF('berry_done'))),
  R("Fuzz. The middle of the heap has gone soft and gray, the top ones scorched black in the sun, and the birds have had their share. If something eats the berries, they were meant to be eaten. The bottom ones are still good.", sset('berry_mold'), i=ALL(F('berry_heaped'), NF('berry_spread'), {"elapsed": ["berryAt", 1]})),
  R("The heap is warm in the middle, and sticky. Flies are interested.", i=ALL(F('berry_heaped'), NF('berry_spread'))))
K.rules('orchard', 'screen', 'make',
  R("You turn them, every one, morning and evening, for days. They shrivel to sweet, leathery nuggets that rattle in the jar. Dry.", give('dried_berries'), sset('berry_done'), skill('drying'), meter(food=1), evo(1), clock(1),
    ripple('Your berries molded in a heap. The second time, you dried them right.', 'berries'), i=ALL(F('berry_covered'), F('berry_shade'), NF('berry_done'))),
  R("You turn them. The top layer is still cooking black in the sun.", i=ALL(F('berry_covered'), NF('berry_shade'))),
  R("You turn them. A jay lands on the edge of the screen and takes one, looking right at you.", i=ALL(F('berry_shade'), NF('berry_covered'))),
  R("You turn them. Out here in the full sun the other side just bakes, and a jay is watching. Shade, and something over them.", i=ALL(F('berry_spread'), NF('berry_covered'), NF('berry_shade'))),
  R("You pick out every soft gray one and spread the rest out, one layer, no berry touching another.", sset('berry_spread'), i=ALL(F('berry_heaped'), NF('berry_spread'))))
K.rules('orchard', 'screen', 'take',
  R("You carry the screen, sawhorses and all, into the dappled shade under the apples, where the air moves through.", sset('berry_shade'), i=ALL(F('berry_spread'), NF('berry_shade'))),
  R("Moving a heap just moves the problem.", i=ALL(F('berry_heaped'), NF('berry_spread'))))
K.hotspot('orchard', {"id": "berry_cloth", "name": "Roll of Cheesecloth", "rect": [560, 890, 110, 60], "if": ALL(PZ('berryscreen'), F('berry_heaped'), NF('berry_cloth')),
  "art": [{"rect": [575, 905, 80, 30], "fill": "#f0ece0", "r": 10, "tag": "chains_f"}],
  "actions": {"look": R("A roll of cheesecloth, wedged under a sawhorse someone moved. Thin as breath."),
              "take": R("You take the cheesecloth. It weighs nothing.", give('berry_gauze'), sset('berry_cloth'))}})

# ---- 57. The hide that won't wait ----
K.puzzle(id='hide', order=57, title="The Hide Won't Wait", line='A raw hide, and the days going by.',
         opens=ANY(F('hideReady'), F('hide_have')), done=F('hide_done'), where='craft',
         nudge=['"Skin wants to be skin, or leather. Leave it, and it chooses board."', '"Lace it on the craft room frame soon, then work it as it dries. If it\'s gone stiff, soak it first."'],
         hints={'butchery': 'The hide lies rolled by the wall. Hides don\'t wait long.', 'craft': 'The hide frame stands empty, the blade beside it.'},
         steps=[{"t": "Take the hide", "done": ANY(F('hide_have'), F('hide_done'))}, {"t": "On the frame", "done": ANY(F('hide_framed'), F('hide_done'))}, {"t": "Work it soft", "done": F('hide_done')}],
         cues=[{"if": ALL(F('hide_have'), NF('hide_framed'), NF('hide_stiff'), {"elapsed": ["hideAt", 4]}), "text": "The rolled hide has gone stiff at the edges. It wants water before the frame."},
               {"if": ALL(F('hide_framed'), NF('hide_done'), {"elapsed": ["hideFrameAt", 3]}), "text": "In the craft room, the hide on the frame is drying hard. It needed working."}])
# the hide is never only a wait: it is always asking for hands, so it has cues and no waiting state
K.rules('butchery', 'hidepile', 'take',
  R("You heft the rolled hide. Heavy, and already a little stiff at the edges. Hides don't wait long.", give('hide'), unset('hideReady'), sset('hide_have'), mark('hideAt'), focus('hide')))
SOAK = "You sink it in the water overnight. By morning it's limp and heavy again, and smells like the river."
K.combo('hide', 'water_bucket', SOAK, [sset('hide_soaked'), unset('hide_stiff'), mark('hideAt'), clock(0.5)], cond=F('hide_stiff'))
K.rules('river', 'water', 'use', R(SOAK, sset('hide_soaked'), unset('hide_stiff'), mark('hideAt'), clock(0.5), i=F('hide_stiff'), w='hide'))
K.rules('land', 'pond', 'use', R(SOAK, sset('hide_soaked'), unset('hide_stiff'), mark('hideAt'), clock(0.5), i=F('hide_stiff'), w='hide'))
K.rules('craft', 'frame', 'use',
  R("It's dried in its folds, stiff as a board, creased where it lay. It won't stretch like this. Rawhide wants water before it will move again.", sset('hide_stiff'), i=ANY(F('hide_stiff'), ALL(F('hide_have'), {"elapsed": ["hideAt", 4]})), w='hide'),
  R("You lace it into the frame all the way round and take the dull blade to the flesh side, every scrap of fat and membrane. It pulls tight as a drum. Now, as it dries, it has to be worked.", take('hide'), sset('hide_framed'), mark('hideFrameAt'), w='hide'),
  R("You wet it down from the bucket, slowly, until it gives under your thumb again.", mark('hideFrameAt'), unset('hide_hard'), i=ALL(F('hide_framed'), F('hide_hard')), w='water_bucket'))
K.rules('craft', 'frame', 'make',
  R("It's dried hard on the frame, a drum you could beat. It needed working while it dried. Wet it down and start again.", sset('hide_hard'), i=ALL(F('hide_framed'), NF('hide_done'), ANY(F('hide_hard'), {"elapsed": ["hideFrameAt", 3]}))),
  R("As it dries you work it, over the edge of the frame, back and forth, pulling and stretching, hour after hour, until it goes from drum to cloth. Soft, pale, warm in the hand. A rug for the cold floor.",
    give('rug'), sset('hide_done'), skill('hide'), clock(1), evo(1), ripple("You worked the hide soft before it could set.", 'hide'), i=ALL(F('hide_framed'), NF('hide_done'))),
  R("Nothing on the frame but the laces.", i=NF('hide_framed')))
K.rules('craft', 'frame', 'look',
  R("The hide laced tight in the frame, waiting to be worked.", i=ALL(F('hide_framed'), NF('hide_done'))))

# ---- 59. The crayon wall: one figure missing ----
K.puzzle(id='crayonwall', order=59, title='Who Is Missing', line='On the crayon wall, an outline nobody colored in.',
         opens=ALL({"act": 4}, {"seen": "underhill"}), done=F('crayon_done'), where='underhill',
         nudge=['"Where did this all start for you? Go back to the first thing someone left you."', '"The mailbox at the gate. Its flag is up again. A crayon, in the back."'],
         hints={'underhill': 'Along the bottom of the wall, a gap in the crayon.', 'gate': 'The mailbox flag is up. You didn\'t put it up.'},
         steps=[{"t": "The gap", "done": F('crayon_gap')}, {"t": "Her crayon", "done": ANY(F('crayon_got'), F('crayon_done'))}, {"t": "Draw who's missing", "done": F('crayon_done')}])
K.item('crayon_stub', {"name": "Sky-Blue Crayon", "look": "Worn to a nub, the color of the morning sky. Scratched into the paper: A.", "glyph": {"shape": "thermo", "color": "#8ab8e0", "color2": "#5a88b0"}})
K.rules('underhill', 'walls', 'look',
  R("Along the bottom, all of it again in crayon: the goats, the pile, the fire, and the family in every place you worked this year. At the fire circle, among them, an outline nobody filled in. It's holding the small girl's hand.", sset('crayon_gap'), focus('crayonwall'), i=ALL(PZ('crayonwall'), NF('crayon_gap'))),
  R("The outline at the fire circle is filled in now, sky blue. It looks different each time you look.", i=F('crayon_done')))
K.rules('underhill', 'walls', 'use',
  R("Charcoal smudges into a gray ghost and rubs right off. It wants her color.", i=PZ('crayonwall'), w='ash'),
  R("", {"choice": {"prompt": "Who do you draw in the outline?", "options": [
      {"text": "Yourself.", "then": [R("You draw yourself, holding her hand. The crayon knows the way. When you step back, the face is one you know, and also isn't.", take('crayon_stub'), sset(['crayon_done', 'crayon_me']), evo(3), ripple('You drew yourself into the outline on the crayon wall.', 'wall'))]},
      {"text": "Them. All of them, again.", "then": [R("You color in the outline as one of them: tall, short, round, small, a cat at the feet. It takes all the blue there is. When you step back, they're all holding your hand too. The friends you have are just as much you as you are them.", take('crayon_stub'), sset(['crayon_done', 'crayon_them']), evo(3), ripple('You drew the family into the outline on the crayon wall.', 'wall'))]},
      {"text": "Leave it open. Just trace the line.", "then": [R("You trace the outline once, in blue, and leave the middle empty. Anyone could stand there. You did. Someone will.", take('crayon_stub'), sset(['crayon_done', 'crayon_open']), evo(3), ripple('You left the outline open on the crayon wall, for whoever comes.', 'wall'))]}]}},
    i=F('crayon_gap'), w='crayon_stub'))
K.rules('gate', 'mailbox', 'look',
  R("The mailbox flag is up again. You didn't put it up.", i=ALL(F('crayon_gap'), NF('crayon_got'))))
K.rules('gate', 'mailbox', 'open',
  R("Far in the back, behind where the letter was, something rolls: a stub of crayon, the color of the morning sky. Scratched into its paper: A. You put the flag down.", give('crayon_stub'), sset('crayon_got'), i=ALL(F('crayon_gap'), NF('crayon_got'))))


# the crows' blue crayon (chains_e) works on the wall too: it's the same blue
import copy as _cp
_wall = K.hs('underhill', 'walls')['actions']['use']
for _r in [r for r in _wall if r.get('with') == 'crayon_stub' and r.get('tag') == K.tag]:
    _n = json.loads(json.dumps(_r).replace('crayon_stub', 'crow_crayon'))
    _wall.insert(_wall.index(_r), _n)
K.save()
print('chains_f: clay pot, Bigu, berry screen, hide, crayon wall')
