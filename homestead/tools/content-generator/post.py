"""Second content pass: pantry, icebox, richer kitchen and cellar, mailbox, ambience."""
import json
from lib import *
D = OUT + '/'
def load(f): return json.load(open(D + f))
def save(f, o): dump(f, o)

# ---------- new items ----------
items = load('items.json')
I = items['items']
def it(name, look, shape, color, color2=None, size=1, **extra):
    g = {"shape": shape, "color": color}
    if color2: g["color2"] = color2
    d = {"name": name, "look": look, "glyph": g}
    if size != 1: d["size"] = size
    d.update(extra); return d
I.update({
  "vinegar": it("Jug of Vinegar", "Cider vinegar from the old keeper's barrel. For cleaning, pickling and salad dressing, in descending order of excitement.", "water", "#c8a050"),
  "honey": it("Jar of Honey", "Crystallized honey from a neighbor's hives, gone thick and pale. Still perfect.", "pots", "#e0a830", actions={"eat": [R("A spoonful of honey, slow as summer. {Friend} wants the spoon next.", meter(spirit=1), take("honey"))]}),
  "beans": it("Sack of Dry Beans", "Pinto beans, with the occasional pebble from the threshing floor.", "potato", "#b88a6a", "#8a5a3a", actions={"eat": "Dry? You'd crack a tooth. Soak them first."}),
  "skillet": it("Cast-Iron Skillet", "A black cast-iron skillet, glassy-smooth from decades of seasoning.", "pots", "#2a2a2e", size=2),
  "letter": it("The Keeper's Letter", "A letter in the same neat, unhurried hand as the note on the gate.", "paper", "#efe3c4", "#8a6a4a"),
  "ketchup": it("Old Ketchup", "A bottle of ketchup from before the lights went out. Ketchup is eternal.", "water", "#c8302a", actions={"eat": [R("You squeeze a dot onto your finger. It tastes exactly like ketchup, and exactly like the old world. {Friend} looks at you strangely. You feel strange.", take("ketchup"), meter(spirit=1))]}),
})
items['combos'].append({"items": ["honey", "dried_herbs"], "text": "You stir a spoon of honey into the dried herbs, ready for the kettle. Small luxuries matter in a hard year."})
save('items.json', items)

# ---------- skills ----------
sk = load('skills.json')
def gs(part, title, *text): return {"part": part, "title": title, "text": list(text), "source": "general"}
sk.update({
  "pantry": gs("Fermentation and Preservation", "A mouse-proof pantry", "Mice find grain sacks. Decant dry goods into tins or glass with tight lids, keep the floor swept, and check the corners. A pantry is only as good as its worst container."),
  "beans": gs("The Kitchen", "Cooking dry beans", "Pick dry beans over for little stones, rinse them, soak them overnight, then simmer them slowly until tender. Soaking saves fuel, and fuel is precious."),
  "pump": gs("The Land", "Priming a pitcher pump", "A hand pitcher pump often needs priming: pour a little water down the top to seal the leather cup, then pump steadily until the water comes."),
  "food_safety": gs("Fermentation and Preservation", "When in doubt, throw it out", "Never eat from a jar with a bulging lid, a broken seal, spurting liquid or an off smell. Dispose of it carefully, without tasting. The same goes for anything that has sat warm too long."),
  "cast_iron": gs("The Kitchen", "Cast iron", "Keep cast iron dry and lightly oiled. A thin coat of fat baked on, over and over, makes a slick surface that lasts generations. Don't leave it soaking."),
  "coldbox": gs("Fermentation and Preservation", "A cold box without power", "An insulated box stays cold if you keep putting cold in: jugs of cold spring water swapped daily, or ice cut in winter. Open it as little as you can."),
})
save('skills.json', sk)

# ---------- deaths ----------
de = load('deaths.json')
de.update({
  "old_milk": {"title": "Best Before", "joke": "The milk had been waiting since the lights went out. So, apparently, had you.", "lesson": "Food that sat warm for weeks is not food. When in doubt, throw it out.", "skill": "food_safety",
     "art": [{"rect": [0, 0, 800, 420], "fill": "#e8e4d8", "r": 0}, {"rect": [340, 120, 120, 220], "fill": "#f4f4f0"}, {"poly": "340,120 400,70 460,120", "fill": "#d8d8d0"}, {"rect": [355, 200, 90, 40], "fill": "#6a9ac8"}]},
  "bulging_jar": {"title": "The Jar That Bulged", "joke": "The lid was trying to tell you something. It was shouting, really.", "lesson": "Never taste food from a jar with a bulging lid, a broken seal or an off smell. Dispose of it carefully without tasting.", "skill": "food_safety",
     "art": [{"rect": [0, 0, 800, 420], "fill": "#4a3a2c", "r": 0}, {"rect": [340, 150, 120, 180], "fill": "#c8402a", "opacity": .8, "r": 14}, {"ellipse": [400, 146, 66, 24], "fill": "#9a8a6a"}]},
})
save('deaths.json', de)

