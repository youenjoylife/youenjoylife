from lib import *

# ===================== GOAT BARN =====================
barn_art = interior('#b88a5a', '#7a5a38', '#5a3a22') + [
  {"rect": [0, 0, 1536, 300], "fill": "#8a5a3a", "r": 0}, {"rect": [0, 280, 1536, 26], "fill": "#5a3a22", "r": 0},
  {"brush": "planks", "area": [0, 0, 1536, 300], "dir": "v", "w": 60, "color": "#8a5a3a"}, {"brush": "hay", "area": [40, 120, 300, 160]}, {"brush": "hay", "area": [60, 80, 260, 50], "color": "#e0c070"},
  {"rect": [980, 380, 520, 380], "fill": "#3a2a1c"}, {"rect": [1000, 400, 480, 340], "fill": "#cfd8c0"},
  {"rect": [480, 520, 200, 26], "fill": "#6a4a30"}, {"rect": [480, 560, 26, 200], "fill": "#6a4a30"}, {"rect": [654, 560, 26, 200], "fill": "#6a4a30"}, {"rect": [560, 400, 16, 160], "fill": "#5a3a22"}, {"rect": [600, 400, 16, 160], "fill": "#5a3a22"},
  {"rect": [760, 420, 180, 150], "fill": "#c8a060"}, {"poly": "750,424 850,370 950,424", "fill": "#7a3a2a"}, {"rect": [820, 480, 50, 60], "fill": "#3a2a1a"},
  {"rect": [60, 560, 160, 200], "fill": "#7a5030"}, {"ellipse": [140, 560, 80, 20], "fill": "#d8a83a"},
] + goat(300, 640, '#efe6d8', .9) + goat(1150, 640, '#c8a880', .8) + hen(800, 640) + hen(900, 660, '#e8e0d0')
barn_dyn = [{"if": F("barnGateOpen"), "rect": [1000, 400, 480, 340], "fill": "#e8e0c0"}, {"if": NF("barnGateOpen"), "group": [{"rect": [1000, 420 + k * 70, 480, 20], "fill": "#6a4a30"} for k in range(5)]},
            {"if": NF("bucklingTaken"), "group": goat(1300, 700, '#d8c0a0', .45)}]
