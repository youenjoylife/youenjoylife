"""Puzzle chains, D: the river, the hills, the radio, the stones. These lean strange, and
every one is still a real skill underneath: fishing a line, reading water, a spore print,
an antenna, sighting a sunrise. Also: the deer shot and fetching arrows become things you do.

  trout     (28) The Trout Line: a snagged line, a grasshopper at first light, drift it down.
  heron     (36) The Heron: be still, see where it fishes, stand in the seam.
  mycelium  (38) The Mycelium Map: a spore print, the loupe, the beam, a dive.
  radio     (52) The Radio: the crank, a dead fridge's cord, the house as antenna, the dark.
  sunrise   (58) The Stones in the Grass: the notch, the ridge stone, a night's wait.
Safe to re-run. Run after chains.py.
"""
import json, os
from chainlib import *
K = Kit('chains_d')
T = 'chains_d'

# a page of Aja's, for the end of the mycelium map
SK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content', 'skills.json')
skills = json.load(open(SK))
PAGE = {"part": "Aja's Notes", "title": "Caught in the golden threads",
    "text": ["\"Under the whole forest, one root talking to the next. We thought we were three people. The soil never did.\""],
    "source": "story", "hand": "In Aja's round, looping hand, the paper soft as a leaf. (Draft fragment, waiting for Aja's own words.)"}
if 'page_threads' in skills: skills['page_threads'] = PAGE  # keep its place
else:  # beside Aja's other pages, where the notebook would put it
    skills = {k2: v2 for k, v in skills.items() for k2, v2 in ([(k, v), ('page_threads', PAGE)] if k == 'page_sweetgrass' else [(k, v)])}
with open(SK, 'w') as f: json.dump(skills, f, indent=2, ensure_ascii=False); f.write('\n')

# ================= trout: The Trout Line =================
P = 'trout'
K.puzzle(id=P, order=28, title='The Trout Line', line='Trout in the deep pool. Nothing you have reaches them.',
    opens=ALL({"phase": "Early Summer"}, {"seen": "river"}, F('tracksRead')), done=F('trout_done'),
    fades={"phase": "Early Fall"}, fadeText='The river drops and clears and the trout go deep for the fall. The line can wait for another year.',
    nudge=['"Something in the willow roots is shining. Who fished here before you?"', '"An old line, snagged in the willows. Bait from the bank, early. Let the river carry it."'],
    hints={'river': 'Something glints in the willow roots, where the bank is undercut.'},
    steps=[{"t": "Free the old line from the willow roots.", "done": F('trout_gotLine')},
           {"t": "Bait the trout would want.", "show": F('trout_gotLine'), "done": F('trout_bait')},
           {"t": "Let the river bring it to them.", "show": F('trout_bait'), "done": F('trout_done')}])
K.item('trout_line', {"name": "Trout Line", "look": "Old line on a stick, a small hook, a split-shot sinker. Someone's knots. Good ones.",
    "glyph": {"shape": "fork", "color": "#8a7a5a", "color2": "#c8c0a8"}, "keep": True})
K.hotspot('river', {"id": "trout_snag", "name": "Something in the Willow Roots", "rect": [1190, 610, 110, 60],
    "if": ALL(PZ(P), NF('trout_gotLine')),
    "art": [{"path": "M1200 640 q30 -20 60 0 t40 -6", "stroke": "#d8d0b8", "width": 2}, {"circle": [1262, 642, 5], "fill": "#e8e0c8"}],
    "actions": {
        "look": "Old line, wound on a stick, snagged in the roots where the bank is cut. A hook still on it. Someone fished here.",
        "take": [R("You work it loose, loop by loop, without cutting it. Good line, a small hook, a sinker. Whoever tied these knots knew what they were doing.",
                   give('trout_line'), sset('trout_gotLine'), focus(P))],
        "use": [R("Your hands will do. Take it.", w='*')]}})
