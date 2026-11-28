from lib import *

def winter_art():
    return sky('#dfe3e8', '#c8d2dc') + foothills(330) + [{"rect": [0, 560, 1536, 464], "fill": "#eef2f5", "r": 0},
        {"path": "M520 820 Q520 600 700 580 Q880 600 880 820 Z", "fill": "#b0785a"}, {"path": "M600 820 Q600 690 700 680 Q800 690 800 820 Z", "fill": "#3a2a1c"},
        {"ellipse": [700, 760, 60, 30], "fill": "#e89a3a", "opacity": .9}, {"ellipse": [700, 740, 30, 26], "fill": "#f4c45a", "opacity": .9},
        {"circle": [440, 760, 40], "fill": "#6a4a3a"}, {"rect": [410, 790, 60, 110], "fill": "#5a6a4a", "r": 20}, {"circle": [960, 760, 40], "fill": "#8a5a3a"}, {"rect": [930, 790, 60, 110], "fill": "#7a4a3a", "r": 20}] + \
        [{"circle": [(i * 131) % 1536, (i * 71) % 760, 5], "fill": "#ffffff", "opacity": .9} for i in range(70)]

intro_art = sky('#efe3c8', '#dfe6df') + [
    {"poly": "0,420 160,300 300,360 480,250 640,340 820,240 1000,330 1180,220 1360,310 1536,260 1536,640 0,640", "fill": "#9aa6a8", "opacity": .75},
    {"poly": "1060,420 1110,250 1160,420", "fill": "#b0674a"}, {"poly": "1130,420 1180,270 1230,420", "fill": "#9c5a40"}, {"poly": "1200,420 1250,290 1300,420", "fill": "#b97a58"},
    {"poly": "0,520 260,430 520,500 800,420 1100,500 1536,430 1536,640 0,640", "fill": "#a8925a"},
    {"path": "M640 640 Q700 560 760 520 T820 450", "stroke": "#d8c08a", "width": 26},
    {"rect": [690, 470, 180, 12], "fill": "#6a4a30"}, {"rect": [690, 500, 180, 12], "fill": "#6a4a30"},
    {"rect": [680, 440, 16, 90], "fill": "#5a3d28"}, {"rect": [866, 440, 16, 90], "fill": "#5a3d28"},
    {"rect": [880, 360, 70, 50], "fill": "#8a4a32"}, {"poly": "872,362 915,330 958,362", "fill": "#5a4a40"},
] + pine(200, 330, .9) + pine(1400, 300, 1.1)

