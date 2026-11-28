"""Fourth pass: the Small Kingdom, the quest, branching choices, alt endings, wild ferments, audit fixes."""
import json
from lib import *
D = OUT + '/'
def load(f): return json.load(open(D + f))
def save(f, o): dump(f, o)
B = lambda name, **k: dict(brush=name, **k)
def room(f): return load('rooms/' + f)
def hsfind(r, i): return next(h for h in r['hotspots'] if h['id'] == i)

# ======================= ITEMS / SKILLS / DEATHS =======================
items = load('items.json'); I = items['items']
for gone in ('curd', 'fiddle', 'jar'): I.pop(gone, None)
I['loupe'] = {"name": "Keeper's Loupe", "look": "A brass loupe on a faded ribbon, warm as if someone just set it down. Engraved around the rim: LOOK CLOSER. EVERYTHING HERE IS ALIVE.", "glyph": {"shape": "thermo", "color": "#c8a040", "color2": "#8a6a20"},
              "actions": {"use": [R("You lift the loupe to your eye and look at your own hand. Ridges like plowed fields. Something tiny moving in the furrows. You lower it quickly. Try it on something alive: the compost, the kraut, the starter, the milk, the soil.")]}}
I['ketchup']['look'] = "A bottle of ketchup from before the lights went out: sugar, vinegar, and a list of preservatives you can't pronounce. It will outlast us all. Nothing in it is alive."
I['vinegar']['look'] = "House vinegar, alive: the old keeper's cider vinegar, made from apple scraps, water and time, with a cloudy mother floating in the jug. Wild acetic bacteria, nothing added."
I['yogurt']['name'] = "Cultured Raw Milk"; I['yogurt']['look'] = "Raw milk cultured thick and tangy by its own wild bacteria, with a spoonful from the last batch. Nothing bought, nothing added."
I['milk']['look'] = "Warm raw goat's milk, frothy, strained through cloth. Alive with its own good bacteria. It needs to cool down fast."
I['cream']['look'] = "Raw goat cream, skimmed after it rose slowly in the cold."
I['butter']['look'] = "Cultured raw-cream butter, washed and pressed. Nothing in it but cream, time and a little salt."
I['cheese']['look'] = "A pressed wheel of raw-milk cheese, ready to age in the cellar into a wild cheese with its own rind."
I['hot_sauce'] = {"name": "Chile Ferment", "look": "A crock of chiles fermented in their own salty brine: wild, sour, fierce.", "glyph": {"shape": "pots", "color": "#b8301a"}}
I['seedjar'] = {"name": "Jar of Saved Seed", "look": "Seed from the old keeper's best plants, saved for decades. Next year's garden in a jar.", "glyph": {"shape": "pots", "color": "#c8b070"}}
save('items.json', items)

sk = load('skills.json')
def gs(part, title, *text, general=True):
    d = {"part": part, "title": title, "text": list(text)}
    if general: d["source"] = "general"
    return d
sk.update({
  "raw_milk": gs("Dairy", "Raw milk, alive", "Raw milk carries its own wild lactic bacteria. Kept cold, they rest. Given warmth, they sour the milk into clabber, the start of cultured butter and wild cheese. Clean milking and fast cooling are what keep raw milk good."),
  "wild_vinegar": gs("Fermentation and Preservation", "House vinegar from scraps", "Apple scraps and windfalls in water, covered with cloth, ferment first to a little alcohol (wild yeast), then to vinegar (wild acetic acid bacteria). A cloudy \"mother\" forms on top; save it to start the next batch."),
  "chile_ferment": gs("Fermentation and Preservation", "A wild chile ferment", "Chopped chiles packed with salt make their own brine. Kept under the brine, wild lactic bacteria turn them sour, deep and long-keeping. No vinegar or preservatives needed."),
  "micro_compost": gs("Compost", "Inside the hot pile", "Heat-loving bacteria do most of the work in a hot pile, and their own activity makes the heat. They need air: when oxygen runs out, slower, smellier anaerobic microbes take over, which is why you turn it.", "The white threads in compost are actinomycetes. Their geosmin is the smell of good earth."),
  "micro_brine": gs("Fermentation and Preservation", "Inside the kraut", "Salt pulls water out of the cabbage to make brine and holds back spoilers. Leuconostoc bacteria start the ferment, making bubbles and acid; Lactobacillus finishes it as it gets sourer. Under the brine, almost nothing harmful survives. Mold only grows where vegetables poke up into the air."),
  "micro_starter": gs("The Kitchen", "Inside the starter", "A sourdough starter is a partnership: wild yeasts eat sugars and breathe out carbon dioxide, which raises the bread. Lactic acid bacteria make the sourness, and the acid keeps invaders out. A hungry starter grows a layer of liquid on top. Feed it."),
  "micro_milk": gs("Dairy", "Inside the raw milk", "Milk fat floats as tiny globules. A goat's are smaller than a cow's, so goat cream rises slowly (the book says skim after 48-72 hours chilled).", "Milk protein sits in clusters called casein micelles. Rennet's enzyme snips their outer layer, so they clump together into curd."),
  "micro_soil": gs("The Garden", "Inside the living soil", "Mycorrhizal fungi wrap plant roots and stretch far into the soil, trading water and minerals like phosphorus for sugars the plant makes from sunlight. Soil bacteria break down compost and release nitrogen. Compost feeds the whole market."),
  "micro_all": gs("The Philosophy", "One with the small kingdom", "Every ferment, every pile, every pot of soil is a crowd of living things working with you. A homesteader is a host."),
  "keeper_wisdom": gs("Planning and Seasons", "The keeper's last page", "Start the slow things early. Keep a gate shut and a fire laid. Never do it alone. Save your best seed. Write it down for whoever comes next."),
  "hospitality": gs("The Philosophy", "Many hands", "In a lean year, sharing seems to make the cellar smaller. Usually it makes the work go faster, the nights warmer and the winter shorter."),
})
for k in ("micro_milk",): sk[k].pop("source", None); sk[k]["source"] = "general"
save('skills.json', sk)

