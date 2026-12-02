"""Puzzle chains C: the build site, the calendar room, the garden, the herb room, the cellar.

  wall (22)      The Cracked Wall: their top lift cracked; a test of your own cracks too;
                 the jar said sand; sand on the tarp, then tread it. (Also the living roof,
                 done by hand: the sag test, heavy timbers, the membrane, then soil.)
  calendar (26)  The Calendar Cards: eight blank cards, each with a line that points at a
                 place. A card goes up once you've lived it, or found where the land wrote it.
  hailwatch (32) Hail Watch: cloth laid flat would be beaten into the leaves; the wire hoops
                 rusted away; green willow from the river, bent into hoops; cloth over hoops.
  loupe (40)     The Loupe Cabinet: pencil under the note, too small to read; little drawers
                 with tiny landscapes; the ones you've been to open; the middle one is theirs.
  squash (54)    Squash That Wouldn't Keep: cure before you store. Potatoes 10-14 days warm and
                 dark (the shed); squash 80-85°F for 10-14 days (under the cold frame's glass).

Quizzes turned into doing (the tempting quick way has a consequence and a clue, never a dead
end; the right way sets the same flags and skills the old right answer did): the cob tarp,
the shed roof, the calendar cards, hardening off, planting out, garlic (when, and how deep),
curing potatoes, the cellar bins.
Safe to re-run. Run after chains.py.
"""
from itertools import combinations
from chainlib import *
K = Kit('chains_c')


def drop_choice(rid, hid, verb, prompt_start, cond=None):
    """Remove an old quiz rule (a rule whose effect is a choice with this prompt)."""
    h = K.hs(rid, hid)
    keep = []
    for r in h['actions'].get(verb, []):
        do = r.get('do', []) if isinstance(r, dict) else []
        if any(isinstance(d, dict) and 'choice' in d and d['choice'].get('prompt', '').startswith(prompt_start) for d in do) \
                and (cond is None or r.get('if') == cond or r.get('with') == cond):
            continue
        keep.append(r)
    h['actions'][verb] = keep


EF, ES = {"phase": "Early Fall"}, {"phase": "Early Summer"}
FRIEND = {"friend": True}

# ======================================================================================
# wall: The Cracked Wall (build site)
# ======================================================================================
K.puzzle(id='wall', order=22, title='The Cracked Wall', line='Their last lift cracked like a dry riverbed.',
         opens={"seen": "build"}, done=F('cobDone'), where='build',
         doneText='Clay to bind, sand for strength, straw to hold it. The wall closes in.',
         nudge=['"The jar told you what this earth is made of. All of it."', '"Sand. Shovel sand onto the tarp before you tread."'],
         hints={'build': 'Cracks across the top of the wall. Something was missing from that mix.'},
         steps=[{"t": "Learn what the earth is made of.", "done": F('jarTested')},
                {"t": "Give the clay what it lacks.", "show": F('jarTested'), "done": F('wall_sand')},
                {"t": "Tread it, and build.", "show": F('wall_sand'), "done": F('cobDone')}])

K.rules('build', 'wall', 'look',
        R("Shoulder high, and the top lift is crazed with cracks, fine as a dry riverbed. Your test lift too. Clay alone shrinks as it dries.",
          i=ALL(NF('cobDone'), F('wall_cracked'), NF('wall_sand'))),
        R("Earth walls, shoulder high, curved at the corners. The top lift is crazed with cracks, fine as a dry riverbed. Someone built that one in a hurry.",
          focus('wall'), i=NF('cobDone')))
K.rules('build', 'jar', 'look',
        R("Sand at the bottom, a thick band of it, then silt, then clay. The jar is clear about what this earth is mostly made of. Your cracked mix wasn't.",
          i=ALL(F('jarTested'), F('wall_cracked'), NF('wall_sand'))))
