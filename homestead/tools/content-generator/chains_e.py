"""Puzzle chains, set E: the first strange thing at the gate, the green wood, the ducks and
the slugs, the crows' gifts, the pigs who till.

Safe to re-run. Run after chains_d.py.
"""
from chainlib import *
K = Kit('chains_e')

def art(rid, cond, *shapes):
    # every shape carries a condition, so pickups2.py never claims it for a take-able hotspot
    K.art(rid, *[dict(a, **{"if": cond}) for a in shapes])

# =====================================================================
# window, 3: Breath on Glass (the first minutes, at the gate)
# =====================================================================
W = 'window'
K.puzzle(id=W, order=3, title='Breath on Glass', line='A lantern on the gatepost, fogged from the inside.',
         opens={"seen": "gate"}, done=F('win_hills'), where='gate',
         doneText='Someone drew this place before you got here. Someone drew you.',
         fades={"phase": "Early Summer"}, fadeText='The lantern on the gatepost is clear glass now. Whatever drew in it has gone on ahead of you.',
         nudge=['"Glass fogs from the warm side. What is warm inside a cold lantern?"', '"Open the little lantern on the gatepost. Then look up at the hills."'],
         hints={'gate': 'On the left gatepost, a lantern. Its glass is fogged, though it isn\'t lit.'},
         steps=[{"t": "The fogged lantern", "done": F('win_seen')}, {"t": "Open it", "done": F('win_drawn')}, {"t": "Find the drawing in the world", "done": F('win_hills')}])
art('gate', {"not": {"flag": "win_never"}},
    {"path": "M612 380 v18", "stroke": "#3a2a1a", "width": 4},
    {"rect": [592, 398, 40, 56], "fill": "#2e2418", "r": 6},
    {"rect": [598, 406, 28, 40], "fill": "#e8e4dc", "r": 4, "opacity": 0.85},
    {"ellipse": [612, 426, 10, 14], "fill": "#ffffff", "opacity": 0.5, "noEdge": True})
K.hotspot('gate', {"id": "win_lantern", "name": "Fogged Lantern", "rect": [566, 372, 92, 96],
  "actions": {
    "look": [R("Clear glass now, cold and unlit. You could swear it's still warm.", i=F('win_drawn')),
             R("An old tin lantern on a nail. No flame, no wick, cold to the touch. The glass is fogged from the inside, the way a window fogs when someone breathes on it from a warm room.", sset('win_seen'), focus(W))],
    "open": [R("The little door swings. The drawing is gone, but the glass is still warm.", i=F('win_drawn')),
             R("You open the little door. Warm air breathes out, smelling of bread. On the inside of the glass, drawn in the fog by a small finger: a gate, three hills, a house with smoke, and a stick person at the gate. Under it, careful letters: YOU. Then the fog closes over it.",
               sset('win_drawn', 'win_seen'), focus(W), evo(1))],
    "take": "It's nailed to the post, and it seems to belong there.",
    "speak": [R("You breathe on the glass. Your own breath fogs it, and for a moment, a small finger draws a line through it from the other side.", sset('win_seen'), i=NF('win_drawn')),
              R("Your breath on the glass. Nothing draws back. Not now.")]}})
hills = K.hs('gate', 'hills')
old_do = (hills['actions'].get('look') or {}).get('do', []) if isinstance(hills['actions'].get('look'), dict) else []
K.rules('gate', 'hills', 'look',
  R("Three hills, the same three, in the same order. Where the drawing had smoke, a thread of smoke goes up from behind the second one, though nobody should be home. The drawing was a map.",
    *old_do, sset('win_hills'), i=ALL(F('win_drawn'), NF('win_hills'))))

