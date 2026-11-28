import sys; sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
def bay_dump(): pass
grass_tufts = tufts

# =============== THE GATE ===============
gate_art = sky() + foothills(340) + flatirons(1150, 270) + ground(560) + pine(120, 260, 1.2) + pine(1420, 300, 1.0) + [
  {"path": "M520 1024 Q700 860 760 760 Q820 660 900 560 L960 560 Q900 680 880 780 Q860 900 900 1024 Z", "fill": "#d9c08a"},
  {"path": "M900 560 Q950 470 1000 420", "stroke": "#d9c08a", "width": 40},
  {"rect": [990, 360, 120, 70], "fill": "#8a4a32"}, {"poly": "980,362 1050,318 1120,362", "fill": "#5a4a40"},
  {"rect": [1130, 380, 80, 50], "fill": "#8a6a48"}, {"poly": "1124,382 1170,352 1216,382", "fill": "#5a4a40"},
  {"line": [0, 640, 650, 600], "stroke": "#6a4a30", "width": 8}, {"line": [0, 690, 650, 650], "stroke": "#6a4a30", "width": 8},
  {"line": [1230, 600, 1536, 630], "stroke": "#6a4a30", "width": 8}, {"line": [1230, 650, 1536, 680], "stroke": "#6a4a30", "width": 8},
  {"rect": [640, 470, 44, 320], "fill": "#5a3d28"}, {"rect": [1176, 470, 44, 320], "fill": "#5a3d28"},
] + grass_tufts(36, 620, 1000)
gate_closed = [{"rect": [684, 520 + i * 52, 492, 22], "fill": "#7a5a3a"} for i in range(5)] + [
  {"line": [700, 520, 1160, 730], "stroke": "#7a5a3a", "width": 20}, {"rect": [1120, 590, 60, 50], "fill": "#4a4a4a"}, {"rect": [1130, 640, 40, 34], "fill": "#6a6a6a"}]
gate_open = [{"poly": "684,520 760,470 760,740 684,790", "fill": "#7a5a3a"}, {"poly": "690,560 750,520 750,560 690,600", "fill": "#8a6a4a"}]

gate = {
  "id": "gate", "name": "The Gate and Dirt Road",
  "first": "You're standing on a dirt road at the edge of a small foothill homestead. A five-bar gate, chained and padlocked. A note nailed to one post. A rusty bucket upside down on the other. Beyond the gate, a path climbs toward a barn roof and a cluster of sheds.",
  "desc": [
    {"if": {"flag": "gateOpen"}, "text": "The gate stands open. The path climbs toward the barn and the compost yard."},
    {"text": "The gate, the note, the bucket on its post, and the long dirt road back down to town."}],
  "art": gate_art,
  "hotspots": [
    {"id": "gate", "name": "Gate", "rect": [680, 500, 500, 300], "art": [], "actions": {
      "look": [
        {"if": {"flag": "gateOpen"}, "text": "The gate hangs open on its hinges. The way up is clear."},
        {"if": {"flag": "unlocked"}, "text": "Unlocked, but shut. Weathered pine, five bars, a sag it's had for years."},
        {"text": "A five-bar gate of weathered pine. A chain loops through the top bar, held by a heavy padlock. It looks old. It also looks like it works."}],
      "open": [
        {"if": {"flag": "gateOpen"}, "text": "It's already open."},
        {"if": {"flag": "unlocked"}, "text": "You swing the gate open.", "do": [{"set": "gateOpen"}]},
        {"if": {"has": "key"}, "text": "You'll need to use the key on the padlock first."},
        {"text": "The padlock holds. It has had years of practice."}],
      "close": [
        {"if": {"flag": "gateOpen"}, "text": "You swing the gate shut behind you. Habit. A good one, on a place with goats.", "do": [{"unset": "gateOpen"}]},
        {"text": "It's already closed."}],
      "use": [
        {"with": "key", "if": {"notFlag": "unlocked"}, "text": "The key turns stiffly, then all at once. The padlock drops open in your hand. You unhook the chain and the gate swings wide with a long, dry creak.", "do": [{"take": "key"}, {"set": ["unlocked", "gateOpen"]}, {"nameFriend": True}]},
        {"with": "*", "text": "That won't open a padlock."}],
      "take": "It's a gate. It belongs where it is, doing what it does.",
      "speak": [{"if": {"notFlag": "unlocked"}, "text": "\"Open sesame.\" The gate, being a gate, does nothing."}, {"text": "\"Thank you,\" you tell the gate. It creaks. You'll take that as \"you're welcome.\""}],
      "eat": "You've been hungrier, but not hungry enough to eat a gate."}},
    {"id": "note", "name": "Note on the Post", "rect": [600, 500, 110, 130], "if": {"notFlag": "tookNote"},
     "art": [{"rect": [612, 520, 80, 100], "fill": "#efe3c4"}, {"line": [626, 548, 678, 548], "stroke": "#8a6a4a", "width": 3}, {"line": [626, 568, 678, 568], "stroke": "#8a6a4a", "width": 3}, {"line": [626, 588, 664, 588], "stroke": "#8a6a4a", "width": 3}],
     "actions": {
       "look": "A note nailed to the post, the paper soft from weather. You read it: \"If you're reading this, the lights went out for you too. The land will feed you if you feed it first. Start with the compost. The key is where the rain would go, if it ever rained enough.\"",
       "take": {"text": "You work the note off its nail and fold it into your pocket.", "do": [{"set": "tookNote"}, {"give": "note"}]},
       "eat": "Paper is mostly carbon. That's a compost thought, not a supper thought."}},
    {"id": "bucket", "name": "Rusty Bucket", "rect": [1150, 400, 110, 90], "if": {"notFlag": "bucketLifted"},
     "art": [{"poly": "1160,470 1250,470 1236,410 1174,410", "fill": "#8a7a68"}, {"rect": [1166, 462, 78, 10], "fill": "#a0562c", "opacity": .7}],
     "actions": {
       "look": "A galvanized bucket, rust at the rim, turned upside down on the gatepost. Upside down, it catches nothing. Where the rain would go, if it ever rained enough...",
       "take": {"text": "You lift the bucket off the post. Underneath, sitting in a little ring of dust, is an iron key.", "do": [{"set": "bucketLifted"}, {"give": "bucket"}]},
       "open": "It's a bucket. It's as open as it gets, just upside down.",
       "speak": "You knock on it. It answers with a hollow bong."}},
    {"id": "key", "name": "Iron Key", "rect": [1160, 450, 90, 40], "if": {"all": [{"flag": "bucketLifted"}, {"notFlag": "tookKey"}]},
     "art": [{"circle": [1182, 470, 12], "stroke": "#4a3a2a", "width": 5}, {"line": [1194, 470, 1236, 470], "stroke": "#4a3a2a", "width": 5}],
     "actions": {"look": "An iron key, dry as a bone. Kept out of the weather by a bucket that never caught a drop.", "take": {"text": "You pocket the key.", "do": [{"set": "tookKey"}, {"give": "key"}]}}},
    {"id": "road", "name": "Dirt Road", "rect": [420, 820, 640, 204], "actions": {
      "look": "The road runs down toward town. No engines, no hum. A crow working the ditch. Nobody is coming, and the quiet is starting to sound less like an ending and more like room to breathe.",
      "speak": "You call down the road. Your voice goes a long way and comes back alone.",
      "take": "You scoop a handful of road dust. It's mostly decomposed granite. It's not going anywhere, and neither are you."}},
    {"id": "hills", "name": "Foothills", "rect": [0, 160, 1536, 300], "actions": {
      "look": {"text": "The foothills roll up toward the high country, with the tilted red slabs of the Flatirons off to the south. Zone 5b, about 5,300 feet. Frost hangs on here until late May and comes back in early October. Hail in summer. Chinook winds that can strip a roof. A short season, and a generous one if you work with it.", "do": [{"skill": "site"}]}}},
    {"id": "buildings", "name": "Barn and Sheds", "rect": [970, 300, 260, 140], "actions": {
      "look": [{"if": {"flag": "gateOpen"}, "text": "Up the path: a barn, a couple of sheds and, by the smell drifting down, a compost yard."}, {"text": "A barn roof and a couple of sheds up the slope, past the gate."}]}}
  ],
  "exits": [{"to": "land", "label": "Through the gate", "if": {"flag": "gateOpen"}, "blocked": "The gate is shut. It's locked, too, unless you've already dealt with that."}],
  "friend": [
    {"text": "\"Funny how fast you stop missing the hum once it's gone.\""},
    {"text": "\"The note said start with the compost. I like whoever wrote that already.\""},
    {"text": "\"Close the gate behind us when there are animals around. Always. Trust me on this one.\""}]
}
GATE = gate