config = {
  "title": "Homestead Gate",
  "subtitle": "A season on a foothill homestead, after the lights go out",
  "credit": "Every skill in this game is drawn from \"Doing It With Your Best Friend\" by Yoshua Greenfield, You Enjoy Life Homestead, Boulder County foothills. Notebook pages marked with a dot are general practice awaiting the book's own words.",
  "saveKey": "homestead_gate_v2",
  "start": "gate",
  "demo": False,
  "phases": ["Late Spring", "Early Summer", "High Summer", "Late Summer", "Early Fall", "First Frost"],
  "phaseTints": ["#9fbf7f", "#c4cf6f", "#e0b85a", "#d49a4c", "#c0713c", "#b9cbe0"],
  "phaseText": ["",
    "Late May is behind you. The last frost has passed, and tender plants can go out.",
    "Long, hot days. Afternoon thunderheads build over the peaks. Hail weather.",
    "The nights are cooling. Everything that's going to ripen is racing to do it.",
    "Early October is near. The soil is cooling. It's garlic weather, and time to bring everything in.",
    "The first hard frost. Whatever isn't in by now belongs to winter."],
  "ticksPerPhase": 14, "daysPerTick": 2, "travelTime": 0.25, "inventorySlots": 12,
  "meters": {
    "food": {"label": "Food Stores", "max": 10, "start": 0, "tip": "What's put by in the cellar for winter."},
    "water": {"label": "Water", "max": 10, "start": 1, "tip": "Water secured for winter: a sound cistern, a clean spring, full crocks."},
    "warmth": {"label": "Warmth", "max": 10, "start": 0, "tip": "Dry wood stacked, walls finished, a winter fire laid."},
    "spirit": {"label": "Spirit", "max": 10, "start": 4, "tip": "Good company, music, cooking together, doing things with your best friend."}},
  "win": {"meters": {"food": 7, "water": 5, "warmth": 5}, "flags": ["winterFireLaid"], "flagLabels": {"winterFireLaid": "A winter fire laid in the cookstove"}, "friend": True},
  "bonusEndings": [
    {"title": "Forager", "skills": ["forage_greens", "forage_berries", "mushroom_rule", "cattail"]},
    {"title": "Cheesemaker", "skills": ["milking", "cream", "butter", "rennet", "cheese"]},
    {"title": "Builder", "skills": ["jar_test", "cob", "living_roof"]},
    {"title": "Keeper of the Calendar", "skills": ["calendar"]},
    {"title": "Keeper of the Pile", "skills": ["compost_ratio", "compost_heat", "compost_turn", "compost_smell", "compost_finished"]}],
  "endings": {
    "win": {"title": "The First Snow", "art": winter_art(), "text": [
       "The first snow comes in the evening, slow and fat, the kind that hushes everything.",
       "You and {friend} sit on the bench by the cob oven, bread cooling between you. Behind you the cellar is full: cured potatoes in their bins, crocks of eggs and kraut, cheese on the shelf, wood stacked dry under the eaves, a fire laid and waiting in the cookstove.",
       "The land kept its own calendar all year. This time, you kept it too."]},
    "lose": {"title": "Frost, Too Soon", "art": winter_art(), "text": [
       "The frost comes in the night, silver on everything. The cellar shelves are thin, and the woodpile is short.",
       "The land isn't angry. It just keeps its own calendar. Next year you'll start earlier, and you'll start together."]},
    "demo": {"title": "First Frost", "text": ["This is as far as this build goes."]}},
  "events": [
    {"id": "hail", "room": "garden", "if": ALL(PH("High Summer"), F("tomatoesPlanted"), NF("hailCover")), "text": "<span class=\"down\">A green-black sky, a rising wind, then hail: white marbles bouncing off the beds for ten long minutes. Your tomatoes are shredded. Most will come back, but you've lost weeks of fruit.</span> Hail cloth would have saved them.", "do": [sset("hailHit")]},
    {"id": "hailSaved", "room": "garden", "if": ALL(PH("High Summer"), F("tomatoesPlanted"), F("hailCover")), "text": "Hail hammers the valley one afternoon, white marbles bouncing off the hail cloth. Under it, your tomatoes barely notice.", "do": [meter(spirit=1)]},
    {"id": "chinook", "if": PH("Early Fall"), "text": "A chinook roars down off the peaks overnight, warm and wild, rattling every loose board on the place. By morning it's gone. Anything not tied down is in the next county.", "do": []}
  ],
  "verbs": [{"id": "look", "label": "Look"}, {"id": "take", "label": "Take"}, {"id": "use", "label": "Use"}, {"id": "open", "label": "Open"},
            {"id": "close", "label": "Close"}, {"id": "speak", "label": "Speak"}, {"id": "eat", "label": "Eat"}, {"id": "make", "label": "Make"}],
  "defaults": {
    "look": ["Nothing about the {name} asks for your attention right now."],
    "take": ["The {name} stays where it is.", "You can't carry the {name}."],
    "use": ["You're not sure how to use the {name} on its own."],
    "useOn": ["The {item} and the {name} don't have anything to say to each other.", "You try the {item} on the {name}. Nothing comes of it."],
    "combine": ["The {item} and the {name} don't go together."],
    "open": ["The {name} doesn't open."], "close": ["There's nothing to close on the {name}."],
    "speak": ["You say a few words to the {name}. It listens the way things on a homestead listen: patiently, without comment."],
    "eat": ["You consider eating the {name}. You reconsider.", "Not even in a hard winter."],
    "make": ["You can't make anything from the {name} alone."]},
  "friendVerbs": {
    "look": "{Friend}: sun-browned, dirt under the nails, here.",
    "take": "{Friend} laughs. \"I'm not something you carry. I'm the one who helps you carry things.\"",
    "open": "\"I'm an open book,\" says {friend}. \"Mostly about compost.\"",
    "close": "You don't close a friend out. Not this year.",
    "eat": "{Friend} steps back. \"It's been a long day, but not that long.\"",
    "make": "\"Make something with me,\" says {friend}. \"Pick the job and I'm there.\""},
  "friendDefaultName": "Wren",
  "friendPrompt": {"title": "Someone on the road", "text": [
    "Footsteps on the dirt road behind you. You know the walk before you turn around.",
    "It's the person you'd most want beside you for a year like this one. They've come the long way from town, a pack on their back and a grin that says they figured you'd be here."]},
  "friendJoins": [{"text": "\"Thought I'd find you at the gate,\" says {friend}. \"Some jobs on a place like this take two people. Most of the good ones, actually.\" They hoist their pack. \"Where do we start?\"", "do": [sset("friendJoined"), meter(spirit=2), skill("best_friend")]}],
  "friendUse": {
    "tomatoes": [R("You split a tomato with {friend}, juice running down both your wrists.", take("tomatoes"), meter(spirit=1))],
    "bread": [R("You tear the loaf in half and hand {friend} the bigger piece. Neither of you talks for a while.", take("bread"), meter(spirit=2))]},
  "intro": [
    "You wake at the edge of a small foothill homestead. Grass, dew, a dirt road. Somewhere below, the town has gone quiet: no engines, no hum, no lights.",
    "Nobody is coming. That's all right. The land has everything you need, if you learn to read it.",
    "The season is the clock. It's late spring now. Before the first frost you'll need food put by, water secured, wood and walls for warmth, a winter fire laid, and someone beside you. Every skill you learn pushes winter back a little further."],
  "introArt": intro_art,
  "help": [
    "<b>Pick a verb, then a thing.</b> Look, Take, Use, Open, Close, Speak, Eat, Make. Tap a verb, then tap something in the scene or in your pack.",
    "<b>Use one thing on another.</b> Choose Use, tap an item in your pack, then tap what you want to use it on. Use an item on your friend to share it.",
    "<b>Make</b> on a place (a compost bay, a cheese press, a cob tarp) to work there.",
    "<b>Your pack holds 12 slots.</b> Heavy things take two. To set something down, choose Take and tap the item in your pack. It waits in a pile in that room until you come back for it.",
    "<b>The Season Clock</b> moves when you travel, wait, build and cook. Reach First Frost with winter stores put by: Food Stores, Water and Warmth, a winter fire laid, and your best friend.",
    "<b>Speak to your best friend</b> in every room. They know things, they hand you things, and some jobs only work with two people.",
    "<b>The Calendar Room</b> holds the whole year on a wall chart. Solve it to become Keeper of the Calendar.",
    "The game saves whenever you enter a new place, and anytime from the Menu. If you die, you go back to your last save."]
}
dump('config.json', config)
dump('index.json', {"rooms": ["gate.json", "land.json", "compost-yard.json", "garden.json", "orchard.json", "hills.json", "barn.json", "dairy.json", "cellar.json", "butchery.json", "kitchen.json", "herbs.json", "craft.json", "build.json", "fire.json", "range.json", "calendar.json"]})