K.hotspot('river', {"id": "trout_grass", "name": "Grass on the Bank", "rect": [440, 760, 150, 60], "if": ANY(PZ(P), F('trout_done')),
    "art": [{"brush": "grass", "area": [440, 760, 150, 60], "n": 60}],
    "actions": {
        "look": [R("Grasshoppers in the bank grass, clicking off ahead of every step.", i=NF('trout_hopMiss')),
                 R("Grasshoppers. Quick in the heat. In the cool, before the dew dries, they sit stiff on the stems.")],
        "take": [R("You already have one, cupped and kicking, in your shirt pocket.", i=F('trout_bait')),
                 R("You grab. It's three feet away before your hand closes. Again. Again. In the heat of the day they're faster than you.", sset('trout_hopMiss'), focus(P), i=NF('trout_hopMiss')),
                 R("You come back at first light. Dew on everything. The grasshoppers sit stiff on the stems, waiting for the sun, and you cup one like picking a berry.", sset('trout_bait'), clock(0.5))]}})
NOBAIT = "The bare hook goes down. The trout watch it pass. Trout eat what the river brings; this brings nothing."
K.rules('river', 'pool', 'use',
    R(NOBAIT, i=ALL(PZ(P), NF('trout_bait')), w='trout_line'),
    R("You drop it in the middle of the pool. Rings spread, and every shadow in the pool goes still. They face upstream. Whatever they eat comes to them from above.", sset('trout_plop'), i=PZ(P), w='trout_line'),
    R("The pool's resting. Come back in a few days.", i=ALL(F('trout_done'), {"notElapsed": ["trout_at", 2]}), w='trout_line'),
    R("Drifted from the riffle, along the cut bank. A tug. Supper.", {"meter": {"food": 1}}, mark('trout_at'), clock(0.5), i=F('trout_done'), w='trout_line'))
KEEP_GO = {"choice": {"prompt": "A brown trout, gold-bellied, in your wet hands.", "options": [
    {"text": "Keep her. Thank her.", "then": [R("You thank her, and mean it. Supper, and a story of how.", sset('trout_done'), meter(food=2), {"inc": "fish"}, skill('old_fish'),
        ripple("You caught your first trout on an old line, and thanked it.", "river"))]},
    {"text": "Let her go.", "then": [R("You hold her facing upstream until she kicks. For one breath you are looking up through bright moving water at a huge, wobbling face, kind and strange, and then she's gone and it's your own face, and your hands are cold.",
        sset('trout_done'), evo(2), meter(spirit=1), skill('old_fish'), ripple("You let your first trout go, and for a breath you saw out of her eye.", "river"))]}]}}
K.rules('river', 'water', 'use',
    R(NOBAIT, i=ALL(PZ(P), NF('trout_bait')), w='trout_line'),
    R("You step up to the riffle above the pool and let the grasshopper go in, line slack, and the current carries it down along the cut bank like anything else the river brings. A shadow lifts. A tug, hard.",
      KEEP_GO, clock(0.5), i=PZ(P), w='trout_line'),
    R("Drifted from the riffle, along the cut bank. A tug. Supper.", {"meter": {"food": 1}}, mark('trout_at'), clock(0.5), i=ALL(F('trout_done'), {"not": {"notElapsed": ["trout_at", 2]}}), w='trout_line'),
    R("The pool's resting. Come back in a few days.", i=F('trout_done'), w='trout_line'))

# ================= heron: The Heron =================
P = 'heron'
K.puzzle(id=P, order=36, title='The Heron', line='It only fishes when nothing moves.',
    opens=ALL({"phase": "High Summer"}, {"act": 3}, {"seen": "river"}), done=F('heron_done'),
    fades={"phase": "First Frost"}, fadeText='The heron is gone south. The shallows are only shallows.',
    nudge=['"What does the heron know about this river that you don\'t?"', '"Stay still by the heron. Watch where it strikes."'],
    hints={'river': 'The heron stands in the same place every day.'},
    steps=[{"t": "Watch the heron fish.", "done": F('heron_seam')},
           {"t": "Find where it was looking.", "show": F('heron_seam'), "done": F('heron_stones')},
           {"t": "Stand where the fish wait.", "show": F('heron_stones'), "done": F('heron_done')}])
K.rules('river', 'heron', 'look',
    R("Same place as yesterday. Same place as the day before. When you move, it doesn't fish. When you stop, it does.", focus(P), i=ALL(PZ(P), NF('heron_seam'))))
K.rules('river', 'heron', 'take',
    R("It lifts off on huge slow wings, complaining, and lands downstream. A long time before it fishes again. Nothing fishes near something that won't keep still.", focus(P), i=PZ(P)))