# =====================================================================
# woodpile, 15: Green Wood
# =====================================================================
WP = 'woodpile'
K.puzzle(id=WP, order=15, title='Green Wood', line='The fresh rounds weep sap. They thud when they knock.',
         opens=ALL(F('stoveLit'), {"phase": "Early Summer"}), done=ALL(F('wood_stacked'), F('wood_knock')), where='land',
         doneText='Wood split for a winter you won\'t see. Somebody split the old stack for you.',
         nudge=['"Wet wood keeps its water behind its bark. How do you let the water out?"', '"Split the fresh rounds, stack them bark up where sun and wind can reach. Then knock yours against the old stack."'],
         hints={'land': 'By the woodpile, the fresh pine rounds still weep sap.'},
         steps=[{"t": "Why it won't burn", "done": ANY(F('wood_seen'), F('wood_hiss'))}, {"t": "Split it", "done": F('wood_split')},
                {"t": "Stack it where the air moves", "done": F('wood_stacked')}, {"t": "The knock", "done": F('wood_knock')}])
K.item('wood_quarters', {"name": "Split Green Pine", "look": "Pale and wet inside, sticky at the ends. Smells like a Christmas you half remember.", "glyph": {"shape": "straw", "color": "#d8c890", "color2": "#a89060"}, "size": 2})
K.rules('land', 'fresh', 'look',
  R("Rounds downed in the spring wind. Sap beads on the cut ends like sweat. You knock two together: a dull, wet thud.", sset('wood_seen'), focus(WP), i=ALL(PZ(WP), NF('wood_split'))))
K.rules('land', 'fresh', 'make',
  R("Split already. Now it needs the air.", i=F('wood_split')),
  R("You stand a round on the chopping block and bring the old maul down. It splits with a wet crack, pale inside, darker toward the bark. Then another. A barrow of quarters.", give('wood_quarters'), sset('wood_split', 'wood_seen'), clock(0.5), focus(WP), i=PZ(WP)))
K.rules('kitchen', 'stove', 'use',
  R("It hisses. Steam whistles out of the ends, sap bubbles, the fire sinks to a red sulk. Not fire. Water, being boiled out of wood.", sset('wood_hiss'), focus(WP), i=ALL(PZ(WP), F('stoveLit')), w='wet_wood'))
K.rules('land', 'seasoned', 'use',
  R("Whole rounds keep their water locked behind the bark. Split them first, so it has somewhere to go.", i=PZ(WP), w='wet_wood'),
  R("Not on the old stack: that's dry, and yours would wet it. Beside it, on the empty rails. You lay them bark up, cut ends to the wind, a row off the ground in the sun.", take('wood_quarters'), sset('wood_stacked'), mark('wood_at'), clock(0.5), w='wood_quarters'))
K.rules('land', 'house', 'use',
  R("Against the north wall, in the shade, out of the wind? Wood dries in sun and moving air.", w='wood_quarters'))
K.rules('land', 'pasture', 'use',
  R("On the ground it would drink the ground. Off the ground, on rails.", w='wood_quarters'))
K.rules('land', 'seasoned', 'take',
  R("You knock a piece from the old stack against one of yours. Theirs rings clean and hollow, like a bell. Yours thuds, like a boot. A year, the ring says. Maybe two. Not for you. For whoever's here next winter.",
    sset('wood_knock'), evo(2), meter(spirit=1), ripple('You split green wood for a winter you won\'t see.', 'woodpile'), i=ALL(F('wood_stacked'), F('wood_thud'), NF('wood_knock'))))
art('land', F('wood_stacked'), {"brush": "planks", "area": [80, 610, 230, 40], "dir": "h", "w": 30, "color": "#c8b07a"})
K.hotspot('land', {"id": "wood_stack", "name": "Your Green Stack", "rect": [70, 600, 250, 60], "if": F('wood_stacked'),
  "actions": {"look": "Your split pine, bark up on the rails, pale ends to the wind. It smells like a forest drying.",
              "take": [R("You knock two of your pieces together. A dull thud. Still wet inside. Wait. What does the old stack say?", sset('wood_thud'), focus(WP), i=NF('wood_knock')),
                       R("Leave it. It isn't yours to burn. It's next winter's.")],
              "speak": "\"Take your time.\" It will."}})