# ======================= THE LOUPE (herb cabinet) =======================
h = room('herbs.json')
h['hotspots'].append(hs("loupe", "Little Drawer", [1110, 360, 200, 120], {
  "look": "A little drawer under the window, its knob worn smooth.",
  "open": [R("Empty now.", i=F("gotLoupe")), R("Inside, on a nest of old seed packets: a brass loupe on a faded ribbon. Engraved around the rim: LOOK CLOSER. EVERYTHING HERE IS ALIVE. It's warm, as if someone set it down a moment ago.", sset("gotLoupe"), give("loupe"))]},
  art=[{"rect": [1120, 380, 180, 80], "fill": "#7a5034"}, {"circle": [1210, 420, 8], "fill": "#c8a040"}]))
for hh in h['hotspots']:
    if hh['id'] == 'jars':
        hh['actions']['use'][0].setdefault('do', []).append(sset("herbsJarred"))
h['friend'].append(R("\"That little drawer. The old keeper wrote something about it in the letter: 'look closer.'\"", i=NF("gotLoupe")))
save('rooms/herbs.json', h)

# ======================= THE SMALL KINGDOM =======================
SHRINK = "You raise the loupe. The world tilts, swells, and falls toward you. {Friend} grabs your hand and comes too, laughing, and the two of you tumble down, down, past the edge of seeing, into"
def micro_room(rid, name, first, art, hotspots, friend):
    return {"id": rid, "name": name, "micro": True, "music": False, "ambient": ["micro"], "first": first, "desc": [R(first.split('. ')[0] + '.')],
            "art": art, "hotspots": hotspots, "friend": friend,
            "exits": [{"to": "_return", "label": "Grow back to your own size", "text": "You close your eyes and breathe out. The world shrinks back around you like a coat pulled on. You're standing where you were, loupe in hand, a little dizzy, seeing everything differently."}]}

compost_micro = micro_room("micro_compost", "The Hot Heart",
  "The inside of the hot pile, 150 degrees and roaring. Straw fibers like fallen timbers, glistening. Swarms of rod-shaped bacteria pour over every surface, so many it hums. White threads lace through the gaps. Air pockets shrink as you watch, and the light is the color of embers",
  [B("bg", c1="#ffd08a", c2="#d8603a", c3="#6a2014", id="cmp"), B("glow", x=760, y=480, r=520, color="#fff0b0", o=.5, id="cmp1"),
   {"path": "M-40 300 L1600 380", "stroke": "#c8a050", "width": 70, "opacity": .85}, {"path": "M-40 760 L1600 640", "stroke": "#b89040", "width": 90, "opacity": .85}, {"path": "M300 -20 L520 1050", "stroke": "#d8b060", "width": 60, "opacity": .75},
   B("hyphae", area=[100, 100, 1300, 800], n=16, color="#f8f4e8"), B("rods", area=[0, 0, 1536, 1024], n=170, color="#f0c060", len=46), B("rods", area=[600, 300, 500, 400], n=60, color="#ffe080", len=36),
   B("bubbles", area=[1050, 120, 380, 360], n=12, size=50, color="#fff6e0"), {"circle": [1200, 300, 120], "fill": "#fff0d0", "opacity": .25}],
  [hs("rods", "Heat-Lovers", [200, 380, 700, 360], {
      "look": "Bacteria, millions of them, rod-shaped and frantic, eating so fast they make the heat around you.",
      "speak": R("A chorus, all at once: \"We love it hot! At this heat we eat faster than anything alive. The heat we make kills the weed seeds and the germs that make you sick. Feed us carbon, feed us nitrogen, and give us AIR!\"", skill("micro_compost"))}),
   hs("threads", "White Threads", [100, 100, 600, 260], {
      "look": "Fine white threads braided through the straw: actinomycetes, half bacterium, half fungus in shape.",
      "speak": R("\"Smell that? That's us,\" they say, slow and pleased. \"Geosmin. The smell of good earth after rain. When this pile cools and goes dark and crumbly, we'll still be here.\"", skill("micro_compost"))}),
   hs("air", "Shrinking Air Pocket", [1040, 120, 420, 380], {
      "look": [R("Fresh air streams through the channel you opened. The heat-lovers swarm toward it.", i=F("microCompostDone")), R("An air pocket, shrinking as you watch. Around its edges the heat-lovers slow down, and something slimier creeps in from the dark: the anaerobes, the rotten-egg crowd.")],
      "make": [R("The channel is open. It'll hold until the next turn.", i=F("microCompostDone")),
               R("You and {friend} brace your shoulders against a straw fiber the size of a log and heave. It rolls, and a tunnel of fresh air bursts through. The heat-lovers roar. When you're back to your own size, this pile will cook faster.", sset("microCompostDone"), inc("turns"), skill("micro_compost"), meter(spirit=1))],
      "use": R("Use Make to open a channel for the air.")}),
   hs("straw", "Straw Fiber", [0, 640, 1536, 200], {"look": "A straw fiber, a log of carbon. Tough stuff, lignin and cellulose. The fungi and the patient ones will finish it after the heat has gone."})],
  [R("\"I can't believe we're IN the compost. I can't believe I'm not grossed out.\""), R("\"They need air. That's why we turn it. That's literally it.\"")])