# ===================== ITEMS =====================
def it(name, look, shape, color, color2=None, size=1, fill=None, eat=None, **extra):
    g = {"shape": shape, "color": color}
    if color2: g["color2"] = color2
    if fill: g["fill"] = fill
    d = {"name": name, "look": look, "glyph": g}
    if size != 1: d["size"] = size
    if eat: d.setdefault("actions", {})["eat"] = eat
    d.update(extra)
    return d
I = {
  "note": it("Note", "In a neat, unhurried hand: \"If you're reading this, the lights went out for you too. The land will feed you if you feed it first. Start with the compost. The key is where the rain would go, if it ever rained enough.\"", "paper", "#efe3c4", "#8a6a4a"),
  "pail": it("Milk Pail", "A scrubbed stainless milk pail. It's for milk and nothing else.", "bucket", "#c8ccd0", "#8a9098"),
  "bucket": it("Rusty Bucket", "A galvanized bucket, rusty at the rim, sound at the bottom. On a homestead, a bucket is never just a bucket.", "bucket", "#9a8a78", "#6a5a48"),
  "key": it("Iron Key", "An old iron key, dry as a bone.", "key", "#6a5a48"),
  "leaves": it("Dry Leaves", "An armful of last fall's cottonwood leaves. Carbon: a \"brown.\"", "leaves", "#a8743a", "#8a5a2a", eat="Crunchy. Not food. Compost food."),
  "straw": it("Flake of Straw", "A flake of dry straw. Carbon, a \"brown.\" Also bedding, cob fiber, and the cure for an ammonia-smelling pile.", "straw", "#d8b860"),
  "scraps": it("Kitchen Scraps", "Peels, cores, coffee grounds, wilted greens. Nitrogen: a \"green.\"", "scraps", "#c86a3a", "#7a5a3a", eat="You eye an apple core. {Friend} eyes you. You put it back."),
  "manure_bucket": it("Bucket of Fresh Manure", "Fresh goat manure. Nitrogen. Not for the beds until it's been through a hot pile.", "bucket", "#9a8a78", size=2, fill="#5a4026", eat="No. The goats would be embarrassed for you."),
  "pitchfork": it("Pitchfork", "A long-handled pitchfork, tines worn bright.", "fork", "#7a6048", size=2),
  "thermometer": it("Compost Thermometer", "A long steel probe with a dial. Tells you what a pile, or soil, is really doing.", "thermo", "#9aa0a8", "#b4552c"),
  "compost_bucket": it("Bucket of Compost", "Finished compost: dark, crumbly, earthy. Garden gold.", "bucket", "#9a8a78", size=2, fill="#3a2a1a", eat="It smells like the forest floor. That's a compliment, not an invitation."),
  "water_bucket": it("Bucket of Water", "A full bucket. Heavy. Every drop counts out here.", "bucket", "#9a8a78", size=2, fill="#5a8aa8"),
  "seedlings": it("Tomato Seedlings", "A flat of crowded, leggy tomato seedlings. They need more room first.", "seedling", "#6a9a4a", "#7a5a3a", eat="They're babies. Give them a summer first."),
  "pots": it("Stack of Pots", "Bigger pots, for seedlings that have outgrown their cells.", "pots", "#b4683a"),
  "bumped": it("Potted-Up Tomatoes", "Bumped up into bigger pots with compost. They've only ever known shelter.", "seedling", "#5a9a3a", "#b4683a", size=2),
  "hardened": it("Hardened Tomatoes", "Sturdy, dark-leaved, used to wind and sun. Ready for the beds once frost is behind you.", "seedling", "#3f7a2a", "#b4683a", size=2),
  "hailcloth": it("Hail Cloth", "A roll of tough mesh and some hoops. In hail country, a roof for your garden.", "straw", "#d8d8d0"),
  "garlic": it("Seed Garlic", "A braid of seed garlic: fat bulbs from last year's best. For planting.", "bulb", "#efe6d8", "#a89a7a", eat="Every clove you eat now is a bulb you won't have next summer."),
  "potatoes": it("Fresh-Dug Potatoes", "Thin-skinned and easily bruised. They need curing before they can keep.", "potato", "#c8a070", "#a8804a", size=2, eat="Raw? {Friend} winces. \"At least let me light the cookstove first.\""),
  "cured_potatoes": it("Cured Potatoes", "Skins toughened and set. Ready for a cool, dark cellar bin.", "potato", "#b89060", "#8a6a3a", size=2),
  "onions": it("Onions", "Pulled, tops still green. They need drying and curing before storage.", "onion", "#c89a5a"),
  "cured_onions": it("Cured Onions", "Necks dry and papery, braided and ready to hang in the cellar.", "onion", "#b8803a"),
  "squash": it("Winter Squash", "Hard-skinned and heavy. Brought in before the hard freeze.", "squash", "#d08a3a", size=2),
  "cabbage": it("Cabbages", "Two dense heads of cabbage, squeaky and cold. Kraut waiting to happen.", "squash", "#9ac27a", size=2),
  "salt": it("Salt", "A cloth sack of salt. The oldest preservative there is.", "paper", "#efefef", "#c8c8c8"),
  "tomatoes": it("Ripe Tomatoes", "Warm from the vine, splitting a little at the shoulder.", "tomato", "#c8402a", actions={"eat": [R("You eat one standing in the garden, juice down your wrist.", take("tomatoes"), meter(spirit=1))]}),
  "eggs": it("Basket of Eggs", "Brown and blue eggs from the coop, still dusty. Unwashed, their natural coating is intact.", "potato", "#e8d8b8", "#b8a080", eat="Raw? {Friend} cracks one into the pan instead. Much better."),
  "washed_eggs": it("Washed Eggs", "Scrubbed shiny. Pretty, but you've washed off the coating that seals the shell.", "potato", "#f4f0e8", "#d8d0c0"),
  "lime": it("Pickling Lime", "A tin of pickling lime (calcium hydroxide). For water-glassing eggs. Keep it off your skin and out of your eyes.", "paper", "#f0f0ea", "#b8b8a8"),
  "crock": it("Stoneware Crock", "A heavy stoneware crock with a lid.", "pots", "#b8a888", size=2),
  "milk": it("Pail of Milk", "Warm goat's milk, frothy, strained through cloth. It needs to cool down fast.", "bucket", "#c8c8c0", size=2, fill="#f8f6f0", eat="You take a warm sip straight from the pail. Sweet and grassy."),
  "cold_milk": it("Jar of Chilled Milk", "Milk chilled in the dairy cooler.", "water", "#f4f0e4"),
  "cream": it("Crock of Cream", "The thin layer of goat cream, skimmed after it rose in the cold.", "pots", "#f4ecd0"),
  "yogurt": it("Cultured Yogurt", "Milk cultured thick and tangy in the warm kitchen.", "pots", "#f0e8d8"),
  "butter": it("Butter", "Pale goat butter, washed and pressed.", "paper", "#f4e8a8", "#d8c870", eat="You eat a pat of butter off the knife. {Friend} pretends not to notice, then does the same."),
  "rennet": it("Rennet", "Rennet, prepared from the fourth stomach of the young buckling. A small thing that turns milk to cheese.", "pots", "#d8c8a8"),
  "curd": it("Fresh Curd", "Milk set firm with rennet, cut and drained. Ready for the press.", "pots", "#f4f0e0"),
  "starter": it("Sourdough Starter", "A crock of wild sourdough starter, the old keeper's, bubbly when fed. Feed it, and it feeds you.", "pots", "#e8dcc0"),
  "flour": it("Flour", "A sack of flour from the pantry bin.", "paper", "#f0ead8", "#c8b890"),
  "dough": it("Sourdough", "Shaped dough, risen slow, ready for a hot oven.", "squash", "#e8d0a0"),
  "bread": it("Sourdough Loaf", "Crackling crust, chewy crumb, still warm.", "squash", "#b8783a", eat=[R("You and {friend} tear into the loaf on the spot.", take("bread"), meter(spirit=2))]),
  "corn": it("Flint Corn", "Dried ears of flint corn from the crib, hard as pebbles.", "straw", "#d8a83a"),
  "ash": it("Wood Ash", "A bucketful of clean white ash from a hardwood fire.", "bucket", "#9a8a78", fill="#c8c4bc"),
  "lye_water": it("Lye Water", "The clear liquid poured off settled wood ash. Caustic. Handle with care.", "water", "#e8e0b8"),
  "nixtamal": it("Nixtamal", "Corn simmered in lye water, hulls slipping off, swollen and fragrant.", "straw", "#f0d88a"),
  "masa": it("Masa", "Ground nixtamal: soft dough for tortillas and tamales.", "squash", "#f0d890"),
  "meat": it("Venison", "Wrapped venison, cool and dark.", "paper", "#8a2a2a", "#5a1a1a", size=2),
  "haunch": it("Venison Haunch", "A whole hind leg, for dry curing.", "potato", "#8a3a2a", "#5a1a1a", size=2),
  "tallow": it("Tallow", "Rendered fat, white and hard when cool. Candles, soap, salve.", "paper", "#f4f0e0", "#d8d0b8"),
  "hide": it("Deer Hide", "A raw deer hide, heavy, salted to keep.", "leaves", "#9a6a3a", "#7a4a2a", size=2),
  "rug": it("Hide Rug", "A scraped, dried hide. A warm thing underfoot on a cold floor.", "leaves", "#b8885a", "#8a5a2a", size=2),
  "candles": it("Tallow Candles", "A bundle of hand-dipped candles. Light for the long nights.", "thermo", "#f4ecd0", "#c8a040"),
  "soap": it("Soap", "Bars of homemade soap, cured and mild.", "paper", "#efe6d0", "#c8b890"),
  "bow": it("Bow", "A recurve bow from the range rack. Strung, quiet, honest.", "fork", "#7a5030", size=2),
  "dry_wood": it("Armload of Dry Wood", "Seasoned split wood: light, cracked at the ends, rings when knocked together.", "straw", "#a8784a", size=2),
  "wet_wood": it("Armload of Green Wood", "Fresh-cut, heavy and damp. It thuds when knocked together.", "straw", "#6a8a4a", size=2),
  "kindling": it("Kindling", "Thin dry sticks, pencil to thumb thick.", "straw", "#c8a060"),
  "dry_grass": it("Dry Grass", "A handful of bone-dry grass and shredded bark.", "straw", "#e0c878"),
  "wet_grass": it("Damp Grass", "Grass pulled from the ditch bank, damp to the touch.", "straw", "#8ab060"),
  "cattail": it("Cattail Fluff", "Fluff from last year's cattail heads, light as smoke.", "leaves", "#d8c8a8", "#b8a888"),
  "tinder_bundle": it("Tinder Bundle", "A nest of dry grass and bark with cattail fluff at its heart. Ready for a coal.", "leaves", "#d8b870", "#c8a050"),
  "fire_plough": it("Fire Plough", "A soft, dry board with a groove, and a hard stick to plough it.", "straw", "#b8885a"),
  "ember_pot": it("Ember Pot", "A clay pot of live coals bedded in ash. Fire you can carry.", "pots", "#b4552c"),
  "clay_soil": it("Bucket of Subsoil", "Heavy subsoil from the build site, sticky when wet.", "bucket", "#9a8a78", size=2, fill="#a8603a"),
  "jar": it("Glass Jar", "A tall quart jar with a lid.", "water", "#dfe8e4"),
  "herbs": it("Fresh Herbs", "Calendula, mint and yarrow from the herb bed.", "leaves", "#8ab05a", "#e8a030"),
  "dried_herbs": it("Dried Herbs", "Crumbly and fragrant, ready for jars.", "leaves", "#7a8a4a", "#b88a30"),
  "tea": it("Pot of Herb Tea", "Mint and calendula, steeped hot.", "pots", "#8a9a4a", eat=[R("You and {friend} drink the tea on the porch step while the light goes amber.", take("tea"), meter(spirit=1))]),
  "apples": it("Apples", "A bushel of late apples, sound and unbruised. Keepers.", "tomato", "#a8402a", size=2, eat=[R("You eat one off the top. Tart, crisp, perfect.", meter(spirit=1))]),
  "berries": it("Serviceberries", "Purple-blue serviceberries from the orchard edge, sweet and seedy.", "onion", "#5a3a6a", eat=[R("A handful of berries, warm from the sun.", take("berries"), meter(spirit=1))]),
  "dried_berries": it("Dried Berries", "Leathery, sweet, and they'll keep all winter.", "onion", "#4a2a4a"),
  "greens": it("Wild Greens", "Young wild greens from the hillside.", "leaves", "#6aa04a", "#4a8a3a", eat=[R("You eat the greens, bitter and bright. Spring in your mouth.", take("greens"), meter(spirit=1))]),
  "mushroom": it("Pale Mushroom", "A pale, pretty mushroom from the creek bank. You don't know what it is.", "bulb", "#efe6d0", "#c8b890", eat=[R(None, die("wrong_mushroom"))]),
  "cheese": it("Wheel of Cheese", "A pale pressed wheel, ready to age in the cellar into a wild cheese.", "squash", "#efe0a0", "#d8c070", size=2),
  "charcuterie": it("Cured Haunch", "Dry-cured venison: hard, dark, fragrant. Weeks of salt and patience.", "potato", "#8a3a2a", "#5a1a1a", size=2, eat=[R("You shave off a paper-thin slice each. {Friend} closes their eyes.", meter(spirit=1))]),
  "spring_water": it("Bucket of Spring Water", "Cold, clear water from the cleaned spring box. Drinking water.", "bucket", "#9a8a78", size=2, fill="#8ac8e8"),
  "fiddle": it("Fiddle", "The old keeper's fiddle. One string slightly out, as is tradition.", "fork", "#8a4a2a"),
}
items = {"items": I, "recipes": [], "combos": [
  {"items": ["dry_grass", "cattail"], "text": "You fold the dry grass and shredded bark into a loose nest and tuck the cattail fluff in the heart of it. A tinder bundle.", "do": [take("dry_grass", "cattail"), give("tinder_bundle")]},
  {"items": ["wet_grass", "cattail"], "text": "You start shaping a nest from the damp grass. It mats and clings. Wet tinder won't take a coal. You'll want bone-dry grass."},
  {"items": ["eggs", "water_bucket"], "text": "", "do": [CH("Wash the eggs before storing them?", O("Yes. Scrub them clean.", R("You scrub every egg until it shines.", swap("eggs", "washed_eggs"))), O("No. Leave them unwashed.", R("You set the bucket aside. Unwashed is how they keep.")))]},
  {"items": ["herbs", "water_bucket"], "text": "You'll want the herbs dried, or a hot kettle. Try the drying rack, or the cookstove."},
]}
dump('items.json', items)