# =====================================================================
# ducks, 21: Lace (slugs in the cabbage)
# =====================================================================
D = 'ducks'
K.puzzle(id=D, order=21, title='Lace', line='The cabbages are turning to lace overnight.',
         opens=ALL({"phase": "Early Summer"}, F('barnAwake')), done=F('duck_done'), where='garden',
         fades={"phase": "Early Fall"}, fadeText='The cabbages toughen up. Whatever was eating them has moved on.',
         nudge=['"Who eats in the dark, and who gets up earlier than they do?"', '"Slugs feed at night. Call the ducks, and walk them to the cabbage at first light."'],
         hints={'garden': 'Silver trails cross the soil by the cabbages.', 'land': 'The ducks are up before anybody, looking for something to eat.'},
         steps=[{"t": "Who ate the cabbage", "done": F('duck_lace')}, {"t": "Someone hungrier", "done": F('duck_called')}, {"t": "First light", "done": F('duck_done')}])
K.rules('garden', 'cabbage', 'look',
  R("Lace. Every outer leaf eaten to lace, and silver trails crossing the soil in the dew. Nothing to see by day. Something comes at night.", sset('duck_lace'), focus(D), i=ALL(PZ(D), NF('duck_lace'), NF('duck_called'))),
  R("At first light three ducks file in through the gate, the drake in front, and go down the cabbage row like a work crew. Dabble, gulp, dabble. In an hour there isn't a slug in the garden. The drake looks at you as if it was all his idea. You let him have it.",
    sset('duck_done'), meter(food=1), evo(1), ripple('You walked the ducks through the cabbage at first light.', 'ducks'), i=ALL(F('duck_called'), NF('duck_done'))))
K.rules('garden', 'cabbage', 'take',
  R("You pick slugs by hand until your fingers are slick. Forty. Tomorrow there are forty more. Something out there is better at this than you.", i=ALL(PZ(D), NF('duck_done'))))
K.rules('garden', 'cabbage', 'use',
  R("Salt on slugs is salt in the soil, too. The cabbage wants neither.", i=PZ(D), w='salt'),
  R("A ring of ash holds them off until the dew. Then the ash is mud.", i=PZ(D), w='ash'),
  R("They'd love the eggs. They're not the ones eating the cabbage.", i=PZ(D), w='eggs'))
K.rules('land', 'ducks', 'speak',
  R("\"Come on, then.\" They come at once, in a line, the drake in front, talking about it the whole way. They follow you to the garden gate at first light like it was their idea.",
    sset('duck_called'), focus(D), i=ALL(PZ(D), F('duck_lace'), NF('duck_called'))))
K.rules('land', 'ducks', 'take',
  R("You try to carry a duck. The duck has opinions. Ducks are walked, not carried.", i=ALL(PZ(D), F('duck_lace'), NF('duck_called'))))

# =====================================================================
# crows, 31: Gifts on the Stone
# =====================================================================
CR = 'crows'
FOOD = ['scraps', 'bread', 'eggs', 'washed_eggs', 'berries', 'dried_berries', 'cheese', 'corn', 'apples', 'meat']
GIFTS = ["On the stone: a brass button with an anchor on it, polished by a beak.",
         "On the stone: a twig, stripped and bent into the shape of a key. It doesn't open anything. Probably.",
         "On the stone: a blue glass bead, the blue of the sky right after rain."]
K.puzzle(id=CR, order=31, title='Gifts on the Stone', line='The white-feathered crow watches you, waiting.',
         opens=ANY(F('crowsFed'), F('crowsScared')), done=F('crow_done'), where='land',
         nudge=['"They remember faces. What do you give someone you want to know?"', '"Leave food on the flat stone by the crow post, walk away, come back later. Again."'],
         hints={'land': 'A flat stone at the foot of the crow post, swept clean, as if someone keeps it.'},
         steps=[{"t": "Leave something", "done": ANY(F('crow_left'), {"count": ["crow_gifts", ">=", 1]})},
                {"t": "Three gifts back", "done": {"count": ["crow_gifts", ">=", 3]}}, {"t": "The last gift", "done": F('crow_done')}])