brine_micro = micro_room("micro_brine", "The Brine Sea",
  "Inside the kraut crock, salt-green and glowing. Cabbage cell walls rise like cliffs. Chains of round bacteria drift by, trailing silver bubbles. Rod-shaped ones crowd the shallows. Salt crystals tumble down like slow snow. Far above, the brine's surface shimmers, and one leaf has floated up through it into the air",
  [B("bg", c1="#d8f4d8", c2="#4aa08a", c3="#1a4a44", id="brn"), B("glow", x=760, y=80, r=520, color="#f0fff0", o=.6, id="brn1"),
   {"rect": [0, 0, 1536, 120], "fill": "#e8f8f0", "opacity": .5, "noEdge": True}, {"path": "M0 120 Q400 100 760 124 T1536 116", "stroke": "#ffffff", "width": 6, "opacity": .7},
   {"rect": [1100, 20, 260, 140], "fill": "#9ac27a", "r": 40}, B("speckle", area=[1110, 30, 240, 80], n=60, colors=["#e8f0e0", "#7a9a5a"], size=6),
   {"path": "M60 1024 L160 300 L300 280 L380 1024 Z", "fill": "#8ac27a", "opacity": .55}, {"path": "M1240 1024 L1300 360 L1460 340 L1536 1024 Z", "fill": "#7ab06a", "opacity": .55},
   B("cocci", area=[200, 200, 900, 700], n=40, color="#e8f8c0"), B("rods", area=[400, 400, 1000, 560], n=110, color="#f8e890", len=40),
   B("crystals", area=[0, 120, 1536, 900], n=40, size=20, color="#ffffff"), B("bubbles", area=[300, 150, 900, 800], n=30, size=24)],
  [hs("cocci", "Round Bacteria", [200, 200, 600, 380], {"look": "Chains of round bacteria: Leuconostoc, the openers.",
      "speak": R("\"We start it!\" they sing, trailing bubbles. \"We eat the cabbage sugars and make acid and gas, those bubbles you see. In a few days it gets too sour for us, and we hand the crock to the rods. That's the plan. It's always been the plan.\"", skill("micro_brine"))}),
   hs("rods", "Rod Bacteria", [600, 560, 800, 380], {"look": "Rod-shaped Lactobacillus, thriving in the sourness.",
      "speak": R("\"Lactic acid. That's our whole art,\" says the oldest rod. \"The sourer it gets, the happier we are, and the fewer spoilers can live here. Keep everything under the brine and we'll keep it all winter. No vinegar, no preservatives. Just us.\"", skill("micro_brine"))}),
   hs("salt", "Salt Crystals", [0, 120, 300, 300], {"look": "Salt crystals tumbling slowly down.", "speak": R("\"We pull the water out of the cabbage to make the brine,\" the crystals chime. \"And we slow the spoilers just long enough for the good ones to take over.\"", skill("micro_brine"))}),
   hs("leaf", "Floating Leaf", [1080, 0, 320, 180], {
      "look": [R("Pushed back under. The brine closes over it.", i=F("microBrineDone")), R("One cabbage leaf has floated up through the surface into the air. Up there, gray fuzz is blooming: mold. It can only grow where there's air.")],
      "make": [R("It's under.", i=F("microBrineDone")), R("You and {friend} swim up, plant your feet on the leaf, and push it down, down, under the shining surface. The fuzz dies off without air. When you're full-size you'll tuck a weight on top. The kraut will be bright, crisp and safe.", sset("microBrineDone"), meter(food=1, spirit=1), skill("micro_brine"))],
      "use": R("Use Make to push the leaf back under.")})],
  [R("\"It's like a coral reef in here. A sour coral reef.\""), R("\"Everything under the brine. Now I get WHY.\"")])

starter_micro = micro_room("micro_starter", "The Bubble Cathedral",
  "Inside the sourdough starter: a cathedral of bubbles, golden and glossy, held up by stretching strands of gluten. Round yeasts bud and split, breathing out bubbles that rise like slow balloons. Slender bacteria line every wall. Far below, a dark layer of liquid pools",
  [B("bg", c1="#fff4d8", c2="#e8c070", c3="#8a5a20", id="str"), B("glow", x=760, y=300, r=560, color="#fffbe8", o=.6, id="str1"),
   B("hyphae", area=[0, 0, 1536, 1024], n=22, color="#f8e8c0"), B("bubbles", area=[0, 0, 1536, 900], n=26, size=90, color="#fff8e8"),
   B("yeast", area=[200, 200, 1100, 600], n=30, size=34, color="#f8e4b0"), B("rods", area=[0, 100, 1536, 800], n=80, color="#e8a858", len=34),
   {"rect": [0, 880, 1536, 144], "fill": "#8a6a3a", "opacity": .7, "noEdge": True}, {"path": "M0 880 Q760 860 1536 884", "stroke": "#fff0c8", "width": 4, "opacity": .6}],
  [hs("yeast", "Wild Yeasts", [200, 200, 800, 500], {"look": "Round wild yeasts, budding daughters off their sides.",
      "speak": R("\"We eat the sugars from your flour,\" the yeasts say, \"and breathe out these bubbles, carbon dioxide, which raise your bread. And a little alcohol, which you can smell when we're hungry.\"", skill("micro_starter"))}),
   hs("bacteria", "Slender Bacteria", [1000, 100, 520, 600], {"look": "Lactic acid bacteria, lining every wall.",
      "speak": R("\"We make the sour,\" they say. \"Lactic acid, a little acetic. It keeps strangers out of the crock and gives your bread its tang. The yeasts and us? Old friends. We eat what they can't. They live in the sourness we make.\"", skill("micro_starter"))}),
   hs("hooch", "Dark Layer", [0, 860, 1536, 164], {"look": [R("Fresh flour drifts down like snow. The whole cathedral is rising.", i=F("microStarterDone")), R("A pool of grayish liquid at the bottom: hooch. Alcohol. The starter is hungry.")],
      "make": [R("They're fed.", i=F("microStarterDone")), R("You call up to the world above, and {friend}, impossibly, hears it as a thought: feed it. When you grow back, you stir in flour and water at once. The yeasts roar, the bubbles rise, and the whole starter doubles in an hour. It's ready to bake.", sset("microStarterDone", "starterFed"), mark("fedAt"), {"inc": "_"}, skill("micro_starter"), meter(spirit=1))]}),
   hs("gluten", "Gluten Strands", [300, 0, 900, 200], {"look": "Stretchy strands of wheat protein, gluten, webbing between the bubbles, trapping them. That's what will hold your loaf up."})],
  [R("\"It smells like the best bread in the world in here.\""), R("\"So the sour IS the protection. Huh.\"")])
starter_micro['hotspots'][2]['actions']['make'][1]['do'] = [sset("microStarterDone", "starterFed"), mark("fedAt"), skill("micro_starter"), meter(spirit=1)]