K.rules('build', 'sand', 'take',
        R("You shovel coarse, sharp sand onto the tarp: three, four shovels for every one of clay. The book's mix, near enough.",
          sset('wall_sand'), focus('wall'), i=ALL(F('jarTested'), NF('wall_sand'), NF('cobDone'))),
        R("It's on the tarp already, waiting for the clay.", i=ALL(F('wall_sand'), NF('cobDone'))))
K.rules('build', 'sand', 'make',
        R("You shovel coarse, sharp sand onto the tarp: three, four shovels for every one of clay.",
          sset('wall_sand'), focus('wall'), i=ALL(F('jarTested'), NF('wall_sand'), NF('cobDone'))))
# the tarp: no quiz. A mix without sand cracks; with sand, two people tread it into cob.
drop_choice('build', 'tarp', 'make', 'Clay subsoil, sand, straw, water')
HAS_CLAY = {"has": ["clay_soil", "straw"]}
K.rules('build', 'tarp', 'make',
        R("Clay, water and straw, trodden smooth. You build a test lift onto the wall and leave it overnight. By morning it's crazed with cracks, like theirs. Clay alone shrinks too much as it dries.",
          sset('wall_cracked'), focus('wall'), clock(1),
          i=ALL(F('jarTested'), NF('cobDone'), NF('wall_sand'), HAS_CLAY, NF('wall_cracked'))),
        R("Clay and straw and no sand: it will crack again. The jar said what this earth is made of.",
          i=ALL(F('jarTested'), NF('cobDone'), NF('wall_sand'), HAS_CLAY)),
        R("Clay and sand on the tarp with water. You and {friend} tread it barefoot, roll it with the tarp, tread again, then fold in straw until a twisted rope of it holds. Thick, kneaded handfuls onto the wall, a foot or less at a time, each lift drying a day or three before the next. Over the weeks the room closes in.",
          swap('clay_soil', 'bucket'), take('straw'), sset('cobDone'), meter(warmth=2, spirit=1), clock(2), skill('cob'),
          i=ALL(F('jarTested'), NF('cobDone'), F('wall_sand'), HAS_CLAY, FRIEND)),
        last=True)

# the living roof: no quiz. Try the load, sister the rafters, lay the membrane, then soil.
drop_choice('build', 'shed', 'make', 'A living roof')
K.hotspot('build', {"id": "timbers", "name": "Heavy Timbers", "rect": [1330, 560, 190, 110], "if": F('cc_roofSag'),
    "art": [{"rect": [1335, 610, 180, 22], "fill": "#8a6a42", "r": 3}, {"rect": [1345, 588, 170, 22], "fill": "#9a7a4e", "r": 3},
            {"rect": [1340, 632, 175, 22], "fill": "#7a5a36", "r": 3}],
    "actions": {
        "look": "Rough-sawn timbers under an old tarp, thick as your thigh. Somebody's plan for later.",
        "take": "Each one is a two-person carry, and it belongs on the roof.",
        "make": [R("Already up, sistered tight to the old rafters.", i=F('cc_rafters')),
                 R("One end of a timber in your arms, and nobody on the other. Not alone.", i={"friend": False}),
                 R("You and {friend} sister the heavy timbers onto the old rafters and deck it solid. The book wants an engineer's eye on any old roof. There's no engineer. You build heavier than you think you need.",
                   sset('cc_rafters'), clock(1))]}})
K.hotspot('build', {"id": "membrane", "name": "Roll of Black Rubber", "rect": [1350, 420, 160, 100], "if": F('cc_rafters'),
    "art": [{"ellipse": [1430, 470, 70, 30], "fill": "#2a2a2a"}, {"ellipse": [1500, 470, 12, 30], "fill": "#444"}],
    "actions": {
        "look": "EPDM membrane, rolled tight, a seam kit taped to it. Under soil, a leak is a leak you'll never find.",
        "take": "It's big and heavy, and it tears if it drags. It goes straight onto the roof.",
        "make": [R("It's down, seams sealed.", i=F('cc_membrane')),
                 R("It's big and heavy and it tears if it drags. Two people.", i={"friend": False}),
                 R("You unroll it slowly across the deck, seams sealed, edges turned up. The most careful layer.", sset('cc_membrane'), clock(0.5))]}})