K.item('crow_crayon', {"name": "Blue Crayon Stub", "look": "Worn down to a nub, paper peeled, the end rubbed flat. Someone small held it hard. A pocket-sized piece of the sky.", "glyph": {"shape": "thermo", "color": "#4a7ac8", "color2": "#2a4a8a"}, "keep": True})
CRCOND = ANY(PZ(CR), F('crow_done'))
art('land', CRCOND, {"ellipse": [1140, 538, 40, 12], "fill": "#9a948a"}, {"ellipse": [1140, 534, 34, 8], "fill": "#b4aea2", "noEdge": True})
use = [R("They want something to eat. Not that.", i=NF('crow_left'), w='*')]
for f in FOOD:
    use.insert(0, R("You leave it on the flat stone and walk away without looking back. Behind you, a click of a beak.", take(f), sset('crow_left'), mark('crow_at'), focus(CR), i=ALL(NF('crow_left'), NF('crow_done')), w=f))
use.insert(0, R("Something's already there for them. Let them come.", i=F('crow_left'), w='*'))
look = [R("Swept clean. The white-feathered crow sits on the post and doesn't need anything from you now.", i=F('crow_done')),
        R("Your offering sits there. The crows are watching it from the cottonwood, and you. Come back later.", i=ALL(F('crow_left'), {"notElapsed": ["crow_at", 1]})),
        R("On the stone, where the food was: a stub of blue crayon, worn to a nub, the paper peeled. It's Amiya's blue, the blue of every sky in her drawings. The white-feathered crow bobs twice, and flies.",
          give('crow_crayon'), unset('crow_left'), sset('crow_done'), evo(2), meter(spirit=1), ripple('The crows brought you Amiya\'s blue crayon.', 'crows'),
          i=ALL(F('crow_left'), {"count": ["crow_gifts", ">=", 3]}))]
for n, g in reversed(list(enumerate(GIFTS))):
    look.insert(2, R(g + (" The food is gone." if n == 0 else ""), unset('crow_left'), {"inc": "crow_gifts"}, meter(spirit=1),
                     i=ALL(F('crow_left'), {"count": ["crow_gifts", "==", n]})))
look.append(R("A flat stone at the foot of the crow post, swept clean. The white-feathered one watches you look at it.", focus(CR)))
K.hotspot('land', {"id": "crow_stone", "name": "Flat Stone by the Post", "rect": [1095, 515, 90, 45], "if": CRCOND,
  "actions": {"look": look, "use": use,
              "take": "It's their table now. You leave it.",
              "speak": R("You say thank you, out loud, to a stone. The crow on the post answers with the sound of a gate opening.")}})

# =====================================================================
# pigs, 43: The Pigs Who Till
# =====================================================================
P = 'pigs'
K.puzzle(id=P, order=43, title='The Pigs Who Till', line='The pen is empty. Under the fence, a trench.',
         opens=ALL({"phase": "Late Summer"}, F('barnAwake')), done=ALL(F('pigs_tilling'), F('pigs_fixed')), where='orchard',
         doneText='Turnip and Fig, working the bed you needed worked, as if they\'d been waiting for you to ask.',
         nudge=['"They\'re tilling. Where do you need tilling?"', '"Fence panels from the build site: pen them on the spent potato bed. Then fill the trench with something too heavy to root."'],
         hints={'barn': 'A trench under the pig fence, big enough to lie in.', 'orchard': 'Grunting in the windfalls.', 'build': 'Old fence panels lean against the shed.'},
         steps=[{"t": "Where they went", "done": F('pigs_found')}, {"t": "Give them a job", "done": F('pigs_tilling')}, {"t": "Mend the trench", "done": F('pigs_fixed')}])