milk_micro = micro_room("micro_milk", "The White Ocean",
  "Inside the raw milk, cold and blue-white, an ocean of drifting spheres. Fat globules, small and countless, float slowly upward like lanterns. Fuzzy clusters of protein tumble by. Wild bacteria drift between them, sleepy in the cold",
  [B("bg", c1="#ffffff", c2="#d8e4f0", c3="#8aa0c0", id="mlk"), B("glow", x=760, y=100, r=600, color="#ffffff", o=.7, id="mlk1"),
   B("globules", area=[0, 0, 1536, 1024], n=110, size=18, color="#fff8e0"), B("micelles", area=[100, 300, 1300, 600], n=26, size=24, color="#f0ecf8", hair="#b8a8e8"),
   B("rods", area=[200, 400, 1100, 500], n=40, color="#d8c8a0", len=30), {"rect": [0, 0, 1536, 70], "fill": "#fff8e0", "opacity": .7, "noEdge": True}],
  [hs("fat", "Fat Globules", [0, 0, 1536, 300], {"look": "Fat globules, tiny ones, rising so slowly you can barely see them move.",
      "speak": R("\"We're small,\" they say. \"Smaller than a cow's. That's why we rise so slowly. Give us 48 to 72 hours in the cold and we'll be a thin layer of cream on top for you to skim.\"", skill("micro_milk", "cream"))}),
   hs("micelles", "Fuzzy Protein Clusters", [100, 340, 800, 400], {"look": "Casein micelles, round clusters of milk protein with a hairy outer layer that keeps them from sticking together.",
      "speak": R("\"Our hairy coats keep us apart,\" they say. \"But rennet carries an enzyme that snips them right off. Then we clump, and clump, and that's your curd. That's your cheese.\"", skill("micro_milk"))}),
   hs("wild", "Sleepy Bacteria", [900, 400, 600, 500], {"look": "Wild lactic bacteria from the goats, the barn and the hands that milked: raw milk's own.",
      "speak": R("\"It's cold, so we rest,\" they yawn. \"Warm us up and we'll turn the milk sugar into lactic acid, thicken it, sour it. Clabber. Your cultured butter and your wild cheese start with us. Raw milk is never empty, friend.\"", skill("micro_milk", "raw_milk"))}),
   hs("current", "Cold Current", [400, 760, 800, 260], {"look": [R("The cold holds. Everything here is calm and sweet.", i=F("microMilkDone")), R("A thread of warmth is creeping in from the edge of the crock. Where it touches, the sleepy bacteria are waking up too early.")],
      "make": [R("It's cold and steady.", i=F("microMilkDone")), R("You and {friend} swim to the crock's wall and wave up through it, and somehow the message gets through: more cold water. The spring runs faster through the trough, the warmth fades, the milk stays sweet. Your cheese will be a good one.", sset("microMilkDone"), meter(food=1, spirit=1), skill("micro_milk", "milking"))]})],
  [R("\"It's like swimming in a snow globe.\""), R("\"Small fat, slow cream. The book was right, and now I've SEEN it.\"")])

soil_micro = micro_room("micro_soil", "The Root Market",
  "Inside the garden soil, dark and humming. A tomato root plunges past like a tree trunk, furred with root hairs. Golden fungal threads wrap it and run off in every direction, farther than you can see. Bacteria crowd crumbs of compost. Glittering mineral grains lie everywhere, and a pale chalky crust lines the old ground",
  [B("bg", c1="#8a6a3a", c2="#4a3020", c3="#1a1008", id="sl"), B("glow", x=760, y=60, r=500, color="#f8e0a0", o=.35, id="sl1"),
   {"path": "M700 -20 C680 300 760 600 720 1060 L860 1060 C900 600 820 300 840 -20 Z", "fill": "#d8b888"}] + [{"path": f"M{760 + (k % 2) * 80} {80 + k * 90} q{-60 if k % 2 == 0 else 60} 10 {-110 if k % 2 == 0 else 110} 40", "stroke": "#e8d0a8", "width": 5} for k in range(10)] + [
   B("hyphae", area=[0, 100, 1536, 900], n=30, color="#f0c860"), B("rods", area=[0, 300, 1536, 700], n=90, color="#c8a878", len=30),
   B("stones", area=[0, 600, 1536, 400], n=40, size=24, color="#7a6048"), B("crystals", area=[0, 200, 1536, 800], n=40, size=12, color="#e8f0ff"),
   {"rect": [0, 920, 1536, 104], "fill": "#e8e0c8", "opacity": .35, "noEdge": True}],
  [hs("fungi", "Golden Threads", [0, 100, 640, 500], {"look": "Mycorrhizal fungi: golden threads wrapped around the root and stretching away through the dark.",
      "speak": R("\"We trade,\" the threads whisper, their voices coming from a hundred meters away at once. \"We reach where the root can't, and bring back water and phosphorus. The plant pays us in sugar it makes from sunlight. Fair trade, for four hundred million years.\"", skill("micro_soil"))}),
   hs("bacteria", "Bacteria on the Crumbs", [880, 300, 640, 500], {"look": "Bacteria by the billion on crumbs of your compost.",
      "speak": R("\"The compost you spread? We're eating it,\" they say happily. \"And we let go of nitrogen the plants can drink. Feed the soil, and the soil feeds the plant. Raw manure? Too hot for us, too much at once. Finished compost is perfect.\"", skill("micro_soil"))}),
   hs("chalk", "Chalky Crust", [0, 900, 1536, 124], {"look": "A pale crust in the old ground: alkaline soil, the way it is in these foothills. Some minerals lock up in it. Where your compost lies, the dark humus softens it, and life comes back."}),
   hs("root", "Tomato Root", [680, 0, 220, 1024], {"look": [R("The root hairs are drinking deep. The fungi have found it.", i=F("microSoilDone")), R("The tomato root, furred with hairs. In one spot the golden threads haven't found it yet. It's alone.")],
      "make": [R("They've met.", i=F("microSoilDone")), R("You and {friend} take a golden thread in your hands, like a rope, and walk it across the dark to the lonely stretch of root. The thread touches, and wraps, and holds. Somewhere above, a tomato plant drinks a little deeper. Your harvest will be heavier for it.", sset("microSoilDone"), meter(spirit=1), skill("micro_soil"))]})],
  [R("\"The whole garden is connected down here. Every plant.\""), R("\"So compost isn't fertilizer. It's food for THEM.\"")])