# ---------- KITCHEN: more to touch ----------
k = load('rooms/kitchen.json')
k['first'] = k['first'].replace("A trapdoor leads down to the root cellar, and a narrow door to the calendar room.", "A curtained doorway to the pantry. The old refrigerator in the corner, dead since the lights went out. A trapdoor to the root cellar, and a narrow door to the calendar room. A gray cat asleep on the woodbox, who clearly considers all of this hers.")
k['exits'] = [{"to": "land", "label": "Out to the land"}, {"to": "pantry", "label": "The pantry"}, {"to": "icebox", "label": "The old refrigerator"}, {"to": "cellar", "label": "Down to the root cellar"},
              {"to": "herbs", "label": "The herb and medicine cabinet"}, {"to": "craft", "label": "The craft room"}, {"to": "calendar", "label": "The calendar room"}]
k['ambient'] = ["room", "wood", {"sound": "fire", "if": F("stoveLit")}]
for h in k['hotspots']:
    if h['id'] == 'fiddlepeg':
        for r in h['actions']['use']:
            if 'mark' in json.dumps(r.get('do', [])): r['do'].append({"sound": "fiddle"})
recipes_cards = [
  ("\"OVEN: hand six inches off the floor. Count three, four. If you can't make three, wait. If you can make ten, feed it.\"",),
  ("\"NIXTAMAL: ash + water, settle overnight, pour off ONLY the clear. Simmer corn till the skins slip. Rinse, rinse, rinse.\"",),
  ("\"BUTTER: cream from the cooler after two or three days. Or yogurt + water about 60°F. Churn till it thumps.\"",),
  ("\"BEANS: pick out the pebbles (there are always pebbles). Soak overnight. Low and slow.\"",),
  ("\"FOR WHOEVER COMES NEXT: Cook together. It's the best part.\"",),
]
k['hotspots'] += [
  hs("sink", "Sink and Pitcher Pump", [590, 320, 250, 120], {
    "look": [R("The cast-iron pitcher pump drips steadily into the stone sink. Water from the cistern.", i=F("pumpPrimed")), R("A stone sink under the window, and a red cast-iron pitcher pump drawing from the cistern. The handle swings dry and loose.")],
    "use": [R("You pour a cup of water down the top of the pump and work the handle. Gurgle, cough, and then a cold, steady gush. Primed.", sset("pumpPrimed"), skill("pump"), w="water_bucket"), R("You pour a little down the top and pump. It catches.", sset("pumpPrimed"), skill("pump"), w="spring_water"),
            R("You fill the bucket from the pump. Cistern water.", swap("bucket", "water_bucket"), w="bucket", i=ALL(F("pumpPrimed"), F("cisternClean"))),
            R("The pump coughs up a cloudy, leafy trickle. The cistern needs cleaning before this is worth drinking.", w="bucket", i=F("pumpPrimed")),
            R("The handle swings, but nothing comes. It needs priming: a little water poured down the top.", w="*"),
            R("Pump, pump, pump. Nothing but air. It needs priming first: a little water poured down the top.", i=NF("pumpPrimed")),
            R("Cold water gushes into the sink. You wash your face, then your hands, then {friend}'s hands, which turn out to need it.", meter(spirit=1), i=ALL(F("pumpPrimed"), F("cisternClean")))]},
    art=[{"rect": [600, 360, 230, 60], "fill": "#8a8a84", "r": 10}, {"rect": [800, 300, 24, 70], "fill": "#a8302a"}, {"line": [812, 300, 860, 270], "stroke": "#a8302a", "width": 8}]),
  hs("kettle", "Kettle", [300, 360, 100, 70], {
    "look": [R("The kettle rumbles on the hot stovetop.", i=F("stoveLit")), R("A dented copper kettle on the cold stovetop.")],
    "use": [R("The stove is cold.", w="dried_herbs", i=NF("stoveLit")), R("You brew a pot of herb tea in the kettle.", take("dried_herbs"), give("tea"), w="dried_herbs"),
            R("Light the stove first.", i=NF("stoveLit")), R("The kettle sings. You make two mugs of hot water with a little honey if there is any, and sit with {friend} for five minutes that feel like an hour.", meter(spirit=1))]},
    art=[{"ellipse": [350, 410, 44, 26], "fill": "#b8783a"}, {"path": "M330 392 q20 -30 40 0", "stroke": "#8a5a2a", "width": 5}]),
  hs("skillet", "Cast-Iron Skillet", [740, 60, 120, 110], {
    "look": "A black cast-iron skillet hanging from a hook in the beam, glassy-smooth from decades of use.",
    "take": [R("You have it.", i=H("skillet")), R("You lift down the skillet. Heavy, honest.", give("skillet"))]},
    art=[{"circle": [800, 120, 40], "fill": "#2a2a2e"}, {"rect": [790, 60, 20, 30], "fill": "#2a2a2e"}], i=NH("skillet")),
  hs("cat", "Gray Cat", [430, 600, 130, 70], {
    "look": "A gray cat asleep on the woodbox, one ear tracking you. The mouser of record. Her name, according to the collar, is Moth.",
    "speak": [R("\"Morning, Moth.\" One eye opens. Closes. You have been acknowledged.", meter(spirit=1), i=NF("mothHello"), ), R("Moth does not take questions at this time.")],
    "take": "You pick up Moth. Moth becomes liquid and pours back onto the woodbox.",
    "eat": "No. Absolutely not. Moth heard that.",
    "use": [R("Moth sniffs the cheese, looks at you with something like respect, and goes back to sleep.", w="cheese"), R("Moth considers the offering, finds it beneath her, and resumes sleeping.", w="*")]},
    art=[{"ellipse": [495, 630, 50, 22], "fill": "#8a8a90"}, {"circle": [536, 620, 16], "fill": "#8a8a90"}, {"poly": "528,606 532,592 538,604", "fill": "#8a8a90"}, {"poly": "540,604 546,592 548,606", "fill": "#8a8a90"}]),
  hs("woodbox", "Woodbox", [430, 650, 130, 110], {
    "look": [R("The woodbox is stocked with dry split wood and kindling from the stacked pile.", i=F("woodStacked")), R("A wooden box beside the stove for wood and kindling. Nearly empty. The woodpile outside is where the real supply is.")],
    "take": [R("Your arms are full of wood already.", i=H("dry_wood")), R("You take an armload from the woodbox.", give("dry_wood"), i=F("woodStacked")), R("Just a few sticks of kindling left.", give("kindling"), i=NH("kindling")), R("Bring wood from the woodpile.")]},
    art=[{"rect": [440, 660, 110, 90], "fill": "#6a4a30"}, {"rect": [450, 650, 90, 14], "fill": "#a8784a"}]),
  hs("recipebox", "Recipe Box", [590, 500, 90, 60], {
    "look": "A tin recipe box, dented, full of index cards in the old keeper's hand.",
    "open": R("", CH("You thumb through the cards. Which one?", *[O(c[0][:38].strip('"') + "…", R(c[0])) for c in recipes_cards], O("Close the box.", R("You close the box. The cards smell like cinnamon and smoke."))))},
    art=[{"rect": [600, 515, 70, 42], "fill": "#a8302a", "r": 4}]),
  hs("knives", "Knife Block and Whetstone", [700, 495, 90, 65], {
    "look": "Three good knives and a whetstone. The old keeper's motto is scratched into the block: A SHARP KNIFE IS A SAFE KNIFE.",
    "make": [R("You've sharpened them. They'd split a hair.", i=F("knivesSharp")), R("You wet the whetstone and draw each blade across it at a low, steady angle until the edge catches your thumbnail. A sharp knife slips less, and slips are what cut you.", sset("knivesSharp"), meter(spirit=1), clock(0.25))]},
    art=[{"rect": [710, 510, 50, 46], "fill": "#6a4a30"}, {"rect": [716, 490, 6, 24], "fill": "#2a2a2a"}, {"rect": [730, 486, 6, 28], "fill": "#2a2a2a"}, {"rect": [744, 492, 6, 22], "fill": "#2a2a2a"}]),
  hs("breadbox", "Bread Box", [880, 495, 120, 65], {
    "look": [R("A loaf of your own sourdough, wrapped in a cloth, keeping in the bread box.", i=F("breadKept")), R("An enameled bread box, empty except for crumbs.")],
    "use": [R("You wrap the loaf in a cloth and tuck it in the bread box. It'll keep for days in the dry air.", take("bread"), sset("breadKept"), w="bread")],
    "take": [R("You cut a slice for each of you. It's still good.", meter(spirit=1), unset("breadKept"), i=F("breadKept")), R("Crumbs.")]},
    art=[{"rect": [890, 505, 100, 50], "fill": "#e8e0d0", "r": 10}, {"rect": [890, 525, 100, 4], "fill": "#8a9a8a"}]),
  hs("broom", "Broom", [1290, 440, 50, 320], {
    "look": "A straw broom leaning by the back door.",
    "use": [R("You've swept recently. It's fine. Moth disagrees, but Moth disagrees with everything.", i=NEL("sweptAt", 4)), R("You sweep the earthen floor and knock the cobwebs out of the corners. Mice like crumbs and clutter. This kitchen gives them neither.", mark("sweptAt"), meter(spirit=1), clock(0.25))],
    "take": "It lives by the door."},
    art=[{"line": [1315, 450, 1310, 700], "stroke": "#8a6040", "width": 8}, {"poly": "1290,700 1330,700 1345,760 1275,760", "fill": "#d8b860"}]),
  hs("matches", "Matchbox Tin", [1390, 240, 60, 50], {
    "look": "A tin matchbox. Empty. A note inside: \"Last match, April 3rd. Learn the plough.\"",
    "open": "Empty. Not even a spent match. The old keeper wasn't kidding.",
    "eat": "There aren't even any matches in it to make this a bad idea."},
    art=[{"rect": [1395, 254, 50, 30], "fill": "#c8a040", "r": 4}]),
  hs("sill", "Window Sill", [620, 280, 180, 40], {
    "look": [R("Through the window: frost on the garden, the hills gone bronze.", i=PH("First Frost")), R("Through the window: the hills going gold, the cottonwoods along the ditch.", i=PH("Late Summer")),
             R("Through the window: the garden in full sun, thunderheads stacking over the peaks.", i=PH("High Summer")), R("A pot of basil on the sill, and through the glass, the whole valley, green and new.")],
    "take": [R("You pinch a few basil leaves. They make the kitchen smell like summer.", meter(spirit=1), i=NF("basil")), R("Let the basil grow back.")]},
    art=[{"rect": [640, 296, 40, 24], "fill": "#b4683a"}, {"circle": [660, 286, 16], "fill": "#5a9a3a"}]),
  hs("fridge", "Old Refrigerator", [1110, 420, 170, 340], {
    "look": "The refrigerator, white and silent in the corner, dead since the lights went out. Kid drawings on the door. You haven't opened it. You've been avoiding it.",
    "open": R("You take a breath and pull the handle.", {"go": "icebox"}),
    "speak": "\"Hum,\" you say to it, encouragingly. It does not hum."},
    art=[{"rect": [1120, 420, 150, 340], "fill": "#e8e8e4", "r": 14}, {"rect": [1120, 540, 150, 6], "fill": "#c8c8c0"}, {"rect": [1250, 450, 8, 60], "fill": "#a8a8a0"}, {"rect": [1250, 570, 8, 90], "fill": "#a8a8a0"}, {"rect": [1140, 570, 60, 50], "fill": "#f4ecd8"}, {"circle": [1160, 590, 8], "fill": "#e8a030"}]),
  hs("pantrydoor", "Pantry Curtain", [0, 180, 110, 580], {
    "look": "A faded calico curtain over the pantry doorway.",
    "open": R("You sweep the curtain aside.", {"go": "pantry"})},
    art=[{"rect": [0, 180, 100, 580], "fill": "#b86a4a"}, {"line": [30, 180, 30, 760], "stroke": "#9a5a3a", "width": 4}, {"line": [70, 180, 70, 760], "stroke": "#9a5a3a", "width": 4}]),
]
# keep the oven usable on the right edge; cooking beans and eggs in the skillet
for h in k['hotspots']:
    if h['id'] == 'stove':
        h['actions']['use'] += [
          R("{Friend} cracks eggs into the cast-iron skillet. They slide around like they're on ice. Breakfast at the long table, the door open to the morning.", take("eggs"), meter(spirit=2), skill("cast_iron"), w="eggs", i=H("skillet")),
          R("The stove is cold. Light it first.", w="beans", i=NF("stoveLit")),
          R("", CH("Dry beans. How do you cook them?",
              O("Pick out the pebbles, rinse, soak overnight, then simmer low and slow.", R("You pick out three pebbles and a very small twig, rinse, soak overnight, and let them simmer half a day on the back of the stove. Creamy, smoky, filling. A pot of beans goes a long way.", take("beans"), meter(food=1, spirit=1), clock(1), skill("beans"))),
              O("Straight into boiling water, dry, for an hour.", R("An hour later: beans like gravel. Two more hours: beans like gravel that's tired. Soak them first. It saves fuel.", clock(1)))), w="beans"),
          R("You rub a thin coat of tallow into the skillet and let it bake on the back of the stove until it smokes and goes glossy. Seasoning that'll outlast you.", w="skillet", i=H("tallow"), *[]),
        ]
        h['actions']['use'][-1]['do'] = [take("tallow"), skill("cast_iron"), meter(spirit=1)]