K.rules('build', 'shed', 'make',
        R("You heave one bucket of soil onto a plank across the rafters. The plank bows. Soaked, a living roof weighs 25 to 40 pounds a square foot. These rafters were never built for that.",
          sset('cc_roofSag'), clock(0.25), i=NF('cc_roofSag')),
        R("Not on these rafters. Something heavier first.", i=NF('cc_rafters')),
        R("Soil straight onto boards, and the first long rain finds its way through. Under the soil goes the most careful layer.", i=NF('cc_membrane')),
        R("Then a drainage layer and a light growing mix, not topsoil, and sod. A roof that grows, and holds warmth in.",
          sset('roofDone'), meter(warmth=1, spirit=1), clock(2), skill('living_roof'), i=FRIEND),
        last=True)

# ======================================================================================
# calendar: The Calendar Cards
# ======================================================================================
CARDS = [  # (pinned text, riddle, lived it, where the land wrote it: (room, hotspot, clue))
    ("STARTING TOMATO SEEDS INDOORS: Late Spring, or before.", "Seeds indoors. The old window in the garden remembers when.",
     F('gotSeedlings'), ('garden', 'coldframe', "Scratched into the frame's wood, under the glass: SEEDS IN, FEBRUARY TO APRIL.")),
    ("TRANSPLANTING TOMATOES OUT: Early Summer, after the last frost.", "Tomatoes out. Ask the sky.",
     F('tomatoesPlanted'), ('garden', 'sky', "Snow still on the north faces. Last frost comes mid-May here, and can sneak into June. June 1st is a safe bet.")),
    ("STARTING A DRY CURE: when the cold comes.", "The cures. The salt barrel in the butchery knows.",
     {"skill": "dry_cure"}, ('butchery', 'salt', "Inked on the barrel's lid: NOVEMBER. THE COLD, THEN THE CURES.")),
    ("TURNING THE HOT PILE: every 5-7 days, while it's hot.", "Turning the pile. The hot bay's boards know.",
     {"skill": "compost_turn"}, ('compost', 'hotbay', "Burned into the hot bay's top board: TURN EVERY 5-7 DAYS, WHILE IT'S HOT.")),
    ("CURING POTATOES: right after digging, 10-14 days, before the cellar.", "Curing potatoes. The dark corner of the garden shed.",
     {"skill": "potato_curing"}, ('garden', 'shed', "Chalked on the door frame: POTATOES. 10-14 DAYS. WARM, DARK. THEN THE CELLAR.")),
    ("PLANTING GARLIC: mid-October, soil below 60°F.", "Garlic. Its own bed knows.",
     ANY(F('garlicPlanted'), F('soilCool')), ('garden', 'garlicbed', "Yoshua's stake reads GARLIC. On the back, small: OCT 15. SOIL UNDER 60.")),
    ("SQUASH AND ONIONS IN: before the hard freeze.", "Squash and onions in. The squash vines say.",
     {"skill": "squash_onions"}, ('garden', 'squash', "A wooden label among the vines: ALL IN BEFORE THE KILLING FROST. OCT 5-15.")),
    ("LAYING THE WINTER FIRE: from Late Summer on, before the cold.", "The winter fire. Look inside the woodbox.",
     F('winterFireLaid'), ('kitchen', 'woodbox', "Chalked inside the lid: OCTOBER. FIREWOOD IN.")),
]
K.puzzle(id='calendar', order=26, title='The Calendar Cards', line='Eight blank cards, and a line on each.',
         opens={"seen": "calendar"}, done=F('calendarDone'), where='calendar',
         doneText='"Read it as a rhythm, not a rulebook."',
         nudge=['"Each card says where to look. The land wrote it down somewhere."', '"Read the cards, go where they point, then come back and pin what you\'ve learned."'],
         hints={'calendar': 'Blank cards in a pot of pins. Each one carries a line.'})