K.rules('river', 'heron', 'stay',
    R("You stop. Really stop. After a long time the heron forgets you. Its beak goes in three times, always at the same place: just below the stones, where fast water slides past slow.",
      sset('heron_seam'), focus(P), meter(spirit=1), i=ALL(PZ(P), NF('heron_seam'))))
K.rules('river', 'stones', 'look',
    R("Below the stones the current splits. Fast water on one side, slow on the other, and along the seam between them, shadows holding, facing upstream. Food comes to them there, and it costs them nothing to wait.",
      sset('heron_stones'), i=ALL(PZ(P), F('heron_seam'), NF('heron_stones'))))
K.rules('river', 'stones', 'stay',
    R("Cold water, cold feet. You don't know yet what you're waiting for.", i=ALL(PZ(P), NF('heron_stones'))),
    R("You wade to the seam, knee deep, and go still. The cold climbs your legs and stops mattering. A shadow slides up beside your shin and holds. Then you are high on thin legs, looking down at someone standing very still in the river, and it seems right that they're there. People, places, things, as much you as you are them. Then the heron is on the far bank, and you're laughing, and your feet are numb.",
      sset('heron_done'), evo(2), meter(spirit=1), ripple("You stood in the seam until you and the heron traded places for a breath.", "river"), i=ALL(PZ(P), F('heron_stones'))),
    R("Knee deep in the seam. The shadows don't mind you now.", meter(spirit=1), i=F('heron_done')))

# ================= mycelium: The Mycelium Map =================
P = 'mycelium'
K.puzzle(id=P, order=38, title='The Mycelium Map', line='Pale mushrooms by the creek. You don\'t know their name.',
    opens=ALL({"phase": "High Summer"}, {"seen": "hills"}), done=F('myc_done'),
    nudge=['"A mushroom drops what it carries if you leave it still overnight. What would it draw?"', '"Set the cap on paper at the kitchen table. Then the loupe, from the little drawer under the window in the herb cabinet."'],
    hints={'hills': 'Pale mushrooms by the creek, after the storm.', 'kitchen': 'A clean page on the table, and a bowl.', 'barn': 'Up on the beam, the painted words, and something finer under them.',
           'herbs': 'A little drawer under the window, its knob worn smooth.'},
    steps=[{"t": "Learn what the mushroom leaves behind.", "done": F('myc_printRead')},
           {"t": "Look closer.", "show": F('myc_printRead'), "done": F('myc_loupe')},
           {"t": "Where have you seen that pattern?", "show": F('myc_loupe'), "done": F('myc_beam')},
           {"t": "Follow it down.", "show": F('myc_beam'), "done": F('myc_done')}])
K.rules('hills', 'mushroom', 'take',
    R("You pick one by the base, carefully, and turn it over. Gills packed like the pages of a closed book. You don't know its name. You don't eat what you can't name.",
      give('mushroom'), focus(P), i=ALL(PZ(P), {"notHas": "mushroom"})))
K.combo('loupe', 'mushroom', "Gills like pages pressed shut. Too tight to read. Let it drop what it carries, somewhere still, on something clean.", [], cond=PZ(P))
K.rules('kitchen', 'table', 'use',
    R("You cut the stem and set the cap gills-down on a clean page, half white paper and half dark, and turn a bowl over it so no air moves. You leave it overnight.",
      take('mushroom'), sset('myc_print'), clock(0.5), focus(P), i=ALL(PZ(P), NF('myc_print')), w='mushroom'))