# =============== COMPOST YARD ===============
def bay(x, label_color='#7a5a3a'):
    out = []
    for i in range(6):
        out.append({"rect": [x, 440 + i * 46, 250, 22], "fill": label_color})
    out += [{"rect": [x - 10, 420, 20, 320], "fill": "#5a3d28"}, {"rect": [x + 240, 420, 20, 320], "fill": "#5a3d28"}]
    return out
comp_art = sky('#ece0c6', '#dbe3d8') + foothills(300) + ground(520, '#c4a46a') + cottonwood(120, 360) + [
  {"rect": [0, 410, 1536, 16], "fill": "#6a4a30"}, {"rect": [0, 450, 1536, 10], "fill": "#6a4a30", "opacity": .7}]
comp_art += bay(240) + bay(560) + bay(880)
comp_art += [
  {"ellipse": [130, 640, 120, 30], "fill": "#a8743a", "opacity": .8}, {"ellipse": [90, 620, 60, 20], "fill": "#8a5a2a"},
  {"ellipse": [1300, 700, 170, 90], "fill": "#3a2a1c"}, {"ellipse": [1270, 660, 90, 40], "fill": "#4a3424"},
  {"rect": [1310, 800, 200, 90], "fill": "#d8b860"}, {"rect": [1340, 760, 170, 50], "fill": "#e0c070"},
  {"line": [1330, 820, 1500, 820], "stroke": "#b89840", "width": 4},
  {"rect": [960, 860, 260, 26], "fill": "#7a5034"}, {"rect": [980, 886, 16, 50], "fill": "#5a3d28"}, {"rect": [1184, 886, 16, 50], "fill": "#5a3d28"},
  {"ellipse": [1005, 660, 110, 50], "fill": "#6a5038"}, {"ellipse": [980, 640, 50, 18], "fill": "#d8d0b0"}, {"ellipse": [1040, 650, 30, 12], "fill": "#c8a040"},
] + grass_tufts(20, 760, 1000)

pile_build = [
  {"if": {"count": ["layers", ">=", 1]}, "ellipse": [365, 710, 110, 30], "fill": "#6a4a28"},
  {"if": {"count": ["layers", ">=", 2]}, "ellipse": [365, 670, 100, 40], "fill": "#7a5a30"},
  {"if": {"count": ["layers", ">=", 3]}, "ellipse": [365, 620, 90, 50], "fill": "#5a4026"}]
pile_hot = [
  {"if": {"flag": "hotPile"}, "ellipse": [685, 650, 115, 80], "fill": "#4a3420"},
  {"if": {"all": [{"flag": "hotPile"}, {"notFlag": "hotDone"}]}, "path": "M650 560 q-20 -40 10 -70 M700 550 q20 -40 -10 -80 M740 570 q-20 -30 10 -60", "stroke": "#f4ecdb", "width": 8, "opacity": .7}]
pile_age = [{"if": {"flag": "aging"}, "ellipse": [1005, 610, 80, 30], "fill": "#3a2a1c"}]