for h in k['hotspots']:
    if h['id'] == 'sink':
        u = h['actions']['use']; u[0]['if'] = NF("pumpPrimed"); u[1]['if'] = NF("pumpPrimed"); u.insert(2, R("It's primed already. Save that water.", w="water_bucket"))
    if h['id'] == 'cat':
        h['actions']['speak'][0].setdefault('do', []).append(sset("mothHello"))
save('rooms/kitchen.json', k)

# ---------- PANTRY ----------
pantry_art = interior('#d8c8a8', '#7a6048', '#5a3d28') + shelf(60, 160, 700, 4, 140) + shelf(840, 160, 640, 4, 140) + [
  {"rect": [60, 600, 220, 160], "fill": "#c8b890"}, {"rect": [300, 620, 180, 140], "fill": "#d8c8a0"}] + \
  [s for x in range(8) for s in jar(90 + x * 80, 100, ['#c8402a', '#e0a830', '#6a8a3a', '#d8b870'][x % 4])] + \
  [s for x in range(7) for s in jar(870 + x * 85, 240, ['#c84a2a', '#4a2a4a', '#d8c870', '#8a6a3a'][x % 4])] + crock(1250, 640, 1.0, '#a89878') + crock(1400, 650, .8, '#e8c060') + \
  [{"line": [880 + k2 * 70, 380, 880 + k2 * 70, 520], "stroke": "#8a2a1a", "width": 4} for k2 in range(5)] + [{"ellipse": [880 + k2 * 70, 450, 14, 60], "fill": "#b8301a"} for k2 in range(5)]
