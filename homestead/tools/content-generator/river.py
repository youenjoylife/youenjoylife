"""The river along the bottom of the property: cottonwood and willow, nettles, wild plum and
chokecherry, a heron, beaver sign and tracks in the mud. Everything it teaches comes from
"Doing It With Your Best Friend" (Part Six, trees and wild fruit; Part Two, making water safe;
Part Eight, nettle rennet; Part Seventeen, trapping). Safe to re-run."""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(n): return json.load(open(os.path.join(C, n)))
def save(n, d): json.dump(d, open(os.path.join(C, n), 'w'), indent=2, ensure_ascii=False)

PH = ["Late Spring", "Early Summer", "High Summer", "Late Summer", "Early Fall", "First Frost"]
GROUND = ['#9aa860', '#a8a860', '#b8a85a', '#b89c56', '#ac8c50', '#c4c0b4']
RIVER = [[-40, 640], [300, 676], [620, 700], [940, 664], [1240, 700], [1580, 742]]
art = [{"brush": "sky", "h": 520, "sunX": 1260},
       {"brush": "range", "y": 280, "amp": 120, "color": "#9aa6b8", "snow": True, "seed": 31, "depth": 300, "n": 26},
       {"brush": "range", "y": 360, "amp": 60, "color": "#8a9878", "seed": 33, "depth": 260, "n": 18},
       {"brush": "forest", "y": 430, "x0": -20, "x1": 1556, "n": 120, "s": 0.34}]
art += [{"rect": [0, 450, 1536, 574], "fill": c, "r": 0, "noEdge": True, "if": {"phaseIs": p}} for p, c in zip(PH, GROUND)]
art += [{"brush": "speckle", "area": [0, 450, 1536, 574], "n": 400, "colors": ["#7a6440", "#9a8458", "#6a7a40"], "size": 2},
        {"brush": "grass", "area": [0, 450, 1536, 574], "n": 1100},
        {"brush": "tree", "x": 230, "y": 300, "s": 1.2, "kind": "cottonwood", "seed": 41},
        {"brush": "tree", "x": 1460, "y": 330, "s": 0.8, "kind": "cottonwood", "seed": 42},
        {"brush": "willow", "x": 1180, "y": 610, "w": 280, "seed": 43},
        {"brush": "bush", "x": 560, "y": 590, "r": 60, "n": 50, "seed": 44},
        {"if": {"phase": "Late Summer"}, "group": [{"circle": [530 + (i * 37) % 70, 560 - (i * 23) % 40, 5], "fill": "#e0702a"} for i in range(9)]},
        {"brush": "river", "pts": RIVER, "w": 120, "seed": 45},
        {"brush": "flowers", "area": [0, 770, 1536, 230], "n": 30},
        {"brush": "grass", "area": [0, 770, 1536, 254], "n": 500},
        {"brush": "tracks", "area": [620, 830, 220, 70]},
        {"brush": "beaversign", "x": 1020, "y": 800, "seed": 46},
        {"brush": "nettle", "x": 300, "y": 900, "w": 170, "seed": 47},
        {"brush": "bush", "x": 1390, "y": 900, "r": 70, "n": 55, "seed": 48},
        {"if": {"phase": "Late Summer"}, "group": [{"circle": [1340 + (i * 29) % 100, 860 - (i * 17) % 50, 5], "fill": "#4a1a3a"} for i in range(14)]},
        {"brush": "rocks", "area": [40, 960, 200, 50], "n": 3, "size": 20}]
HERON = {"if": {"not": {"phaseIs": "First Frost"}}, "brush": "heron", "x": 890, "y": 694, "s": 1.0}

def R(text, *do, **kw):
    r = {"text": text}
    if do: r["do"] = list(do)
    r.update(kw); return r