CRIT = {
  "micro_compost": [B("critter", kind="rod", x=560, y=560, s=1.1, color="#ffd070"), B("critter", kind="thread", x=380, y=220, s=0.9, color="#fbf4e4")],
  "micro_brine": [B("critter", kind="coccus", x=500, y=380, s=1.0, color="#e8f8b0"), B("critter", kind="rod", x=1000, y=740, s=1.0, color="#f8e070"), B("critter", kind="crystal", x=150, y=270, s=0.8, color="#f4f8ff")],
  "micro_starter": [B("critter", kind="yeast", x=560, y=470, s=1.15, color="#f8e0a8"), B("critter", kind="rod", x=1230, y=380, s=0.9, color="#e8a050")],
  "micro_milk": [B("critter", kind="globule", x=760, y=160, s=0.9, color="#fff4d0"), B("critter", kind="micelle", x=480, y=540, s=1.0, color="#f4eedc"), B("critter", kind="rod", x=1180, y=640, s=0.85, color="#d8c4a0")],
  "micro_soil": [B("critter", kind="thread", x=300, y=330, s=1.0, color="#f0c860"), B("critter", kind="rod", x=1200, y=540, s=0.9, color="#c8a070"), B("critter", kind="crystal", x=300, y=930, s=0.5, color="#e8e0c8")],
}
EXTRA_SPEAK = {
  ("micro_compost", "straw"): "The straw fiber creaks like a ship's timber. \"Lignin,\" it rumbles. \"The toughest thing in the pile. The heat-lovers will soften me, and the fungi will finish me, slowly, after the fire goes out.\"",
  ("micro_starter", "gluten"): "The gluten strands hum as they stretch. \"Knead us and we line up, long and strong. We hold the bubbles in, and that's what makes your loaf rise instead of puddle.\"",
  ("micro_soil", "chalk"): "The chalky crust speaks very slowly, the way stone does. \"Alkaline. Old. Some minerals stay locked in me. Bring compost, bring humus, bring life, and I soften.\"",
  ("micro_soil", "root"): "The root hums: \"Thirsty. Always thirsty. The golden ones help.\"",
}
for m in (compost_micro, brine_micro, starter_micro, milk_micro, soil_micro):
    m['art'] = m['art'] + CRIT[m['id']]
    for h_ in m['hotspots']:
        if (m['id'], h_['id']) in EXTRA_SPEAK: h_['actions']['speak'] = EXTRA_SPEAK[(m['id'], h_['id'])]
    save('rooms/' + m['id'] + '.json', m)

def loupe_rule(target, cond=None, notyet=None):
    rules = []
    if cond: rules.append(R(notyet or "Nothing alive enough here to see. Not yet.", w="loupe", i=NOT(cond)))
    rules.append(R(SHRINK + "...", {"shrink": target}, w="loupe"))
    return rules
def add_loupe(f, hid, target, cond=None, notyet=None):
    r = room(f); hh = hsfind(r, hid); u = hh['actions'].setdefault('use', [])
    if isinstance(u, dict): u = hh['actions']['use'] = [u]
    if isinstance(u, str): u = hh['actions']['use'] = [R(u)]
    hh['actions']['use'] = loupe_rule(target, cond, notyet) + u
    save('rooms/' + f, r)
add_loupe('compost-yard.json', 'hotbay', 'micro_compost', F("hotPile"), "The hot bay's empty. Build a pile and get it cooking first.")
add_loupe('cellar.json', 'krautcrock', 'micro_brine', F("st_kraut"), "The crock is empty. Make kraut first.")
add_loupe('kitchen.json', 'starter', 'micro_starter')
add_loupe('dairy.json', 'cooler', 'micro_milk', F("milkChilling"), "Nothing chilling in the cooler right now. Bring in raw milk.")
add_loupe('garden.json', 'beds', 'micro_soil')

# payoffs above ground: richer tomatoes after the soil journey
g = room('garden.json'); beds = hsfind(g, 'beds')
beds['actions']['take'].insert(1, R("The vines are heavy, heavier than they have any right to be. You think of the golden threads down in the dark. Basket after basket; you eat your fill and put the rest by as sauce.", sset("tomatoesPicked"), give("tomatoes"), meter(food=3), i=ALL(F("tomatoesPlanted"), PH("Late Summer"), NF("tomatoesPicked"), F("microSoilDone"), NF("hailHit"))))
basil_fix = room('kitchen.json')
for hh in basil_fix['hotspots']:
    if hh['id'] == 'sill': hh['actions']['take'][0].setdefault('do', []).append(sset("basil"))
    if hh['id'] == 'stove':
        for r_ in hh['actions']['use']:
            if r_.get('with') == 'cold_milk': r_['text'] = "You set the jar of raw milk on the warming shelf with a spoonful of the last batch stirred in, a culture handed down batch to batch. By morning its own wild bacteria have thickened it, tangy and alive."
save('rooms/kitchen.json', basil_fix)
b = room('barn.json')
for hh in b['hotspots']:
    if hh['id'] == 'goats': hh['actions']['speak'][0].setdefault('do', []).append(sset("goatHello"))
    if hh['id'] == 'stanchion':
        hh['actions']['use'].append(R("You wash your hands and the pail with your own soap before milking. Clean hands, clean milk.", sset("soapClean"), meter(spirit=1), w="soap"))
save('rooms/barn.json', b)
d = room('dairy.json')
for hh in d['hotspots']:
    if hh['id'] == 'press':
        o = hh['actions']['make'][1]['do'][0]['choice']['options']
        o[0]['text'] = "Warm the raw milk gently, add a spoon of whey from the last batch for its wild culture, stir in the rennet and let it set. Cut the curd, drain, salt, mold and press."
        o[0]['then'][0]['text'] = "You and {friend} warm the raw milk, never boiling it, stir in last batch's whey and the rennet, and wait. The milk sets like custard. You cut the curd, drain the whey, salt, mold and press. By morning: a pale wheel that will grow its own wild rind in the cellar."
        o[0]['then'][0]['do'].append(skill("raw_milk"))
save('rooms/dairy.json', d)

# ======================= WILD FERMENTS (pantry) =======================
p = room('pantry.json')
for hh in p['hotspots']:
    if hh['id'] == 'spices': hh['actions']['look'] = "Salt, cinnamon, dried mint, rose hips, cumin, wild oregano from the hills, and a jar labeled only \"DO NOT\". You do not. Nothing in here came from a factory."
    if hh['id'] == 'vinegarjug': hh['actions']['look'] = "A stoneware jug of the old keeper's house vinegar, cloudy and alive, a rubbery \"mother\" floating at the top. Made from apple scraps, water and time."
    if hh['id'] == 'chiles':
        hh['actions']['make'] = [R("A crock of chiles is already fermenting.", i=F("chileStarted")), R("You need salt.", i=NH("salt")),
            R("You chop a string of chiles, wear gloves you should have worn sooner, pack them into a small crock with salt until they weep their own brine, and weight them under it. Wild bacteria will do the rest. Nothing added. Nothing needed.", sset("chileStarted"), mark("chileAt"), take("salt"), skill("chile_ferment"), clock(0.25))]
        hh['actions']['take'] = [R("The chile mash is sour, deep and fierce. Fermented. You jar it.", unset("chileStarted"), sset("chileDone"), give("hot_sauce"), i=ALL(F("chileStarted"), EL("chileAt", 4))), R("Still fermenting. Give it days.", i=F("chileStarted")), R("They're drying. Use Make to ferment some with salt.")]