pantry = {
  "id": "pantry", "name": "The Pantry",
  "first": "A narrow room behind the calico curtain, shelves floor to ceiling, cool and dim. Jars with the old keeper's labels. Sacks slumped on the floor: oats, beans. A honey crock. A vinegar jug. Strings of red chiles hanging to dry. A slate on the door with a column of chalk numbers. And somewhere, very faintly, the sound of a mouse having the time of its life.",
  "desc": [R("Shelves of jars, sacks on the floor, the honey crock, the vinegar jug, the chile strings, the slate.")],
  "ambient": ["room", "wood"],
  "art": pantry_art + [{"if": F("oatsTinned"), "group": [{"rect": [70 + k2 * 70, 640, 60, 110], "fill": "#9aa0a8", "r": 8} for k2 in range(3)]}],
  "hotspots": [
    hs("oats", "Oat Sacks", [50, 590, 240, 180], {
      "look": [R("The oats are in tight-lidded tins now. Moth has been informed that she is off duty, and is unbothered.", i=F("oatsTinned")), R("Two sacks of rolled oats. One has a neat little hole chewed in the corner, and a trail of oats leading behind the shelf. Mice.")],
      "make": [R("Already tinned and safe.", i=F("oatsTinned")),
               R("", CH("Mice are in the oats. What do you do?",
                  O("Sift out anything they've touched, decant the good oats into the empty tins on the shelf with tight lids, and sweep the corners.", R("You and {friend} sift, decant and sweep. Three tight tins of clean oats. The mouse, deprived of its buffet, relocates to the barn, where it is Moth's problem.", sset("oatsTinned"), meter(food=1), skill("pantry"), clock(0.5))),
                  O("Just tie the hole shut with string.", R("The next morning there's a new hole, right next to the string. The mouse appreciated the gesture. Sacks don't stop mice. Tins do.")),
                  O("Leave it. A mouse can't eat much.", R("A mouse can't. A family of mice can, and does. Plus what they spoil. Decant the oats into tins."))))]}),
    hs("beansack", "Bean Sack", [290, 610, 200, 160], {
      "look": "A sack of dry pinto beans. A few pebbles from the threshing floor, guaranteed.",
      "take": [R("You have beans.", i=H("beans")), R("You scoop out a sack of beans.", give("beans"))]}),
    hs("honeycrock", "Honey Crock", [1360, 590, 140, 170], {
      "look": "A crock of a neighbor's honey, crystallized pale and thick. Honey keeps practically forever. Warm the crock gently in a pan of water to make it pour again.",
      "take": [R("You have a jar.", i=H("honey")), R("You spoon some into a jar.", give("honey"))],
      "eat": R("A spoonful, straight from the crock, while nobody's looking. Except {friend}. Who wants one too.", meter(spirit=1))}),
    hs("vinegarjug", "Vinegar Jug", [1180, 590, 160, 170], {
      "look": "A stoneware jug of cider vinegar. For cleaning, for pickling, for clearing out a refrigerator that has been dead all summer.",
      "take": [R("You have vinegar.", i=H("vinegar")), R("You pour off a jug of vinegar.", give("vinegar"))]}),
    hs("chiles", "Chile Strings", [850, 370, 330, 170], {
      "look": "Strings of red chiles, a ristra, hung to dry in the dry air. Fire for winter soups.",
      "eat": R("You bite the tip off one. For a moment, nothing. Then everything. {Friend} hands you a crust of bread without a word.", meter(spirit=1)),
      "take": "They're drying. Leave them for the winter pot."}),
    hs("jars", "Canning Shelf", [840, 150, 650, 210], {
      "look": "Last year's jars: tomatoes, peaches, pickles. And a box of new canning lids, each in its paper. On the box, in the old keeper's hand: LIDS ARE SINGLE-USE. BUY MORE THAN YOU THINK. That's underlined three times.",
      "take": "These are last year's. Save them for when the fresh food runs out."}),
    hs("spices", "Labeled Jars", [50, 80, 710, 120], {
      "look": "Salt, baking soda, cinnamon, dried mint, rose hips, cumin, a jar labeled only \"DO NOT\". You do not.",
      "open": R("You unscrew the jar labeled \"DO NOT.\" It's full of buttons. You feel you have learned something about the old keeper.", meter(spirit=1)),
      "take": R("", CH("Take what?", O("Salt", R("You take a sack of salt.", give("salt"))), O("Flour", R("You take a sack of flour.", give("flour"))), O("Nothing.", R("You leave the shelf be.")))) }),
    hs("slate", "Slate on the Door", [1200, 160, 0, 0], {"look": "x"}, i=F("_never")),
    hs("slateboard", "Slate", [600, 620, 0, 0], {"look": "x"}, i=F("_never")),
    hs("tally", "Chalk Slate", [520, 600, 160, 140], {
      "look": "The old keeper's tally slate, chalked over in your hand now: FOOD STORES {food}. WATER {water}. WARMTH {warmth}. And at the bottom, in someone else's handwriting, maybe {friend}'s: SPIRIT {spirit}, with a little heart."},
      art=[{"rect": [530, 610, 140, 120], "fill": "#3a3a3a", "r": 6}, {"line": [550, 640, 640, 640], "stroke": "#e8e8e0", "width": 3}, {"line": [550, 670, 630, 670], "stroke": "#e8e8e0", "width": 3}]),
  ],
  "exits": [{"to": "kitchen", "label": "Back to the kitchen"}],
  "friend": [R("\"Tins, not sacks. Mice can't chew tins.\""), R("\"Lids are single-use. Whoever wrote that box really meant it.\""), R("\"Beans need soaking. Saves half the firewood.\""), R("\"Do you think 'DO NOT' is buttons in every pantry? Or just this one?\"")]}