barn = {
  "id": "barn", "name": "Goat Barn and Milking Stand",
  "first": "The barn smells of hay, goat and the sweet dust of old wood. Two does look up from the manger: Juniper, white and dignified, and Bramble, tan and suspicious. A wooden milking stand with a stanchion to hold a goat's head while she eats. The hens' coop in one corner. A corn crib. A ladder to the hay loft. And the big gate out to the pasture.",
  "desc": [R("Juniper and Bramble, the milking stand, the coop, the corn crib, the loft ladder, and the gate to the pasture.")],
  "art": barn_art + barn_dyn,
  "hotspots": [
    hs("goats", "Juniper and Bramble", [180, 520, 340, 260], {
      "look": "Two does in milk: Juniper, white and dignified, and Bramble, tan and suspicious. Their udders are full. They expect to be milked morning and evening, and they will tell you about it if you're late.",
      "speak": [R("Juniper leans into your scratching. Bramble nibbles your sleeve. You'll take it as affection.", meter(spirit=1), i=NF("goatHello")), R("They talk back. Goats always talk back.")],
      "take": "You'd need two slots and a lot of patience. Goats go where goats decide."}),
    hs("stanchion", "Milking Stand", [470, 390, 230, 380], {
      "look": "A raised wooden stand with a stanchion: a slotted headpiece that closes gently around a goat's neck while she eats from a little feed tray. Milking goes best with one person holding the stanchion and the goat, the other milking.",
      "make": [R("Milking goes best with two: one to hold the stanchion, one to milk.", i=NOFR),
               R("You need the milk pail. It hangs on its hook by the stand.", i=NH("pail")),
               R("The does were just milked. Morning and evening, not every hour.", i=NEL("milkedAt", 0.5)),
               R("", CH("Juniper hops up onto the stand for her grain. {Friend} closes the stanchion. How do you milk?",
                   O("Brush her flank, wash and dry the udder, strip the first squirts away, then milk into a scrubbed pail. Strain it through cloth, and get it cold fast.", R("Clean hands, clean udder, clean pail. The milk rings into the bucket, then froths. Bramble next. You strain it through cloth. Now it needs to cool down quickly.", swap("pail", "milk"), mark("milkedAt"), unset("dirtyMilk"), clock(0.5), skill("milking"), meter(spirit=1))),
                   O("No time to fuss. Just milk her as she is.", R("You skip the washing and milk straight in, bits of hay and goat hair drifting into the pail. It's milk. Mostly.", swap("pail", "milk"), mark("milkedAt"), sset("dirtyMilk"), clock(0.5))),
                   O("Not right now.", R("Juniper complains. Loudly."))))],
      "use": [R("Use Make on the milking stand to milk.", w="pail")]}),
    hs("pailhook", "Milk Pail", [700, 300, 80, 90], {
      "look": "A scrubbed stainless milk pail on a hook by the stand.",
      "take": [R("You have it.", i=H("pail")), R("You take the milk pail.", give("pail"))]}, i=NH("pail"), art=[{"rect": [710, 310, 60, 70], "fill": "#c8ccd0", "r": 10}]),
    hs("coop", "Hen Coop", [740, 360, 220, 220], {
      "look": "The coop: nest boxes, a roost bar, six hens of strong opinions. Eggs in the straw.",
      "open": "You open the little door. The hens file out like a committee leaving a long meeting.",
      "take": [R("You've got a basket of eggs already.", i=H("eggs")), R("The hens are between clutches. Give them a week.", i=NEL("eggsAt", 4)),
               R("You gather a basket of eggs, dusty and still faintly warm. Unwashed.", give("eggs"), mark("eggsAt"))]}),
    hs("crib", "Corn Crib", [50, 530, 190, 240], {
      "look": "A slatted crib of dried flint corn from last year, hard as river stones. Nixtamal corn.",
      "take": [R("You've got corn.", i=H("corn")), R("You twist off a few dry ears.", give("corn"))]}),
    hs("loft", "Hay Loft", [30, 60, 330, 220], {
      "look": "The hay loft, stacked with the goats' winter hay. Behind the bales, the corner of a wooden chest.",
      "open": [R("The chest is empty now.", i=F("gotSeparator")), R("You climb up and pry open the chest. Inside, wrapped in an old blanket: a hand-cranked cream separator. The book says to use one if you find one. You found one. You carry it to the dairy.", sset("gotSeparator"), skill("cream"))],
      "take": [R("You'd break your back carrying hay you don't need yet.")]}),
    hs("bedding", "Barn Bedding", [500, 780, 500, 160], {
      "look": "Soiled straw bedding and manure. Compost gold, after it's been through a hot pile.",
      "use": [R("You fork a bucketful of manure and bedding.", swap("bucket", "manure_bucket"), w="bucket"), R("You'll want a bucket.", w="*")]}),
    hs("gate", "Gate to Pasture", [990, 380, 500, 380], {
      "look": [R("Open. The goats have wandered out to the pasture.", i=F("barnGateOpen")), R("The big gate out to the pasture. Beyond it, past a sagging fence, is the garden.")],
      "open": [R("It's already open.", i=F("barnGateOpen")), R("You swing the gate open. Juniper and Bramble trot out to browse the pasture.", sset("barnGateOpen", "goatsOut"))],
      "close": [R("You latch the gate. The goats are out on pasture, and the gate is shut behind them.", unset("barnGateOpen"), skill("goats"), i=F("barnGateOpen")), R("It's already closed.")]}),
    hs("buckling", "Young Buckling", [1200, 640, 200, 130], {
      "look": "The young buckling, born to Bramble this spring, raised for the table. On a homestead, nothing is pretend.",
      "take": [R("This is a two-person job, done with care.", i=NOFR), R("Not yet. Let him grow through the summer.", i=BEF("High Summer")),
               R("", CH("Is it time?", O("Yes. Quietly, gratefully, the two of you.", R("You do it the way it should be done: calm, quick, grateful, with {friend} beside you. You carry him to the butchery shed. You'll use all of him, including the fourth stomach, for rennet.", sset("bucklingTaken", "carcassBuckling"), clock(0.5), meter(spirit=-1))), O("Not today.", R("He goes back to butting the fence post."))))]},
      i=NF("bucklingTaken")),
  ],
  "onLeave": [R(None, die("goats_in_garden"), i=F("barnGateOpen"))],
  "exits": [{"to": "land", "label": "Back to the land"}, {"to": "dairy", "label": "The dairy room"}, {"to": "butchery", "label": "The butchery shed"}],
  "friend": [
    R("\"I'll hold the stanchion, you milk. Morning and evening, every day. They're counting on us.\""),
    R("\"Clean udder, clean pail, cold milk, fast. That's the whole secret.\""),
    R("\"Whatever we do, we close that pasture gate behind us. Every time.\""),
    R("\"Eggs for winter go in the crock unwashed. That bloom on the shell is what seals it.\""),
  ]}

