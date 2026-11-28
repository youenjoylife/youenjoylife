from lib import *
from rooms_slice import GATE, COMPOST, GARDEN

# ---- garden additions: hail cloth, cabbage, herb bed; tomatoes in the hail ----
g = GARDEN
hsd = {h['id']: h for h in g['hotspots']}
g['hotspots'].append(hs("hailroll", "Roll of Hail Cloth", [1340, 440, 120, 60], {
    "look": "A roll of tough mesh and a bundle of wire hoops, hanging on the shed wall. The old keeper's note pinned to it: HAIL COUNTRY.",
    "take": R("You take the hail cloth and hoops.", sset("gotHail"), give("hailcloth"))}, i=NF("gotHail")))
hsd['beds']['actions']['use'].insert(0, R("You bend the hoops over the tomato bed and stretch the hail cloth across, pinning the edges with rocks. Light and rain get through. Stones won't.", take("hailcloth"), sset("hailCover"), skill("hail"), clock(0.5), w="hailcloth", i=F("tomatoesPlanted")))
hsd['beds']['actions']['use'].insert(1, R("Plant the tomatoes first, then cover them.", w="hailcloth"))
hsd['beds']['actions']['take'][1:1] = [R("You pick what the hail left. A thin harvest.", sset("tomatoesPicked"), give("tomatoes"), meter(food=1), i=ALL(F("tomatoesPlanted"), PH("Late Summer"), NF("tomatoesPicked"), F("hailHit")))]
# tomatoes: the plain harvest now gives a single store point (sauce put by) instead of two
for r in hsd['beds']['actions']['take']:
    if r.get('text', '').startswith('Basket after basket'):
        r['text'] = 'Basket after basket. You eat your fill, and simmer the rest down into sauce for the cellar shelves. The compost paid you back.'
g['hotspots'].append(hs("cabbage", "Cabbage Row", [690, 860, 330, 110], {
    "look": [R("Picked.", i=F("gotCabbage")), R("Cabbages, still loosening their outer leaves.", i=BEF("Late Summer")), R("Dense, squeaky heads of cabbage. Kraut waiting to happen.")],
    "take": [R("Already picked.", i=F("gotCabbage")), R("Not yet. Let them firm up.", i=BEF("Late Summer")), R("You cut two dense heads.", sset("gotCabbage"), give("cabbage"))]},
    art=[{"if": NF("gotCabbage"), "group": [{"circle": [720 + k * 60, 930, 26], "fill": "#9ac27a"} for k in range(5)]}]))
g['hotspots'].append(hs("herbbed", "Herb Bed", [40, 470, 230, 80], {
    "look": "Calendula, mint and yarrow along the cold frame's sunny side.",
    "take": [R("You've got a bundle already.", i=H("herbs")), R("You cut a bundle of calendula, mint and yarrow.", give("herbs"))]},
    art=[{"ellipse": [90, 520, 40, 22], "fill": "#6a9a4a"}, {"circle": [150, 512, 12], "fill": "#e8a030"}, {"ellipse": [210, 520, 40, 20], "fill": "#7aa85a"}]))
g['friend'].insert(1, R("\"Hail cloth on the tomatoes before High Summer. Afternoon storms up here come out of nowhere.\""))