p['hotspots'].append(hs("vinegarcrock", "Vinegar Crock", [960, 600, 200, 160], {
  "look": [R("The vinegar is sharp, clear and alive, a new mother floating on top. Ready.", i=ALL(F("vinegarStarted"), EL("vinegarAt", 6))), R("Apple scraps steeping under a cloth, fizzing faintly. Wild yeast first, then the vinegar bacteria. Weeks.", i=F("vinegarStarted")),
           R("An empty crock with a cloth cover and a note in the keeper's hand: SCRAPS + WATER + TIME = VINEGAR. A SPLASH OF THE OLD MOTHER HELPS.")],
  "use": [R("You pack apple scraps and windfalls into the crock, cover them with water and a splash of the old vinegar with its mother, and tie a cloth over the top. Wild yeast will turn the sugar to alcohol, then the vinegar bacteria will turn that to vinegar.", take("scraps"), sset("vinegarStarted"), mark("vinegarAt"), skill("wild_vinegar"), w="scraps", i=NF("vinegarStarted")),
          R("You add the apples to the crock as scraps, chopped.", take("apples"), sset("vinegarStarted"), mark("vinegarAt"), skill("wild_vinegar"), w="apples", i=NF("vinegarStarted"))],
  "take": [R("You strain off a jug of new vinegar and save the mother for next time.", unset("vinegarStarted"), sset("vinegarDone"), meter(food=1), give("vinegar"), i=ALL(F("vinegarStarted"), EL("vinegarAt", 6))), R("Not yet. Weeks, not days.", i=F("vinegarStarted")), R("The crock is empty. Bring apple scraps.")]},
  art=crock(1060, 640, 1.0, '#a89878')))
p['friend'].append(R("\"Scraps into vinegar. Chiles into fire. It's all just letting the wild things do their work.\""))
save('rooms/pantry.json', p)
c = room('cellar.json'); sh = hsfind(c, 'shelves')
sh['actions']['use'].append(R("You shelve the jar of chile ferment. Fierce enough to wake up any winter soup.", take("hot_sauce"), sset("st_chile"), meter(food=1), w="hot_sauce"))
save('rooms/cellar.json', c)
o = room('orchard.json'); o['art'] = [a for a in o['art'] if a.get('rect') != [1260, 560, 240, 200]]; save('rooms/orchard.json', o)

# ======================= BRANCHING EVENTS =======================
cfg = load('config.json')
cfg['friendAwayText'] = "{Friend} is in town, gone to find their sister. The place feels twice as big without them."
ev = cfg['events']
ev += [
  {"id": "riveras", "if": ALL(PH("High Summer"), NF("riverasDone")), "room": "land", "text": "Voices at the gate. A woman and a boy of nine or so stand at the fence with one shared pack and dust to the knees: Ana Rivera and her son, Mateo, walking out of town. \"We're not asking for much,\" Ana says. \"Water. Directions. Maybe work.\" Mateo is looking at the goats like they're the first good thing he's seen in weeks.",
   "do": [sset("riverasArrived"), CH("What do you do?",
     O("\"There's work here and there's room. Stay.\"", R("Ana's face does something complicated, then settles. Mateo is already at the pasture fence. That night there are four at the long table, and Moth chooses Mateo's lap. Two more pairs of hands. Two more mouths.", sset("riverasStay", "riverasDone", "helpers"), meter(food=-1, spirit=3), skill("hospitality"))),
     O("\"Let us fill your pack. Food, water, and a good map.\"", R("You fill their pack with beans, a loaf and dried berries, and draw the way to the valley farms. Ana squeezes your hand hard. \"We'll remember this place.\" They go on down the road.", sset("riverasHelped", "riverasDone"), meter(food=-1, spirit=1), skill("hospitality"))),
     O("\"I'm sorry. We can't feed anyone else this year.\"", R("Ana nods like she expected it. Mateo looks back at the goats once. They go on down the road. The quiet afterward is a different kind of quiet.", sset("riverasTurned", "riverasDone"), meter(spirit=-2))))]},
  {"id": "riverasHarvest", "if": ALL(F("riverasStay"), PH("Late Summer")), "text": "Many hands: Ana knows potatoes and Mateo has decided he is in charge of the hens. The harvest goes twice as fast, and Ana hauls water from the spring every morning without being asked.", "do": [meter(food=2, water=1, spirit=1)]},
  {"id": "riverasReturn", "if": ALL(F("riverasHelped"), PH("Early Fall")), "text": "A wagon creaks up the road: Ana and Mateo, sunburned and grinning, with a farm family from the valley. They've brought a sack of salt and a sack of onions. \"We said we'd remember,\" Ana says.", "do": [give("salt"), meter(food=1, spirit=2)]},
  {"id": "sister", "if": ALL(PH("Late Summer"), NF("sisterDone"), {"friend": True}), "text": "A boy on a bicycle at the gate, out of breath, with a folded note for {friend}. They read it twice. \"It's my sister. Lena. She's in town, and she's sick, and there's nobody.\" They look at you. They don't ask. They don't have to.",
   "do": [sset("sisterNews"), CH("What do you say?",
     O("\"We go together. Now.\"", R("You close every gate, leave the goats extra water and hay, and walk the long road to town together. Three days there and back. Lena comes home with you, thin and feverish, riding in a borrowed cart. You'll be behind on everything. You don't care.", sset("sisterSaved", "sisterTogether", "sisterDone"), clock(3), meter(spirit=3))),
     O("\"Go. I'll hold the place until you're back.\"", R("{Friend} hugs you hard and is gone down the road at a run. The homestead suddenly feels very big. Any two-person job will have to wait until they're back.", sset("friendAway", "sisterDone"), mark("friendLeft"))),
     O("\"We can't spare you right now. Not with the harvest coming.\"", R("{Friend} stares at you for a long moment. Then they nod, fold the note very small, and go back to work. They don't say much for days.", sset("sisterStayed", "sisterDone"), meter(spirit=-3))))]},
  {"id": "friendBack", "if": ALL(F("friendAway"), EL("friendLeft", 4)), "text": "Footsteps on the road at dusk. {Friend}, with a thin young woman leaning on their arm: Lena. \"She'll mend,\" {friend} says. \"She'd like to help, once she can stand up straight.\" Lena smiles at you, embarrassed and grateful.", "do": [unset("friendAway"), sset("sisterSaved"), meter(spirit=3)]},
  {"id": "keeper", "if": ALL(PH("Early Fall"), NF("keeperDone")), "room": "land", "text": "An old man with a cane, standing at the gate in a good wool coat, looking up at the place like he's reading a letter from home. The neat, unhurried hand on every note you've found: W. \"My daughter's place is all concrete,\" he says. \"I couldn't hear anything grow. I won't stay if I'm not wanted.\"",
   "do": [sset("keeperBack"), CH("What do you say to the old keeper?",
     O("\"This is your home. Stay. Teach us.\"", R("He sits at the long table and cries a little, and then he laughs at Moth, who has climbed straight into his lap as if he never left. Over the next weeks he walks every room with you, cane tapping, and fills in the last page of everything.", sset("keeperHome", "keeperDone"), meter(food=-1, spirit=3), skill("keeper_wisdom"))),
     O("\"Let us walk you back to your daughter's. But take this with you.\"", R("You pack him a loaf of your sourdough and a jar of your kraut, and walk him down the long road. At the door he presses a jar into your hands: seed saved from his best plants, forty years of it. \"For next year,\" he says. \"You've earned it.\"", sset("keeperBlessed", "keeperDone"), give("seedjar"), clock(1), meter(spirit=1))),
     O("\"I'm sorry. There's no room this winter.\"", R("He nods slowly, touches the gatepost once, and goes back down the road. You feel the cellar get colder, somehow.", sset("keeperTurned", "keeperDone"), meter(spirit=-3))))]},
  {"id": "smallKingdom", "if": {"flag": ["microCompostDone", "microBrineDone", "microStarterDone", "microMilkDone", "microSoilDone"]}, "text": "<span class=\"phase\">Something has changed in you.</span> You stand in the middle of the land and you can feel it: the compost breathing, the brine fizzing, the starter rising, the milk resting, the roots trading in the dark. Billions of lives, all working, all with you. {Friend} feels it too. Neither of you says anything for a long time.", "do": [sset("microAll"), skill("micro_all"), meter(spirit=3)], "room": "land"},
]
cfg['events'] = ev