# ===================== DAIRY ROOM =====================
dairy_art = interior('#e0dcc8', '#9a8a70', '#6a5a48') + window(1180, 120, 240, 180) + [
  {"rect": [80, 460, 420, 300], "fill": "#8a9aa0"}, {"rect": [100, 480, 380, 120], "fill": "#6a8aa0"}, {"rect": [80, 430, 420, 40], "fill": "#6a7a80"},
  {"rect": [620, 420, 120, 340], "fill": "#8a6a48", "r": 30}, {"rect": [665, 340, 30, 90], "fill": "#6a4a30"},
  {"rect": [860, 520, 280, 240], "fill": "#7a5a3a"}, {"rect": [900, 420, 200, 100], "fill": "#9a7a5a"}, {"rect": [990, 330, 20, 100], "fill": "#5a3a22"},
] + crock(1300, 620, 1.0) + crock(1430, 640, .8) + shelf(560, 160, 560, 2)
dairy = {
  "id": "dairy", "name": "Dairy Room",
  "first": "A cool stone room on the north side of the barn. A spring-fed stone cooler where cold water runs through a trough all year. A wooden butter churn. A cheese press with a screw and a weighted lever. Crocks along the wall. It smells of whey and wet stone.",
  "desc": [R("The cooler, the churn, the cheese press and the crocks.")],
  "art": dairy_art + [{"if": F("gotSeparator"), "group": [{"rect": [1180, 380, 120, 70], "fill": "#b8b8b0"}, {"circle": [1240, 360, 40], "fill": "#c8c8c0"}]}],
  "hotspots": [
    hs("cooler", "Stone Cooler", [70, 420, 440, 340], {
      "look": [R("Your milk sits in the cold running water. Goat cream rises slowly, in a thin layer, because the fat globules are small. It needs 48 to 72 hours.", i=ALL(F("milkChilling"), NEL("chillStart", 1))),
               R("The milk has been chilling for two or three days. A thin, pale layer of cream has risen. Ready to skim.", i=ALL(F("milkChilling"), EL("chillStart", 1))),
               R("A stone trough with spring water running through it, cold as January. Milk goes in here the moment it's strained.")],
      "use": [R("You set the pail in the cold water... and lean down to sniff. The milk smells of the barn. Bits of hay, a sourness. Bad hygiene at milking has spoiled it. Into the compost pail it goes.", swap("milk", "pail"), unset("dirtyMilk"), meter(spirit=-1), skill("milking"), w="milk", i=F("dirtyMilk")),
              R("You set it in the cold water... too late. It's been sitting warm too long, and it's turned. Milk has to be cooled right after milking.", swap("milk", "pail"), meter(spirit=-1), skill("milking"), w="milk", i=EL("milkedAt", 1)),
              R("You've already got milk chilling. Skim that first.", w="milk", i=F("milkChilling")),
              R("You pour the strained milk into a deep crock and set it in the cold running water. It's chilled within the hour.", swap("milk", "pail"), sset("milkChilling"), mark("chillStart"), skill("milking"), w="milk"),
              R("Back into the cold it goes.", take("cold_milk"), sset("milkChilling"), mark("chillStart"), w="cold_milk", i=NF("milkChilling"))],
      "take": [R("", CH("The milk is chilled and the cream has risen. What do you want?",
                   O("Skim off the cream, and keep the skimmed milk too.", R("You skim the thin layer of cream with a flat ladle into its own crock. Patience was the whole trick.", unset("milkChilling"), give("cream"), give("cold_milk"), skill("cream"))),
                   O("Take the whole milk as it is, for cheese or yogurt.", R("You lift out the cold milk.", unset("milkChilling"), give("cold_milk")))), i=ALL(F("milkChilling"), EL("chillStart", 1))),
               R("You could take it, but the cream hasn't had time to rise. 48 to 72 hours, chilled. Unless you find a cream separator.", i=ALL(F("milkChilling"), NF("gotSeparator"))),
               R("You run the cold milk through the hand-cranked separator. Cream spins out one spout, skimmed milk the other. No waiting.", unset("milkChilling"), give("cream"), give("cold_milk"), skill("cream"), i=ALL(F("milkChilling"), F("gotSeparator"))),
               R("There's nothing chilling.")]}),
    hs("churn", "Butter Churn", [600, 330, 160, 430], {
      "look": "A tall wooden dasher churn. Up, down, up, down, until the cream breaks.",
      "use": [R("You pour in the cream and work the dasher. Up, down, a long time, with {friend} trading off. Then the sound changes: a slosh, a thump. The butter has broken from the buttermilk. You wash it in cold water and press it.", take("cream"), give("butter"), clock(0.5), skill("butter"), meter(spirit=1), w="cream"),
              R("", CH("Cultured butter: you'll churn the yogurt with water. What temperature water?",
                  O("Cold, around 60°F.", R("You add cold water, around 60°F, and churn. The cultured butter gathers in tangy golden clumps. You wash and press it.", take("yogurt"), give("butter"), clock(0.5), skill("butter"), meter(spirit=1))),
                  O("Warm, to speed it up.", R("The butterfat goes soft and greasy and won't gather. You've made warm, sad yogurt soup. Next time: cold water, around 60°F.", take("yogurt"), meter(spirit=-1))),
                  O("Ice-cold, straight from the spring.", R("Too cold. It churns and churns and never quite comes together. Around 60°F is the sweet spot.", clock(0.5)))), w="yogurt"),
              R("Cream goes in a churn. Milk needs to give up its cream first, in the cooler.", w="cold_milk")]}),
    hs("press", "Cheese Press", [850, 320, 300, 440], {
      "look": "A cheese press: a mold, a follower board, a long lever with a stone weight. Rennet turns milk to curd; the press turns curd to cheese.",
      "make": [R("You need chilled milk and rennet.", i=NOT(H("cold_milk", "rennet"))),
               R("", CH("Milk and rennet. How do you make the cheese?",
                  O("Warm the milk gently, stir in the rennet, let it set firm. Cut the curd, drain the whey, salt, pack it into the mold, and press it with the weighted lever.", R("You and {friend} warm the milk, stir in the rennet, and wait. The milk sets like custard. You cut the curd, drain the whey, salt it, mold it, and press. By morning: a pale wheel. It will age in the cellar into a wild cheese for winter.", take("cold_milk"), give("cheese"), clock(1), skill("cheese", "rennet"), meter(spirit=1))),
                  O("Boil the milk hard first, then add rennet.", R("Boiled, the milk won't set properly. You get a soft, crumbly mess that won't hold a shape. Gentle warmth, not a boil.", take("cold_milk")))))],
      "use": [R("Use Make on the press when you have chilled milk and rennet.", w="*")]}),
    hs("crocks", "Crocks", [1230, 560, 280, 200], {
      "look": "Stoneware crocks, washed and waiting. One for eggs, one for kraut, one for butter.",
      "take": [R("You have a crock already.", i=H("crock")), R("You heft a stoneware crock. It's heavy.", give("crock"))]}),
  ],
  "exits": [{"to": "barn", "label": "Back to the barn"}],
  "friend": [
    R("\"Goat cream takes its time. Small fat globules. 48 to 72 hours in the cold, then skim.\""),
    R("\"If you ever find a cream separator, it saves days. I'd check the hay loft.\"", i=NF("gotSeparator")),
    R("\"Butter from cream, or culture the milk into yogurt and churn it with water around 60 degrees.\""),
    R("\"Cheese needs rennet. Old way is the fourth stomach of a young ruminant.\""),
  ]}