room = {
  "id": "river", "name": "The River", "ambient": ["creek", "birds", "wind"], "wildlife": {"y": 47},
  "first": "Downhill past the headgate, the ground gets soft and the air gets cool. A river runs along the bottom of the property, shallow and fast over stones, under big cottonwoods and a tangle of willow. Everything comes here to drink.",
  "desc": [{"text": "Cottonwoods and willow on the far bank, nettles at your feet, wild plum and chokecherry thickets, and tracks in the mud."}],
  "art": art,
  "hotspots": [
    {"id": "water", "name": "The River", "rect": [0, 620, 1536, 120], "actions": {
      "look": "Clear and fast over stones, knee deep in the middle. This is where the ditch water starts, and where everything on the land comes to drink.",
      "use": [R("You cup your hands, then stop. River water isn't drinking water until you've made it safe: filter it first, then a rolling boil for one minute, three above 6,500 feet. Heat wins.", {"skill": "water_store"})],
      "eat": "Not until you've boiled it.",
      "listen": [R("Water over stones, a hundred small voices at once. Under it, something bigger: the whole valley draining toward the plains, the way it has for ten thousand years.", {"evo": 1})],
      "take": "It slides through your fingers. That's what rivers do."}},
    {"id": "cottonwood", "name": "Cottonwood", "rect": [70, 120, 330, 440], "actions": {
      "look": "A huge cottonwood, its roots gripping the bank. In late winter and early spring its buds are sticky and resinous and smell of balsam. Aja's medicine.",
      "take": [{"if": {"phaseIs": "Late Spring"}, "text": "You pick a pocketful of the last sticky buds. Infused in oil for several weeks, they make a traditional salve base: Balm of Gilead. There's a jar of it in Aja's cabinet already.", "do": [{"skill": "riparian"}, {"meter": {"spirit": 1}}]},
               {"text": "The buds are past for this year; they're picked in late winter and early spring. At the base of the trunk, though, dead branches gone soft and dry: the hearth-board wood Yoshua used for his first hand-drill fire, right by this river.", "do": [{"skill": "riparian"}]}],
      "listen": "The leaves never stop moving. Even on a still day, the cottonwood is talking."}},
    {"id": "willow", "name": "Willow", "rect": [1040, 420, 300, 200], "actions": {
      "look": "A willow stand along the water, long flexible whips, narrow leaves. Its roots hold the wet bank better than almost anything.",
      "take": [R("You cut a few green tips. Crushed and steeped in water a day or two, they make willow water: soak cuttings in it before you plant them. The book calls it free rooting hormone.", {"skill": "riparian"})],
      "use": "Willow whips for baskets are cut in late winter or early spring, before the leaves come. Now they're too leafy to weave."}},
    {"id": "nettles", "name": "Stinging Nettles", "rect": [190, 780, 240, 140], "actions": {
      "look": "A dark green stand of stinging nettles, waist high. Every leaf is armed. Every leaf is also food, and something more.",
      "take": [{"if": {"has": "nettles"}, "text": "You have an armful already. Your wrists are still tingling."},
               R("You grip the stems from below, the way Aja showed in her notes, and cut a big bunch. It stings anyway. Mostly.", {"give": "nettles"})]}},
    {"id": "plum", "name": "Wild Plum", "rect": [470, 480, 190, 130], "actions": {
      "look": [{"if": {"phase": "Late Summer"}, "text": "The wild plum thicket is hung with small red-orange fruit. Tart, seedy, complex. Worth the effort."},
               {"text": "A thicket of native wild plum, thorny and dense, full of birds. White flowers in April, before the leaves; small red-orange fruit in August."}],
      "take": [{"if": {"all": [{"phase": "Late Summer"}, {"notFlag": "plumsPicked"}]}, "text": "You and {friend} fill your shirts with wild plums: jam, drying, fermenting. Spit the pits.", "do": [{"set": "plumsPicked"}, {"meter": {"food": 1}}, {"skill": "wild_fruit"}]},
               {"if": {"flag": "plumsPicked"}, "text": "You've picked what's ripe. The birds can have the rest."},
               {"text": "No fruit yet. It comes in August.", "do": [{"skill": "wild_fruit"}]}]}},
    {"id": "chokecherry", "name": "Chokecherry", "rect": [1290, 760, 210, 170], "actions": {
      "look": [{"if": {"phase": "Late Summer"}, "text": "Drooping clusters of dark red-purple chokecherries. One taste and your mouth puckers: that's where the name comes from."},
               {"text": "Chokecherry: white flowers in May, dark berries in August and September."}],
      "take": [{"if": {"all": [{"phase": "Late Summer"}, {"notFlag": "chokesPicked"}]}, "text": "You strip clusters into the pail. Syrup, jelly, wine: the astringency mostly cooks out. Use the fruit only. Never eat the seeds or crack the pits.", "do": [{"set": "chokesPicked"}, {"meter": {"food": 1}}, {"skill": "wild_fruit"}]},
               {"text": "Not ripe yet. August into September.", "do": [{"skill": "wild_fruit"}]}],
      "eat": [{"if": {"phase": "Late Summer"}, "text": "You eat one, carefully, spitting the pit. Your whole mouth turns inside out. Cook these."}, {"text": "Nothing ripe."}]}},
    {"id": "tracks", "name": "Tracks in the Mud", "rect": [600, 820, 260, 90], "actions": {
      "look": "Split hearts in pairs: deer, coming to drink. And small hand-shaped prints with five long fingers: raccoon. Something to know when you shut the coop at night.",
      "stay": [R("You crouch by the tracks and wait. A long time later a doe steps out of the willows, drinks, looks right at you, and goes. Your legs are numb. You're grinning.", {"meter": {"spirit": 1}}, {"evo": 1})]}},
    {"id": "beaver", "name": "Chewed Stump", "rect": [980, 740, 200, 90], "actions": {
      "look": "A sapling chewed to a pencil point, pale chips all around, peeled sticks laid along the bank. Beaver. They live along drainages and creeks.",
      "use": "The book's rule if you ever trap here: legal species, legal places, the right size of trap, and check every trap every 24 hours. Colorado requires it. The ethic is the same as every harvest: as little suffering as possible."}},
    {"id": "heron", "name": "Heron", "rect": [830, 520, 120, 180], "if": {"not": {"phaseIs": "First Frost"}}, "art": [HERON], "actions": {
      "look": "A great blue heron standing in the shallows, absolutely still, neck folded, watching the water. It has been standing there longer than you've been alive, probably.",
      "stay": [R("You stand as still as the heron. Minutes. The river talks. Then its neck uncoils like a spring and it comes up with a fish, flips it, swallows. It doesn't look at you at all.", {"meter": {"spirit": 1}}, {"evo": 1})],
      "speak": "It ignores you with total commitment.",
      "take": "It lifts off on huge slow wings, complaining, and lands twenty yards downstream."}},
    {"id": "stones", "name": "River Stones", "rect": [320, 680, 170, 60],
      "secret": {"verb": "look", "times": 2, "skill": "page_river", "evo": 1, "text": "Under the flattest stone, in a glass jar with a tight lid: a drawing."},
      "actions": {"look": "Smooth river stones, every color the mountains are made of.", "take": "You pick one up, warm on top and cold underneath, and put it back where the river left it."}},
  ],
  "exits": [{"to": "land", "label": "Back up to the land"}],
  "friend": [{"text": "\"Everything on the land comes down here to drink. Us too, once we've boiled it.\""},
             {"text": "\"Nettle sap sets milk, did you know that? Simmer it, strain it, two tablespoons a gallon.\""},
             {"text": "\"Shh. Heron.\""}],
}
save('rooms/river.json', room)
idx = load('index.json')
if 'river.json' not in idx['rooms']: idx['rooms'].append('river.json')
save('index.json', idx)