READ = F('calendar_read')
for n, (pin, riddle, lived, (rid, hid, clue)) in enumerate(CARDS, 1):
    K.rules(rid, hid, 'look', R(clue, sset(f'calendar_k{n}'), focus('calendar'), i=ALL(READ, NF(f'calendar_k{n}'), NF(f'calendar_p{n}'))))
pins = [{"rules": [R(f"You pin a card: <b>{pin}</b>", sset(f'calendar_p{n}', 'calendar_new'),
                     i=ALL(NF(f'calendar_p{n}'), ANY(lived, F(f'calendar_k{n}'))))]}
        for n, (pin, _, lived, _) in enumerate(CARDS, 1)]
ALLPINNED = ALL(*[F(f'calendar_p{n}') for n in range(1, 9)])
pins.append({"rules": [
    R("The last card goes up, each season leaning on the one before. So that's how it fits.",
      sset('calendarDone'), skill('calendar'), meter(spirit=2), i=ALLPINNED),
    R("The blank ones wait. Their lines say where to look.", i=F('calendar_new')),
    R("Nothing you've lived yet fits a blank card. Read their lines again.")]})
pins.append({"unset": "calendar_new"})
K.rules('calendar', 'chart', 'look',
        R("Six painted bands, Late Spring to First Frost. Beneath them, eight blank cards, each with one line written on it.",
          sset('calendar_read'), focus('calendar'), i=ALL(NF('calendar_read'), NF('calendarDone'))))
K.rules('calendar', 'chart', 'make',
        R("Six painted bands, and eight blank cards, each with one line on it. You read them before you pin anything.",
          sset('calendar_read'), focus('calendar'), *pins, i=ALL(NF('calendar_read'), NF('calendarDone'))),
        R(None, focus('calendar'), *pins, i=NF('calendarDone')))
K.rules('calendar', 'cards', 'look',
        R("Eight cards. The blank ones each carry a line:", sset('calendar_read'), focus('calendar'),
          *[{"rules": [R(f"<i>{riddle}</i>", i=NF(f'calendar_p{n}'))]} for n, (_, riddle, _, _) in enumerate(CARDS, 1)],
          i=NF('calendarDone')))
K.rules('calendar', 'cards', 'take',
        R("They go up on the chart once you know where they belong. Use Make on the chart.", i=NF('calendarDone')))

# ======================================================================================
# hailwatch: Hail Watch (garden, river)
# ======================================================================================
K.puzzle(id='hailwatch', order=32, title='Hail Watch', line='Hail cloth, and nothing left to hold it up.',
         opens=ALL(F('gotHail'), NF('hailDone')), done=F('hailCover'), where='garden',
         fades=ALL(F('hailDone'), NF('hailCover')), fadeText='The hail came before the hoops did. Next summer, hoops first.',
         doneText='Light and rain get through. Stones won\'t.',
         nudge=['"Cloth on leaves is just a softer hammer. What bends, and grows by water?"', '"Willow, down at the river. Bend it into hoops over the beds."'],
         hints={'garden': 'The hail cloth needs something to stand on.', 'river': 'Green willow bends without breaking.'},
         steps=[{"t": "Find what the cloth needs.", "done": ANY(F('hailwatch_flat'), F('hailwatch_hoops'))},
                {"t": "Something that bends.", "show": F('hailwatch_flat'), "done": ANY({"has": "hailwatch_willow"}, F('hailwatch_hoops'))},
                {"t": "Hoops over the beds.", "show": ANY({"has": "hailwatch_willow"}, F('hailwatch_hoops')), "done": F('hailwatch_hoops')},
                {"t": "Cloth over the hoops.", "show": F('hailwatch_hoops'), "done": F('hailCover')}])
K.item('hailwatch_willow', {"name": "Willow Whips", "look": "A bundle of long green willow, leaves stripped. It bends almost into a circle and springs back.",
                            "glyph": {"shape": "straw", "color": "#8aa860", "color2": "#5a7a3a"}})