# ======================= THE QUEST =======================
def S(t, cond, show=None):
    d = {"t": t, "done": cond}
    if show: d["show"] = show
    return d
cfg['quests'] = [
  {"title": "I. The Gate", "text": "Find a way in.", "done": ALL(F("unlocked"), F("gotLetter")), "doneText": "You came through the gate, someone came with you, and the old keeper left you a letter.",
   "steps": [S("Open the gate", F("unlocked")), S("Meet {friend} on the road", {"friend": True}), S("Read the old keeper's letter in the mailbox", F("gotLetter"))]},
  {"title": "II. Feed the Land First", "text": "The note said: start with the compost.", "done": ALL(F("hotDone"), F("bedsAmended")), "doneText": "The pile cooked, cooled and fed the beds.",
   "steps": [S("Build a pile, 2-3 browns to 1 green, 3 x 3 x 3 feet", {"skill": "compost_ratio"}), S("Get it hot and turn it", {"skill": "compost_turn"}), S("Spread finished compost on the beds", F("bedsAmended"))]},
  {"title": "III. Fire and Bread", "text": "No matches. A starter older than the old keeper.", "done": F("winterFireLaid"), "doneText": "You made fire with your hands, baked bread from wild yeast, and laid the winter fire.",
   "steps": [S("Make fire with the fire plough", F("fireMade")), S("Wake the sourdough starter", {"skill": "sourdough"}), S("Bake a loaf in the cob oven", {"any": [H("bread"), F("breadKept")]}), S("Lay the winter fire", F("winterFireLaid"))]},
  {"title": "IV. Raw and Wild", "text": "Nothing bought, nothing added. Let the wild things work.", "done": ALL(F("st_cheese"), F("st_kraut"), F("st_butter")), "doneText": "Raw milk turned to butter and wild cheese; cabbage turned to kraut; scraps turned to vinegar.",
   "steps": [S("Milk clean and chill it fast", {"skill": "milking"}), S("Churn cultured raw butter", F("st_butter")), S("Press a raw-milk cheese and age it", F("st_cheese")), S("Ferment kraut with nothing but salt", F("st_kraut")),
             S("Start house vinegar from scraps", {"any": [F("vinegarStarted"), F("vinegarDone")]}), S("Ferment a crock of chiles", {"any": [F("chileStarted"), F("chileDone")]})]},
  {"title": "V. The Small Kingdom", "text": "LOOK CLOSER. EVERYTHING HERE IS ALIVE.", "show": {"any": [F("gotLoupe"), {"skill": "micro_compost"}]}, "done": F("microAll"), "doneText": "You've been inside the pile, the brine, the starter, the milk and the soil. You'll never see any of it the same way.",
   "steps": [S("Inside the hot pile", F("microCompostDone")), S("Inside the kraut brine", F("microBrineDone")), S("Inside the sourdough starter", F("microStarterDone")), S("Inside the raw milk", F("microMilkDone")), S("Inside the living soil", F("microSoilDone"))]},
  {"title": "VI. Strangers at the Gate", "text": "Ana and Mateo Rivera, walking out of town.", "show": F("riverasArrived"), "done": F("riverasDone"),
   "doneText": "You chose. The winter will remember.", "steps": [S("They stayed and worked beside you", F("riverasStay"), F("riverasStay")), S("You filled their pack and sent them on", F("riverasHelped"), F("riverasHelped")), S("You sent them away", F("riverasTurned"), F("riverasTurned"))]},
  {"title": "VII. Lena", "text": "{Friend}'s sister, sick in town.", "show": F("sisterNews"), "done": {"any": [F("sisterSaved"), F("sisterStayed")]}, "doneText": "Whatever you chose, {friend} will remember it.",
   "steps": [S("Bring Lena home", F("sisterSaved")), S("{Friend} stayed. Lena didn't come.", F("sisterStayed"), F("sisterStayed"))]},
  {"title": "VIII. The Keeper's Return", "text": "W., at the gate, with a cane.", "show": F("keeperBack"), "done": F("keeperDone"), "doneText": "The old keeper's story found its ending.",
   "steps": [S("He came home", F("keeperHome"), F("keeperHome")), S("You walked him back with his blessing and his seed", F("keeperBlessed"), F("keeperBlessed")), S("You turned him away", F("keeperTurned"), F("keeperTurned"))]},
  {"title": "IX. Before the Frost", "text": "Food, water, warmth, a laid fire, and each other.", "done": ALL({"meter": ["food", ">=", 7]}, {"meter": ["water", ">=", 5]}, {"meter": ["warmth", ">=", 5]}, F("winterFireLaid")),
   "steps": [S("Food Stores: 7 ({food} now)", {"meter": ["food", ">=", 7]}), S("Water: 5 ({water} now)", {"meter": ["water", ">=", 5]}), S("Warmth: 5 ({warmth} now)", {"meter": ["warmth", ">=", 5]}), S("A winter fire laid", F("winterFireLaid"))]},
]