K.hotspot('kitchen', {"id": "myc_print", "name": "Bowl on a Page", "rect": [770, 600, 110, 60], "if": ALL(F('myc_print'), NF('myc_done')),
    "art": [{"rect": [775, 625, 100, 30], "fill": "#efe6d0", "r": 2}, {"rect": [825, 625, 50, 30], "fill": "#3a3028", "r": 2}, {"ellipse": [825, 622, 34, 16], "fill": "#a89a88"}],
    "actions": {
        "look": [R("The bowl lifted, the cap set aside. The mushroom has rained onto the paper: a print of fine lines, like spokes. Brown on the white half, faint on the dark. Still no name. Still not food.", sset('myc_printRead'), i=NF('myc_printRead')),
                 R("A brown wheel of spokes on the white half. Too fine for eyes. Something for looking closer: the loupe, in the little drawer under the window in the herb cabinet.", i=ALL(NF('myc_loupe'), {"notHas": "loupe"})),
                 R("A brown wheel of spokes on the white half. Too fine for eyes. You have the loupe.", i=NF('myc_loupe')),
                 R("The print, its spokes forking and forking.")],
        "open": [R("The bowl lifted, the cap set aside. The mushroom has rained onto the paper: a print of fine lines, like spokes. Brown on the white half, faint on the dark. Still no name. Still not food.", sset('myc_printRead'), i=NF('myc_printRead')),
                 R("The bowl's off already. The print lies there, a wheel of spokes, too fine for eyes.")],
        "take": "It would smudge to nothing. Look closer at it instead.",
        "eat": "No. You don't eat what you can't name.",
        "use": [R("Through the glass the spokes aren't lines. They fork, and fork again, and fork again, finer and finer. You've seen this before. Painted, high up, in faded green.",
                  sset('myc_printRead', 'myc_loupe'), evo(1), i=NF('myc_loupe'), w='loupe'),
                R("The branching, forking forever under the glass.", w='loupe')]}})
K.rules('herbs', 'loupe', 'look',
    R("A little drawer under the window, its knob worn smooth. Something for looking closer is in there. Open it.", i=ALL(PZ(P), NF('gotLoupe'))))
K.rules('barn', 'beam', 'look',
    R("Under the painted words, carved as fine as hair: the same branching. It runs the length of the beam, down the post, into the dirt floor, and out under the door toward the garden. The words on top are the part anyone can read.",
      sset('myc_beam'), evo(1), i=ALL(F('myc_loupe'), NF('myc_beam'))))
K.rules('garden', 'beds', 'look', R("Somewhere under these beds, the lines from the beam arrive. You'd have to be very small to see them.", i=ALL(F('myc_beam'), NF('myc_done'))))
K.hotspot('micro_soil', {"id": "myc_page", "name": "A Folded Page", "rect": [200, 640, 300, 200], "if": ALL(F('myc_beam'), NF('myc_done')),
    "art": [{"rect": [230, 660, 240, 160], "fill": "#efe6d0", "r": 6, "opacity": 0.9}, {"path": "M240 700 h200 M240 730 h180 M240 760 h200", "stroke": "#8a7a5a", "width": 3}],
    "actions": {
        "look": "Caught in the golden threads, a folded page, huge as a field at this size. The threads run into it and out of it as if it were one more root.",
        "take": [R("You lift a corner. At this size it's light as a leaf, and the threads let go of it one by one, politely. Aja's hand.",
                   skill('page_threads'), sset('myc_done'), evo(2), ripple("You followed the threads from a spore print to the beam to a page under the garden.", "soil"))],
        "speak": "\"Ours,\" the threads say, from everywhere. \"Yours. Same thing.\""}})

# ================= radio: The Radio =================
P = 'radio'
K.puzzle(id=P, order=52, title='The Radio', line='No batteries. Something folded flat on its back.',
    opens=ALL({"phase": "Late Summer"}, F('stoveLit')), done=F('radio_done'),
    nudge=['"A radio with no batteries, and a brass screw marked ANT. What does a radio drink, and what does it reach with?"', '"Open it. Crank it. Then give it a long wire, high up, and wait for dark."'],
    hints={'kitchen': 'The old radio on the counter. Something folded flat on its back.', 'icebox': 'The dead fridge\'s cord, coiled on the floor. Copper inside.'},
    steps=[{"t": "Find how it runs without batteries.", "done": F('radio_crank')},
           {"t": "Give it something to reach with.", "show": F('radio_crank'), "done": F('radio_ant')},
           {"t": "Listen when the air is quiet.", "show": F('radio_ant'), "done": F('radio_done')}])
K.item('radio_wire', {"name": "Copper Wire", "look": "The dead fridge's cord, stripped. A long coil of bright copper.", "glyph": {"shape": "straw", "color": "#c87a40", "color2": "#8a4a20"}})
K.rules('kitchen', 'radio', 'look', R("Batteries long dead. On its back, something brass folded flat, and a screw marked ANT with nothing on it.", focus(P), i=ALL(PZ(P), NF('radio_crank'))))
K.rules('kitchen', 'radio', 'open',
    R("You unfold the brass thing on its back. A crank. Someone built this for a world without batteries.", sset('radio_crank'), focus(P), i=ALL(PZ(P), NF('radio_crank'))))