pantry['hotspots'] = [h for h in pantry['hotspots'] if h['id'] not in ('slate', 'slateboard')]
save('rooms/pantry.json', pantry)

# ---------- ICEBOX (the dead refrigerator) ----------
ice_art = [{"rect": [0, 0, 1536, 1024], "fill": "#d8d8d0", "r": 0}, {"rect": [160, 40, 1216, 960], "fill": "#f4f4ee", "r": 30}, {"rect": [200, 80, 1136, 260], "fill": "#e4ece8", "r": 14},
  {"rect": [200, 380, 860, 580], "fill": "#eef2ee", "r": 14}, {"rect": [220, 560, 820, 12], "fill": "#c8ccc8"}, {"rect": [220, 760, 820, 180], "fill": "#dfe8e0", "r": 10},
  {"rect": [1100, 380, 236, 580], "fill": "#e8ece8", "r": 14}] + [{"rect": [1120, 420 + k2 * 130, 196, 10], "fill": "#c8ccc8"} for k2 in range(4)]
ice_dyn = [{"if": NF("iceClean"), "group": [{"ellipse": [400, 900, 120, 30], "fill": "#8a9a5a", "opacity": .6}, {"ellipse": [700, 520, 60, 20], "fill": "#9a8a5a", "opacity": .5}]},
           {"if": F("iceCold"), "group": [{"rect": [300 + k2 * 140, 420, 90, 130], "fill": "#a8c8e0", "opacity": .7, "r": 12} for k2 in range(4)]},
           {"if": NF("milkGone"), "group": [{"rect": [1140, 300, 70, 110], "fill": "#f4f4f0"}, {"poly": "1140,300 1175,270 1210,300", "fill": "#d8d8d0"}, {"rect": [1146, 330, 58, 30], "fill": "#6a9ac8"}]}]