# ===================== DEATHS =====================
def scene_art(bg, *shapes): return [{"rect": [0, 0, 800, 420], "fill": bg, "r": 0}] + list(shapes)
deaths = {
  "frost_tomatoes": {"title": "Out Too Soon", "joke": "A single night in the low 20s. The plants had a good life, briefly.", "lesson": "Up here in zone 5b, around 5,300 feet, the last frost comes in late May. Tender plants go out after that, not before.", "skill": "seed_sequence",
     "art": scene_art("#d8e2ec", {"rect": [150, 240, 500, 40], "fill": "#7a5030"}, *[{"path": f"M{220+i*90} 250 q-10 -40 -30 -60 M{220+i*90} 250 q10 -40 30 -50", "stroke": "#8a9aa8", "width": 6} for i in range(5)])},
  "potato_mush": {"title": "The Cellar Remembers", "joke": "Winter finds a pile of brown mush in the cellar.", "lesson": "Cure potatoes before storing: brush off loose soil (don't wash), spread them in a single layer somewhere warm (65-75°F), humid and dark for 10-14 days, then store them cool.", "skill": "potato_curing",
     "art": scene_art("#3a2e24", {"rect": [80, 280, 640, 30], "fill": "#6a5038"}, {"ellipse": [400, 270, 180, 40], "fill": "#5a4228"})},
  "wet_wood": {"title": "All Smoke", "joke": "You have made a lot of smoke and very little heat.", "lesson": "Green, wet wood spends its heat boiling off its own water, and it fills the stovepipe with smoke and creosote. Burn dry, seasoned wood in the cookstove.", "skill": "firewood",
     "art": scene_art("#8a8a88", {"ellipse": [400, 160, 300, 120], "fill": "#6a6a68", "opacity": .8}, {"rect": [330, 250, 140, 120], "fill": "#2a2a2e"})},
  "goats_in_garden": {"title": "Open Gate", "joke": "The goats are in the garden. The garden is in the goats.", "lesson": "Close every gate behind you, every time. Goats find an open gate faster than you find your boots.", "skill": "goats",
     "art": scene_art("#c9a86a", {"rect": [100, 200, 600, 40], "fill": "#4a3424"}, {"ellipse": [260, 240, 70, 36], "fill": "#efe6d8"}, {"ellipse": [520, 250, 70, 36], "fill": "#d8c8b0"})},
  "wrong_mushroom": {"title": "So Sure", "joke": "You were so sure. The forest was, too.", "lesson": "Never eat a wild mushroom you can't positively identify. The book says to learn with a local guide.", "skill": "mushroom_rule",
     "art": scene_art("#4a5a3a", {"rect": [380, 220, 40, 90], "fill": "#efe6d8"}, {"ellipse": [400, 220, 90, 40], "fill": "#e8e0c8"})},
  "living_roof": {"title": "Green Roof, Briefly", "joke": "The roof was beautifully green. Then it was in the kitchen.", "lesson": "A living roof adds 25-40 lbs per square foot when saturated. Build the structure for that load, and make the waterproofing (an EPDM membrane) your most careful layer.", "skill": "living_roof",
     "art": scene_art("#9aa6a8", {"poly": "200,300 400,180 600,300", "fill": "#5a8a3a"}, {"rect": [220, 300, 360, 90], "fill": "#8a6a48"}, {"line": [300, 260, 380, 380], "stroke": "#3a2a1a", "width": 8})},
  "downrange": {"title": "Fetching Arrows", "joke": "You went to collect your arrows. So did one of {friend}'s.", "lesson": "Never walk downrange until every bow is down and everyone has agreed it's clear. Know what's behind your target, every time.", "skill": "archery",
     "art": scene_art("#c9a86a", {"circle": [600, 200, 80], "fill": "#efe6d0"}, {"circle": [600, 200, 50], "fill": "#c83a2a"}, {"circle": [600, 200, 20], "fill": "#efe6d0"})},
  "lye_eyes": {"title": "A Splash", "joke": "The lye water was clear, calm, and very much not water.", "lesson": "Lye from wood ash is caustic. Pour slowly, away from your face, and keep clean water close by to rinse skin.", "skill": "nixtamal",
     "art": scene_art("#c8c0a8", {"rect": [300, 200, 200, 160], "fill": "#e8e0b8", "opacity": .8})}
}
dump('deaths.json', deaths)