pitch_turn_rules = [
  {"if": {"notFlag": "hotPile"}, "text": "There's nothing in the hot bay to turn."},
  {"if": {"friend": False}, "text": "You try to turn the hot pile alone. It's heavy, steaming and stubborn. This is a two-person job."},
  {"if": {"all": [{"flag": "hotDone"}, {"elapsed": ["hotDoneAt", 1]}]}, "text": "The pile has done its hot work: cooler now, settled, darker. You and {friend} fork it over into the aging bay to finish slowly.", "do": [{"unset": ["hotPile", "hotDone"]}, {"set": "aging"}, {"mark": "agingStart"}, {"clock": 1}]},
  {"if": {"flag": "hotDone"}, "text": "It's still cooling down after its last turn. Give it a little longer before it goes to the aging bay."},
  {"if": {"all": [{"flag": "tooGreen"}, {"has": "straw"}]}, "text": "You and {friend} turn the pile, tucking dry straw between the layers as you go. The sharp ammonia smell fades to something earthy. Too much nitrogen, balanced with carbon.", "do": [{"unset": "tooGreen"}, {"take": "straw"}, {"inc": "turns"}, {"mark": "lastTurn"}, {"clock": 1}, {"skill": ["compost_smell", "compost_turn"]}]},
  {"if": {"flag": "tooGreen"}, "text": "You turn it, eyes watering. The ammonia smell is still there. Turning alone won't fix it. It needs dry straw tucked between the layers.", "do": [{"mark": "lastTurn"}, {"clock": 1}]},
  {"if": {"any": [{"flag": "anaerobic"}, {"elapsed": ["lastTurn", 4]}]}, "text": "The first forkful releases a smell like rotten eggs. The pile sat too long without air and went anaerobic. You and {friend} turn it immediately, fluffing every forkful. Within a day the smell is gone and the heat comes back.", "do": [{"unset": "anaerobic"}, {"inc": "turns"}, {"mark": "lastTurn"}, {"clock": 1}, {"skill": ["compost_smell", "compost_turn"]}]},
  {"if": {"notElapsed": ["lastTurn", 2.5]}, "text": "{Friend} leans on the fork. \"We just turned it. Give it a few more days to heat back up. Every 5 to 7 days while it's hot.\""},
  {"if": {"count": ["turns", ">=", 2]}, "text": "You turn it a third time, outside to the middle, middle to the outside. The pile steams one last time and slumps, darker and finer. It's past its hottest. Soon it can go to the aging bay.", "do": [{"inc": "turns"}, {"set": "hotDone"}, {"mark": "hotDoneAt"}, {"clock": 1}, {"skill": "compost_turn"}, {"meter": {"spirit": 1}}]},
  {"text": "You and {friend} turn the pile, outside to the middle and middle to the outside, steam rising around you. The heat comes back within a day.", "do": [{"inc": "turns"}, {"mark": "lastTurn"}, {"clock": 1}, {"skill": "compost_turn"}]}]

layer_then = lambda bad: [
  {"if": {"count": ["layers", ">=", 2]}, "text": "The pile now stands about 3 by 3 by 3 feet. That's big enough to hold its heat. Time to move it to the hot bay, with a pitchfork and a second pair of hands.", "do": ([{"set": "tooGreen"}] if bad else []) + [{"inc": "layers"}, {"take": ["leaves", "straw", "scraps"]}, {"swapIf": ["manure_bucket", "bucket"]}, {"clock": 1}, {"skill": "compost_ratio"}]},
  {"text": "Another layer down. It's still well short of 3 by 3 by 3 feet, too small to hold its own heat. Keep building.", "do": ([{"set": "tooGreen"}] if bad else []) + [{"inc": "layers"}, {"take": ["leaves", "straw", "scraps"]}, {"swapIf": ["manure_bucket", "bucket"]}, {"clock": 1}]}]