# ===================== ROOT CELLAR & PANTRY =====================
cellar_art = interior('#6a5a48', '#4a3a2c', '#3a2a1c') + [
  {"path": "M0 0 Q768 -120 1536 0 L1536 120 Q768 20 0 120 Z", "fill": "#5a4a38"},
  {"rect": [60, 540, 300, 220], "fill": "#6a4a30"}, {"rect": [80, 560, 260, 60], "fill": "#3a2a1c"},
  {"rect": [400, 200, 360, 14], "fill": "#7a5a3a"}, {"rect": [400, 330, 360, 14], "fill": "#7a5a3a"}, {"rect": [400, 460, 360, 14], "fill": "#7a5a3a"},
  {"rect": [820, 160, 12, 300], "fill": "#5a3d28"}, {"rect": [820, 160, 300, 12], "fill": "#5a3d28"},
  {"rect": [1200, 200, 300, 14], "fill": "#7a5a3a"}, {"rect": [1200, 340, 300, 14], "fill": "#7a5a3a"},
] + crock(560, 620, 1.0) + crock(740, 640, 1.0) + crock(1300, 640, 1.1, '#9aa8b0') + crock(1440, 660, .9, '#9aa8b0')
def stocked(flag, shapes): return {"if": F(flag), "group": shapes}
cellar_dyn = [
  stocked("st_potatoes", [{"ellipse": [130 + k * 50, 580, 26, 18], "fill": "#b89060"} for k in range(5)]),
  stocked("st_onions", [{"ellipse": [860 + k * 50, 230, 20, 22], "fill": "#c8903a"} for k in range(5)]),
  stocked("st_squash", [{"ellipse": [460 + k * 90, 180, 40, 26], "fill": "#d08a3a"} for k in range(3)]),
  stocked("st_cheese", [{"ellipse": [470, 310, 60, 22], "fill": "#e8d8a0"}, {"ellipse": [600, 312, 50, 20], "fill": "#e0cc90"}]),
  stocked("st_apples", [{"circle": [1240 + k * 40, 186, 16], "fill": "#a8402a"} for k in range(6)]),
  stocked("st_berries", [{"rect": [1250 + k * 60, 280, 40, 58], "fill": "#4a2a4a", "opacity": .9, "r": 8} for k in range(3)]),
  stocked("st_meat", [{"rect": [880, 180, 50, 120], "fill": "#7a2a2a", "r": 18}]),
  stocked("st_charc", [{"rect": [960, 180, 40, 110], "fill": "#9a4a3a", "r": 14}, {"rect": [1020, 180, 40, 100], "fill": "#8a3a2a", "r": 14}]),
  stocked("st_butter", [{"rect": [640, 440, 60, 20], "fill": "#f4e8a8"}]),
  stocked("st_sauce", [{"rect": [420 + k * 50, 400, 36, 54], "fill": "#c8402a", "opacity": .9, "r": 6} for k in range(4)]),
]
def store(item, flag, food, text, extra=()):
    return R(text, take(item), sset(flag), meter(food=food), *extra, w=item)