# ===================== SKILLS =====================
def sk(part, title, *text, general=False):
    d = {"part": part, "title": title, "text": list(text)}
    if general: d["source"] = "general"
    return d
skills = {
  # Philosophy & land
  "best_friend": sk("The Philosophy", "Some doors only open with a friend", "A homestead is not a solo act. Turning a hot compost pile, hoisting a carcass, tamping cob, milking while someone holds the stanchion: many of the best jobs take two people.", "Spirit rises from good company, music, cooking together and doing the work side by side."),
  "site": sk("The Garden", "Know your place: zone 5b, 5,300 feet", "These foothills are zone 5b, at about 5,300 feet.", "The last frost comes in late May and the first frost in early October, roughly 130-145 growing days.", "The soil is alkaline. Expect hail and chinook winds."),
  "read_land": sk("The Land", "Read slope, water and sun", "Walk the land before you change it. Water runs downhill and gathers where the slope flattens. A south-facing slope warms first in spring and dries fastest. The north side holds snow and shade.", "Put things where the land already wants them: gardens in the sun near water, the cellar into the cool hillside, the compost uphill of the garden so gravity helps haul.", general=True),
  "ditch": sk("The Land", "Flood irrigation and your turn", "Many foothill places get irrigation water by ditch, in turns. When it's your turn, open the headgate and let the water spread across the field; when your turn ends, close it, so the next place downstream gets theirs.", "Flood irrigation soaks deep. It favors fewer, heavier waterings over many light ones.", general=True),
  "water_store": sk("The Land", "Secure water for winter", "Plan several sources: a clean, covered cistern; a spring kept clear; full crocks in the cellar. Keep them covered, keep animals out, and treat drinking water you're unsure of, for example by boiling it.", general=True),
  # Compost
  "compost_ratio": sk("Compost", "Browns to greens: 2-3 to 1", "Build a pile with 2-3 parts carbon to 1 part nitrogen.", "Carbon, the browns: dry leaves and straw. Nitrogen, the greens: kitchen scraps and fresh manure."),
  "compost_heat": sk("Compost", "Size and heat: 3 x 3 x 3", "Move a pile to the hot bay only when it is at least 3 x 3 x 3 feet.", "A pile that size heats to 130-160°F, which kills weed seeds and pathogens."),
  "compost_turn": sk("Compost", "Turn every 5-7 days while hot", "While the pile is hot, turn it every 5-7 days. Turning is a two-person job."),
  "compost_smell": sk("Compost", "Read the pile with your nose", "Ammonia smell: too much nitrogen. Add dry straw between the layers and turn.", "Rotten-egg smell: the pile has gone anaerobic. Turn it immediately."),
  "compost_finished": sk("Compost", "How to know it's finished", "Finished compost is dark, crumbly and earthy, with no recognizable original material."),
  "raw_manure": sk("Compost", "Manure goes through the pile first", "Don't spread raw manure on the beds. Put it through a hot pile and spread the finished compost instead."),
  # Garden
  "seed_sequence": sk("The Garden", "Start, bump up, harden off, transplant", "Seed starting, bumping up, hardening off and transplanting happen in that order.", "Planting out too early, before late May, loses the crop to frost."),
  "hail": sk("The Garden", "Hail country", "The foothills get summer hail. Hail cloth stretched over hoops lets light and rain through and stops the stones.", general=True),
  "garlic": sk("The Garden", "Garlic goes in mid-October", "Plant garlic in mid-October, after the soil cools below 60°F.", "Set cloves 2-3 inches deep, about 6 inches apart. Planting in summer fails."),
  "potato_curing": sk("The Garden", "Cure potatoes before storing", "Brush off loose soil. Do not wash.", "Spread them in a single layer in a warm (65-75°F), humid, dark place for 10-14 days, then store them cool.", "Skip curing and they rot in the cellar."),
  "squash_onions": sk("The Garden", "Bring them in before the hard freeze", "Bring winter squash and onions in before a hard freeze.", "Onions need drying and curing before storage."),
  # Fruit & foraging
  "orchard": sk("Fruit", "Keeping apples", "Pick keepers by hand, gently, and store only sound, unbruised fruit. One bruised apple spoils its neighbors.", "Apples like the cold and a little humidity. Keep them apart from potatoes, which they can make sprout.", general=True),
  "drying": sk("Fruit", "Drying fruit in dry country", "The foothills' dry air and sun make drying easy. Spread berries in a single layer on screens, out of direct dust, turn them, and bring them in at night.", general=True),
  "forage_greens": sk("Foraging", "Wild greens", "Young spring greens are tender; older ones go bitter. Only pick what you can positively identify, away from roads and sprayed ground, and leave plenty for the plants to come back.", general=True),
  "forage_berries": sk("Foraging", "Serviceberries", "Serviceberries ripen purple-blue in early summer along foothill draws. They're sweet, seedy and good fresh or dried.", general=True),
  "mushroom_rule": sk("Foraging", "Never a mushroom you can't name", "Never eat a wild mushroom you cannot positively identify. Learn with a local guide."),
  "cattail": sk("Foraging", "Cattail fluff", "Last year's cattail heads burst into fluff that catches a spark or a coal easily. Gather it dry and keep it dry.", general=True),
  # Animals & dairy
  "goats": sk("The Animals", "Gates and goats", "Close every gate behind you. Goats test fences daily and find an open gate immediately.", general=True),
  "milking": sk("Dairy", "Milking: twice a day, clean and cold", "Milk the goats morning and evening, using the stanchion.", "Bad hygiene or skipping the cool-down spoils the milk."),
  "cream": sk("Dairy", "Goat cream rises slowly", "Goat cream rises slowly, in a thin layer, because the fat globules are small.", "Skim after 48-72 hours chilled, or use a cream separator if you can find one."),
  "butter": sk("Dairy", "Butter from cream, or from cultured yogurt", "Butter is churned from the cream.", "Or culture the milk into yogurt and churn it with cold water around 60°F."),
  "rennet": sk("Dairy", "Rennet", "Rennet is traditionally made from the fourth stomach of a young ruminant. Making your own is how cheese begins."),
  "cheese": sk("Fermentation and Preservation", "Wild cheese for winter", "Fermented vegetables, cultured butter and wild cheese are the long-lasting winter stores."),
  "eggs": sk("Fermentation and Preservation", "Water-glassing eggs", "Preserve eggs by water-glassing in a crock: about 1 oz of pickling lime per quart of water.", "Unwashed eggs only."),
  "kraut": sk("Fermentation and Preservation", "Fermented vegetables", "Fermented vegetables are one of the long-lasting winter stores.", "Shredded cabbage packed with salt in a crock makes its own brine. Keep the vegetables under the brine. (Ratios here are general practice until checked against the book.)"),
  # Meat & fire
  "gambrel": sk("Meat and Harvest", "Hanging a carcass", "Hang a carcass by the hind legs with a gambrel, on a strong overhead support, clear of the ground. It takes two people."),
  "dry_cure": sk("Meat and Harvest", "Dry curing takes weeks", "Dry curing is no-nitrite and wild-culture.", "Charcuterie takes weeks, so it only pays off if you start early."),
  "fire_plough": sk("Fire", "The fire plough and the tinder bundle", "Primitive fire starting has several methods; the fire plough is one.", "Wet tinder fails. A dry tinder bundle works."),
  "firewood": sk("Fire", "Dry wood only", "Wet wood in the cookstove makes a lot of smoke and very little heat. Season it: split, stacked off the ground, covered on top, open to the wind.", general=False),
  "winter_fire": sk("Fire", "Lay the winter fire", "A fire laid ahead, with tinder, kindling and dry wood in place, is a fire you can light in the dark with cold hands.", general=True),
  # Kitchen
  "sourdough": sk("The Kitchen", "Sourdough and the cob oven", "Feed the starter, and it feeds you.", "The cob oven is ready when you can hold your hand 6 inches from the oven floor for 3-4 seconds. Too hot burns the loaf; too cool gives no crust."),
  "nixtamal": sk("The Kitchen", "Nixtamalization with wood-ash lye", "Nixtamalize corn with wood-ash lye water.", "Pour off the clear water and leave the settled ash behind."),
  # Herbs, crafts
  "herbs": sk("Health, Medicine and the Body", "Drying herbs", "Hang herbs in small bunches somewhere dark, dry and airy, out of the sun, until they crumble. Store them in closed jars.", "Use herbs for comfort and simple care, and see a professional for anything serious.", general=True),
  "tallow": sk("Crafts", "Tallow candles", "Render fat slowly into tallow, then dip a wick again and again, letting each layer cool, until the candle is thick enough.", general=True),
  "hide": sk("Hides and Animal Materials", "Scraping a hide", "Flesh the hide clean of fat and membrane, stretch it, and let it dry. A dried hide becomes a rug or a seat cover. Softening it takes more work.", general=True),
  "soap": sk("Crafts", "Soap from ash and tallow", "Lye from wood ash plus rendered fat makes soap. Lye is caustic, so protect your skin and eyes. Let soap cure before using it.", general=True),
  "dye": sk("Crafts", "Onion-skin dye", "Dry onion skins simmered in water make a warm gold-to-rust dye for wool.", general=True),
  # Building
  "jar_test": sk("Building and Natural Materials", "The jar test", "Test your soil before building with it. Shake soil and water in a jar and let it settle into layers to see how much clay, silt and sand you have."),
  "cob": sk("Building and Natural Materials", "Cob", "Cob needs the right mix of clay, sand and straw, and a friend to tread it.", "Natural building also includes adobe, straw bale, cordwood, rammed earth, timber frame, natural plaster and the living roof."),
  "living_roof": sk("Building and Natural Materials", "The living roof", "A living roof adds 25-40 lbs per square foot when saturated, so the roof structure must be built for the load.", "Waterproofing (an EPDM membrane) is the most critical layer."),
  # Hunting
  "archery": sk("Trapping, Archery and Hunting", "Range safety and practice", "Never go downrange until everyone's bows are down. Know what's behind your target.", "Practice until your arrows group tightly before you ever aim at an animal. A clean, ethical shot is the whole point.", general=True),
  "hunt": sk("Trapping, Archery and Hunting", "The ethical shot", "Wait for a close, calm, broadside shot, or don't shoot. Thank the animal. Waste nothing.", general=True),
  # Calendar
  "calendar": sk("Planning and Seasons", "Keeper of the Calendar", "The year is one long sequence. Seed starting before late May, transplanting after it; dry cures started early; garlic in mid-October; squash and onions in before the hard freeze; potatoes cured before the cellar.", "Read the whole year at once and winter stops being a surprise."),
}
dump('skills.json', skills)
print('core2 ok')