compost = {
  "id": "compost", "name": "Compost Yard",
  "first": "The compost yard sits just above the garden, where gravity can do some of the hauling. Three wooden bays in a row: one for building a pile, one for the hot pile, one for aging. Off to the side, a low dark heap. A cottonwood has dropped a drift of last fall's leaves against the fence. Straw bales. A scrap pail. A wheelbarrow of fresh goat manure.",
  "desc": [{"text": "Three bays (building, hot, aging), the finished pile, leaves, straw, scraps, manure, and a bench in the sun."}],
  "art": comp_art + pile_build + pile_hot + pile_age,
  "hotspots": [
    {"id": "buildbay", "name": "Building Bay", "rect": [230, 420, 280, 330], "actions": {
      "look": [
        {"if": {"count": ["layers", ">=", 3]}, "text": "Your pile stands about 3 by 3 by 3 feet. Big enough to heat. It's ready for the hot bay."},
        {"if": {"count": ["layers", ">=", 1]}, "text": "Your pile has started, but it's small, well under 3 by 3 by 3 feet. A small pile can't hold its heat."},
        {"text": "The building bay, empty. A pile starts here, layer by layer: browns and greens."}],
      "make": [
        {"if": {"count": ["layers", ">=", 3]}, "text": "It's big enough. Any bigger and you'll be building a mountain. Move it to the hot bay."},
        {"if": {"not": {"all": [{"hasAny": ["leaves", "straw"]}, {"hasAny": ["scraps", "manure_bucket"]}]}}, "text": "A layer needs both kinds of material: carbon (browns, like dry leaves and straw) and nitrogen (greens, like kitchen scraps and fresh manure). Gather some of each."},
        {"text": "You have browns and greens. How do you build this layer?", "do": [{"choice": {"prompt": "How much of each?", "options": [
          {"text": "Two to three parts carbon to one part nitrogen: a thick layer of leaves and straw, a thinner one of scraps and manure.", "then": layer_then(False)},
          {"text": "Half and half. Equal parts browns and greens.", "then": layer_then(True)},
          {"text": "Mostly scraps and manure. The greens are what make the heat, right?", "then": layer_then(True)}]}}]}],
      "use": [
        {"with": "pitchfork", "if": {"flag": "hotPile"}, "text": "The hot bay is already full. One hot pile at a time."},
        {"with": "pitchfork", "if": {"count": ["layers", "<", 1]}, "text": "There's nothing here to move."},
        {"with": "pitchfork", "if": {"count": ["layers", "<", 3]}, "text": "{Friend} puts a hand on the fork. \"Too small. Under 3 by 3 by 3 feet, a pile can't hold its heat. Build it up first.\""},
        {"with": "pitchfork", "if": {"friend": False}, "text": "Moving a whole pile is a two-person job."},
        {"with": "pitchfork", "text": "You and {friend} fork the whole pile into the hot bay, fluffing it as you go. It settles with a sigh. In a day or two it'll be steaming.", "do": [{"set": "hotPile"}, {"reset": "layers"}, {"mark": ["hotStart", "lastTurn"]}, {"reset": "turns"}, {"clock": 1}]},
        {"with": "leaves", "text": "Use Make on the bay to build a layer. You'll want greens with your browns."},
        {"with": "scraps", "text": "Use Make on the bay to build a layer. You'll want browns with your greens."}]}},
    {"id": "hotbay", "name": "Hot Bay", "rect": [550, 420, 280, 330], "actions": {
      "look": [
        {"if": {"notFlag": "hotPile"}, "text": "The hot bay, empty, waiting for a pile big enough to cook."},
        {"if": {"flag": "hotDone"}, "text": "Cooling and settling, darker and finer every day. Almost ready for the aging bay."},
        {"if": {"flag": "tooGreen"}, "text": "An eye-watering smell of ammonia rolls off the pile. Too much nitrogen. It needs dry straw between the layers and a good turn."},
        {"if": {"elapsed": ["lastTurn", 4]}, "text": "Even from here: rotten eggs. The pile has gone anaerobic, starved of air. Turn it immediately.", "do": [{"set": "anaerobic"}]},
        {"if": {"notElapsed": ["hotStart", 1]}, "text": "Freshly built. Give it a day or two to heat up."},
        {"text": "Steam curls off the top in the cool air. You can feel the warmth from a step away. The pile is working."}],
      "use": [
        {"with": "thermometer", "if": {"notFlag": "hotPile"}, "text": "There's nothing in the bay to measure."},
        {"with": "thermometer", "if": {"notElapsed": ["hotStart", 1]}, "text": "You push the probe in. The needle barely moves. It hasn't had time to heat yet."},
        {"with": "thermometer", "if": {"flag": "hotDone"}, "text": "The needle settles lower than before. The hot phase is winding down."},
        {"with": "thermometer", "text": "You push the probe deep into the middle. The needle swings up and settles at 148°F. Between 130 and 160°F, hot enough to kill weed seeds and pathogens.", "do": [{"skill": "compost_heat"}, {"set": "tempChecked"}]},
        {"with": "pitchfork", "if": {}, "text": "", "do": []}],
      "make": "Use the pitchfork on the hot pile to turn it."}},
    {"id": "agebay", "name": "Aging Bay", "rect": [870, 420, 280, 330], "actions": {
      "look": [
        {"if": {"all": [{"flag": "aging"}, {"elapsed": ["agingStart", 10]}]}, "text": "Your own pile has gone dark, crumbly and earthy. Nothing in it you could name. You made this, the two of you.", "do": [{"set": "ownCompost"}, {"skill": "compost_finished"}, {"meter": {"spirit": 1}}]},
        {"if": {"flag": "aging"}, "text": "The old keeper's batch, with yours beside it, aging slowly. Yours still shows bits of straw and eggshell. Not finished."},
        {"text": "The old keeper's batch, half broken down. Still warm. You can still see eggshells, corn husks and the ghost of a cabbage. It's on its way, but not finished."}],
      "use": [{"with": "bucket", "text": "You lift a forkful. Eggshells. A corn husk. This isn't finished. The test for finished compost is dark, crumbly, earthy, with no recognizable original material. Look elsewhere."}],
      "take": "It isn't finished. You can still see what it used to be."}},
    {"id": "finished", "name": "Finished Pile", "rect": [1130, 600, 340, 200], "actions": {
      "look": {"text": "A low, dark heap. You take a handful: crumbly, cool, smelling like the forest floor after rain. Nothing in it you could name. This is finished compost.", "do": [{"skill": "compost_finished"}]},
      "use": [{"with": "bucket", "text": "You fill the bucket with finished compost. It's heavy, and worth every pound.", "do": [{"swap": ["bucket", "compost_bucket"]}, {"skill": "compost_finished"}, {"clock": 0.5}]},
              {"with": "compost_bucket", "text": "Your bucket's already full."}],
      "take": "With your bare hands? You'd want the bucket for this.",
      "eat": "It smells good enough to eat. It is not good enough to eat."}},
    {"id": "leaves", "name": "Drift of Leaves", "rect": [0, 560, 280, 120], "actions": {
      "look": "Last fall's cottonwood leaves, brown and dry, drifted against the fence. Carbon. The browns.",
      "take": [{"if": {"has": "leaves"}, "text": "You've already got an armful."}, {"text": "You gather a big crackling armful.", "do": [{"give": "leaves"}]}]}},
    {"id": "straw", "name": "Straw Bales", "rect": [1300, 750, 236, 150], "actions": {
      "look": "Bales of dry straw. Carbon, the browns, and the fix for a pile that smells of ammonia.",
      "take": [{"if": {"has": "straw"}, "text": "You've got a flake already."}, {"text": "You pull a flake of straw off the open bale.", "do": [{"give": "straw"}]}],
      "speak": "You tell the straw it has a very important job ahead of it. The straw rustles in the wind, possibly in agreement."}},
    {"id": "pail", "name": "Scrap Pail", "rect": [120, 760, 150, 130],
     "art": [{"poly": "130,780 250,780 236,880 144,880", "fill": "#8a8a7a"}, {"circle": [170, 778, 14], "fill": "#c86a3a"}, {"circle": [205, 774, 12], "fill": "#9ac25a"}],
     "actions": {
      "look": "A lidded pail of kitchen scraps: peels, cores, coffee grounds. Nitrogen. The greens.",
      "open": "You lift the lid. Peels, cores, coffee grounds, a heel of bread. Nitrogen.",
      "take": [{"if": {"has": "scraps"}, "text": "You've got scraps already."}, {"text": "You scoop out an armload of kitchen scraps.", "do": [{"give": "scraps"}]}],
      "eat": "There's half an apple on top. {Friend} catches your eye. You leave it for the pile."}},
    {"id": "barrow", "name": "Manure Barrow", "rect": [480, 790, 320, 150],
     "art": [{"poly": "500,820 760,820 730,900 530,900", "fill": "#5a6a7a"}, {"ellipse": [630, 815, 120, 26], "fill": "#4a3420"}, {"circle": [770, 920, 26], "fill": "#3a3a3a"}, {"line": [500, 840, 450, 920], "stroke": "#6a4a30", "width": 10}],
     "actions": {
      "look": "A wheelbarrow of fresh goat manure, still warm. The neighbor's goats left you a gift before the quiet came. Nitrogen. The greens. Rich, and not for the beds until it's been through a hot pile.",
      "take": "With your hands? Bold. Bring a bucket.",
      "use": [{"with": "bucket", "text": "You shovel a bucketful of fresh manure. It's heavy.", "do": [{"swap": ["bucket", "manure_bucket"]}]},
              {"with": "*", "text": "You'll want a bucket for this."}],
      "eat": "No. The goats would be embarrassed for you.",
      "speak": "You thank the absent goats. Somewhere, a goat is not listening."}},
    {"id": "fork", "name": "Pitchfork", "rect": [820, 460, 60, 300], "if": {"notFlag": "tookFork"},
     "art": [{"line": [850, 470, 850, 760], "stroke": "#7a6048", "width": 10}, {"path": "M830 470 V420 M850 470 V420 M870 470 V420 M830 470 H870", "stroke": "#8a8a8a", "width": 6}],
     "actions": {"look": "A long-handled pitchfork leaning against the hot bay, the tines worn bright.", "take": {"text": "You take the pitchfork. It's an awkward thing to carry: two slots' worth.", "do": [{"set": "tookFork"}, {"give": "pitchfork"}]}}},
    {"id": "bench", "name": "Bench", "rect": [950, 840, 280, 110], "actions": {
      "look": "A weathered bench in the sun, facing the hills. A good place to let time do some of the work.",
      "use": {"text": "", "do": [{"choice": {"prompt": "Sit awhile?", "options": [
        {"text": "Sit a day or two, and watch the light move across the hills.", "then": [{"if": {"friend": True}, "text": "You and {friend} sit and talk about nothing much. The days slip by easy.", "do": [{"clock": 1}, {"meter": {"spirit": 1}}]}, {"text": "You sit with your thoughts. The days slip by.", "do": [{"clock": 1}]}]},
        {"text": "Let a week go by. Weed, mend, rest, wait.", "then": [{"text": "A week of small chores and long evenings. The season moves on.", "do": [{"clock": 3.5}]}]},
        {"text": "Not now.", "then": [{"text": "There's work to do."}]}]}}]},
      "speak": "You tell the bench it's doing great work. It's a bench. It is."}}
  ],
  "exits": [{"to": "land", "label": "Back to the land"}, {"to": "garden", "label": "Down to the garden"}],
  "friend": [
    {"if": {"notFlag": "gotThermo"}, "text": "\"Here, I brought this from my place.\" {Friend} hands you a compost thermometer. \"You can't see what a pile's doing inside. This can.\"", "do": [{"set": "gotThermo"}, {"give": "thermometer"}]},
    {"text": "\"Browns and greens. Two or three parts carbon to one of nitrogen. Leaves and straw to scraps and manure.\""},
    {"text": "\"It's got to be at least 3 by 3 by 3 feet before it'll really cook. And then it gets hot, 130 to 160. Hot enough to kill weed seeds.\""},
    {"text": "\"If it smells like ammonia, it wants straw. If it smells like rotten eggs, it wants air, right now.\""},
    {"text": "\"Turning a hot pile is the best workout I know. Also the best conversation.\""}]
}
# pitchfork turn rules go on the hot bay
compost["hotspots"][1]["actions"]["use"] = [r for r in compost["hotspots"][1]["actions"]["use"] if r.get("with") != "pitchfork"] + [dict(r, **{"with": "pitchfork"}) for r in pitch_turn_rules]
COMPOST = compost