land = load('rooms/land.json')
if not any(e['to'] == 'river' for e in land['exits']):
    land['exits'].insert(-2, {"to": "river", "label": "Down to the river", "hidden": {"by": ["headgate", "pond", "ditchbank"],
      "text": "The ditch water comes from somewhere. Follow it down past the headgate and you hear it before you see it: a river along the bottom of the property."}})
save('rooms/land.json', land)

it = load('items.json')
it['items']['nettles'] = {"name": "Stinging Nettles", "look": "An armful of stinging nettles. Food, medicine, and the plant path to cheese: simmered in a little water and strained, the green liquid sets milk.", "glyph": {"shape": "leaves", "color": "#4a7a2a", "color2": "#6a9a3a"},
  "actions": {"use": [{"if": {"room": ["kitchen", "dairy"]}, "text": "You simmer the nettles in a small amount of water until they wilt, then strain. A jar of dark green liquid: nettle rennet. About 2 tablespoons per gallon of milk sets a soft curd. Not as firm as animal rennet, but it's all from the land.", "do": [{"swap": ["nettles", "nettle_rennet"]}, {"skill": "rennet"}]},
                      {"text": "Nettles want a pot of water and a fire: the kitchen, or the dairy."}],
              "eat": "Raw? Not unless you like a stinging tongue. Cooked, they're one of the best greens there is."}}