# ===================== THE LAND (hub) =====================
land_art = sky('#ece3cc', '#d6e2e0') + foothills(300) + flatirons(1180, 230) + ground(470, '#b8a060') + [
  {"path": "M0 640 Q300 600 600 640 T1200 620 T1536 650 L1536 700 L0 700 Z", "fill": "#9aa860", "opacity": .7},
  {"ellipse": [300, 820, 230, 80], "fill": "#6a8aa0"}, {"ellipse": [300, 805, 190, 50], "fill": "#8aa8b8", "opacity": .7},
  {"path": "M560 470 Q620 600 700 700 T900 1024", "stroke": "#7a9ab0", "width": 16}, {"rect": [575, 520, 60, 34], "fill": "#6a5038"},
  {"rect": [760, 380, 180, 110], "fill": "#c8925a"}, {"path": "M745 385 Q850 300 955 385 Z", "fill": "#6a8a4a"}, {"rect": [835, 430, 30, 60], "fill": "#4a3020"},
  {"rect": [990, 380, 160, 120], "fill": "#8a3a28"}, {"poly": "980,384 1070,330 1160,384", "fill": "#5a4a40"},
  {"rect": [1180, 420, 60, 40], "fill": "#8a6a48"}, {"rect": [1260, 440, 40, 34], "fill": "#7a6040"},
  {"ellipse": [1190, 610, 200, 40], "fill": "#a8a060", "opacity": .7},
  {"ellipse": [500, 520, 60, 18], "fill": "#8a8a80"}, {"rect": [470, 470, 60, 50], "fill": "#9a9a90", "r": 14},
] + goat(1150, 640, '#efe6d8', .55) + goat(1300, 660, '#c8a880', .5) + pine(80, 260, 1.0) + pine(1460, 280, 0.9) + tufts(30, 680, 1000)
woodpile = [{"rect": [80 + k * 34, 560 - (k % 2) * 6, 30, 30], "fill": "#a8784a"} for k in range(8)] + [{"rect": [70, 520, 290, 14], "fill": "#5a4a40"}]
land = {
  "id": "land", "name": "The Land",
  "first": "Inside the gate, the homestead opens out across the slope. A pond at the low end, fringed with cattails. A ditch threading down from a wooden headgate. Goat pasture, gone gold in places. A small cob house with a sod roof, a red barn, a scatter of sheds. Above it all, the hillside, the pines, and the tilted red slabs of the Flatirons.",
  "desc": [R("The land: pond, ditch and headgate, the pasture, the cistern, the woodpile, and paths to everything.")],
  "art": land_art + woodpile + [{"if": F("woodStacked"), "group": [{"rect": [80 + k * 34, 494, 30, 30], "fill": "#b8885a"} for k in range(8)]}, {"if": F("headgateOpen"), "path": "M640 560 Q800 640 1000 640 T1400 700", "stroke": "#8ab0c8", "width": 30, "opacity": .6}],
  "hotspots": [
    hs("hillside", "Hillside", [0, 200, 1536, 260], {
      "look": R("You stand still and read it. The pond sits where the slope flattens and the water gathers. The garden faces south, catching the early sun. The house is tucked into the slope, so the hill holds it. The compost yard sits above the garden so gravity helps the wheelbarrow. Somebody thought about this. Now you're learning to.", skill("read_land", "site"))}),
    hs("pond", "Pond", [70, 730, 460, 180], {
      "look": "A stock pond, cattails around the edge, a heron's footprints in the mud. Water for the goats and the garden. Not for drinking, unless it's been treated first.",
      "use": [R("You fill the bucket from the pond. Garden water, goat water.", swap("bucket", "water_bucket"), w="bucket"), R("Not with that.", w="*")],
      "speak": "The frogs answer, then think better of it.",
      "eat": "There's a whole ecosystem in there that would object."}),
    hs("headgate", "Headgate and Ditch", [550, 490, 120, 90], {
      "look": [R("Open. The ditch water fans out across the pasture, soaking in deep.", i=F("headgateOpen")),
               R("A wooden headgate where the ditch comes onto the place. The old keeper's note, nailed to it: OUR TURN: EARLY & HIGH SUMMER. CLOSE IT AFTER.", skill("ditch"))],
      "open": [R("It's already open.", i=F("headgateOpen")), R("The ditch is nearly dry. It isn't your turn for water.", i=ANY(BEF("Early Summer"), PH("Late Summer"))),
               R("It's your turn. You crank the headgate up, and water slides out of the ditch and spreads across the pasture in a bright sheet. Deep soaking, the old way.", sset("headgateOpen"), clock(1), skill("ditch"))],
      "close": [R("You crank the headgate shut. The next place downstream gets its turn. The pasture drinks deep and the pond is topped up for the goats.", unset("headgateOpen"), sset("irrigated"), meter(water=1), skill("ditch"), i=ALL(F("headgateOpen"), NF("irrigated"))),
                R("You crank it shut.", unset("headgateOpen"), i=F("headgateOpen")), R("It's already closed.")]}),
    hs("cistern", "Cistern", [460, 460, 90, 80], {
      "look": [R("Clean, covered and tight. A good store of water for winter.", i=F("cisternClean")), R("A concrete cistern fed by a pipe from up the hill. The lid's cracked, and leaves and a drowned mouse have found their way in. As it is, nobody should drink from it.")],
      "open": [R("Clean and covered.", i=F("cisternClean")), R("You heave the lid aside. Leaf muck on the bottom. A smell.")],
      "make": [R("It's in good shape.", i=F("cisternClean")), R("Bailing and scrubbing a cistern is a two-person job: one down the ladder, one hauling up.", i=NOFR),
               R("You and {friend} bail it out, scrub the walls, and patch the lid with a fresh board and a tight seal. Then you let it refill clean from the hill pipe.", sset("cisternClean"), meter(water=2), clock(1.5), skill("water_store"))]}),
    hs("seasoned", "Seasoned Woodpile", [60, 480, 310, 120], {
      "look": [R("Split, stacked off the ground on rails, covered on top, open to the wind. Last year's wood, seasoned dry.", skill("firewood"))],
      "take": [R("Your arms are already full of wood.", i=H("dry_wood")), R("You pick up an armload. The pieces knock together with a clean, hollow ring. Dry.", give("dry_wood"))],
      "make": [R("The winter wood is split and stacked: two rows, off the ground, covered on top.", i=F("woodStacked")), R("Splitting and stacking a winter's wood goes twice as fast with two.", i=NOFR),
               R("You and {friend} spend long days on it: bucking the fallen pine, splitting, stacking on rails off the ground, bark side up on top, open to the wind so it can season. Two full rows.", sset("woodStacked"), meter(warmth=2), clock(2.5), skill("firewood"))]}),
    hs("kindlingbox", "Kindling Box", [370, 480, 90, 70], {
      "look": "A box of split kindling by the woodpile, pencil- to thumb-thick, dry as paper.",
      "take": [R("You have kindling.", i=H("kindling")), R("You grab a bundle of dry kindling.", give("kindling"))]},
      art=[{"rect": [372, 490, 86, 56], "fill": "#7a5a3a"}, {"rect": [380, 480, 70, 14], "fill": "#c8a060"}]),
    hs("fresh", "Fresh-Cut Rounds", [370, 560, 140, 70], {
      "look": "Rounds of a pine that came down in the spring wind. Heavy, wet, sap still weeping. Not ready to burn this year.",
      "take": [R("You've got some.", i=H("wet_wood")), R("You heft a few heavy, damp rounds. They thud when knocked together.", give("wet_wood"))]},
      art=[{"ellipse": [400 + k * 36, 600, 16, 14], "fill": "#c8a070"} for k in range(3)]),
    hs("pasture", "Goat Pasture", [1000, 560, 500, 200], {
      "look": [R("The goats are out on pasture, browsing the edges more than the grass. Goats are browsers.", i=F("goatsOut")), R("The pasture, gold in patches. The goats are in the barn.")],
      "speak": "You call to the goats. Juniper looks up, chewing, and decides you're not interesting enough."}),
    hs("ditchbank", "Ditch Bank", [640, 600, 220, 90], {
      "look": "Green grass along the ditch bank, always a little damp.",
      "take": [R("You have some.", i=H("wet_grass")), R("You pull a handful of the ditch-bank grass. It's damp and cool.", give("wet_grass"))]}),
    hs("house", "Cob House", [740, 330, 220, 170], {"look": "A small cob house, earth walls the color of the hillside, a living roof gone shaggy. The kitchen's in there, the cellar under it."}),
  ],
  "exits": [
    {"to": "kitchen", "label": "The house"}, {"to": "barn", "label": "The barn"}, {"to": "garden", "label": "The garden"}, {"to": "compost", "label": "The compost yard"},
    {"to": "orchard", "label": "Orchard and berry rows"}, {"to": "hills", "label": "The foraging hills"}, {"to": "build", "label": "The build site"},
    {"to": "fire", "label": "The fire circle"}, {"to": "range", "label": "The archery range"}, {"to": "gate", "label": "The gate"}],
  "onLeave": [R("<span class=\"down\">You walk away with the headgate still open. By evening the lane is a creek, and the neighbor downstream gets no water on their turn.</span> Close it when your turn is done.", unset("headgateOpen"), meter(spirit=-1), skill("ditch"), i=F("headgateOpen"))],
  "friend": [
    R("\"Look at how it's laid out. The pond's where the water wants to be. The garden's where the sun is. Someone listened to this place.\""),
    R("\"Ditch water comes in turns. When it's ours, we use it. When it's done, we close the gate. The neighbors downstream are counting on that.\""),
    R("\"Wood for winter: dry wood from the seasoned pile. Those fresh rounds won't be ready until next year.\""),
    R("\"Let's get that cistern clean before we need it. Two of us, one afternoon.\"", i=NF("cisternClean")),
  ]}

dump('rooms/gate.json', GATE)
dump('rooms/compost-yard.json', COMPOST)
dump('rooms/garden.json', GARDEN)
dump('rooms/land.json', land)
print('rooms_a ok')