cellar = {
  "id": "cellar", "name": "Root Cellar and Pantry",
  "first": "Down six stone steps into the hillside. The air drops ten degrees and smells of earth and apples. Bins along one wall. Shelves for squash and jars. Hooks in the beams. Crocks on the floor. Most of it is empty. That's what the summer is for.",
  "desc": [R("Bins, shelves, hooks and crocks. Every full space is a winter day you won't go hungry.")],
  "art": cellar_art + cellar_dyn,
  "hotspots": [
    hs("bins", "Potato Bins", [50, 520, 320, 250], {
      "look": [R("Cured potatoes, dark and dormant in their bins.", i=F("st_potatoes")), R("Slatted wooden bins, dark and cool. For potatoes, cured first.")],
      "use": [store("cured_potatoes", "st_potatoes", 2, "You lay the cured potatoes into the bins, in the dark and cool. They'll keep the winter."),
              R("You pour the fresh-dug potatoes straight into the bins.", take("potatoes"), die("potato_mush"), w="potatoes")]}),
    hs("shelves", "Shelves", [390, 170, 380, 310], {
      "look": "Plank shelves for winter squash, jars, cheese and butter.",
      "use": [store("squash", "st_squash", 2, "You set the winter squash along the top shelf, not touching. They'll keep for months."),
              store("cheese", "st_cheese", 2, "You set the cheese wheel on its board to age. In the cool and the damp it'll grow a rind and a deep flavor: wild cheese for winter."),
              store("butter", "st_butter", 1, "You pack the butter into a small crock, salt the top, and shelve it. Cultured butter keeps longer than you'd think."),
              store("tomatoes", "st_sauce", 1, "You line up jars of the tomato sauce you put by.") ]}),
    hs("hooks", "Beam Hooks", [810, 150, 330, 320], {
      "look": "Iron hooks in the beams: for onion braids, cured meat, herbs.",
      "use": [store("cured_onions", "st_onions", 1, "You hang the onion braids from the hooks. Cured and dry, they'll keep."),
              R("They're still green-necked and damp. Onions need drying and curing before storage, or they'll rot.", w="onions"),
              store("meat", "st_meat", 2, "You hang the wrapped venison in the coldest corner."),
              store("charcuterie", "st_charc", 2, "You hang the cured haunch from a beam hook. Weeks of salt and patience, hard and fragrant.")]}),
    hs("eggcrock", "Egg Crock", [480, 560, 160, 180], {
      "look": [R("Eggs resting under the cloudy lime water. They'll keep for many months.", i=F("st_eggs")), R("An empty crock for water-glassing eggs.")],
      "use": [R("You start to settle the washed eggs into the crock... and stop. Washing took off the bloom that seals the shell. Unwashed eggs only. These are for eating now.", swap("washed_eggs", "eggs"), sset("eggsEatNow"), skill("eggs"), w="washed_eggs"),
              R("You need pickling lime.", w="eggs", i=NH("lime")),
              R("", CH("Water-glassing: how much pickling lime?",
                  O("About 1 oz of pickling lime per quart of water.", R("You stir the lime into the water at about 1 oz per quart, settle the unwashed eggs in, pointy end down, and cover the crock. They'll keep for months.", take("eggs"), sset("st_eggs"), meter(food=1), skill("eggs"))),
                  O("A whole tin into a little water: stronger is safer.", R("A sludgy paste. That's not water glass, that's plaster. About 1 oz per quart of water."))), w="eggs", i=NF("st_eggs")),
              R("The crock's full. Eat these fresh.", w="eggs")]}),
    hs("krautcrock", "Kraut Crock", [660, 580, 160, 170], {
      "look": [R("Bubbling quietly under its weight. Sour, alive, good all winter.", i=F("st_kraut")), R("A crock waiting for cabbage.")],
      "use": [R("You need salt.", w="cabbage", i=NH("salt")),
              R("", CH("How do you make the kraut?",
                  O("Shred the cabbage, salt it, pound and pack it down until its own brine rises over the top, then weight it under the brine.", R("You shred, salt, and pound until the cabbage weeps its own brine. Packed and weighted under the liquid, it'll ferment into kraut: one of the long-lasting winter stores.", take("cabbage"), sset("st_kraut"), meter(food=1), skill("kraut"), clock(0.5))),
                  O("Pack it loose and dry, with the lid tight.", R("Above the brine, it molds. Vegetables have to stay under the brine."))), w="cabbage")]}),
    hs("limeshelf", "Pantry Shelf", [1190, 170, 330, 200], {
      "look": "Pantry goods: a tin of pickling lime, a sack of salt, flour, and space for apples and dried fruit.",
      "take": [R("", CH("Take what from the pantry shelf?", O("Pickling lime", R("You take the tin of pickling lime.", give("lime"))), O("Salt", R("You take a sack of salt.", give("salt"))), O("Flour", R("You scoop a sack of flour.", give("flour"))), O("Nothing for now.", R("You leave the shelf be."))))],
      "use": [store("apples", "st_apples", 1, "You set the apples on the shelf, one layer deep, not touching, away from the potato bins. Keepers.", (skill("orchard"),)),
              store("dried_berries", "st_berries", 1, "You jar the dried berries and shelve them. Summer, saved.")]}),
    hs("watercrocks", "Water Crocks", [1220, 570, 300, 200], {
      "look": [R("Full and covered. Clean water, kept cool.", i=F("st_water2")), R("Two big crocks for drinking water, covered against dust.")],
      "use": [R("Garden water from the pond or the barrel isn't drinking water. Fill these from a clean spring.", w="water_bucket"),
              R("You fill the second crock and cover it.", swap("spring_water", "bucket"), sset("st_water2"), meter(water=1), skill("water_store"), w="spring_water", i=F("st_water1")),
              R("You fill the first crock with clean spring water and cover it.", swap("spring_water", "bucket"), sset("st_water1"), meter(water=1), skill("water_store"), w="spring_water", i=NF("st_water2"))]}),
  ],
  "exits": [{"to": "kitchen", "label": "Up to the kitchen"}],
  "friend": [
    R("\"Cool, dark, a little damp. A cellar wants to stay that way.\""),
    R("\"Apples away from the potatoes. They gas each other.\""),
    R("\"Eggs in lime water, about an ounce a quart. Unwashed only.\""),
    R("\"Every full bin is a winter day we don't have to worry about.\""),
  ]}

