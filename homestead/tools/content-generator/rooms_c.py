from lib import *

def tree(x, y, fruit=None, s=1.0):
    return [{"brush": "tree", "x": x, "y": y, "s": s * 0.85, "kind": "apple"}]

# ===================== ORCHARD =====================
orch_art = sky('#ece2c8', '#d8e4dc') + foothills(310) + ground(520, '#b8a060') + tree(300, 400) + tree(700, 380, s=1.1) + tree(1100, 410) + tufts(30, 640, 1000) + [
  {"rect": [1260, 560, 240, 200], "fill": "#6a8a40", "r": 60}, {"rect": [80, 820, 400, 22], "fill": "#7a5a3a"}, {"rect": [90, 760, 380, 60], "fill": "#c8c8b8", "opacity": .7}]
orch_dyn = [{"if": ALL(PH("Early Fall"), NF("gotApples")), "group": [{"circle": [250 + (k % 6) * 90 + (k // 6) * 400, 380 + (k * 37) % 60, 12], "fill": "#b8402a"} for k in range(18)]},
            {"if": ALL(PH("Early Summer"), BEF("Late Summer"), NF("gotBerries")), "group": [{"circle": [1290 + (k * 31) % 190, 600 + (k * 23) % 120, 8], "fill": "#4a2a5a"} for k in range(16)]},
            {"if": F("berriesDrying"), "group": [{"circle": [120 + k * 40, 780, 9], "fill": "#4a2a4a"} for k in range(9)]}]
orchard = {
  "id": "orchard", "name": "Orchard and Berry Rows",
  "first": "Old apple trees on the slope below the house, gnarled and generous, their trunks whitewashed against the winter sun. Serviceberry bushes along the draw. A drying screen on sawhorses. The trees have been here longer than anyone alive.",
  "desc": [R("Apple trees, serviceberry rows, and the drying screen.")],
  "art": orch_art + orch_dyn,
  "hotspots": [
    hs("apples", "Apple Trees", [180, 260, 1060, 320], {
      "look": [R("Picked clean but for the high ones. Those are for the birds.", i=F("gotApples")), R("Heavy with late apples, red-streaked and firm. Keepers.", i=PH("Early Fall")), R("Green apples, small and hard. They'll be ready in early fall."), ],
      "take": [R("You've picked them.", i=F("gotApples")), R("Not ripe. They'll be ready in early fall.", i=BEF("Early Fall")),
               R("You and {friend} pick by hand, gently, cupping each apple and lifting with a twist so the stem stays on. Bruised ones go in a separate pile for eating now. Only sound fruit goes to the cellar.", sset("gotApples"), give("apples"), clock(0.5), skill("orchard"))],
      "speak": "You thank the old trees. One drops an apple at your feet, which you choose to interpret generously."}),
    hs("berries", "Serviceberry Rows", [1250, 540, 270, 240], {
      "look": [R("Picked over. The birds are getting the rest.", i=F("gotBerries")), R("Bushes heavy with purple-blue serviceberries.", i=ALL(PH("Early Summer"), BEF("Late Summer"))), R("Serviceberry bushes. They fruit in early summer.")],
      "take": [R("You've picked them.", i=F("gotBerries")), R("No berries now.", i=ANY(BEF("Early Summer"), PH("Late Summer"))),
               R("Purple fingers, purple mouths. You pick a big basket.", sset("gotBerries"), give("berries"), skill("forage_berries"), clock(0.5))]}),
    hs("screen", "Drying Screen", [70, 740, 420, 110], {
      "look": [R("The berries have shriveled to sweet, leathery nuggets. Dry.", i=ALL(F("berriesDrying"), EL("berriesAt", 3))), R("Your berries are drying in the sun and the dry air. Not yet.", i=F("berriesDrying")), R("A window screen on sawhorses, for drying fruit in the dry foothill air.")],
      "use": [R("You spread the berries one layer deep on the screen, with a cheesecloth over the top against the flies. In this dry air they'll be done in days.", take("berries"), sset("berriesDrying"), mark("berriesAt"), skill("drying"), w="berries")],
      "take": [R("You gather the dried berries.", unset("berriesDrying"), give("dried_berries"), i=ALL(F("berriesDrying"), EL("berriesAt", 3))), R("Not dry yet.", i=F("berriesDrying")), R("Nothing on the screen.")]}),
    hs("windfalls", "Windfalls", [600, 640, 300, 120], {
      "look": "Windfall apples in the grass, bruised and buzzing with wasps. Compost, or goat treats.",
      "take": [R("You have scraps already.", i=H("scraps")), R("You gather windfalls for the compost.", give("scraps"))]}),
  ],
  "exits": [{"to": "land", "label": "Back to the land"}],
  "friend": [R("\"Only sound fruit goes in the cellar. One bruised apple turns the whole shelf.\""), R("\"Serviceberries in early summer. The birds know when before we do.\""), R("\"This air is a dehydrator. Berries on a screen dry in days up here.\"")]}

# ===================== FORAGING HILLS =====================
hills_art = sky('#e4e2d0', '#d0dcd8') + foothills(260) + [{"poly": "0,520 400,380 800,460 1200,360 1536,440 1536,1024 0,1024", "fill": "#a8985a"}] + pine(200, 300, 1.1) + pine(1320, 260, 1.2) + pine(1450, 330, .9) + [
  {"path": "M900 1024 Q960 860 1060 760 T1300 560", "stroke": "#7a9ab0", "width": 40}, {"rect": [1180, 620, 110, 70], "fill": "#8a8a80", "r": 12},
  {"ellipse": [760, 880, 140, 40], "fill": "#5a7a4a"}] + [{"line": [700 + k * 26, 880, 704 + k * 26, 790], "stroke": "#6a7a3a", "width": 5} for k in range(6)] + [{"ellipse": [704 + k * 26, 790, 6, 18], "fill": "#8a6a3a"} for k in range(6)] + [
  {"rect": [80, 700, 280, 160], "fill": "#a86a40", "r": 20}, {"ellipse": [500, 640, 120, 50], "fill": "#d8c068"}] + tufts(40, 560, 1000, "#9a8a40")
hills = {
  "id": "hills", "name": "The Foraging Hills",
  "first": "Up the slope behind the homestead, the land goes wild: grass and yucca, scattered pines, a creek tumbling down a draw from a spring in the rocks. Cattails at the creek bend. A red clay bank. Deer trails crossing everything.",
  "desc": [R("Wild greens, dry grass, the creek and its spring box, cattails, the clay bank, and the deer trails.")],
  "art": hills_art,
  "hotspots": [
    hs("greens", "Wild Greens", [380, 560, 300, 140], {
      "look": [R("The spring greens have bolted, tough and bitter now.", i=PH("High Summer")), R("Young wild greens in the moist ground by the draw. You know these ones: the old keeper's notebook has pressed specimens of each.", skill("forage_greens"))],
      "take": [R("Too old and bitter now. Next spring.", i=PH("High Summer")), R("You have a handful.", i=H("greens")), R("You pick the tender tops, a few from each plant, leaving plenty.", give("greens"), skill("forage_greens"))]}),
    hs("grass", "Dry Grass", [420, 600, 200, 80], {
      "look": "Last year's grass, bleached and bone-dry, with shreddy bark from a dead juniper. Tinder.",
      "take": [R("You have dry grass.", i=H("dry_grass")), R("You gather a fat handful of bone-dry grass and shredded juniper bark, and tuck it inside your shirt to keep it dry.", give("dry_grass"))]}),
    hs("cattails", "Cattails", [680, 760, 200, 140], {
      "look": "Cattails at the creek bend. Last year's brown heads are bursting into fluff.",
      "take": [R("You have fluff.", i=H("cattail")), R("You pull apart a couple of old heads. The fluff billows out like smoke, and you stuff it in a dry pocket.", give("cattail"), skill("cattail"))]}),
    hs("spring", "Spring Box", [1160, 580, 160, 130], {
      "look": [R("Clear water wells up through the clean gravel into the covered box. Cold, sweet and protected.", i=F("springClean")), R("A concrete spring box at the head of the draw, where the spring comes out of the rocks. The cover has slipped. Leaves, silt and deer tracks are all over it.")],
      "make": [R("It's in good shape.", i=F("springClean")), R("Clearing and resetting the spring box is a job for two.", i=NOFR),
               R("You and {friend} dig out the silt, rinse the gravel, reset the heavy cover tight, and lay brush around it to keep the deer's hooves off. By evening the water runs clear.", sset("springClean"), meter(water=2), clock(1), skill("water_store"))],
      "use": [R("You fill the bucket with cold, clear spring water. Drinking water.", swap("bucket", "spring_water"), w="bucket", i=F("springClean")), R("Not until the spring box is cleaned and covered.", w="bucket")]}),
    hs("clay", "Clay Bank", [70, 680, 300, 200], {
      "look": "A cut bank of red-brown subsoil, sticky when wet. Building earth.",
      "use": [R("You dig a heavy bucket of subsoil.", swap("bucket", "clay_soil"), w="bucket")],
      "take": "You'll need a bucket for this."}),
    hs("mushroom", "Pale Mushrooms", [880, 900, 140, 90], {
      "look": "A cluster of pale, pretty mushrooms in the damp by the creek, after last night's storm. They look like the picture in your head of a good mushroom. You don't actually know what they are.",
      "take": [R("You've got one.", i=H("mushroom")), R("You pick one carefully.", give("mushroom"))],
      "eat": R(None, die("wrong_mushroom"))}, i=PH("High Summer"),
      art=[{"ellipse": [950, 940, 30, 14], "fill": "#efe6d0"}, {"rect": [944, 940, 12, 24], "fill": "#e8e0c8"}]),
    hs("deer", "Deer Trail", [1350, 380, 186, 300], {
      "look": [R("A mule deer buck at the edge of the trees at dawn, big ears turned your way. Broadside. Calm. Close.", i=ALL(PH("Early Fall"), NF("deerDown"))), R("Tracks, droppings, rubbed saplings. Deer use this trail every evening and morning.")],
      "use": [R("You haven't practiced enough to make a clean shot. Practice until your arrows group tightly first.", w="bow", i=NF("archeryReady")),
              R("Hunting season's for early fall, when the deer are fat and the cold will keep the meat.", w="bow", i=BEF("Early Fall")),
              R("You need {friend} with you: to watch, and to help carry.", w="bow", i=NOFR),
              R("", CH("The buck is broadside, calm, close. Your arrow is nocked.", O("Wait for the clean, close, broadside shot, then draw and release smoothly.", R("You breathe out, and release. A clean shot. The buck runs a short way and lies down in the grass. You and {friend} stand there a long moment in thanks before you go to him.", sset("deerDown", "carcassDeer"), clock(1), skill("hunt"))), O("He's walking away. Shoot now before he's gone.", R("You lower the bow. A shot at a walking-away deer risks wounding it. That's the one thing you won't do. He'll be back tomorrow at dawn.", skill("hunt")))), w="bow")]}),
  ],
  "exits": [{"to": "land", "label": "Back down to the land"}],
  "friend": [
    R("\"The book's rule about mushrooms: never eat one you can't positively identify. Learn with a local guide. We don't have one, so we don't eat them.\""),
    R("\"Cattail fluff and dry grass make a tinder bundle that'll take a coal.\""),
    R("\"That spring box could be our drinking water all winter if we clean it up.\"", i=NF("springClean")),
    R("\"Only pick what you know, and leave plenty.\""),
  ]}

# ===================== BUTCHERY SHED =====================
butch_art = interior('#b8a890', '#6a5a48', '#4a3020') + [
  {"rect": [0, 140, 1536, 30], "fill": "#4a3020", "r": 0}, {"rect": [300, 170, 900, 16], "fill": "#7a7a80"},
  {"rect": [60, 420, 360, 340], "fill": "#5a4030"}, {"rect": [80, 440, 320, 300], "fill": "#3a2a1c"},
  {"rect": [1150, 300, 330, 460], "fill": "#6a5a48"}, {"rect": [1170, 320, 290, 420], "fill": "#8a7a68"},
  {"rect": [520, 600, 460, 30], "fill": "#8a6040"}, {"rect": [540, 630, 24, 130], "fill": "#6a4a30"}, {"rect": [936, 630, 24, 130], "fill": "#6a4a30"},
  {"rect": [100, 300, 120, 100], "fill": "#9a8a78"}] + crock(820, 690, .8, '#a89878')
butch_dyn = [{"if": ANY(F("carcassBuckling"), F("carcassDeer")), "group": [{"ellipse": [740, 560, 140, 50], "fill": "#8a5a3a"}] , "_": 0},
             {"if": F("hung"), "group": [{"line": [700, 186, 700, 260], "stroke": "#6a6a70", "width": 6}, {"line": [800, 186, 800, 260], "stroke": "#6a6a70", "width": 6}, {"ellipse": [750, 400, 90, 150], "fill": "#9a4a3a"}]},
             {"if": F("curingStarted"), "group": [{"rect": [1290, 360, 50, 140], "fill": "#9a4a3a", "r": 18}]}]
for d in butch_dyn: d.pop("_", None)
def process_rules():
    return [
      R("Process it where it hangs, clean and cool.", i=NF("hung")),
      R("You work slowly together. The meat is wrapped for the cellar. Everything is used: the fourth stomach, the abomasum, is cleaned, salted and dried for rennet. Nothing wasted.", unset("hung", "carcassBuckling"), give("meat"), give("rennet"), clock(1), skill("rennet"), i=F("carcassBuckling")),
      R("You and {friend} skin and quarter the deer. The meat is wrapped for the cellar, one haunch set aside whole for dry curing, the hide salted for later, and the fat saved for tallow.", unset("hung", "carcassDeer"), give("meat"), give("haunch"), sset("hideReady", "fatReady"), clock(1.5)),
    ]
butchery = {
  "id": "butchery", "name": "The Butchery Shed",
  "first": "A cool, screened shed behind the barn. A heavy beam overhead with a steel gambrel hanging from a pulley. A hanging rail. A scrubbed table. At the back, a curing chamber: a slatted cabinet where air moves and the temperature stays low. A barrel of salt. This is where the year's meat begins, and where you're most careful.",
  "desc": [R("The gambrel and beam, the hanging rail, the table, the curing chamber and the salt barrel.")],
  "art": butch_art + butch_dyn,
  "hotspots": [
    hs("carcass", "Carcass", [600, 500, 300, 120], {
      "look": "The animal you took, waiting to be hung. Treat it with care and work quickly while it's cool.",
      "use": [R("You need {friend}. Hoisting a carcass takes two people.", w="*", i=NOFR)],
      "take": R("Too heavy to manhandle alone, and it shouldn't touch the floor. Use the gambrel.")}, i=ALL(ANY(F("carcassBuckling"), F("carcassDeer")), NF("hung"))),
    hs("gambrel", "Gambrel and Beam", [300, 150, 900, 200], {
      "look": "A steel gambrel, a spreader bar with hooks at each end, on a pulley from the heavy overhead beam. Built to hold weight.",
      "make": [R("There's nothing to hang.", i=NOT(ANY(F("carcassBuckling"), F("carcassDeer")))), R("It's already hanging.", i=F("hung")),
               R("Hanging a carcass takes two people.", i=NOFR),
               R("", CH("How do you hang it?",
                  O("By the hind legs, on the gambrel, hoisted from the strong overhead beam, clear of the ground.", R("You and {friend} set the gambrel through the hind legs and haul on the pulley together. It rises clear of the floor and hangs straight. Cool air moves around it.", sset("hung"), clock(0.5), skill("gambrel"))),
                  O("Lay it on the floor and work there.", R("On the floor, it picks up grit and can't cool properly. Hang it by the hind legs, clear of the ground.")),
                  O("Hang it by the neck from the low rail.", R("The low rail sags and the carcass touches the floor. Wrong end, wrong support. Hind legs, gambrel, strong overhead beam, clear of the ground."))))]}),
    hs("table", "Work Table", [510, 580, 480, 190], {
      "look": "A scrubbed table, sharp knives in a block, clean cloths, butcher paper.",
      "make": process_rules()}),
    hs("chamber", "Curing Chamber", [1140, 290, 350, 480], {
      "look": [R("The haunch is hard and deeply colored, fragrant with salt and time. Cured.", i=ALL(F("curingStarted"), EL("cureMeatAt", 14))), R("The haunch hangs in the moving air, slowly drying and curing.", i=F("curingStarted")),
               R("A slatted cabinet where cool air moves. Dry curing here is no-nitrite, wild-culture, slow. Charcuterie takes weeks.", skill("dry_cure"))],
      "use": [R("You need salt from the barrel.", w="haunch", i=NH("salt")),
              R("You rub the haunch all over with salt, pack it, and later hang it in the chamber to cure: no nitrite, just salt, air, time and the wild cultures of this place. It'll take weeks.", take("haunch"), sset("curingStarted"), mark("cureMeatAt"), skill("dry_cure"), clock(0.5), w="haunch")],
      "take": [R("You take down the cured haunch.", unset("curingStarted"), give("charcuterie"), i=ALL(F("curingStarted"), EL("cureMeatAt", 14))), R("Not yet. Weeks, not days.", i=F("curingStarted")), R("Nothing curing.")]}),
    hs("salt", "Salt Barrel", [820, 640, 120, 120], {
      "look": "A barrel of coarse salt.",
      "take": [R("You have salt.", i=H("salt")), R("You scoop a sack of salt.", give("salt"))]}),
    hs("fat", "Fat for Rendering", [80, 290, 160, 120], {
      "look": "A pot for rendering fat slowly into tallow.",
      "make": [R("You render the fat low and slow until it's clear, strain it, and let it set white and hard. Tallow, for candles and soap and salve.", give("tallow"), unset("fatReady"), clock(0.5), skill("tallow"), i=F("fatReady")), R("There's no fat to render.")]}),
    hs("hidepile", "Salted Hide", [60, 420, 360, 340], {
      "look": "The deer hide, salted and folded, waiting for the craft room.",
      "take": R("You heft the salted hide.", give("hide"), unset("hideReady"))}, i=F("hideReady")),
  ],
  "exits": [{"to": "barn", "label": "Back to the barn"}],
  "friend": [R("\"Hind legs, gambrel, strong beam, clear of the ground. And it's a two-person lift, no heroics.\""), R("\"Dry curing takes weeks. If we want charcuterie by winter, we start early.\""), R("\"We use everything. That's the deal we made with the animal.\"")]}

# ===================== CRAFT ROOM =====================
craft_art = interior('#d0b890', '#7a6048', '#5a3d28') + window(640, 120, 260, 200) + [
  {"rect": [80, 300, 380, 460], "fill": "#8a6a48"}, {"rect": [110, 330, 320, 400], "fill": "#c8a878"},
  {"rect": [560, 560, 460, 30], "fill": "#8a6040"}, {"rect": [580, 590, 24, 170], "fill": "#6a4a30"}, {"rect": [976, 590, 24, 170], "fill": "#6a4a30"},
  {"ellipse": [1240, 640, 160, 60], "fill": "#4a4a50"}, {"rect": [1100, 640, 280, 130], "fill": "#4a4a50"}, {"ellipse": [1240, 640, 140, 44], "fill": "#c8902a", "opacity": .8},
  {"line": [1040, 200, 1500, 200], "stroke": "#6a4a30", "width": 10}] + [{"rect": [1060 + k * 50, 200, 14, 140], "fill": "#f4ecd0"} for k in range(4)] + [{"ellipse": [700, 540, 80, 30], "fill": "#d8c8b0"}]
craft = {
  "id": "craft", "name": "The Craft Room",
  "first": "A bright room off the kitchen that smells of wax, wool and wood smoke. A stretching frame for hides. A dye vat on a little stove. A candle rack. A basket of spun wool. A soap mold. Everything here turns something left over into something you need.",
  "desc": [R("The hide frame, the dye vat, the candle rack, the soap mold and the wool basket.")],
  "art": craft_art + [{"if": F("rugDone"), "group": [{"ellipse": [770, 860, 200, 60], "fill": "#b8885a"}]}],
  "hotspots": [
    hs("frame", "Hide Frame", [70, 290, 400, 480], {
      "look": "A sturdy wooden frame for stretching a hide, and a dull fleshing blade.",
      "use": [R("You lace the hide into the frame and flesh it clean, every scrap of fat and membrane, a long, slow, two-handed job, with {friend} spelling you. Then it dries tight as a drum. A hide rug for the cold cob floor.", take("hide"), give("rug"), clock(1), skill("hide"), w="hide")]}),
    hs("rugspot", "Kitchen Floor", [560, 800, 420, 120], {
      "look": "Bare earthen floor, cold underfoot in winter.",
      "use": [R("You lay the hide rug by the cookstove. The floor stops stealing your warmth.", take("rug"), sset("rugDone"), meter(warmth=1), w="rug")]}),
    hs("candles", "Candle Rack", [1030, 180, 480, 180], {
      "look": "A rack for dipping candles, wicks waiting.",
      "make": [R("You need tallow.", i=NH("tallow")),
               R("You melt the tallow and dip the wicks again and again, cooling each layer, until the candles are thick and even. Light for the long nights.", take("tallow"), give("candles"), clock(0.5), skill("tallow"))],
      "use": [R("You set the candles on the kitchen table and the windowsill. Light, and a little warmth, for the long dark evenings.", take("candles"), meter(warmth=1, spirit=1), w="candles")]}),
    hs("vat", "Dye Vat", [1090, 580, 300, 200], {
      "look": "A dye pot over a little stove. A skein of pale wool waits beside it.",
      "use": [R("You simmer the papery onion skins in water. The water turns gold, then rust. In goes the wool. It comes out the color of the hills in early fall. {Friend} insists on a scarf.", meter(spirit=1), skill("dye"), clock(0.5), w="cured_onions")]}),
    hs("soap", "Soap Mold", [560, 500, 300, 80], {
      "look": "A wooden soap mold lined with cloth.",
      "make": [R("You need lye water and tallow.", i=NOT(H("lye_water", "tallow"))),
               R("Gloves on, slowly, away from your face. Lye water into melted tallow, stirred until it thickens, then into the mold. It'll cure for weeks before it's gentle on skin.", take("lye_water", "tallow"), give("soap"), clock(0.5), skill("soap"))]}),
    hs("wool", "Wool Basket", [880, 480, 140, 80], {
      "look": "Spun wool from a neighbor's sheep, traded for eggs in better years.",
      "use": [R("You and {friend} sit by the window knitting badly and talking well.", meter(spirit=1), clock(0.25), w="*")],
      "take": R("You and {friend} sit by the window and knit, badly, talking about everything.", meter(spirit=1), clock(0.25))}),
  ],
  "exits": [{"to": "kitchen", "label": "Back to the kitchen"}],
  "friend": [R("\"Nothing on a homestead is waste. It's just something waiting for the right room.\""), R("\"Lye is caustic. Gloves, slow pours, and water close by.\""), R("\"Tallow candles. Light you made yourself.\"")]}

# ===================== BUILD SITE =====================
build_art = sky('#e8e0cc', '#d6e0dc') + foothills(320) + ground(540, '#b89a62') + [
  {"rect": [180, 380, 520, 300], "fill": "#b0785a"}, {"rect": [180, 380, 520, 120], "fill": "#c89070"}, {"rect": [300, 470, 120, 210], "fill": "#3a2a1c"},
  {"rect": [900, 420, 380, 260], "fill": "#8a6a48"}, {"poly": "880,424 1090,330 1300,424", "fill": "#6a5a48"},
  {"ellipse": [600, 860, 260, 70], "fill": "#6a7a8a", "opacity": .6}, {"ellipse": [1320, 860, 140, 60], "fill": "#d8c08a"},
  {"rect": [80, 760, 100, 130], "fill": "#dfe8e4", "opacity": .7, "r": 12}] + tufts(20, 700, 1000)
build_dyn = [{"if": F("cobDone"), "rect": [180, 280, 520, 110], "fill": "#b0785a"}, {"if": F("roofDone"), "poly": "880,424 1090,320 1300,424", "fill": "#6a9a4a"},
             {"if": F("jarTested"), "group": [{"rect": [90, 850, 80, 30], "fill": "#d8c08a"}, {"rect": [90, 820, 80, 30], "fill": "#a89a7a"}, {"rect": [90, 790, 80, 30], "fill": "#a8603a"}]}]
build = {
  "id": "build", "name": "Cob and Timber Build Site",
  "first": "Behind the house, a half-finished cob room, its earth walls only shoulder high, waiting to be raised to the roof line. Beside it, a little timber-framed shed with bare rafters, sketched in pencil on a board as \"LIVING ROOF?\" A tarp for mixing. A sand pile. An empty glass jar on a post.",
  "desc": [R("The half-built cob wall, the timber shed awaiting its roof, the mixing tarp, the sand pile and the test jar.")],
  "art": build_art + build_dyn,
  "hotspots": [
    hs("jar", "Test Jar", [70, 740, 130, 160], {
      "look": [R("Settled layers in the jar: sand at the bottom, then silt, then a good band of clay on top. Enough clay to bind; plenty of sand for strength.", i=F("jarTested")), R("A tall glass jar on a post. The old keeper's note: TEST YOUR SOIL BEFORE YOU BUILD WITH IT.")],
      "use": [R("You fill the jar a third full of subsoil, top it up from the water trough, shake it hard, and leave it on the post. By evening it has settled into layers: sand at the bottom, silt, then a good band of clay. This earth can be built with. Plenty of subsoil left in the bucket for mixing.", sset("jarTested"), clock(0.5), skill("jar_test"), w="clay_soil", i=NF("jarTested")),
              R("It's tested. The layers tell you what you need to know.", w="clay_soil")]}),
    hs("trough", "Water Trough", [880, 700, 260, 90], {"look": "A galvanized stock trough, kept full from the ditch, for mixing cob and plaster.", "use": [R("You fill the bucket from the trough.", swap("bucket", "water_bucket"), w="bucket")]},
       art=[{"rect": [890, 710, 240, 70], "fill": "#8a9098", "r": 20}, {"rect": [900, 716, 220, 20], "fill": "#7a9ab0"}]),
    hs("tarp", "Mixing Tarp", [340, 790, 520, 140], {
      "look": "A big tarp for mixing cob with your feet.",
      "make": [R("The wall's done.", i=F("cobDone")),
               R("Test your soil before you build with it. Use the jar.", i=NF("jarTested")),
               R("Cob needs a bucket of clay subsoil and a flake of straw. Sand is on the pile, water in the trough.", i=NOT(H("clay_soil", "straw"))),
               R("Treading cob takes two: one on each side of the tarp, rolling it over between you.", i=NOFR),
               R("", CH("Clay subsoil, sand, straw, water. How do you mix it?",
                  O("Clay and sand on the tarp with water, tread it barefoot together, roll it with the tarp, tread again, then work in straw until it holds together like stiff bread dough.", R("You and {friend} stomp and laugh and roll the tarp, stomp and roll, mud to the knees. You fold in straw until the cob holds a shape. Then you build it onto the wall in thick, kneaded handfuls, course by course, up to the roof line. The room is closed in.", swap("clay_soil", "bucket"), take("straw"), sset("cobDone"), meter(warmth=2, spirit=1), clock(2), skill("cob"))),
                  O("Just clay and water, no sand or straw. Clay is the glue, after all.", R("It cracks as it dries, great spidering cracks. Clay alone shrinks too much. Cob needs the right mix of clay, sand and straw.", clock(1))),
                  O("Mix it with a shovel, one person, to save time.", R("An hour of shoveling and the mix is still lumpy and dry in pockets. Cob wants feet, and a friend to tread it with.", clock(0.5)))))]}),
    hs("sand", "Sand Pile", [1200, 800, 260, 120], {"look": "A pile of coarse sand for cob and plaster.", "take": "You'll bring it straight to the tarp when you mix."}),
    hs("wall", "Cob Wall", [170, 260, 540, 430], {
      "look": [R("The cob room's walls rise to the roof line now, thick and rounded, cool in summer and holding warmth in winter.", i=F("cobDone")), R("Earth walls, shoulder high, curved at the corners. Unfinished. A room that would hold warmth all winter, if it were closed in.")]}),
    hs("shed", "Timber Shed", [870, 320, 440, 360], {
      "look": [R("A living roof of sedum and native grasses on stout rafters, over a sealed membrane. It insulates in winter and cools in summer.", i=F("roofDone")), R("A small timber-framed shed with bare rafters. The plan on the board: LIVING ROOF?")],
      "make": [R("It's done and green.", i=F("roofDone")), R("Roofing is a two-person job.", i=NOFR),
               R("", CH("A living roof. How do you build it?",
                  O("Beef up the structure first: heavier rafters and decking built for 25-40 lbs per square foot when saturated. Then the most careful layer, an EPDM membrane, then drainage, soil and plants.", R("You and {friend} sister heavier rafters onto the old ones, deck it solid, and lay the EPDM membrane slowly, seams sealed, edges turned up. Then drainage, soil and sod. A roof that grows, and holds warmth in.", sset("roofDone"), meter(warmth=1, spirit=1), clock(2), skill("living_roof"))),
                  O("The rafters look fine. Lay plastic sheeting and pile on the soil.", R("It looks wonderful for a week.", die("living_roof"))),
                  O("Skip the membrane. Soil straight onto the boards; the plants will drink the water.", R("By the first long rain, water is dripping through and the decking is going soft. The membrane is the most critical layer. You strip it all back off.", clock(1.5), meter(spirit=-1)))))]}),
  ],
  "exits": [{"to": "land", "label": "Back to the land"}],
  "friend": [R("\"Test the soil before we build with it. Jar, water, shake, wait.\""), R("\"Cob's the right mix of clay, sand and straw, and two people treading. Take off your boots.\""), R("\"A wet living roof is heavy: 25 to 40 pounds a square foot. And the membrane is everything.\"")]}

# ===================== FIRE CIRCLE =====================
fire_art = sky('#e6dcc4', '#d2dcd6') + foothills(330) + ground(540, '#b09a62') + pine(150, 300) + pine(1400, 320, .9) + [
  {"ellipse": [768, 720, 220, 80], "fill": "#6a6a68"}, {"ellipse": [768, 715, 170, 56], "fill": "#3a3230"},
  {"rect": [380, 760, 200, 50], "fill": "#7a5034", "r": 20}, {"rect": [960, 760, 200, 50], "fill": "#7a5034", "r": 20},
  {"rect": [1100, 600, 120, 80], "fill": "#b4683a", "r": 30}, {"rect": [300, 600, 200, 40], "fill": "#c8a070"}, {"line": [320, 590, 480, 580], "stroke": "#8a6040", "width": 10}] + tufts(20, 700, 1000)
fire_dyn = [{"if": F("fireMade"), "group": [{"ellipse": [768, 700, 70, 40], "fill": "#e8823a", "opacity": .9}, {"ellipse": [768, 680, 36, 34], "fill": "#f4c45a"}]}]
fire = {
  "id": "fire", "name": "The Fire Circle",
  "first": "A ring of blackened stones in a clearing, log benches on two sides. Under a flat rock, wrapped in oilcloth: a soft cottonwood board with a groove worn down its length, and a hard stick. A fire plough. No matches anywhere. The old keeper's note: \"The book teaches four ways to make fire. Start with the plough.\"",
  "desc": [R("The fire ring, the benches, the fire plough under its rock, and a clay pot for carrying embers.")],
  "art": fire_art + fire_dyn,
  "hotspots": [
    hs("plough", "Fire Plough", [290, 570, 220, 80], {
      "look": "A soft, dry cottonwood board with a long groove, and a harder stick to rub up and down it. Push hard and fast, and the friction piles hot dust at the end of the groove until it smolders into a coal.",
      "take": [R("You have it.", i=H("fire_plough")), R("You unwrap the fire plough.", give("fire_plough"))]}),
    hs("ring", "Fire Ring", [560, 640, 420, 160], {
      "look": [R("A small, bright fire crackles in the ring.", i=F("fireMade")), R("A ring of stones, cold ash in the middle.")],
      "make": [R("The fire's going.", i=F("fireMade")),
               R("You need the fire plough.", i=NH("fire_plough")),
               R("You plough and plough until your arms burn. A coal glows, and you drop it into the damp grass nest... and it hisses out. Wet tinder fails. You need a dry tinder bundle.", clock(0.25), skill("fire_plough"), i=ALL(H("wet_grass"), NH("tinder_bundle"))),
               R("You'll need a tinder bundle to catch the coal: dry grass with cattail fluff at its heart.", i=NH("tinder_bundle")),
               R("", CH("Board braced under your knee, stick in both hands. How do you work it?",
                  O("Long, hard, steady strokes, faster and faster, until the dust at the end of the groove smokes on its own. Tip the coal into the tinder bundle and breathe on it gently.", R("Stroke, stroke, stroke. Smoke curls up. A coal glows at the end of the groove. You tip it into the heart of the bundle and blow, soft, then steady. The nest smokes, glows, and bursts into flame. You set it in the ring under kindling. Fire, from wood and your own two arms.", take("tinder_bundle"), sset("fireMade"), clock(0.5), skill("fire_plough"), meter(spirit=2))),
                  O("Short, quick little scrubs to save energy.", R("Warm dust, no coal. Fire wants long, hard, committed strokes.", clock(0.25))),
                  O("Hand it to {friend} and supervise.", R("{Friend} hands it right back. \"Your turn. I'll hold the board.\" Try again, together."))))]}),
    hs("pot", "Ember Pot", [1080, 580, 160, 120], {
      "look": "A small clay pot with a wire bail, for carrying live coals bedded in ash. Fire you can take with you.",
      "take": [R("You already carry embers.", i=H("ember_pot")), R("The pot is empty. Make a fire first.", i=NF("fireMade")),
               R("You shovel live coals into the pot, bed them in ash, and hang it from its bail. Fire you can carry to the cookstove or the cob oven.", give("ember_pot"))]}),
    hs("ashes", "Old Ashes", [620, 680, 300, 60], {
      "look": "Clean white ash from hardwood fires.",
      "take": [R("You have ash.", i=H("ash")), R("You scoop out a bucket of clean ash.", give("ash"))]}),
    hs("benches", "Log Benches", [370, 740, 800, 90], {
      "look": "Log benches worn smooth.",
      "use": R("You and {friend} sit by the fire as the stars come out over the Flatirons. Nobody says much. Nobody needs to.", meter(spirit=1), clock(0.5), i=F("fireMade"))}),
  ],
  "exits": [{"to": "land", "label": "Back to the land"}],
  "friend": [R("\"Wet tinder fails. Dry tinder bundle, every time. Keep it inside your shirt.\""), R("\"Long, hard strokes. Commit to it. I'll hold the board.\""), R("\"Once we've got fire, we carry it. The ember pot goes to the stove and the oven.\"")]}

# ===================== ARCHERY RANGE =====================
range_art = sky('#e8dec6', '#d4dedc') + foothills(320) + ground(520, '#c0a468') + [
  {"rect": [1100, 480, 200, 200], "fill": "#d8b860"}, {"circle": [1200, 560, 70], "fill": "#efe6d0"}, {"circle": [1200, 560, 46], "fill": "#c83a2a"}, {"circle": [1200, 560, 20], "fill": "#efe6d0"},
  {"rect": [1080, 680, 240, 30], "fill": "#7a5a3a"}, {"rect": [120, 420, 160, 340], "fill": "#6a4a30"}, {"line": [160, 440, 170, 740], "stroke": "#8a5a30", "width": 12},
  {"line": [600, 800, 1100, 640], "stroke": "#8a7a4a", "width": 3, "opacity": .5}] + tufts(26, 640, 1000)
rng = {
  "id": "range", "name": "Trapping and Archery Range",
  "first": "A long mown lane ending in straw bales with a painted target, a steep earthen backstop behind them. A rack for bows. A board of the old keeper's rules, carved: KNOW WHAT'S BEHIND IT. NEVER DOWNRANGE TILL ALL BOWS ARE DOWN. PRACTICE UNTIL IT'S BORING. THEN PRACTICE MORE.",
  "desc": [R("The bow rack, the lane, the target bales, and the rules board.")],
  "art": range_art,
  "hotspots": [
    hs("rack", "Bow Rack", [110, 400, 190, 380], {
      "look": "A recurve bow, a quiver of arrows, an arm guard.",
      "take": [R("You have the bow.", i=H("bow")), R("You take down the bow and quiver.", give("bow"))]}),
    hs("target", "Target Bales", [1080, 460, 260, 260], {
      "look": [R("Your arrows land in a tight group, a hand's width. Practice has made it boring. Good.", i=F("archeryReady")), R("Straw bales, a painted target, the earthen backstop behind. A safe place for a miss.")],
      "use": [R("Your groups are tight. You're ready, and you keep practicing anyway.", w="bow", i=F("archeryReady")),
              R("Your third session. The arrows land in a group you could cover with a hand. It's become boring. Good. You're ready for a clean shot.", inc("practice"), sset("archeryReady"), clock(0.5), skill("archery"), meter(spirit=1), w="bow", i={"count": ["practice", ">=", 2]}),
              R("You shoot until your fingers ache. The group is tightening, but some arrows still wander. More practice.", inc("practice"), clock(0.5), w="bow")]}),
    hs("arrows", "Arrows in the Bales", [1100, 480, 200, 120], {
      "look": "Your arrows bristle from the bales.",
      "take": R("", CH("{Friend} is still at the line with an arrow on the string. How do you get yours?",
                 O("Call \"Bows down?\", wait until {friend} has lowered and unstrung, and agree it's clear, then walk down together.", R("\"Bows down,\" says {friend}, setting the bow on the rack. You walk down together and pull your arrows.", skill("archery"))),
                 O("Just jog down quick. They know you're going.", R(None, die("downrange"))))) }, i=ALL({"count": ["practice", ">=", 1]})),
    hs("rules", "Rules Board", [400, 360, 300, 140], {
      "look": "KNOW WHAT'S BEHIND IT. NEVER DOWNRANGE TILL ALL BOWS ARE DOWN. PRACTICE UNTIL IT'S BORING. THEN PRACTICE MORE. And at the bottom, newer: \"Trapping: check the law where you are, check traps daily, kill clean.\"", "do": []}),
  ],
  "exits": [{"to": "land", "label": "Back to the land"}],
  "friend": [R("\"Nobody goes downrange till every bow is down. I mean it.\""), R("\"Practice until it's boring. A clean shot is the whole point.\""), R("\"Early fall, at dawn on the deer trail, if we're ready.\"")]}
rng["hotspots"][3]["actions"] = {"look": rng["hotspots"][3]["actions"]["look"]}

# ===================== CALENDAR ROOM =====================
cal_art = interior('#e4d4b0', '#8a6a48', '#5a3d28') + [{"rect": [160, 120, 1216, 560], "fill": "#f4ecd8"}] + \
  [{"rect": [180 + k * 200, 140, 190, 520], "fill": c, "opacity": .45} for k, c in enumerate(["#9fbf7f", "#c4cf6f", "#e0b85a", "#d49a4c", "#c0713c", "#b9cbe0"])] + \
  [{"line": [180 + k * 200, 140, 180 + k * 200, 660], "stroke": "#8a6a48", "width": 3} for k in range(7)]
cal_dyn = [{"if": F("calendarDone"), "group": [{"rect": [200 + (k % 6) * 200, 200 + (k // 6) * 90, 150, 60], "fill": "#fbf6ea"} for k in range(12)]}]
Q = [
  ("Starting tomato seeds indoors", "Late Spring, or earlier", ["Late Spring, or earlier", "High Summer", "Early Fall"]),
  ("Transplanting tomatoes out", "After late May: Early Summer", ["Mid-April", "After late May: Early Summer", "Late Summer"]),
  ("Starting a dry cure", "Early, so it has weeks: Early or High Summer", ["Early, so it has weeks: Early or High Summer", "The week before First Frost", "Any time, it's quick"]),
  ("Turning the hot compost pile", "Every 5-7 days while it's hot", ["Once a season", "Every 5-7 days while it's hot", "Every day"]),
  ("Curing potatoes", "Right after digging, 10-14 days, before the cellar", ["Right after digging, 10-14 days, before the cellar", "Not needed, just wash and store", "Next spring"]),
  ("Planting garlic", "Mid-October, soil below 60°F", ["June, in warm soil", "Mid-October, soil below 60°F", "In the cellar"]),
  ("Bringing in squash and onions", "Before the hard freeze", ["Before the hard freeze", "After the first snow", "Whenever"]),
  ("Laying the winter fire", "Before the cold comes, from Late Summer on", ["Before the cold comes, from Late Summer on", "On the coldest night, in the dark", "Never; it's bad luck"]),
]
def cal_chain(i):
    if i == len(Q):
        return [R("The last card goes up. You step back. The whole year is on the wall, every season leaning on the one before it. {Friend} lets out a long breath. \"So that's how it fits.\"", sset("calendarDone"), skill("calendar"), meter(spirit=2))]
    task, right, opts = Q[i]
    return [R("", CH(f"Card {i + 1} of {len(Q)}: \"{task}\". Where does it go?", *[O(o, *(cal_chain(i + 1) if o == right else [R(f"{{Friend}} shakes their head. \"Think about it. What happens if we do it then?\" The card comes back down. Start the chart again.", clock(0.25))]), ) for o in opts]))]
calendar = {
  "id": "calendar", "name": "The Calendar Room",
  "first": "A small room with one enormous wall: a chart of the whole year, painted in six bands from Late Spring to First Frost. A stack of blank cards and a pot of pins on the sill. The old keeper's last note: \"When you can put the whole year on this wall, you won't need my notes anymore.\"",
  "desc": [R("The great wall chart of the year.")],
  "art": cal_art + cal_dyn,
  "hotspots": [
    hs("chart", "The Year Chart", [160, 120, 1216, 560], {
      "look": [R("Your year, pinned up card by card. You can read the whole thing at a glance now.", i=F("calendarDone")), R("Six painted bands: Late Spring, Early Summer, High Summer, Late Summer, Early Fall, First Frost. Empty. Waiting for you to fill it with the year's work, in order.")],
      "make": [R("It's complete. You're the Keeper of the Calendar now.", i=F("calendarDone")), R("Read the year well before you pin it up. (The chart is best tried once you've learned some of the year's skills.)", i={"not": {"skill": ["compost_turn", "seed_sequence"]}})] + cal_chain(0),
      "use": R("Use Make on the chart to start pinning up the year.")}),
    hs("cards", "Cards and Pins", [600, 760, 340, 100], {"look": "Blank cards and a pot of pins.", "take": "They stay with the chart. Use Make on the chart."}),
  ],
  "exits": [{"to": "kitchen", "label": "Back to the kitchen"}],
  "friend": [R("\"Every job has its season. Get one wrong and the next one fails.\""), R("\"Start early with the slow things: seeds, cures, compost. Late with the cold things: garlic, the winter fire.\"")]}

for name, room in [('orchard', orchard), ('hills', hills), ('butchery', butchery), ('craft', craft), ('build', build), ('fire', fire), ('range', rng), ('calendar', calendar)]:
    dump(f'rooms/{name}.json', room)
print('rooms_c ok')