K.rules('garden', 'beds', 'use',
        R("You drape it straight over the plants. It sags onto the leaves. Hail would beat it right through into them. The wire hoops on the roll are rusted to flakes. The cloth needs something to stand on.",
          sset('hailwatch_flat'), focus('hailwatch'), w='hailcloth', i=ALL(F('tomatoesPlanted'), NF('hailwatch_hoops'), NF('hailCover'))),
        R("You push each whip deep into the bed's edge and bend it over to the other side. Hoops, a forearm above the tallest leaf.",
          take('hailwatch_willow'), sset('hailwatch_hoops'), focus('hailwatch'), clock(0.25), w='hailwatch_willow'),
        R("At dawn the soil reads 31°F. Frost country, still.", sset('cc_dawnCold'), w='thermometer', i={"before": "Early Summer"}),
        R("Warm soil, and the nights holding. Tomato weather.", w='thermometer'))
CUT = R("You cut a dozen long green whips and strip the leaves. Too leafy for baskets. Plenty for hoops.",
        give('hailwatch_willow'), focus('hailwatch'),
        i=ALL(ANY(F('hailwatch_flat'), PZ('hailwatch')), NF('hailwatch_hoops'), {"notHas": "hailwatch_willow"}, NF('hailCover')))
K.rules('river', 'willow', 'take', CUT)
K.rules('river', 'willow', 'make', CUT)
K.rules('river', 'willow', 'look', R("Willow along the water, long green whips that bend almost into a circle and spring back.",
                                     i=ALL(F('hailwatch_flat'), NF('hailwatch_hoops'))))
K.rules('garden', 'sky', 'look',
        R("Green-black under the anvil. The crows have stopped talking. Minutes, not hours.", i=ALL(F('hailWarned'), NF('hailDone'), NF('hailCover'))))

# ======================================================================================
# loupe: The Loupe Cabinet (herb room)
# ======================================================================================
MICRO = [('micro_soil', 'THE ROOT MARKET', 'a pinch of dark soil, still faintly warm'),
         ('micro_compost', 'THE HOT HEART', 'a curl of white thread, dry as lace'),
         ('micro_milk', 'THE WHITE OCEAN', 'a bead of dried cream, gone amber'),
         ('micro_starter', 'THE BUBBLE CATHEDRAL', 'a flake of dried starter in waxed paper, marked IN CASE'),
         ('micro_brine', 'THE BRINE SEA', 'a pinch of gray salt and one caraway seed')]
K.puzzle(id='loupe', order=40, title='The Loupe Cabinet', line='The rest of this cabinet is for another year.',
         opens=ALL(F('gotLoupe'), {"phase": "High Summer"}), done=F('loupe_done'), where='herbs',
         doneText='Looking that close, you couldn\'t find the edge where you stop.',
         nudge=['"Some writing is too small for eyes. You carry something for that."', '"The loupe, on the note by the window. Then the little drawers."'],
         hints={'herbs': 'Under the note, something smaller. Too small to read.'},
         steps=[{"t": "Read what's too small to read.", "done": F('loupe_note')},
                {"t": "The little drawers.", "show": F('loupe_note'), "done": ANY(*[F('loupe_' + m) for m, _, _ in MICRO])},
                {"t": "The one in the middle.", "show": F('loupe_note'), "done": F('loupe_done')}])
K.rules('herbs', 'book', 'look',
        R("A note pinned by the window: \"THE REST OF THIS CABINET IS FOR ANOTHER YEAR.\" The shelf below is bare. Under the words, a line of something smaller. Too small to read.",
          focus('loupe'), i=ALL(F('gotLoupe'), NF('loupe_note'))),
        R("THE REST OF THIS CABINET IS FOR ANOTHER YEAR. And under it, in pencil: <i>or for whoever looks closer.</i>", i=F('loupe_note')))