# ===================== KITCHEN =====================
kitchen_art = interior('#d8b888', '#7a5a3a', '#5a3d28') + window(620, 120, 260, 200) + [
  {"rect": [120, 420, 300, 340], "fill": "#2a2a2e"}, {"rect": [140, 440, 260, 120], "fill": "#3a3a40"}, {"rect": [240, 120, 50, 300], "fill": "#3a3a3e"}, {"rect": [150, 600, 110, 120], "fill": "#1a1a1c"},
  {"rect": [560, 560, 460, 30], "fill": "#8a6040"}, {"rect": [580, 590, 24, 170], "fill": "#6a4a30"}, {"rect": [976, 590, 24, 170], "fill": "#6a4a30"},
  {"rect": [1080, 160, 380, 14], "fill": "#6a4a30"}, {"rect": [1080, 290, 380, 14], "fill": "#6a4a30"},
  {"rect": [1360, 420, 140, 340], "fill": "#4a3020"}, {"rect": [1374, 436, 112, 310], "fill": "#6a4a30"},
  {"path": "M900 360 q20 -60 50 -80 l10 10 q-30 20 -50 80 Z", "fill": "#8a4a2a"}, {"rect": [880, 360, 60, 100], "fill": "#8a4a2a", "r": 20},
] + crock(1150, 230, .55, '#e8dcc0') + crock(1300, 240, .5, '#d8c8a0')
kitchen_dyn = [{"if": F("stoveLit"), "group": [{"rect": [170, 620, 70, 80], "fill": "#e8823a", "opacity": .9}, {"rect": [190, 640, 40, 50], "fill": "#f4c45a"}]},
               {"if": F("winterFireLaid"), "group": [{"rect": [160, 690, 100, 16], "fill": "#a8784a"}, {"rect": [170, 676, 80, 14], "fill": "#c8a060"}]}]