K.item('pig_panels', {"name": "Fence Panels", "look": "Two old hog panels, rusty, springy, still strong.", "glyph": {"shape": "fork", "color": "#8a8a80"}, "size": 2})
K.rules('barn', 'pigs', 'look',
  R("The pen is empty. Under the fence, a trench you could lie in, and two sets of hoofprints heading for the orchard.", focus(P), i=ALL(PZ(P), NF('pigs_tilling'))),
  R("The trench is filled with green pine rounds. The pigs are out on the potato bed, working.", i=ALL(F('pigs_fixed'), F('pigs_tilling'), NF('pigs_back'))))
K.rules('barn', 'pigs', 'use',
  R("You roll the heavy green rounds into the trench, end to end along the fence. Too heavy to root under. The wood that wouldn't burn is good for something after all.", take('wet_wood'), sset('pigs_fixed'), clock(0.5), i=ALL(PZ(P), NF('pigs_fixed')), w='wet_wood'),
  R("Split pine is too light. They'd shove it aside. Something heavy, whole.", i=ALL(PZ(P), NF('pigs_fixed')), w='wood_quarters'),
  R("They'd eat it.", i=ALL(PZ(P), NF('pigs_fixed')), w='straw'),
  R("Loose dirt in a pig trench is an invitation.", i=ALL(PZ(P), NF('pigs_fixed')), w='clay_soil'))
art('orchard', ALL(PZ(P), NF('pigs_tilling')), {"brush": "pig", "x": 1290, "y": 870, "s": 0.8, "color": "#c8703a"}, {"brush": "pig", "x": 1420, "y": 900, "s": 0.8, "color": "#2a2420"})
K.hotspot('orchard', {"id": "pigs_loose", "name": "Pigs in the Windfalls", "rect": [1220, 820, 290, 150], "if": ALL(PZ(P), NF('pigs_tilling')),
  "actions": {
    "look": R("Turnip and Fig, deep in the windfalls, rooting the orchard floor into a plowed field. Every weed, every root, turned. They look up at you, muddy to the eyes, delighted.", sset('pigs_found'), focus(P)),
    "take": R("You chase. They circle. Pigs are smarter than you and have more time.", sset('pigs_found')),
    "use": [R("They follow the bucket home at a trot, and they're out again by noon. They don't want home. They want work.", sset('pigs_found'), w='scraps'),
            R("They follow the apples home, and they're out again by noon. They don't want home. They want work.", sset('pigs_found'), w='apples'),
            R("Pen them here and they'll root the apple roots bare. Somewhere that wants turning.", w='pig_panels'),
            R("They're busy.", w='*')],
    "speak": "\"What are you doing?\" Fig grunts. Clearly: plowing."}})
K.hotspot('build', {"id": "pig_stack", "name": "Old Fence Panels", "rect": [1340, 700, 180, 90], "if": ALL(PZ(P), NF('pigs_got')),
  "art": [{"rect": [1350, 705, 160, 70], "fill": "none", "stroke": "#8a8a80", "width": 3, "if": ALL(PZ(P), NF('pigs_got'))}],
  "actions": {"look": "Two old hog panels leaning on the shed, rusty and springy.",
              "take": R("You drag the panels out. Light enough for one, awkward enough for three.", give('pig_panels'), sset('pigs_got'), focus(P))}})
K.rules('garden', 'potatoes', 'use',
  R("You stake the panels in a square around the spent potato bed and rattle the scrap bucket. They come at a trot, and in a day the whole bed is turned: weeds, roots, the potatoes you missed, all of it, manured as they go. Plowing, the old way, by pig.",
    take('pig_panels'), sset('pigs_tilling'), evo(2), ripple('You let the pigs till the spent potato bed.', 'pigs'), i=ALL(PZ(P), F('dugPotatoes')), w='pig_panels'),
  R("The potatoes are still growing in there. Dig them first, then let the pigs at what's left.", i=PZ(P), w='pig_panels'))

K.save()
print('chains_e: window, woodpile, ducks, crows, pigs')