K.rules('herbs', 'book', 'use',
        R("Under the glass the pencil line swims up, huge: <i>or for whoever looks closer.</i> And below the bare shelf, where you saw only wall, the plaster is a face of tiny drawers.",
          sset('loupe_note'), focus('loupe'), w='loupe', i=NF('loupe_note')))
three = [ALL(*[{"seen": m} for m in c]) for c in combinations([m for m, _, _ in MICRO], 3)]
K.hotspot('herbs', {"id": "drawers", "name": "Little Drawers", "rect": [760, 400, 300, 240], "if": F('loupe_note'),
    "art": [{"rect": [770, 410, 280, 220], "fill": "#6a4a30", "r": 6}]
           + [{"rect": [784 + 90 * (i % 3), 424 + 102 * (i // 3), 74, 86], "fill": "#8a6a48" if i != 4 else "#a8885a", "r": 4} for i in range(6)]
           + [{"ellipse": [821 + 90 * (i % 3), 467 + 102 * (i // 3), 6, 6], "fill": "#3a2414"} for i in range(6)],
    "actions": {
        "look": [R("Six drawers no bigger than matchboxes. All open now, and the middle one empty but for cedar.", i=F('loupe_done')),
                 R("Six drawers no bigger than matchboxes, five around one. No knobs. Each face is carved with something too small to see.")],
        "open": [R("Nothing more in them but the smell of cedar.", i=F('loupe_done')),
                 R("No knobs, no seam you can get a nail into. The carvings are too small for eyes.")],
        "take": [R("They don't pull. They open, or they don't.")],
        "use": [R("Nothing more in them but the smell of cedar.", w='loupe', i=F('loupe_done')),
                {"with": "loupe", "text": "Under the glass, each drawer face is a tiny landscape.", "do": [focus('loupe')]
                 + [{"rules": [R(f"{name} slides open at a touch: {thing}.", sset('loupe_' + m), i=ALL({"seen": m}, NF('loupe_' + m))),
                               R(f"{name}: shut. You haven't been there.", i={"not": {"seen": m}})]} for m, name, thing in MICRO]
                 + [{"rules": [
                     R("The middle drawer has no landscape at all. Just a carved eye, very small, looking back. It slides open. A milk tooth in a twist of paper, and a slip in Aja's hand: <i>Amiya's first. She wanted to see it under the loupe. We looked for an hour.</i>",
                       sset('loupe_done'), evo(3), meter(spirit=2), ripple('You opened the little drawers in the herb room.', 'loupe'), i=ANY(*three)),
                     R("The middle one stays shut. It has no landscape. Just a carved eye, very small, waiting for you to have been more places.")]}]},
                R("It wants something that sees small.", w='*')]}})

# ======================================================================================
# squash: Squash That Wouldn't Keep (garden shed, cold frame, cellar)
# ======================================================================================
K.puzzle(id='squash', order=54, title='Squash That Wouldn\'t Keep', line='The skins still dent under a thumbnail.',
         opens=ANY(F('squashIn'), F('dugPotatoes')), done=ALL(F('squash_stored'), F('st_potatoes')), where='garden',
         fades={"phase": "First Frost"}, fadeText='Frost on the glass. What\'s in the cellar is what you\'ll eat.',
         doneText='Cured, they sleep. Uncured, they spoil each other.',
         nudge=['"Thin skin bruises. What makes a skin thicker? Warmth, and waiting."', '"Potatoes in the dark shed corner, 10 to 14 days. Squash under the cold frame glass, 80 to 85 degrees."'],
         hints={'garden': 'Fresh skins bruise. Somewhere warm first.', 'cellar': 'Cool and dark is for after.'},
         steps=[{"t": "Potatoes: warm and dark first, then the bins.", "done": F('st_potatoes')},
                {"t": "Squash: somewhere hotter, then the shelf.", "show": F('squashIn'), "done": F('squash_stored')}],
         cues=[{"if": ALL(F('curing'), {"elapsed": ["cureStart", 5]}), "text": "In the garden shed, the potato skins have set. Ready for the cellar bins."},
               {"if": ALL(F('squash_curing'), {"elapsed": ["squash_at", 4]}), "text": "Under the cold frame glass, the squash skins have gone hard. Ready for the cellar shelf."}],
         waiting=ALL(ANY(F('curing'), F('squash_curing')),
                     ANY(F('st_potatoes'), ALL(F('curing'), {"notElapsed": ["cureStart", 5]})),
                     ANY(F('squash_stored'), ALL(F('squash_curing'), {"notElapsed": ["squash_at", 4]}))))
# potatoes: the shed cures them; washing or binning them raw is the tempting way
drop_choice('garden', 'shed', 'use', 'How do you get the potatoes ready')
K.rules('garden', 'shed', 'use',
        R("You brush off the loose soil, no washing, and spread them one layer deep in the warm, humid dark. Now 10 to 14 days at 65 to 75°F, before somewhere cool.",
          take('potatoes'), sset('curing'), mark('cureStart'), focus('squash'), w='potatoes'),
        R("Too cool and airy here for squash. Squash wants hotter: 80 to 85°F.", w='squash'),
        last=True)
K.rules('garden', 'barrel', 'use',
        R("You scrub each potato shiny in the rain barrel and stack them to dry.", take('potatoes'), {"die": "potato_mush"},
          sset('curing'), mark('cureStart'), w='potatoes'))
drop_choice('cellar', 'bins', 'use', 'Into the bins as they are')
K.rules('cellar', 'bins', 'use',
        R("You tip them in, thin skins and all. A thumb rubs the skin right off one.", take('potatoes'), {"die": "potato_mush"},
          sset('curing'), mark('cureStart'), focus('squash'), w='potatoes'),
        last=True)
# squash: cut, then cure 10-14 days at 80-85°F under the glass, then the shelf
K.rules('garden', 'squash', 'take',
        R("You cut the squash, a short stem on each, before the hard freeze. The skins still dent under a thumbnail.",
          sset('squashIn'), give('squash'), clock(0.5), skill('squash_onions'), focus('squash'),
          i=ALL(NF('squashIn'), EF)))
K.rules('garden', 'coldframe', 'use',
        R("Noon, under the old window: 84°F. Hot as a summer attic.", sset('squash_hot'), w='thermometer'),
        R("Squash under the glass, not touching, the lid down against the night. 80 to 85°F for 10 to 14 days, and the skins will harden.",
          take('squash'), sset('squash_curing'), mark('squash_at'), focus('squash'), w='squash', i=NF('squash_cured')),
        R("These are cured already. The cellar shelf.", w='squash', i=F('squash_cured')))
K.rules('garden', 'coldframe', 'look',
        R("Squash under the glass. The skins have gone hard and dull. A thumbnail doesn't mark them now.", i=ALL(F('squash_curing'), {"elapsed": ["squash_at", 4]})),
        R("Squash under the glass, curing in the heat. Not yet.", i=F('squash_curing')))
K.rules('garden', 'coldframe', 'take',
        R("Ten days and more under the glass. You take the cured squash out, skins like wood.",
          unset('squash_curing'), sset('squash_cured'), give('squash'), i=ALL(F('squash_curing'), {"elapsed": ["squash_at", 4]})),
        R("Not yet. 10 to 14 days.", i=F('squash_curing')))
K.rules('cellar', 'shelves', 'use',
        R("Cured squash on the top shelf, not touching. Four to six months, the book says.",
          take('squash'), sset('st_squash', 'squash_stored'), meter(food=2), w='squash', i=ALL(F('squash_cured'), NF('squash_uncured'))),
        R("The cured ones go back up, not touching. These will keep.",
          take('squash'), sset('st_squash', 'squash_stored'), meter(food=1), w='squash', i=F('squash_cured')),
        R("Squash on the top shelf, not touching. A thumbnail still dents the skin. They'll keep a while.",
          take('squash'), sset('st_squash', 'squash_uncured'), mark('squash_shelfAt'), meter(food=1), focus('squash'), w='squash'))
K.rules('cellar', 'shelves', 'take',
        R("You take the sound ones back down. They want heat before they want the cellar.",
          give('squash'), sset('squash_rescued'), i=ALL(F('squash_soft'), NF('squash_rescued'))))
K.rules('cellar', 'shelves', 'look',
        R("The squash: one gone soft and weeping at the stem, the rest denting under a thumbnail.", i=ALL(F('squash_soft'), NF('squash_rescued'))))
K.event({"id": "squash_soft", "room": "cellar", "if": ALL(F('squash_uncured'), {"elapsed": ["squash_shelfAt", 3]}, NF('squash_rescued')),
         "text": "A sweetish smell on the top shelf. One squash has gone soft at the stem, weeping onto the plank. The others dent under a thumbnail.",
         "do": [sset('squash_soft'), meter(food=-1)]})

# ======================================================================================
# quizzes turned into doing, garden
# ======================================================================================
# hardening off: the first day wants shade
drop_choice('garden', 'table', 'use', 'How do you harden them off')
K.rules('garden', 'table', 'use',
        R("Out for a few hours in the shade, then in. Each day a little more sun.",
          take('bumped'), sset('hardening'), mark('hardenStart'), clock(0.5), w='bumped', i=F('cc_shade')),
        R("You set them out on the table in full sun and leave them to it. By evening, scorched leaves and limp stems. They've only ever known glass. The first day wants shade.",
          sset('cc_scorched'), clock(1), meter(spirit=-1), w='bumped'),
        last=True)
K.rules('garden', 'table', 'make',
        R("It's in the shade already.", i=F('cc_shade')),
        R("You drag the table into the shed's shadow, for the first days.", sset('cc_shade')))
# planting out: the thermometer, or the frost, tells you
drop_choice('garden', 'beds', 'use', 'Plant the tomatoes now')
K.rules('garden', 'beds', 'use',
        R("The thermometer said 31 at dawn. They wait in their pots a while longer.", w='hardened',
          i=ALL({"before": "Early Summer"}, ANY(F('cc_dawnCold'), F('cc_frostOnce')))),
        R("You set them in one by one. Snow still on the north faces of the hills.", sset('cc_frostOnce'), {"die": "frost_tomatoes"},
          w='hardened', i={"before": "Early Summer"}))
# garlic: when, and how deep
drop_choice('garden', 'garlicbed', 'use', 'Plant the garlic now')
drop_choice('garden', 'garlicbed', 'use', 'How deep')
K.rules('garden', 'garlicbed', 'use',
        R("The thermometer said 71. Garlic waits for cold ground.", w='garlic', i=ALL({"before": "Early Fall"}, F('soilWarmSeen'))),
        R("You kneel with the braid. The soil is summer-warm under your hand. You plant anyway. In a week the cloves sprout, sulk and wither. That braid is gone. Garlic waits for soil below 60°F.",
          take('garlic'), sset('garlicLost'), clock(1), skill('garlic'), w='garlic', i={"before": "Early Fall"}))
K.rules('garden', 'garlicbed', 'use',
        R("Clove by clove, pointy end up, as deep and as far apart as the stake's notches. Next summer is in the ground.",
          take('garlic'), sset('garlicPlanted'), clock(1), skill('garlic'), meter(food=1, spirit=1), w='garlic', i=F('cc_notched')),
        R("You press the cloves in just under the surface, close as teeth. Then you stop. Frost heaves shallow garlic right out of the ground. You pull them back up. Yoshua's stake is notched, all the way down.",
          sset('cc_shallow'), w='garlic'),
        last=True)
K.rules('garden', 'stake', 'look',
        R("Notches down the stake: two, three, a gap, then six. Inches. How deep, and how far apart.",
          sset('cc_notched'), i=ALL(NF('cc_notched'), ANY(F('cc_shallow'), EF))))

K.save()
print('chains_c: wall, calendar, hailwatch, loupe, squash; quizzes turned into doing')