K.rules('kitchen', 'radio', 'use',
    R("The coil sits on the counter and catches nothing. Wire indoors, low down, hears only the walls. It wants to be high, and outside.", i=PZ(P), w='radio_wire'),
    R("Nothing goes in there but a hand on the crank.", i=PZ(P), w='*'))
K.rules('kitchen', 'radio', 'use',
    R("Dead as a stone. No batteries. On its back, something folded flat.", i=ALL(PZ(P), NF('radio_crank'))),
    R("You crank until your arm burns. A green glow, a hiss like the river, and nothing in it. The brass screw marked ANT has nothing to hold.", i=ALL(PZ(P), NF('radio_ant'))),
    R("You crank. The wire on the roof hums. Daylight, and the hiss is thick as fog, a voice somewhere far under it. The old ones said static thins after dark.", sset('radio_dusk'), i=ALL(PZ(P), NF('radio_dusk'))),
    R("Full dark, the lamp out. You crank, and turn the dial slowly, slowly. The hiss thins. A man laughing. A girl counting, in a whisper, to ten. A woman humming in a kitchen, maybe this kitchen. Then a voice reading aloud, slow and careful, and it's yours: \"...we planted the oldest bean where the footprints stop...\" From a journal you haven't written yet. The static closes over it like water. Between stations, only noise. Turn the knob, and everything starts to get clear.",
      sset('radio_done'), clock(0.5), evo(2), meter(spirit=1), ripple("On the night radio you heard your own voice reading something you haven't written yet.", "radio"), i=ALL(PZ(P), F('radio_dusk'))))
K.rules('icebox', 'cord', 'take',
    R("You cut the plug off and slit the cord with your knife. Inside, bright copper, a long coil of it. The dead machine has something to give after all.", give('radio_wire'), sset('radio_gotWire'), i=ALL(PZ(P), NF('radio_gotWire'))))
K.rules('land', 'house', 'use',
    R("Up the woodpile to the eave. You run the wire along the ridge to the chimney, tie it off, and drop the end down through the kitchen window to the screw marked ANT. The whole house is listening now.",
      take('radio_wire'), sset('radio_ant'), focus(P), i=PZ(P), w='radio_wire'))
K.art('land', {"if": F('radio_ant'), "path": "M760 340 L940 330 L950 300", "stroke": "#c87a40", "width": 2})

# ================= sunrise: The Stones in the Grass =================
P = 'sunrise'
K.puzzle(id=P, order=58, title='The Stones in the Grass', line='A ring in the north field, only visible from above.',
    opens=ALL({"phase": "Early Fall"}, {"act": 3}), done=F('sun_done'),
    fades={"phase": "First Frost"}, fadeText='The days and nights are no longer even. The stones go back to being stones in the grass.',
    nudge=['"Twice a year the sun comes up exactly in the east. Who would mark that, and with what?"', '"Sight through the notch on the tall stone. Find what it points at. Then wait there through the night."'],
    hints={'land': 'In the north field, the grass grows strangely in a ring.'},
    steps=[{"t": "Look at the ring.", "done": F('sun_notch')},
           {"t": "Find what the notch points to.", "show": F('sun_notch'), "done": F('sun_ridge')},
           {"t": "Be there when it happens.", "show": F('sun_ridge'), "done": F('sun_done')}])
K.hotspot('land', {"id": "sun_stones", "name": "Stones in the Grass", "rect": [860, 690, 140, 70], "if": ANY(PZ(P), F('sun_done')),
    "art": [{"brush": "stones", "area": [866, 712, 128, 40], "n": 7, "color": "#a8a49c"}, {"rect": [924, 690, 14, 34], "fill": "#9a968e", "r": 3}],
    "actions": {
        "look": [R("A line pressed into the grass, from the notch toward the house.", i=F('sun_done')),
                 R("Seven stones half sunk in the grass, set in a ring you'd only see from above. One stands taller than the rest, and has a notch cut in its top.", sset('sun_ring'), focus(P), i=NF('sun_ring')),
                 R("You crouch behind the tall stone and sight through the notch, the way you'd sight down an arrow. It frames the ridge to the east, and on the ridge, small and pale, one stone set on end.", sset('sun_notch'), i=NF('sun_notch')),
                 R("The notch, and the pale stone on the ridge beyond it.")],
        "stay": [R("You sit in the ring until morning. The sun comes up off to one side, gray and ordinary. You didn't know where to look yet.", clock(0.5), i=NF('sun_ridge')),
                 R("You sit with your back to the tall stone all night. The cold comes, and the stars wheel over, and you don't sleep. At dawn the sun lifts exactly behind the pale stone on the ridge and pours through the notch, and a line of light runs across the ring, across the field, to the kitchen door. For a moment every ring there ever was is this ring, and everyone who ever sat up waiting is sitting here. What if there is no out there so much as there is an in here?",
                   sset('sun_done'), clock(1), evo(2), meter(spirit=1), ripple("You kept the night in the stone ring and the equinox sun came through the notch.", "stones"), i=NF('sun_done')),
                 R("The sun comes up a little north of the notch now. The stones don't mind.")],
        "take": "They've been here longer than the house. They stay.",
        "listen": "Wind in the grass, going around the ring, as if it knew the way."}})