# =============== GARDEN ===============
def raised_bed(x, y, w=300):
    return [{"brush": "shadow", "ellipse": [x + w / 2, y + 72, w / 2 + 10, 12]}, {"rect": [x, y, w, 70], "fill": "#7a5034"}, {"brush": "planks", "area": [x, y + 30, w, 40], "dir": "h", "w": 20, "color": "#7a5034"}, {"brush": "soil", "area": [x + 10, y + 8, w - 20, 30]}]
gar_art = sky('#eee3c8', '#dbe5dc') + foothills(290) + flatirons(1200, 240) + ground(500, '#b89a62') + [
  {"rect": [1180, 300, 300, 260], "fill": "#8a6a48"}, {"poly": "1160,304 1330,220 1500,304", "fill": "#5a4a40"},
  {"rect": [1200, 360, 110, 200], "fill": "#3a2a1c"},
  {"rect": [1330, 360, 130, 18], "fill": "#6a4a30"}, {"rect": [1330, 410, 130, 18], "fill": "#6a4a30"},
  {"rect": [1345, 330, 30, 30], "fill": "#b4683a"}, {"rect": [1390, 340, 26, 20], "fill": "#efe6d8"}, {"rect": [1425, 385, 28, 25], "fill": "#b4683a"},
  {"rect": [1080, 470, 80, 110], "fill": "#5a6a7a", "r": 20},
] + raised_bed(330, 600) + raised_bed(700, 600) + raised_bed(330, 760) + raised_bed(700, 760) + [
  {"rect": [60, 640, 220, 120], "fill": "#7a5a3a"}, {"poly": "60,640 280,640 280,600 60,660", "fill": "#cfe2e8", "opacity": .7},
  {"rect": [1080, 720, 260, 18], "fill": "#7a5034"}, {"rect": [1095, 738, 14, 90], "fill": "#5a3d28"}, {"rect": [1310, 738, 14, 90], "fill": "#5a3d28"},
  {"rect": [60, 860, 220, 120], "fill": "#6a4a2e"}, {"rect": [1080, 880, 330, 100], "fill": "#6a4a2e"},
]
gar_dyn = [
  {"if": {"flag": "cfOpen"}, "poly": "60,640 280,640 300,540 80,560", "fill": "#cfe2e8", "opacity": .6},
  {"if": {"notFlag": "gotSeedlings"}, "group": [{"rect": [80 + i * 30, 660, 6, 30], "fill": "#6a9a4a"} for i in range(6)]},
  {"if": {"flag": "hardening"}, "group": [{"rect": [1100 + i * 40, 680, 26, 40], "fill": "#b4683a"} for i in range(5)] + [{"ellipse": [1113 + i * 40, 676, 18, 10], "fill": "#4a8a3a"} for i in range(5)]},
  {"if": {"flag": "tomatoesPlanted"}, "group": [{"rect": [350 + i * 50, 560, 6, 60], "fill": "#3f7a2a"} for i in range(5)] + [{"ellipse": [353 + i * 50, 560, 20, 14], "fill": "#4a8a3a"} for i in range(5)]},
  {"if": {"all": [{"flag": "tomatoesPlanted"}, {"phase": "Late Summer"}, {"notFlag": "tomatoesPicked"}]}, "group": [{"circle": [360 + i * 50, 585, 9], "fill": "#c8402a"} for i in range(5)]},
  {"if": {"flag": "bedsAmended"}, "group": [{"rect": [340, 610, 280, 20], "fill": "#2a1c12"}, {"rect": [710, 610, 280, 20], "fill": "#2a1c12"}]},
  {"if": {"notFlag": "dugPotatoes"}, "group": [{"ellipse": [90 + i * 40, 880, 16, 12], "fill": "#4a7a3a" if True else ""} for i in range(5)]},
  {"if": {"notFlag": "pulledOnions"}, "group": [{"path": f"M{720 + i * 36} 780 l-6 -34 M{720 + i * 36} 780 l6 -34", "stroke": "#6a9a4a", "width": 4} for i in range(7)]},
  {"if": {"notFlag": "squashIn"}, "group": [{"ellipse": [1130 + i * 80, 920, 40, 26], "fill": "#4a7a3a"} for i in range(4)] + [{"if": {"phase": "Late Summer"}, "ellipse": [1170, 940, 26, 18], "fill": "#d08a3a"}, {"if": {"phase": "Late Summer"}, "ellipse": [1300, 935, 24, 17], "fill": "#d8a04a"}]},
  {"if": {"flag": "garlicPlanted"}, "group": [{"circle": [360 + i * 46, 790, 6], "fill": "#efe6d8"} for i in range(6)]},
  {"if": {"phase": "First Frost"}, "rect": [0, 0, 1536, 1024], "fill": "#e8f0f8", "opacity": .35, "r": 0},
]