kitchen = {
  "id": "kitchen", "name": "The Kitchen",
  "first": "The heart of the cob house: thick earth walls, a deep window, a black wood cookstove with a warming shelf. A crock of sourdough starter on the shelf. A long table, scarred and oiled. A fiddle on a peg. Through the back door, the cob oven squats in the yard. A trapdoor leads down to the root cellar, and a narrow door to the calendar room.",
  "desc": [R("Cookstove, starter, table, fiddle, the cob oven out back, the cellar trapdoor and the calendar room.")],
  "art": kitchen_art + kitchen_dyn,
  "hotspots": [
    hs("stove", "Wood Cookstove", [110, 100, 330, 670], {
      "look": [R("Lit and ticking, the firebox glowing. You can cook on it now.", i=F("stoveLit")), R("A black cast-iron cookstove, cold. A firebox, an oven, a warming shelf, an ash drawer.")],
      "use": [R("You load the green rounds into the firebox and coax them with your embers.", take("wet_wood"), die("wet_wood"), w="wet_wood"),
              R("The firebox needs dry wood to catch from those embers.", w="ember_pot", i=NH("dry_wood")),
              R("You tip the embers into the firebox, feed them dry kindling and split wood, and open the damper. Within minutes the stove ticks and roars. You can cook.", take("ember_pot"), take("dry_wood"), sset("stoveLit"), give("ash"), w="ember_pot", i=NF("stoveLit")),
              R("It's already lit.", w="ember_pot"),
              R("Needs fire first: carry embers from the fire circle.", w="*", i=NF("stoveLit")),
              R("You simmer the corn in the lye water, stirring, until the hulls loosen and slip. Then you rinse it well. Nixtamal.", take("corn", "lye_water"), give("nixtamal"), clock(0.5), skill("nixtamal"), w="corn", i=H("lye_water")),
              R("Corn for nixtamal needs lye water first. Make it in the lye crock from wood ash and water.", w="corn"),
              R("You steep the dried herbs in a pot on the stove.", take("dried_herbs"), give("tea"), w="dried_herbs"),
              R("You set the jar of cold milk on the warming shelf with a spoon of the last batch's yogurt stirred in. By morning it's thick and tangy.", swap("cold_milk", "yogurt"), clock(0.5), w="cold_milk"),
              R("{Friend} cracks a few eggs into the skillet. Breakfast at the long table, with the door open to the morning.", take("eggs"), meter(spirit=1), w="eggs")],
      "make": [R("Lay the winter fire once the nights turn, from Late Summer on.", i=BEF("Late Summer")),
               R("It's laid: tinder bundle, kindling, dry wood, ready for a match, or an ember, on the first cold night.", i=F("winterFireLaid")),
               R("To lay the winter fire you need a tinder bundle, kindling and dry wood.", i=NOT(H("tinder_bundle", "kindling", "dry_wood"))),
               R("You clear the ash and lay the winter fire: tinder bundle at the bottom, kindling crossed over it, dry split wood above, the damper set. A fire you could light in the dark with cold hands.", take("tinder_bundle", "kindling", "dry_wood"), sset("winterFireLaid"), meter(warmth=1), skill("winter_fire"), meter(spirit=1))]}),
    hs("ashdrawer", "Ash Drawer", [150, 690, 150, 70], {
      "look": "The stove's ash drawer: clean white hardwood ash.",
      "take": [R("You have ash.", i=H("ash")), R("It's cold and empty. Light the stove first, or bring ash from the fire circle.", i=NF("stoveLit")), R("You scoop out a bucket of clean wood ash.", give("ash"))]}),
    hs("starter", "Sourdough Starter", [1100, 160, 140, 120], {
      "look": [R("Bubbly and domed, smelling of yogurt and green apples. Fed and active.", i=F("starterFed")), R("The old keeper's sourdough starter, in a crock with a cloth over it. Flat and hungry. Feed it, and it feeds you.")],
      "use": [R("You stir in fresh flour and water. By afternoon it's bubbling and doubled.", sset("starterFed"), mark("fedAt"), skill("sourdough"), w="flour")],
      "take": [R("You take the starter crock.", give("starter"), i=NH("starter")), R("You have it.")]}),
    hs("flourbin", "Flour Bin", [1080, 300, 380, 110], {
      "look": "A tin-lined bin of flour, about a winter's worth if you're careful.",
      "take": [R("You have flour.", i=H("flour")), R("You scoop out a sack of flour.", give("flour"))]}),
    hs("table", "Long Table", [560, 540, 460, 220], {
      "look": "A long table scarred by years of bread, cheese and conversation.",
      "make": [R("To mix dough you need the starter and flour.", i=NOT(H("flour"))),
               R("The starter's flat. Feed it first and give it time to bubble up.", i=NOT(ALL(F("starterFed"), EL("fedAt", 0.5)))),
               R("You and {friend} mix the bubbly starter with flour, water and salt, fold it every half hour, shape it and leave it to rise slow. Tomorrow: the cob oven.", take("flour"), give("dough"), unset("starterFed"), clock(0.5), meter(spirit=1), skill("sourdough"))],
      "use": [R("You and {friend} pat out tortillas from the fresh masa and cook them on the stovetop. Warm, soft, smelling of corn. Some for now, the rest dried for the pantry.", take("masa"), meter(food=1, spirit=1), w="masa")]}),
    hs("grinder", "Hand Mill", [860, 340, 120, 140], {
      "look": "A cast-iron hand mill clamped to the table edge.",
      "use": [R("You crank the nixtamal through the mill into soft, fragrant masa.", swap("nixtamal", "masa"), clock(0.25), w="nixtamal")]}),
    hs("lyecrock", "Lye Crock", [980, 640, 120, 120], {
      "look": "A crock for making lye water from wood ash.",
      "use": [R("You need water too.", w="ash", i=NH("water_bucket")),
              R("", CH("You stir the ash into water and let it settle overnight. Now what?",
                  O("Gently pour off the clear water and leave the settled ash behind.", R("You tilt the crock slowly, away from your face, and pour off the clear lye water. The ash stays behind. Careful: it's caustic.", take("ash"), swap("water_bucket", "bucket"), give("lye_water"), skill("nixtamal"), clock(0.5))),
                  O("Stir it all back up and pour the whole lot in with the corn.", R("Gritty, gray corn that tastes like a fireplace. Pour off the clear water and leave the ash behind.", take("ash"), swap("water_bucket", "bucket"), meter(spirit=-1))),
                  O("Lift the crock up close to your face to see if it's clear.", R(None, die("lye_eyes")))), w="ash")]},
      art=crock(1040, 650, .7, '#a89878')),
    hs("fiddlepeg", "Fiddle on the Peg", [850, 260, 120, 220], {
      "look": "The old keeper's fiddle, hanging on a peg by the window. One string slightly out, as is tradition.",
      "use": [R("You've played already. Your fingers are sore and happy.", i=NEL("fiddleAt", 5)),
              R("You take down the fiddle and saw out the three tunes you half-know. {Friend} keeps time on the table with a spoon. The goats complain from the barn. It's the best night in weeks.", mark("fiddleAt"), meter(spirit=2), clock(0.25))],
      "take": "It lives on that peg. Play it here."}),
    hs("oven", "Cob Oven (out back)", [1350, 400, 160, 370], {
      "look": [R("The cob oven is fired and hot. Time to test it.", i=F("ovenHot")), R("Out the back door: a domed cob oven, built from the land itself. Fire it with dry wood until the dome is hot through.")],
      "use": [R("Firing the oven takes embers and a lot of dry wood.", w="ember_pot", i=NH("dry_wood")),
              R("You build a fire in the oven's mouth and feed it dry wood for hours until the dome glows. Then you rake out the coals and swab the floor.", take("ember_pot", "dry_wood"), sset("ovenHot"), clock(0.5), w="ember_pot"),
              R("Fire the oven first: embers from the fire circle, and plenty of dry wood.", w="dough", i=NF("ovenHot")),
              R("", CH("Before the loaf goes in, you test the heat: your hand held 6 inches from the oven floor. How long can you hold it?",
                  O("About a second. It's fierce.", R("Too hot. The crust blackens before the middle sets. You eat the inside with {friend}, laughing, crusts to the hens.", take("dough"), unset("ovenHot"), skill("sourdough"))),
                  O("Three or four seconds.", R("Just right. In goes the loaf. The kitchen yard fills with the smell of bread. Out comes a crackling, chestnut-brown loaf that sings as it cools.", take("dough"), give("bread"), unset("ovenHot"), skill("sourdough"), meter(spirit=1))),
                  O("Ten seconds, comfortably.", R("Too cool. The loaf bakes pale and dense, with no crust to speak of. Still bread. Barely.", take("dough"), unset("ovenHot"), skill("sourdough")))), w="dough")]}),
  ],
  "exits": [{"to": "land", "label": "Out to the land"}, {"to": "cellar", "label": "Down to the root cellar"}, {"to": "herbs", "label": "The herb and medicine cabinet"}, {"to": "craft", "label": "The craft room"}, {"to": "calendar", "label": "The calendar room"}],
  "friend": [
    R("\"Feed the starter, and it feeds you. Give it a few hours to wake up after feeding.\""),
    R("\"Oven's ready when you can hold your hand six inches off the floor for three or four seconds. Count it out loud. I always do.\""),
    R("\"Only dry wood goes in that cookstove. Green wood is all smoke.\""),
    R("\"Nixtamal: ash and water, let it settle, pour off just the clear. Leave the ash behind.\""),
    R("\"Play something?\" {Friend} nods at the fiddle.", i=EL("fiddleAt", 5)),
  ]}