K.rules('land', 'hillside', 'look',
    R("On the eastern ridge, one pale stone set on end, where no stone would stand by itself. From up there it could see the ring. The sun comes up behind it only twice a year, when day and night are even.",
      sset('sun_ridge'), i=ALL(PZ(P), F('sun_notch'), NF('sun_ridge'))))

# ================= the deer: doing, not choosing =================
d = K.hs('hills', 'deer')
d['actions']['use'] = [u for u in d['actions']['use'] if not (isinstance(u, dict) and 'The buck is broadside' in json.dumps(u))]
K.rules('hills', 'deer', 'use',
    R("You breathe out, and release. A clean shot. The buck runs a short way and lies down in the grass. You and {friend} stand there a long moment in thanks before you go to him.",
      sset('deerDown', 'carcassDeer'), clock(1), skill('hunt'), i=ALL(F('deer_set'), NF('deerDown')), w='bow'),
    R("He's quartering away, head down, walking. You draw, and the bow creaks, and the breeze is at your back. His head comes up. His nose. He's gone into the trees without hurrying. Deer pass here every dusk and dawn. He'll be back, if you come at him the way the wind goes.",
      sset('deer_scented'), skill('hunt'), clock(0.25), i=NF('deerDown'), w='bow'), last=True)
K.rules('hills', 'deer', 'look',
    R("Before dawn you circle wide and come up from below the trail, the breeze cold in your face, and sit against a pine. Still. Light comes. He steps out onto the trail and stops, broadside, close, calm, not knowing you're there.",
      sset('deer_set'), clock(0.25), i=ALL({"phase": "Early Fall"}, F('deer_scented'), NF('deer_set', 'deerDown'))))
K.rules('hills', 'deer', 'stay',
    R("You wait on the downwind side until dawn. He steps out and stops, broadside, close.", sset('deer_set'), i=ALL({"phase": "Early Fall"}, F('deer_scented'), NF('deer_set', 'deerDown'))))

# ================= the arrows: doing, not choosing =================
a = K.hs('range', 'arrows')
a['actions'].pop('take', None)
K.rules('range', 'arrows', 'take',
    R("You walk down and pull your arrows.", i=F('arrows_clear')),
    R("Nobody else on the line. You hang your bow on the rack anyway, the way the board says, and walk down to pull your arrows.", sset('arrows_clear'), skill('archery'), i={"friend": False}),
    R("You start down toward the bales. Something hisses past your ear and thunks into the straw a foot from your hand. {Friend} is white as paper, still at the line, bow half drawn. Neither of you says anything for a while. The board by the line says it plainer than either of you could.",
      meter(spirit=-1), sset('arrows_close'), i=NF('arrows_close')),
    R("{Friend} is still at the line with an arrow on the string. Not until all bows are down, and everyone says so."))
K.rules('range', 'arrows', 'speak',
    R("\"Bows down?\" you call. {Friend} lowers, unstrings, sets the bow on the rack. \"Clear.\" You walk down together and pull your arrows.", sset('arrows_clear'), skill('archery'), i=NF('arrows_clear')),
    R("\"Clear,\" {friend} calls back. You both walk down."))
K.rules('range', 'rack', 'use', R("You hang your bow on the rack. Now everyone at the line has to say so before anyone walks down.", w='bow', i=NF('arrows_clear')))

K.save()
print('chains_d: trout, heron, mycelium, radio, sunrise; the deer shot and the arrows by doing')