icebox = {
  "id": "icebox", "name": "The Old Refrigerator",
  "first": "You pull the door and the seal lets go with a sigh. The smell arrives first, a summer's worth of it. Inside: a carton of milk from before, a crisper drawer you don't want to think about, condiments in the door like old soldiers, and a freezer compartment that hasn't been cold since spring. Somebody drew GRANPA + GOATS in crayon and stuck it to the door with a magnet shaped like a tomato.",
  "desc": [R("The refrigerator, scrubbed and lined with straw, holding cold spring water.", i=F("iceCold")), R("The dead refrigerator, door open.")],
  "ambient": ["room"],
  "art": ice_art + ice_dyn,
  "hotspots": [
    hs("milkcarton", "Milk Carton", [1120, 260, 120, 160], {
      "look": "A carton of milk from before the lights went out. It is no longer a liquid in any meaningful sense. The carton is bulging slightly.",
      "eat": R(None, die("old_milk")),
      "take": R("You carry it out at arm's length and bury it in the compost pile, deep. When in doubt, throw it out.", sset("milkGone"), skill("food_safety"), meter(spirit=1)),
      "open": "You decide, wisely, that some doors should stay closed."}, i=NF("milkGone")),
    hs("crisper", "Crisper Drawer", [210, 750, 840, 200], {
      "look": [R("Scrubbed clean and dry.", i=F("iceClean")), R("Something that was once lettuce has become a philosophy.")],
      "open": [R("Clean and empty.", i=F("iceClean")), R("You slide it open. A green-brown liquid. A smell with a personality. You slide it shut.", meter(spirit=-1))]}),
    hs("doorshelf", "Door Shelves", [1100, 400, 236, 560], {
      "look": "Ketchup, mustard, a jar of pickles, half a lemon fossilized into something archaeological.",
      "take": [R("You've got the ketchup.", i=H("ketchup")), R("You take the ketchup. Condiments are eternal.", give("ketchup"))]}),
    hs("freezer", "Freezer", [200, 80, 1136, 260], {
      "look": "The freezer compartment. An ice cube tray, dry. A box of popsicles turned to a sticky rainbow puddle.",
      "open": "You open the freezer. It's room temperature in there, which is somehow the saddest thing in the house.",
      "eat": "The popsicle puddle is tempting in a way you're not proud of."}),
    hs("drawing", "Crayon Drawing", [1250, 100, 0, 0], {"look": "x"}, i=F("_never")),
    hs("interior", "Inside the Refrigerator", [200, 380, 860, 360], {
      "look": [R("Clean, lined with straw, jugs of cold spring water in a row. Not a refrigerator anymore: a cold box. It keeps butter and milk cool for a day or two.", i=F("iceCold")), R("Scrubbed and airing out. It's a well-insulated box with nothing cold in it.", i=F("iceClean")), R("Shelves sticky with spills. Smells like August.")],
      "make": [R("It's done.", i=F("iceCold")), R("Clean it first.", i=NF("iceClean")),
               R("To make it a cold box, bring cold spring water.", i=NH("spring_water")),
               R("You line the bottom with straw and set in jugs of cold spring water. Tomorrow you'll swap them for fresh. An insulated box with cold put into it stays cool, as long as you open it as little as you can.", sset("iceCold"), swap("spring_water", "bucket"), meter(food=1), skill("coldbox"))],
      "use": [R("You need it clean first.", w="spring_water", i=NF("iceClean")),
              R("You line the bottom with straw and set in jugs of cold spring water. Tomorrow you'll swap them for fresh. An insulated box with cold put into it stays cool, as long as you open it as little as you can.", sset("iceCold"), swap("spring_water", "bucket"), meter(food=1), skill("coldbox"), w="spring_water", i=NF("iceCold")),
              R("You empty everything out, scrub every shelf with vinegar and water, wipe it dry, and prop the door open to air out. By evening it smells like nothing at all, which is the best thing a refrigerator can smell like.", sset("iceClean"), meter(spirit=1), clock(0.5), w="vinegar", i=NF("iceClean"))]}),
    hs("cord", "Power Cord", [100, 900, 120, 80], {
      "look": "The plug, lying on the floor.",
      "use": "You plug it into the wall. Nothing. You knew that. You still had to try.",
      "take": "You coil the cord neatly. Respect for the dead."},
      art=[{"path": "M140 960 q40 -40 80 0 t40 -10", "stroke": "#3a3a3a", "width": 6}]),
    hs("doordrawing", "Crayon Drawing", [1180, 60, 150, 170], {
      "look": "A crayon drawing on the door, held by a tomato magnet: a tall stick figure with a beard, two goats with enormous ears, and a sun with sunglasses. GRANPA + GOATS. On the back: \"TO GRANPA FROM JUNIPER, AGE 6.\" So that's where the goat got her name."},
      art=[{"rect": [1190, 70, 130, 150], "fill": "#fbf6e8"}, {"circle": [1250, 100, 14], "fill": "#e8a030"}, {"rect": [1210, 140, 20, 50], "fill": "#3a6aa8"}, {"ellipse": [1280, 180, 26, 14], "fill": "#efe6d8"}]),
  ],
  "exits": [{"to": "kitchen", "label": "Close it and step back"}],
  "onLeave": [R("You close the door firmly. Habit: a cold box stays cold if you keep it shut.", i=F("iceCold"))],
  "friend": [R("\"Oh no. Oh no no no. Who's opening the milk? Not me.\"", i=NF("milkGone")), R("\"Vinegar and elbow grease. Then it's just a really well-insulated box.\""), R("\"Cold spring water jugs, swapped every day. Poor-person's refrigerator. Works, though.\"")]}