# ======================= ENDINGS =======================
W = cfg['endings']['win']['art']
cfg['endingList'] = [
  {"won": True, "if": F("microAll"), "title": "The Living Ground", "art": W, "text": [
     "The first snow falls, and you hear it land. Not the snow: everything under it. The compost breathing in its bay. The brine fizzing in the cellar dark. The starter rising on the warm shelf. The roots of next year's garlic, wrapped in golden threads, trading in the cold.",
     "You and {friend} sit by the cob oven, and you understand at last what the old keeper meant. You were never alone up here. You were a host to billions. And they were hosting you."]},
  {"won": True, "if": F("riverasStay"), "title": "The Village on the Hill", "art": W, "text": [
     "The first snow falls on a homestead with smoke from two chimneys. Ana has claimed the craft room. Mateo has named every hen, twice. The long table is finally full.",
     "You put more by than you could have alone, and you ate it in better company. Down the valley, people have started saying there's a place up the hill where nobody gets turned away."]},
  {"won": True, "if": F("keeperHome"), "title": "The Keeper's Heir", "art": W, "text": [
     "The first snow, and the old keeper sits closest to the cob oven, wrapped in a hide rug, telling {friend} the story of every tree on the place.",
     "\"I wrote all those notes for whoever came next,\" he says. \"I didn't think I'd get to see them read.\" He taps the calendar wall with his cane. \"It's yours now. Write your own notes. Someone else will come.\""]},
  {"won": True, "if": F("riverasTurned"), "title": "Full Cellar, Empty Table", "art": W, "text": [
     "The first snow falls on a full cellar and a quiet house. You did everything right. Every bin is full, every crock is sealed, the fire is laid.",
     "Some nights you think about a woman and a boy at the gate, and about how much room there actually was."]},
  {"won": True, "if": {}, "title": "The First Snow", "art": W, "text": cfg['endings']['win']['text']},
  {"won": False, "if": ALL({"any": [F("riverasStay"), F("keeperHome"), F("sisterSaved"), F("riverasHelped")]}, {"meter": ["food", ">=", 3]}), "title": "A Lean Winter, Together", "art": W, "text": [
     "The frost comes before you're ready. The cellar shelves aren't as full as they should be.",
     "But the people you let in stay through the hungry weeks, and they bring what they have: a sack of beans, a sled of wood, a song for the long nights. It's a lean winter. Nobody faces it alone."]},
  {"won": False, "if": {}, "title": "Frost, Too Soon", "art": W, "text": cfg['endings']['lose']['text']},
]
cfg['epilogue'] = [
  {"if": F("riverasStay"), "text": "<b>Ana and Mateo</b> stayed. By spring, Mateo can milk faster than you, and Ana has opinions about the compost."},
  {"if": F("riverasHelped"), "text": "<b>Ana and Mateo</b> found work at a valley farm. They visit with salt and onions, and Mateo always asks after the goats."},
  {"if": F("riverasTurned"), "text": "<b>Ana and Mateo</b> went on down the road. You never learned where."},
  {"if": F("sisterSaved"), "text": "<b>Lena</b> mended. She turned out to be a fine woodworker, and the barn door finally closes properly."},
  {"if": F("sisterStayed"), "text": "<b>Lena</b> never came. {Friend} writes to her every week now, and doesn't talk about the summer."},
  {"if": F("keeperHome"), "text": "<b>W., the old keeper,</b> spends the winter in the chair by the cookstove, cane across his knees, Moth asleep on him, correcting your knife skills."},
  {"if": F("keeperBlessed"), "text": "<b>W.'s seed jar</b> sits on the pantry shelf, waiting for spring. Forty years of the best plants on the hill."},
  {"if": F("keeperTurned"), "text": "<b>The old keeper's notes</b> are all you have of him. You read them more often than you'd admit."},
  {"if": F("microAll"), "text": "<b>The loupe</b> hangs on a nail by the door. You don't need it anymore. You can feel them all without it."},
  {"if": {}, "text": "<b>Juniper and Bramble</b> winter in a warm barn, deeply unimpressed by snow. <b>Moth</b> considers the whole year a success, personally."},
]
cfg['help'].insert(6, "<b>The Quest</b> button shows your chapters. Some come from choices: people will arrive, and what you decide changes the ending. There are seven endings.")
cfg['help'].insert(7, "<b>The Keeper's Loupe</b> is hidden somewhere in the house. Use it on something alive (the hot compost, the kraut, the starter, the raw milk, the garden soil) to shrink down and see what's really happening.")
save('config.json', cfg)

idx = load('index.json')
for f in ('micro_compost.json', 'micro_brine.json', 'micro_starter.json', 'micro_milk.json', 'micro_soil.json'):
    if f not in idx['rooms']: idx['rooms'].append(f)
save('index.json', idx)

# letter hint
it = load('items.json')
it['items']['letter']['actions']['look'][0]['text'] = it['items']['letter']['actions']['look'][0]['text'].replace("And don't do any of this alone.", "Look closer: everything here is alive, and there's a loupe in the herb drawer that will show you. And don't do any of this alone.")
save('items.json', it)
print('post2 ok')