# ===================== HERB & MEDICINE CABINET =====================
herbs_art = interior('#c8b898', '#7a6048', '#5a3d28') + window(1100, 140, 220, 200) + [
  {"rect": [100, 160, 600, 560], "fill": "#6a4a30"}] + shelf(120, 200, 560, 4, 120) + [jar_s for k in range(9) for jar_s in jar(140 + (k % 3) * 180, 140 + (k // 3) * 120, ['#8a9a4a', '#c8a030', '#6a8a6a'][k % 3])] + [
  {"line": [800, 120, 1040, 120], "stroke": "#6a4a30", "width": 10}] + [s for k in range(5) for s in [{"line": [820 + k * 48, 120, 820 + k * 48, 180], "stroke": "#8a7a5a", "width": 3}, {"ellipse": [820 + k * 48, 210, 20, 36], "fill": "#7a9a4a"}]]
herbs = {
  "id": "herbs", "name": "Herb and Medicine Cabinet",
  "first": "A narrow room off the kitchen, all shelves and drying lines. Jars with faded labels in the old keeper's hand: calendula, mint, yarrow. Bundles hang head-down from a cord, papery and fragrant. A stub of a note on the cabinet door: \"For comfort and small hurts. For anything big, get help.\"",
  "desc": [R("The drying line, the jars, and the cabinet.")],
  "art": herbs_art + [{"if": F("herbsDrying"), "group": [{"ellipse": [1060, 220, 22, 40], "fill": "#8ab05a"}]}],
  "hotspots": [
    hs("line", "Drying Line", [790, 100, 300, 160], {
      "look": [R("Your bundle hangs head-down in the dim, airy room. Not crisp yet.", i=ALL(F("herbsDrying"), NEL("herbsAt", 2))), R("Your herbs are dry, crumbling at a touch.", i=ALL(F("herbsDrying"), EL("herbsAt", 2))), R("A cord strung across the room, out of the sun, where herbs dry slowly in the shade and moving air.")],
      "use": [R("You tie the herbs in small bunches and hang them head-down. Dark, dry, airy. Never in the sun, which bleaches them.", take("herbs"), sset("herbsDrying"), mark("herbsAt"), skill("herbs"), w="herbs")],
      "take": [R("You take down the dried herbs.", unset("herbsDrying"), give("dried_herbs"), i=ALL(F("herbsDrying"), EL("herbsAt", 2))), R("Not dry yet.", i=F("herbsDrying")), R("Nothing of yours on the line.")]}),
    hs("jars", "Jars", [100, 140, 600, 580], {
      "look": "Rows of jars: calendula petals, mint, yarrow, rose hips, chamomile. Labels in the old keeper's hand.",
      "use": [R("You jar the dried herbs, label them, and shelve them. Tea for the winter evenings, and calendula for chapped milking hands.", take("dried_herbs"), meter(spirit=1), skill("herbs"), w="dried_herbs", i=NF("herbsJarred")),
              R("You add them to the shelf.", take("dried_herbs"), w="dried_herbs")]}),
    hs("salve", "Salve Tin", [1100, 520, 220, 200], {
      "look": "An empty tin and a double boiler. A salve of calendula in tallow soothes cracked hands after a winter of milking and wood-splitting.",
      "make": [R("You need dried herbs and tallow.", i=NOT(H("dried_herbs", "tallow"))),
               R("You warm the tallow gently with dried calendula, strain it, and pour it into the tin to set. {Friend} rubs some into their knuckles and sighs.", take("dried_herbs"), meter(spirit=1), clock(0.25), skill("herbs"))]},
      art=[{"ellipse": [1210, 640, 80, 30], "fill": "#b8b8b0"}]),
    hs("book", "The Keeper's Notes", [1100, 140, 220, 200], {
      "look": "A note pinned by the window: \"The rest of this cabinet belongs to the Health, Medicine and the Body part of the book.\" A blank page waits for it."}),
  ],
  "exits": [{"to": "kitchen", "label": "Back to the kitchen"}],
  "friend": [R("\"Dry them in the shade with moving air. Sun takes the good out.\""), R("\"Comfort and small hurts. For anything big, we get help.\"")]}

for name, room in [('barn', barn), ('dairy', dairy), ('cellar', cellar), ('kitchen', kitchen), ('herbs', herbs)]:
    dump(f'rooms/{name}.json', room)
print('rooms_b ok')