icebox['hotspots'] = [h for h in icebox['hotspots'] if h['id'] != 'drawing']
save('rooms/icebox.json', icebox)

# ---------- CELLAR extras ----------
c = load('rooms/cellar.json')
c['hotspots'] += [
  hs("oldjars", "Last Year's Jars", [400, 360, 360, 90], {
    "look": "A row of last year's home-canned jars. Most have flat, tight lids. One jar of green beans has a lid domed up like a little hill.",
    "take": [R("You've dealt with it.", i=F("badJarGone")), R("You lift out the jar with the bulging lid, carefully, without opening it, and take it outside to dispose of it where nothing can get into it. Never taste to check.", sset("badJarGone"), skill("food_safety"), meter(spirit=1))],
    "eat": [R("You've already gotten rid of it. The rest are sound.", i=F("badJarGone")), R(None, die("bulging_jar"))],
    "open": [R("You open a sound jar of peaches with a flat, tight lid. You and {friend} eat them with your fingers on the cellar steps.", meter(spirit=1), i=F("badJarGone")), R("You reach for the bulging one first... and stop. A domed lid is a warning. Leave it shut.", skill("food_safety"))]}),
  hs("lantern", "Lantern Hook", [1360, 60, 120, 120], {
    "look": [R("A candle burns in the tin lantern, throwing warm light over the shelves.", i=F("lanternLit")), R("An empty tin lantern on a hook. It's dim down here.")],
    "use": [R("You set a tallow candle in the lantern. The cellar glows.", sset("lanternLit"), meter(spirit=1), w="candles")]},
    art=[{"rect": [1390, 80, 50, 70], "fill": "#6a5a48", "r": 8}, {"if": F("lanternLit"), "circle": [1415, 115, 20], "fill": "#f4c45a", "opacity": .8}]),
  hs("feel", "Cellar Air", [700, 0, 300, 120], {
    "look": "You stand still and feel it: cool, still and a little damp, the hillside holding the temperature steady while the world outside swings hot and cold. Cool, dark and damp is exactly what potatoes, apples and roots want."}),
]
c['ambient'] = ["drip", "room"]
for h in c['hotspots']:
    if h['id'] == 'bins':
        h['actions']['look'].insert(0, R("Cured potatoes, dormant in the dark. A few have tiny white sprouts. You rub them off and close the lid. Dark keeps them sleeping.", i=ALL(F("st_potatoes"), PH("First Frost"))))