garden = {
  "id": "garden", "name": "The Garden",
  "first": "The garden steps down the slope in raised beds, framed with old timbers. A glass-lidded cold frame. A table in the open for hardening off. A potting shed with a seed shelf and a dark corner. A rain barrel. Beyond the fence, the Flatirons lean against the sky like books on a shelf.",
  "desc": [
    {"if": {"phase": "First Frost"}, "text": "Frost on everything. The garden is done for the year."},
    {"text": "Raised beds, the cold frame, the hardening-off table, the potting shed, the potato patch, the onion bed and the squash vines."}],
  "art": gar_art + gar_dyn,
  "hotspots": [
    {"id": "coldframe", "name": "Cold Frame", "rect": [50, 560, 250, 210], "actions": {
      "look": [
        {"if": {"notFlag": "gotSeedlings"}, "text": "A wooden box with an old window for a lid, trapping the sun. Inside, a flat of tomato seedlings the old keeper started. They're crowded and a little leggy, roots pressing at the cells."},
        {"text": "The cold frame, empty now. Its glass lid catches the sun."}],
      "open": [{"if": {"flag": "cfOpen"}, "text": "It's already propped open."}, {"text": "You prop the glass lid open. Warm, green-smelling air spills out.", "do": [{"set": "cfOpen"}]}],
      "close": [{"if": {"flag": "cfOpen"}, "text": "You lower the lid. The cold frame holds the day's warmth for the night ahead.", "do": [{"unset": "cfOpen"}]}, {"text": "It's already closed."}],
      "take": [{"if": {"flag": "gotSeedlings"}, "text": "There's nothing left inside."}, {"if": {"notFlag": "cfOpen"}, "text": "The lid's closed. Open it first."}, {"text": "You lift out the flat of tomato seedlings. Crowded. They need more room before anything else.", "do": [{"set": "gotSeedlings"}, {"give": "seedlings"}]}]}},
    {"id": "shelf", "name": "Seed Shelf", "rect": [1320, 320, 160, 120], "actions": {
      "look": "Shelves in the potting shed: a nested stack of bigger pots, jars of saved seed in the old keeper's handwriting, and braids of seed garlic hanging from a nail.",
      "take": [
        {"if": {"notFlag": "gotPots"}, "text": "You take the stack of bigger pots.", "do": [{"set": "gotPots"}, {"give": "pots"}]},
        {"if": {"notFlag": "gotGarlic"}, "text": "You take a braid of seed garlic. Fat bulbs from last year's best. These are for planting.", "do": [{"set": "gotGarlic"}, {"give": "garlic"}]},
        {"if": {"all": [{"flag": "garlicLost"}, {"notFlag": "gotGarlic2"}]}, "text": "You take the last braid of seed garlic. Better make these count.", "do": [{"set": "gotGarlic2"}, {"give": "garlic"}]},
        {"text": "Jars of saved seed for next year. You leave them be."}]}},
    {"id": "bench", "name": "Potting Bench", "rect": [1190, 440, 130, 120], "actions": {
      "look": "A potting bench under the shed roof, dark with old soil.",
      "make": [
        {"if": {"has": ["seedlings", "pots", "compost_bucket"]}, "text": "You tip each seedling out of its cramped cell, set it deeper in a bigger pot with a handful of finished compost, and firm it in. Bumping up: more room for roots, a sturdier stem.", "do": [{"take": ["seedlings", "pots"]}, {"give": "bumped"}, {"clock": 1}]},
        {"if": {"has": ["seedlings", "pots"]}, "text": "Seedlings, pots... and something good to pot them into. Finished compost, from the compost yard."},
        {"if": {"has": "seedlings"}, "text": "The seedlings need bigger pots. There are some on the seed shelf."},
        {"text": "Bring seedlings, pots and compost here to bump them up."}]}},
    {"id": "table", "name": "Hardening-Off Table", "rect": [1070, 650, 280, 190], "actions": {
      "look": [
        {"if": {"all": [{"flag": "hardening"}, {"elapsed": ["hardenStart", 2]}]}, "text": "The tomatoes have thickened up: darker leaves, sturdier stems. They've learned the wind and the sun. Ready to come off the table."},
        {"if": {"flag": "hardening"}, "text": "Your tomatoes, learning the outdoors a little at a time. Not yet."},
        {"text": "A table in the open, where sheltered seedlings learn the wind and sun before they go into the ground."}],
      "use": [
        {"with": "bumped", "text": "", "do": [{"choice": {"prompt": "How do you harden them off?", "options": [
          {"text": "A little longer outside each day, and back under cover at night.", "then": [{"text": "You set them out for a short while and bring them in again. Each day a little longer. It's patient work.", "do": [{"take": "bumped"}, {"set": "hardening"}, {"mark": "hardenStart"}, {"clock": 0.5}]}]},
          {"text": "Just leave them out day and night from the start. Tough love.", "then": [{"text": "By evening the leaves are pale and scorched, and the stems are limp. Plants that have only known shelter can't take the full sun and wind all at once. They pull through, barely, but you've lost days. Start again: a little at a time.", "do": [{"clock": 2}, {"meter": {"spirit": -1}}]}]}]}}]},
        {"with": "seedlings", "text": "They're still crowded in their cells. Bump them up into bigger pots first."}],
      "take": [
        {"if": {"all": [{"flag": "hardening"}, {"elapsed": ["hardenStart", 2]}]}, "text": "You gather up the hardened tomatoes.", "do": [{"unset": "hardening"}, {"set": "hardened_done"}, {"give": "hardened"}]},
        {"if": {"flag": "hardening"}, "text": "Not yet. They need more days of getting used to the world."},
        {"text": "Nothing on the table."}]}},
    {"id": "beds", "name": "Raised Beds", "rect": [320, 540, 690, 150], "actions": {
      "look": [
        {"if": {"all": [{"flag": "tomatoesPlanted"}, {"phase": "Late Summer"}, {"notFlag": "tomatoesPicked"}]}, "text": "The tomatoes are heavy with fruit, red and splitting at the shoulders. Time to pick."},
        {"if": {"flag": "tomatoesPlanted"}, "text": "Your tomatoes, rooting in and reaching up."},
        {"if": {"flag": "bedsAmended"}, "text": "Beds dressed with dark compost, ready for planting.", "do": [{"skill": "site"}]},
        {"text": "Raised beds of pale, tight soil. The ground here is alkaline, and it's hungry for organic matter.", "do": [{"skill": "site"}]}],
      "use": [
        {"with": "compost_bucket", "if": {"flag": "bedsAmended"}, "text": "The beds have their compost already."},
        {"with": "compost_bucket", "text": "You spread the finished compost over the beds and work it into the top of the soil. Dark on pale.", "do": [{"set": "bedsAmended"}, {"swap": ["compost_bucket", "bucket"]}, {"clock": 0.5}]},
        {"with": "manure_bucket", "text": "You start to fling raw manure across the beds... and {friend} catches your arm. Too late for one bed: it'll need weeks before anything tender can go in there, and every weed seed that goat ate is now your problem. Raw manure goes through the hot pile first.", "do": [{"swap": ["manure_bucket", "bucket"]}, {"clock": 1.5}, {"meter": {"spirit": -1}}, {"skill": "raw_manure"}]},
        {"with": "hardened", "if": {"before": "Early Summer"}, "do": [{"die": "frost_tomatoes"}]},
        {"with": "hardened", "if": {"flag": "bedsAmended"}, "text": "You set each tomato deep in the composted bed and firm the soil around it. Seed starting, bumping up, hardening off, transplanting: done, and in the right order. The late frost is behind you.", "do": [{"take": "hardened"}, {"set": "tomatoesPlanted"}, {"clock": 1}, {"skill": ["seed_sequence", "site"]}, {"meter": {"spirit": 1}}]},
        {"with": "hardened", "text": "You plant them into the bare, pale soil. They'll grow, but this ground is hungry. Finished compost would have given them a better start.", "do": [{"take": "hardened"}, {"set": ["tomatoesPlanted", "poorBeds"]}, {"clock": 1}, {"skill": "seed_sequence"}]},
        {"with": "bumped", "text": "They've only known shelter. Straight into the ground, they'd sulk and stall. Harden them off first, on the table in the open."},
        {"with": "seedlings", "text": "Straight from a crowded flat? Bump them up into bigger pots first, then harden them off."},
        {"with": "garlic", "text": "The garlic bed is the cleared corner below, by the onions."},
        {"with": "water_bucket", "if": {"flag": "tomatoesPlanted"}, "text": "You water in the transplants slowly, at the base.", "do": [{"swap": ["water_bucket", "bucket"]}, {"set": "wateredIn"}]}],
      "take": [
        {"if": {"all": [{"flag": "tomatoesPlanted"}, {"phase": "Late Summer"}, {"notFlag": "tomatoesPicked"}, {"flag": "poorBeds"}]}, "text": "You pick what there is. A modest harvest from hungry soil.", "do": [{"set": "tomatoesPicked"}, {"give": "tomatoes"}, {"meter": {"food": 1}}]},
        {"if": {"all": [{"flag": "tomatoesPlanted"}, {"phase": "Late Summer"}, {"notFlag": "tomatoesPicked"}]}, "text": "Basket after basket. The compost paid you back.", "do": [{"set": "tomatoesPicked"}, {"give": "tomatoes"}, {"meter": {"food": 2}}]},
        {"if": {"flag": "tomatoesPlanted"}, "text": "Nothing ready to pick yet."},
        {"text": "Nothing growing here yet."}]}},
    {"id": "garlicbed", "name": "Garlic Bed", "rect": [320, 700, 330, 150], "actions": {
      "look": [{"if": {"flag": "garlicPlanted"}, "text": "Garlic tucked in for the winter. Next summer's harvest is already underground."}, {"text": "A cleared bed, waiting. The old keeper's stake reads: GARLIC."}],
      "use": [
        {"with": "thermometer", "if": {"phase": "Early Fall"}, "text": "You push the probe into the soil: 57°F. Below 60. The soil has cooled enough for garlic.", "do": [{"set": "soilCool"}]},
        {"with": "thermometer", "text": "You push the probe into the soil: 71°F. Much too warm for garlic.", "do": [{"set": "soilWarmSeen"}]},
        {"with": "garlic", "if": {"before": "Early Fall"}, "text": "You plant the cloves into warm summer soil. Within weeks they sprout, sulk and wither in the heat. That braid is gone. Garlic goes in mid-October, after the soil cools below 60°F.", "do": [{"take": "garlic"}, {"set": "garlicLost"}, {"clock": 1}, {"skill": "garlic"}]},
        {"with": "garlic", "if": {"notFlag": "soilCool"}, "text": "{Friend}: \"Check the soil first. It needs to be below 60°F.\" The compost thermometer will do."},
        {"with": "garlic", "text": "", "do": [{"choice": {"prompt": "How deep, and how far apart?", "options": [
          {"text": "Two to three inches deep, about six inches apart, pointy end up.", "then": [{"text": "You and {friend} work down the bed, clove after clove. Two to three inches deep, about six inches apart. The soil closes over them. Next summer is in the ground.", "do": [{"take": "garlic"}, {"set": "garlicPlanted"}, {"clock": 1}, {"skill": "garlic"}, {"meter": {"food": 1, "spirit": 1}}]}]},
          {"text": "Just under the surface, cloves touching. Save space.", "then": [{"text": "{Friend} frowns. \"Too shallow, too crowded. Frost will heave them right out and they'll choke each other.\" You pull them back up."}]},
          {"text": "A foot deep, so they stay warm.", "then": [{"text": "\"They'll never make it up,\" says {friend}. \"Two to three inches, about six apart.\""}]}]}}]}],
      "make": "Bring seed garlic here in mid-October, once the soil is below 60°F."}},
    {"id": "potatoes", "name": "Potato Patch", "rect": [50, 830, 250, 170], "actions": {
      "look": [{"if": {"flag": "dugPotatoes"}, "text": "Turned earth where the potatoes were."}, {"if": {"before": "Late Summer"}, "text": "Potato plants, green and growing. Not yet."}, {"text": "The potato vines have yellowed and died back. Under them, the harvest is waiting."}],
      "take": [{"if": {"flag": "dugPotatoes"}, "text": "You've dug them all."}, {"if": {"before": "Late Summer"}, "text": "The plants are still green and growing. Let them finish."},
               {"text": "You and {friend} fork them up carefully, a heap of potatoes still wearing the garden.", "do": [{"set": "dugPotatoes"}, {"give": "potatoes"}, {"clock": 1}]}]}},
    {"id": "onions", "name": "Onion Bed", "rect": [690, 720, 330, 150], "actions": {
      "look": [{"if": {"flag": "pulledOnions"}, "text": "The onion bed, pulled."}, {"if": {"before": "Late Summer"}, "text": "Onions, tops green and upright."}, {"text": "The onion tops have flopped over. Harvest time."}],
      "take": [{"if": {"flag": "pulledOnions"}, "text": "Nothing left to pull."}, {"if": {"before": "Late Summer"}, "text": "Not yet. Let them size up."}, {"text": "You pull the onions and shake off the soil.", "do": [{"set": "pulledOnions"}, {"give": "onions"}]}]}},
    {"id": "squash", "name": "Squash Vines", "rect": [1070, 860, 360, 140], "actions": {
      "look": [{"if": {"flag": "squashIn"}, "text": "Just the frost-blackened vines now."}, {"if": {"before": "Late Summer"}, "text": "Big leaves, sprawling vines, little squash forming."}, {"text": "Winter squash, hard-skinned and heavy. They need to come in before a hard freeze."}],
      "take": [{"if": {"flag": "squashIn"}, "text": "You've brought them in."}, {"if": {"before": "Early Fall"}, "text": "Not yet. They'll keep ripening on the vine."},
               {"text": "You and {friend} cut the winter squash from the vines, leaving a short stem on each, before the hard freeze can touch them. They're heavy. They'll keep on a cellar shelf.", "do": [{"set": "squashIn"}, {"give": "squash"}, {"clock": 0.5}, {"skill": "squash_onions"}]}]}},
    {"id": "shed", "name": "Dark Corner of the Shed", "rect": [1190, 360, 120, 80], "actions": {
      "look": [
        {"if": {"all": [{"flag": "curing"}, {"elapsed": ["cureStart", 5]}]}, "text": "The potatoes' skins have toughened and set. They're cured, ready to store cool."},
        {"if": {"flag": "curing"}, "text": "Potatoes in a single layer, curing in the warm, humid dark."},
        {"if": {"all": [{"flag": "onionsDrying"}, {"elapsed": ["onionStart", 4]}]}, "text": "The onions' necks are dry and papery. Cured."},
        {"text": "A dark, warm corner of the potting shed, out of the sun. Humid when the door's shut."}],
      "use": [
        {"with": "potatoes", "text": "", "do": [{"choice": {"prompt": "How do you get the potatoes ready to keep?", "options": [
          {"text": "Wash them clean in the rain barrel first, so they store nicely.", "then": [{"text": "You scrub every one until it shines, and store them away.", "do": [{"take": "potatoes"}, {"die": "potato_mush"}]}]},
          {"text": "Brush off the loose soil (don't wash), and spread them in a single layer here in the warm, humid dark.", "then": [{"text": "You brush them gently and lay them out one deep. Now: 10 to 14 days in the warm dark, 65 to 75°F, before they go somewhere cool.", "do": [{"take": "potatoes"}, {"set": "curing"}, {"mark": "cureStart"}]}]}]}}]},
        {"with": "onions", "text": "You hang the onions in loose bunches to dry and cure.", "do": [{"take": "onions"}, {"set": "onionsDrying"}, {"mark": "onionStart"}]}],
      "take": [
        {"if": {"all": [{"flag": "curing"}, {"elapsed": ["cureStart", 5]}]}, "text": "Ten to fourteen days in the warm dark, and the skins have set. You gather the cured potatoes. They belong in a cool cellar bin now.", "do": [{"unset": "curing"}, {"give": "cured_potatoes"}, {"skill": "potato_curing"}]},
        {"if": {"all": [{"flag": "onionsDrying"}, {"elapsed": ["onionStart", 4]}]}, "text": "The necks are dry and papery. You braid the cured onions. They'll hang in the cellar.", "do": [{"unset": "onionsDrying"}, {"give": "cured_onions"}, {"skill": "squash_onions"}]},
        {"if": {"flag": "curing"}, "text": "Not yet. 10 to 14 days."},
        {"text": "Nothing here to take."}],
      "make": {"text": "", "do": [{"choice": {"prompt": "Sit on the shed step and let time pass?", "options": [
        {"text": "A day or two.", "then": [{"text": "You sit on the step, shelling beans and talking. The days move.", "do": [{"clock": 1}]}]},
        {"text": "A week.", "then": [{"text": "A week of weeding and watering. The garden grows around you.", "do": [{"clock": 3.5}]}]},
        {"text": "No, back to work.", "then": [{"text": "Back to it."}]}]}}]}}},
    {"id": "barrel", "name": "Rain Barrel", "rect": [1070, 460, 100, 130], "actions": {
      "look": "A rain barrel under the shed's downspout. In this dry country, every drop gets decided on.",
      "use": [{"with": "bucket", "text": "You fill the bucket from the barrel. Heavy.", "do": [{"swap": ["bucket", "water_bucket"]}]}, {"with": "*", "text": "You'll want a bucket."}],
      "open": "You lift the lid. Water, dark and still, with a mosquito larva or two doing laps."}},
    {"id": "sky", "name": "Sky and Hills", "rect": [0, 0, 1536, 260], "actions": {
      "look": [{"if": {"phase": "High Summer"}, "text": "Thunderheads stacking over the peaks in the afternoon. This is hail country. You glance at your tomatoes."},
               {"text": "Big sky over the foothills. Zone 5b, about 5,300 feet: frost until late May, frost again in early October, hail in summer, chinook winds in winter.", "do": [{"skill": "site"}]}]}}
  ],
  "exits": [{"to": "land", "label": "Back to the land"}, {"to": "compost", "label": "Up to the compost yard"}],
  "friend": [
    {"text": "\"Seed starting, bumping up, hardening off, transplanting. In that order. And nothing tender goes out before late May. Not up here.\""},
    {"text": "\"Soil here is alkaline. Compost is how we argue with it.\""},
    {"if": {"phase": "Early Fall"}, "text": "\"Garlic goes in mid-October, once the soil's below 60. Two to three inches deep, about six apart.\""},
    {"if": {"phase": "Late Summer"}, "text": "\"Potatoes need curing before they go anywhere. Brush, don't wash. Warm, humid, dark. Ten to fourteen days.\""},
    {"text": "\"Squash and onions come in before the hard freeze. The onions want drying first.\""}]
}
GARDEN = garden