it['items']['nettle_rennet'] = {"name": "Nettle Rennet", "look": "Dark green nettle liquid. About 2 tablespoons per gallon sets a soft curd: the plant-based path to cheese.", "glyph": {"shape": "pots", "color": "#5a8a3a"}}
save('items.json', it)

sk = load('skills.json')
sk['riparian'] = {"part": "Foraging", "title": "Trees that hold the riverbank", "source": "book", "ref": "Part Six: Trees of the Colorado Foothills (Cottonwood, White Poplar, Willow), PDF p. 203-205; Part Sixteen: Learning the Hand Drill, PDF p. 480",
  "text": ["Cottonwood and willow roots bind stream banks; cottonwood's canopy makes the riparian habitat that supports enormous biodiversity. Plant cottonwood along any water on your land.",
           "The sticky, resinous buds of late winter and early spring, infused in olive oil for several weeks, make the traditional 'Balm of Gilead' salve base. Willow's inner bark holds salicin, the aspirin family: one of the oldest documented plant medicines, in the book's telling as tradition, not advice.",
           "Willow water: crush a handful of fresh green tips, cover with water, steep a day or two, and soak cuttings in it before planting. Basket whips are cut in late winter or early spring before the leaves. Dead, dry cottonwood at the base of a creekside tree makes the hearth board for a hand drill."]}
sk['wild_fruit'] = {"part": "Foraging", "title": "Wild plum and chokecherry", "source": "book", "ref": "Part Six: Trees of the Colorado Foothills (Wild Plum, Chokecherry), PDF p. 207-208",
  "text": ["Wild plum grows in draws, fence lines and canyon edges: white flowers in April before the leaves, small red-yellow-orange fruit in August. Tart and complex, for jam, jelly, fermenting and drying.",
           "Chokecherry flowers in May and gives dark red-purple berries in August and September, very astringent raw. The astringency mostly cooks out: syrup, jelly, wine.",
           "The seeds of both carry amygdalin. Use the fruit only: never eat the seeds or crack the pits. Their bark carries tannin for tanning hides."]}
sk['page_river'] = {"part": "Amiya's Drawings", "title": "THE RIVER IS ALWAYS LEAVING", "source": "story", "hand": "One of Amiya's drawings, in crayon.",
  "text": ["A wavy blue band across the page with fish in it, every fish smiling, and a girl on the bank with her arms out wide. Underneath, dictated: \"The river is always leaving and it's always here. Like Papa.\""],
  "art": [{"rect": [0, 0, 800, 520], "fill": "#fbf6e8", "r": 0, "noEdge": True}, {"path": "M0 300 Q200 240 400 300 T800 300 L800 400 Q600 340 400 400 T0 400 Z", "fill": "#7ab0d8"},
          {"ellipse": [250, 340, 30, 12], "fill": "#e8a040"}, {"ellipse": [520, 360, 30, 12], "fill": "#e8a040"}, {"circle": [600, 150, 22], "fill": "none", "stroke": "#3a8a4a", "width": 5},
          {"line": [600, 172, 600, 240], "stroke": "#3a8a4a", "width": 5}, {"line": [560, 190, 640, 190], "stroke": "#3a8a4a", "width": 5}, {"line": [600, 240, 580, 280], "stroke": "#3a8a4a", "width": 5}, {"line": [600, 240, 620, 280], "stroke": "#3a8a4a", "width": 5}]}
save('skills.json', sk)

dairy = load('rooms/dairy.json')
for h in dairy['hotspots']:
    for verb, rules in h.get('actions', {}).items():
        if isinstance(rules, list):
            for rule in rules:
                if rule.get('if') == {"not": {"has": ["cold_milk", "rennet"]}}:
                    rule['if'] = {"not": {"all": [{"has": "cold_milk"}, {"hasAny": ["rennet", "nettle_rennet"]}]}}
                    rule['text'] = "You need chilled milk and rennet: from the buckling's fourth stomach, or nettles from the river."
save('rooms/dairy.json', dairy)
print('river ok')