save('rooms/cellar.json', c)

# ---------- GATE: mailbox with the old keeper's letter ----------
g = load('rooms/gate.json')
g['hotspots'].append(hs("mailbox", "Mailbox", [300, 540, 140, 120], {
  "look": "A dented mailbox on a cedar post, the flag up. Someone left something for whoever came next.",
  "open": [R("Empty now. You put the flag down.", i=F("gotLetter")), R("Inside: a letter, folded twice, addressed TO WHOEVER COMES NEXT.", sset("gotLetter"), give("letter"))]},
  art=[{"rect": [360, 560, 14, 120], "fill": "#6a4a30"}, {"rect": [310, 540, 110, 50], "fill": "#6a7a8a", "r": 18}, {"if": NF("gotLetter"), "rect": [416, 520, 8, 40], "fill": "#c83a2a"}]))
I = load('items.json')
I['items']['letter']['actions'] = {"look": [R("\"To whoever comes next. I'm too old for another winter alone, so I've gone down to my daughter's. The goats are Juniper and Bramble; Juniper is kind and Bramble is not. Moth the cat came with the house. The starter is older than I am. The compost will teach you everything if you let it. And don't do any of this alone. I did, for too long. Find someone. Do it with your best friend. — W.\"")]}
save('items.json', I)
g['ambient'] = ["wind", "birds"]
save('rooms/gate.json', g)

# ---------- barn bell ----------
b = load('rooms/barn.json')
b['hotspots'].append(hs("bell", "Barn Bell", [400, 60, 90, 120], {
  "look": "A small brass bell on a bracket by the door.",
  "use": R("You ring the bell. Juniper and Bramble look up from wherever they are and come trotting, convinced it means grain. It always means grain, as far as they're concerned.", meter(spirit=1)),
  "speak": "You whisper to the bell. It is unmoved, as bells are."},
  art=[{"path": "M425 90 q20 -30 40 0 l6 50 h-52 z", "fill": "#c8a040"}, {"circle": [445, 148, 8], "fill": "#8a6a20"}]))
save('rooms/barn.json', b)

# ---------- ambience for every room ----------
AMB = {
  "land": ["wind", "birds", "goats"], "compost": ["wind", "birds"], "garden": ["birds", "wind"], "orchard": ["birds", "wind"],
  "hills": ["creek", "wind", "birds"], "barn": ["goats", "hens", "wood"], "dairy": ["drip", "room"], "butchery": ["room", "wood"],
  "herbs": ["room"], "craft": ["room", "wood"], "build": ["wind", "birds"], "fire": ["wind", "crickets", {"sound": "fire", "if": F("fireMade")}],
  "range": ["wind", "birds"], "calendar": ["room", "wood"]}
for rid, a in AMB.items():
    f = 'rooms/' + {"compost": "compost-yard"}.get(rid, rid) + '.json'
    r = load(f); r['ambient'] = a; save(f, r)
for rid in ("calendar",):
    f = 'rooms/calendar.json'; r = load(f); r['music'] = False; save(f, r)

idx = load('index.json')
for f in ("pantry.json", "icebox.json"):
    if f not in idx['rooms']: idx['rooms'].insert(idx['rooms'].index('cellar.json'), f)
save('index.json', idx)

cfg = load('config.json')
cfg['help'].insert(1, "<b>Zoom in</b> by pinching on a phone or tablet, or with the + and − buttons. Drag to look around while zoomed in. Double-tap or double-click to jump in or back out.")
cfg['help'].append("<b>Sound:</b> soft plucked strings while you explore, and the sounds of each place. The music steps back when you're reading a choice. Toggle music and sounds from the Menu.")
save('config.json', cfg)
print('post ok')
