"""Fifth pass: the mystery. A silent town, the keeper's journal, locked places, and the truth of the homestead."""
import json
from lib import *
D = OUT + '/'
def load(f): return json.load(open(D + f))
def save(f, o): dump(f, o)
B = lambda name, **k: dict(brush=name, **k)
def room(f): return load('rooms/' + f)
def hsfind(r, i): return next(h for h in r['hotspots'] if h['id'] == i)

# ======================= THE KEEPER'S JOURNAL =======================
PAGES = {
  "page_cairn": ("I. Under the cairn", [
    "\"If you're reading this, you followed the little stacks of stones up from town. Good. People who notice small things are the kind this place needs.",
    "I built those cairns one a week for a year, all the way down to the edge of town. My granddaughter thought I'd lost my mind. Maybe. But I wanted a path that only the right sort of person would see. — W.\""]),
  "page_gate": ("II. The note on the gate", [
    "\"The land will feed you if you feed it first. Start with the compost. The key is where the rain would go, if it ever rained enough.\"",
    "Below it, smaller, as if added later: \"Forgive the riddles. Elias liked riddles. I've gotten into the habit.\""]),
  "page_compost": ("III. Wrapped with the cellar key", [
    "\"Elias always said the pile was the heart of the place. He's been gone eleven years, and the pile is still going. So is the argument about how much straw.",
    "I keep the cellar locked because the cellar is the last thing you should open. Feed the land first. Then you'll have something worth keeping down there.\""]),
  "page_loft": ("IV. In the loft chest", [
    "\"I worked the power lines for thirty-one years. Lineman. I know exactly what holds the lights up: ten thousand miles of thin wire and a great deal of luck.",
    "Elias and I built this place for the day the luck ran out. Everyone laughed. Then they bought eggs from us every Saturday for forty years, and nobody laughed anymore.\""]),
  "page_seed": ("V. Tucked behind the oldest seed jar", [
    "\"The oldest seed on this shelf came from Elias's grandmother in 1952. Every year we planted some and saved some. Never all of it. Never.",
    "That's the whole secret of this place, really. Plant some, save some. It works for seed. It works for everything.\""]),
  "page_spring": ("VI. Under a stone at the spring", [
    "\"We found the spring the first summer. Elias cried. A spring is a promise the mountain makes, he said, and you keep your half by keeping it clean.",
    "He was a soil scientist at the university, before. He gave me the brass loupe on our first anniversary of owning the land. 'Look closer,' he said. 'Everything here is alive.' He was right about that, too.\""]),
  "page_buttons": ("VII. In the jar marked DO NOT", [
    "\"The buttons were Elias's. He collected them, one from every coat he ever wore out. I can't throw them away and I can't look at them. Hence the label.",
    "If you've opened this jar, you're nosy. Good. Nosy people find springs.\""]),
  "page_juniper": ("VIII. Behind the crayon drawing", [
    "\"Juniper, my granddaughter, drew this the summer she was six. She named the goat. She wants me to come live with her family in the city, near the hospital.",
    "Every year I say 'next year.' This year, my knees said it for me. If you're reading this, I finally went. Look after the goat that has her name.\""]),
  "page_fire": ("IX. Under the flat rock at the fire circle", [
    "\"Last match, April 3rd. I could have bought more. I wanted to know if I could still do it the old way, with a board and a stick, like Elias taught me.",
    "I can. Barely. Took me forty minutes and some language. You'll do better. You're young, and you've got someone holding the board.\""]),
  "page_last": ("X. The last page", [
    "\"You're in the calendar room, and the whole year is on the wall. Then you've learned what I had to teach, and you don't need my notes anymore.",
    "The deed is in this box. I signed it over to 'whoever comes next, and stays.' A lawyer would laugh. I don't care. It's true.",
    "The town will come back, someday, when the lights do. Some of them will walk up the road. Feed them. Teach them. Leave notes for whoever comes after you.",
    "Elias and I did it together, for forty years. Do it with your best friend. — Wendell Ames, keeper\""]),
}
sk = load('skills.json')
for pid, (title, text) in PAGES.items():
    sk[pid] = {"part": "The Keeper's Journal", "title": title, "text": text, "source": "story"}
save('skills.json', sk)

it = load('items.json'); I = it['items']
I['stone'] = {"name": "River Stone", "look": "A smooth gray stone from the spring, with a wavy white vein through it like running water.", "glyph": {"shape": "potato", "color": "#9a9a98", "color2": "#e8e8e4"}}
I['oldseed'] = {"name": "The Oldest Seed", "look": "A single fat bean from the oldest jar on the shelf, speckled red and cream. 1952, the label said.", "glyph": {"shape": "bulb", "color": "#c86a5a", "color2": "#f4ecd8"}}
I['feather'] = {"name": "Hawk Feather", "look": "A long barred feather, brown and cream, from a red-tailed hawk.", "glyph": {"shape": "leaves", "color": "#9a6a3a", "color2": "#e8dcc0"}}
I['flyer'] = {"name": "Egg Flyer", "look": "A hand-lettered flyer: FARM EGGS, GOAT CHEESE, SATURDAYS. JUNIPER RISE, UP GATE ROAD. FOLLOW THE CAIRNS. — W. A little stack of stones is drawn in the corner.", "glyph": {"shape": "paper", "color": "#f4ecd0", "color2": "#8a6a3a"}}
I['note']['actions'] = {"look": [R(I['note']['look'], skill("page_gate"))], "eat": I['note'].get('actions', {}).get('eat', "Not supper.")}
save('items.json', it)

# ======================= THE SILENT TOWN (prologue) =======================
apt_art = interior('#a8a4a8', '#6a5a50', '#4a4448') + [
  {"rect": [560, 100, 400, 300], "fill": "#3a3a48"}, {"rect": [575, 115, 370, 270], "fill": "#c8d0dc"}, {"rect": [575, 115, 370, 270], "fill": "#e8dcc8", "opacity": .35, "noEdge": True}]
apt_art += [{"rect": [600 + k * 60, 260 - (k % 3) * 40, 50, 125 + (k % 3) * 40], "fill": "#6a6a78", "noEdge": True} for k in range(6)]
apt_art += [{"rect": [610 + k * 60, 290 - (k % 3) * 40 + j * 26, 10, 12], "fill": "#3a3a48", "noEdge": True} for k in range(6) for j in range(3)]
apt_art += [{"line": [760, 115, 760, 385], "stroke": "#3a3a48", "width": 8}, {"line": [575, 250, 945, 250], "stroke": "#3a3a48", "width": 8},
  B("rays", x=580, y=390, w=360, len=520, dx=0.2, o=0.22), B("motes", x=560, y=390, w=500, h=400, n=40),
  {"rect": [80, 540, 420, 160], "fill": "#6a7a9a"}, {"rect": [80, 500, 120, 60], "fill": "#e8e4e0", "r": 18}, {"rect": [190, 540, 310, 40], "fill": "#8a94b0"}, B("shadow", ellipse=[300, 710, 240, 20]),
  {"rect": [1060, 500, 200, 260], "fill": "#e4e4e0", "r": 10}, {"rect": [1070, 600, 180, 6], "fill": "#c8c8c4"}, {"rect": [1236, 530, 8, 50], "fill": "#a8a8a4"},
  {"rect": [1100, 530, 70, 90], "fill": "#f4ecd0"}, {"line": [1110, 550, 1160, 550], "stroke": "#8a6a3a", "width": 3}, {"line": [1110, 566, 1150, 566], "stroke": "#8a6a3a", "width": 3},
  {"rect": [560, 580, 300, 20], "fill": "#7a5a40"}, {"rect": [580, 600, 16, 160], "fill": "#6a4a30"}, {"rect": [826, 600, 16, 160], "fill": "#6a4a30"},
  {"rect": [600, 540, 70, 40], "fill": "#2a2a2e", "r": 6}, {"rect": [608, 548, 54, 24], "fill": "#1a1a20"}, {"rect": [720, 530, 30, 50], "fill": "#2a2a2e", "r": 6},
  {"rect": [1320, 300, 140, 460], "fill": "#5a4a40"}, {"circle": [1440, 540, 7], "fill": "#c8a040"}]
apartment = {
  "id": "apartment", "name": "Your Apartment", "mood": "mystery", "ambient": ["room"],
  "first": "You wake to a silence so complete you can hear your own pulse. No hum from the fridge. No traffic. The clock on the microwave is dark. Gray light leans through the window across an unmade bed. Somewhere, very far off, a dog barks once and stops, as if it thought better of it.",
  "desc": [R("Your apartment, still and gray. Nothing hums.")],
  "art": apt_art,
  "hotspots": [
    hs("window", "Window", [560, 100, 400, 300], {"look": "Main Street below. No cars moving. No people. A traffic light hangs dark over the intersection. On the far hills, the morning sun is turning the foothills gold, exactly as if nothing happened.", "open": "You push up the sash. Cool air, birdsong, and under it nothing at all. No engines anywhere. The whole town is holding its breath."}),
    hs("bed", "Bed", [80, 500, 420, 220], {"look": "Your bed. You slept, apparently, through whatever happened.", "use": "You lie back down for a moment. The silence presses on you. You get up."}),
    hs("phone", "Phone", [590, 530, 90, 55], {"look": "Black screen. You hold the button down. Nothing. Not even the empty-battery icon.", "use": "You press every button. Nothing. Whatever happened took the phone with it."}),
    hs("radio", "Radio", [710, 520, 50, 60], {"look": "A battery radio. You turn the dial. Static, all the way up and all the way down. Then, faintly, one station, a looping recorded voice: \"...shelter in the valley... buses from the Grange at noon...\" and then nothing.", "use": R("Static. Then the looping voice, fading: \"...valley shelter... buses at noon... bring water...\" It's well past noon. You check the window again. Long past.", sset("heardRadio"))}),
    hs("fridge", "Refrigerator", [1060, 500, 200, 260], {"look": "Silent. A flyer under a magnet on the door.", "open": "Lukewarm inside. The milk smells fine, for now. You close it quickly, for no reason you could name.",
      "take": [R("You've got the flyer.", i=H("flyer")), R("You slide the flyer out from under its magnet: FARM EGGS, GOAT CHEESE, SATURDAYS. JUNIPER RISE, UP GATE ROAD. FOLLOW THE CAIRNS. — W. You bought eggs there once, years ago. You remember an old man with a cane and very kind eyes.", give("flyer"), sset("gotFlyer"))]}),
    hs("switch", "Light Switch", [470, 360, 40, 60], {"look": "A light switch.", "use": "Click. Click. Click. Nothing. Of course nothing."}, art=[{"rect": [478, 370, 24, 40], "fill": "#e8e4e0", "r": 4}]),
    hs("door", "Front Door", [1320, 300, 140, 460], {"look": "Your front door. Beyond it: the stairwell, the street, the quiet.", "open": R("You open the door. The stairwell is dark and still. Down you go.", {"go": "street"})}),
  ],
  "exits": [{"to": "street", "label": "Down to the street"}],
  "friend": []}

street_art = sky() + foothills(300) + [{"rect": [0, 520, 1536, 504], "fill": "#8a8680", "r": 0, "noEdge": True}, B("speckle", area=[0, 520, 1536, 504], n=400, colors=["#6a6660", "#a8a4a0"], size=2),
  {"rect": [0, 740, 1536, 10], "fill": "#e8e0a8", "opacity": .6, "noEdge": True}]
shops = [(30, "#b8a088", "BAKERY"), (330, "#9a8aa0", "HARDWARE"), (630, "#a89878", "GRANGE"), (1180, "#8a9a90", "POST")]
for x, c, _ in shops:
    street_art += [B("plaster", area=[x, 260, 280, 270], color=c), {"rect": [x - 10, 240, 300, 28], "fill": "#5a4a40"},
                   {"rect": [x + 20, 330, 120, 150], "fill": "#3a4048"}, {"rect": [x + 20, 330, 120, 150], "fill": "#c8d0d8", "opacity": .25, "noEdge": True},
                   {"rect": [x + 170, 360, 80, 170], "fill": "#4a3a30"}, {"path": f"M{x} 300 l280 0 l-20 30 l-240 0 Z", "fill": "#a84a3a", "opacity": .85}]
street_art += [{"rect": [50, 440, 100, 30], "fill": "#c8a060", "r": 12}, {"rect": [70, 410, 60, 30], "fill": "#d8b070", "r": 12},
  {"rect": [900, 600, 300, 110], "fill": "#5a7aa8", "r": 30}, {"rect": [960, 560, 180, 60], "fill": "#5a7aa8", "r": 18}, {"rect": [975, 570, 70, 40], "fill": "#b8d0e0"}, {"rect": [1055, 570, 70, 40], "fill": "#b8d0e0"},
  {"poly": "1200,600 1260,560 1262,660 1200,700", "fill": "#4a6a98"}, {"circle": [960, 715, 30], "fill": "#2a2a2a"}, {"circle": [1140, 715, 30], "fill": "#2a2a2a"},
  {"rect": [1470, 380, 12, 360], "fill": "#4a4a4a"}, {"rect": [1440, 360, 70, 26], "fill": "#3a3a3a"}, {"circle": [1458, 373, 7], "fill": "#5a3a3a"}, {"circle": [1490, 373, 7], "fill": "#3a3a2a"},
  {"rect": [640, 560, 200, 140], "fill": "#8a6a48"}, {"rect": [650, 570, 180, 120], "fill": "#c8a878"}, {"rect": [660, 580, 60, 46], "fill": "#f4ecd0"}, {"rect": [730, 586, 80, 30], "fill": "#e8c8a0"}, {"rect": [690, 640, 70, 40], "fill": "#f4f0e8"}, {"rect": [690, 700, 12, 60], "fill": "#6a4a30"}, {"rect": [780, 700, 12, 60], "fill": "#6a4a30"},
  B("birds", x=200, y=100, w=500, h=80, n=5)]
street = {
  "id": "street", "name": "Main Street", "mood": "mystery", "ambient": ["wind"],
  "first": "Main Street is empty. Not abandoned: empty. A car sits in the middle of the road with its driver's door hanging open, keys still in it. Bread is still on the racks in the bakery window. The traffic light is dark. Notices flutter on the board outside the Grange hall. Above the rooftops the foothills shine in the sun, close enough to touch.",
  "desc": [R("Main Street, empty in the sun. The bakery, the hardware store, the Grange hall, the post office, the abandoned car, the notice board.")],
  "art": street_art,
  "hotspots": [
    hs("board", "Notice Board", [640, 560, 200, 200], {"look": R("Notices, layered over each other. On top, fresh, in marker: \"POWER OUT ALL REGION. BUSES TO VALLEY SHELTER FROM GRANGE, NOON. BRING WATER, MEDS, BLANKETS.\" Under it, older: \"LOST CAT (GRAY, ANSWERS TO MOTH).\" Under that, faded: \"FARM EGGS SATURDAYS, JUNIPER RISE, UP GATE ROAD.\" Someone has drawn a small stack of stones beside that one.", sset("readBoard")),
      "take": "You leave the notices. Someone might come back for them."}),
    hs("car", "Abandoned Car", [880, 540, 400, 210], {"look": "A blue sedan stopped dead in the road, driver's door open, keys in the ignition. The dashboard is dark. A child's car seat in the back, empty. Whoever was driving got out and walked.", "use": "You turn the key. Not a click. Whatever took the lights took this too.", "open": "You look inside. A paper map of the county is folded on the passenger seat. Gate Road is circled in pen, going up into the foothills."}),
    hs("bakery", "Bakery", [30, 240, 300, 290], {"look": "Loaves still on the racks behind the glass. The door is unlocked. A sign: TAKE WHAT YOU NEED. — R.", "open": R("Inside it smells of yesterday's bread. You take one loaf and leave a note: THANK YOU. You'll pay them back. Somehow.", sset("bakeryBread"), meter(spirit=1), i=NF("bakeryBread")), "eat": "You tear off the heel of the loaf. Bread tastes like the old world, briefly."}),
    hs("grange", "Grange Hall", [630, 240, 300, 290], {"look": "The Grange hall's doors are chained, with a sign: GONE TO THE VALLEY SHELTER. BACK WHEN THE LIGHTS ARE. The windows are dark. Folding chairs inside, set out for a meeting nobody held.", "open": "Chained. Everyone's gone down the valley."}),
    hs("hardware", "Hardware Store", [330, 240, 300, 290], {"look": "The hardware store's window: rope, buckets, seed packets, a hand-cranked radio display. The door is locked, and a sign reads CLOSED UNTIL. Until what, it doesn't say."}),
    hs("post", "Post Office", [1180, 240, 300, 290], {"look": "The post office, dark. A mail cart in the doorway, half-sorted. On top, a letter addressed in a neat, unhurried hand to someone in the city: JUNIPER AMES. It's stamped but never mailed.", "take": "It isn't yours. You leave it. But you remember the name."}),
    hs("light", "Traffic Light", [1430, 350, 90, 400], {"look": "Dark. All of them are dark. Every light in the valley, as far as you can see."}),
    hs("hills", "Foothills", [0, 120, 1536, 160], {"look": "The foothills rise right behind the town, gold and green, with the tilted red slabs of the Flatirons to the south. Up there somewhere is Gate Road. Up there, maybe, is somebody who knew this was coming."}),
  ],
  "exits": [{"to": "apartment", "label": "Back up to your apartment"}, {"to": "trailhead", "label": "Edge of town, toward the foothills"}],
  "friend": []}

trail_art = sky() + foothills(320) + flatirons(1120, 260) + ground(560) + [
  B("path", d="M560 1024 Q680 860 720 740 Q760 640 820 560 L880 560 Q840 660 820 760 Q800 880 900 1024 Z", area=[600, 600, 280, 420], n=200),
  B("pine", x=180, y=330, s=1.2), B("pine", x=1380, y=360, s=1.0), B("tree", x=1180, y=520, s=0.8, kind="cottonwood"),
  {"rect": [980, 560, 14, 200], "fill": "#6a4a30"}, {"rect": [920, 560, 150, 50], "fill": "#8a6a48"}, B("planks", area=[920, 560, 150, 50], dir="h", w=25, color="#8a6a48"),
  B("rocks", area=[80, 860, 300, 120], n=4, size=26), B("yucca", x=1300, y=900, s=1.1), B("bush", x=420, y=700, r=60, kind="rabbitbrush"), B("birds", x=600, y=80, w=400, h=80, n=4)]
for (cx, cy, k) in [(520, 820, 1.0), (640, 680, 0.8), (760, 600, 0.6), (850, 540, 0.45)]:
    trail_art += [{"ellipse": [cx, cy, 30 * k, 12 * k], "fill": "#8a8680"}, {"ellipse": [cx + 2, cy - 18 * k, 24 * k, 10 * k], "fill": "#9a9690"}, {"ellipse": [cx - 1, cy - 33 * k, 18 * k, 8 * k], "fill": "#a8a49e"}, {"ellipse": [cx + 1, cy - 45 * k, 11 * k, 6 * k], "fill": "#b8b4ae"}]
trailhead = {
  "id": "trailhead", "name": "The Edge of Town", "mood": "mystery", "ambient": ["wind", "birds"],
  "first": "The pavement ends and Gate Road begins: a dirt track climbing into the gold grass of the foothills. Beside it, every hundred steps or so, someone has stacked a little cairn of flat stones, each one balanced with care. They lead up, and up, out of sight. A weathered sign on a post says JUNIPER RISE, with an arrow.",
  "desc": [R("The end of the pavement. Gate Road climbs into the foothills, marked by little stacks of stones.")],
  "art": trail_art,
  "hotspots": [
    hs("cairn", "Cairn", [470, 740, 110, 100], {"look": [R("The cairn, restacked. You put the stones back exactly as you found them.", i=F("foundCairnPage")), R("A little tower of flat stones, carefully balanced. The bottom stone isn't quite flat. Something is wedged beneath it: a corner of oilcloth.")],
      "take": [R("You've already looked under it.", i=F("foundCairnPage")), R("You lift the stones away, one by one. Under the bottom one, wrapped in oilcloth, a folded page in a neat, unhurried hand.", sset("foundCairnPage"), skill("page_cairn"))],
      "open": [R("Already opened.", i=F("foundCairnPage")), R("You lift the stones away, one by one. Under the bottom one, wrapped in oilcloth, a folded page in a neat, unhurried hand.", sset("foundCairnPage"), skill("page_cairn"))]}),
    hs("cairns", "More Cairns", [600, 520, 300, 220], {"look": "More cairns, up and up, each smaller with distance. Someone spent a long time making these. A year, maybe. A path that only someone paying attention would follow."}),
    hs("sign", "Sign", [900, 540, 180, 220], {"look": "A weathered sign: JUNIPER RISE →. Under it, smaller, carved into the wood: FEED THE LAND FIRST."}),
    hs("town", "The Town Behind You", [0, 600, 400, 280], {"look": "Behind you the town sits silent in the sun. No smoke. No sound. Whatever comes next, it isn't down there."}),
  ],
  "exits": [{"to": "street", "label": "Back to Main Street"}, {"to": "gate", "label": "Follow the cairns up Gate Road", "time": 1, "text": "You follow the cairns for an hour, up through grass and yucca and the smell of sage, the town shrinking behind you, until the road levels out at a gate."}],
  "friend": []}
for r_ in (apartment, street, trailhead): save('rooms/' + r_['id'] + '.json', r_)

# ======================= GATE: connect back, mystery tone =======================
g = room('gate.json')
g['first'] = "The cairns end at a gate. Past it, the road climbs to a cluster of roofs: a barn, a sod-roofed house, sheds, all of it still and sun-struck and waiting. A five-bar gate, chained and padlocked. A note nailed to one post. A rusty bucket upside down on the other. And a feeling, very strong, that someone meant for you to find this place."
g['exits'].append({"to": "trailhead", "label": "Back down Gate Road"})
g['mood'] = "mystery"
save('rooms/gate.json', g)

# ======================= LOCKS, TOKENS AND PAGES =======================
# Cellar: padlocked; the key is buried in the finished compost (feed the land first).
k = room('kitchen.json')
for e in k['exits']:
    if e['to'] == 'cellar': e['if'] = F("cellarKey"); e['blocked'] = "The cellar trapdoor is padlocked. A tag hangs from the lock, in Yoshua's quick, slanting hand: THE LAND WILL FEED YOU IF YOU FEED IT FIRST."
    if e['to'] == 'calendar': e['if'] = F("calendarOpen"); e['blocked'] = "The narrow door won't open. There's no keyhole. Carved into the wood at eye height: three small hollows, a wavy line, a seed, a wing. And under them: BRING WHAT THE LAND IS MADE OF."
k['hotspots'].append(hs("carveddoor", "Carved Door", [1360, 120, 150, 180], {
  "look": [R("The carved door stands open on the calendar room.", i=F("calendarOpen")),
           R("A narrow door with no keyhole. Three hollows carved at eye height: a wavy line like water, a seed, a wing. Under them: BRING WHAT THE LAND IS MADE OF. Each hollow is about the size of something you could hold in two fingers.")],
  "use": [R("It fits the wavy hollow perfectly, vein and all. Something inside the door clicks.", take("stone"), sset("tokStone"), w="stone"),
          R("The bean fits the seed hollow like it was carved for it. Which it was. Click.", take("oldseed"), sset("tokSeed"), w="oldseed"),
          R("The feather lies along the wing carving, quill to tip. Click.", take("feather"), sset("tokFeather"), w="feather"),
          R("That doesn't fit any of the hollows.", w="*")],
  "open": [R("It's open.", i=F("calendarOpen")), R("No keyhole, no handle. Just the three hollows and the words.")]},
  art=[{"rect": [1370, 130, 130, 160], "fill": "#7a5034", "r": 8}, {"path": "M1390 170 q10 -10 20 0 t20 0", "stroke": "#3a2414", "width": 4}, {"ellipse": [1450, 170, 9, 13], "fill": "#3a2414"}, {"path": "M1405 230 q30 -30 70 -10 q-30 0 -70 10", "fill": "#3a2414"}]))
for h_ in k['hotspots']:
    if h_['id'] == 'matches':
        h_['rect'] = [1250, 240, 60, 50]
        h_['art'] = [{"rect": [1255, 254, 50, 30], "fill": "#c8a040", "r": 4}]
k['onLeave'] = k.get('onLeave', [])
save('rooms/kitchen.json', k)
cfg = load('config.json')
cfg['events'].append({"id": "calendarOpens", "if": F("tokStone", "tokSeed", "tokFeather"), "text": "<span class=\"phase\">The three hollows are full.</span> Somewhere inside the narrow door, a wooden bolt slides back with a long, satisfied sound. The door swings open an inch, on its own, and cool air smells of paper and pine.", "do": [sset("calendarOpen")]})

c = room('compost-yard.json'); fin = hsfind(c, 'finished')
for r_ in fin['actions']['use']:
    if r_.get('with') == 'bucket':
        r_['text'] = "You fill the bucket with finished compost, dark and crumbly. Your fingers close on something hard near the bottom: a bundle of oilcloth. Inside, a small brass key on a tag that reads CELLAR, and a folded page."
        r_['do'] = [swap("bucket", "compost_bucket"), skill("compost_finished")]
fin['actions']['use'].insert(0, R("You fill the bucket with finished compost, dark and crumbly. Your fingers close on something hard near the bottom: a bundle of oilcloth. Inside, a small brass key on a tag that reads CELLAR, and a folded page in Yoshua's quick, slanting hand.", swap("bucket", "compost_bucket"), skill("compost_finished", "page_compost"), sset("cellarKey"), clock(0.5), w="bucket", i=NF("cellarKey")))
fin['actions']['look'] = {"text": "A low, dark heap. You take a handful: crumbly, cool, smelling like the forest floor after rain. Nothing in it you could name. This is finished compost. Near the base, something pale shows through the dark: a corner of oilcloth, buried deep.", "do": [skill("compost_finished")]}
save('rooms/compost-yard.json', c)

b = room('barn.json'); loft = hsfind(b, 'loft')
loft['actions']['open'] = [R("The chest is empty now.", i=F("gotSeparator")),
  R("You climb up and pry open the chest. Inside, wrapped in an old blanket: a hand-cranked cream separator. Under it, a long barred hawk feather laid on a folded page. The book says to use a separator if you find one. You found one. You carry it down to the dairy.", sset("gotSeparator"), give("feather"), skill("cream", "page_loft"))]
save('rooms/barn.json', b)

gd = room('garden.json'); shelf_ = hsfind(gd, 'shelf')
shelf_['actions']['take'].insert(0, R("Behind the jars, the oldest one, its paper label browned: ELIAS'S GRANDMOTHER'S BEANS, 1952. You take a single fat speckled bean, and find a folded page tucked behind the jar.", sset("gotOldSeed"), give("oldseed"), skill("page_seed"), i=ALL(F("gotPots"), F("gotGarlic"), NF("gotOldSeed"))))
shelf_['actions']['look'] = "Shelves in the potting shed: a nested stack of bigger pots, jars of saved seed in the old keeper's handwriting, braids of seed garlic. One jar sits behind the others, its label browned with age."
save('rooms/garden.json', gd)

hl = room('hills.json'); sp = hsfind(hl, 'spring')
sp['actions']['take'] = [R("You've taken a stone already.", i=F("gotStone")), R("Among the spring-box stones, one is smoother than the rest, gray with a wavy white vein like running water. Under it, sealed in a jar, a folded page.", sset("gotStone"), give("stone"), skill("page_spring"))]
sp['actions']['look'] = [R("Clear water wells up through the clean gravel into the covered box. Cold, sweet and protected. One stone at the edge has a wavy white vein.", i=F("springClean")), R("A concrete spring box at the head of the draw, where the spring comes out of the rocks. The cover has slipped. Leaves, silt and deer tracks are all over it. One stone at its edge has a wavy white vein through it, like running water.")]
save('rooms/hills.json', hl)

pn = room('pantry.json'); sp2 = hsfind(pn, 'spices')
sp2['actions']['open'] = R("You unscrew the jar labeled \"DO NOT.\" It's full of buttons. Under the buttons, folded small, a page.", meter(spirit=1), skill("page_buttons"))
save('rooms/pantry.json', pn)
ib = room('icebox.json'); dr = hsfind(ib, 'doordrawing')
dr['actions']['take'] = [R("You've looked behind it already.", i=F("juniperPage")), R("You slide the drawing out from under the tomato magnet. Taped to the back: a folded page.", sset("juniperPage"), skill("page_juniper"))]
dr['actions']['look'] += " Something is taped to the back of it."
save('rooms/icebox.json', ib)
fr = room('fire.json'); pl = hsfind(fr, 'plough')
pl['actions']['take'] = [R("You have it.", i=H("fire_plough")), R("You unwrap the fire plough. Under it, pressed flat beneath the rock, a folded page.", give("fire_plough"), skill("page_fire"))]
save('rooms/fire.json', fr)
lt = load('items.json'); lt['items']['letter']['actions']['look'][0]['text'] = lt['items']['letter']['actions']['look'][0]['text'].replace('— W."', '— W. P.S. There are pages of my journal scattered about the place. I couldn\'t decide whether to burn them or leave them. So I hid them, which is the coward\'s way of doing both."')
save('items.json', lt)

# Calendar room: completing the chart opens the hidden compartment with the last page.
cal = room('calendar.json')
cal['hotspots'].append(hs("compartment", "Hidden Compartment", [700, 690, 140, 60], {
  "look": [R("The little drawer stands open. Empty but for the smell of cedar.", i=F("mysterySolved")), R("Where the chart's last card went up, a thin panel below it has slid open: a shallow cedar drawer.")],
  "open": [R("Empty now.", i=F("mysterySolved")), R("Inside the cedar drawer: a photograph of two men in their thirties, grinning in front of a half-built cob wall, one holding a brass loupe up to the camera. A property deed, signed over in shaky ink to WHOEVER COMES NEXT, AND STAYS. And the last page.", sset("mysterySolved"), skill("page_last"), meter(spirit=3))],
  "take": [R("Empty now.", i=F("mysterySolved")), R("Inside the cedar drawer: a photograph of two men in their thirties, grinning in front of a half-built cob wall, one holding a brass loupe up to the camera. A property deed, signed over in shaky ink to WHOEVER COMES NEXT, AND STAYS. And the last page.", sset("mysterySolved"), skill("page_last"), meter(spirit=3))]},
  i=F("calendarDone"), art=[{"rect": [710, 700, 120, 40], "fill": "#8a5a34", "r": 4}, {"circle": [770, 720, 5], "fill": "#c8a040"}]))
cal['first'] = "A small room with one enormous wall: a chart of the whole year, painted in six bands from Late Spring to First Frost. Blank cards and a pot of pins on the sill. It smells of paper and pine. This, you understand, is the room the whole place was built around. The old keeper's last note, pinned in the corner: \"When you can put the whole year on this wall, you won't need my notes anymore.\""
save('rooms/calendar.json', cal)

# ======================= CONFIG: start, intro, quest, endings =======================
cfg['start'] = "apartment"
cfg['intro'] = [
  "You wake to silence. No hum, no traffic, no voices. The power is out, and it is not coming back on.",
  "The town is empty. Not ruined: empty, as if everyone stepped out for a moment and kept walking. You don't know where they went, or why nobody woke you.",
  "Above the town the foothills shine in the sun. Somewhere up there, a stranger once sold you eggs and left a trail of little stacked stones for whoever might follow.",
  "It's late spring. The season is your clock now. Find out what happened, find the place at the end of the stones, and learn what it has to teach you before the first frost."]
cfg['subtitle'] = "The lights went out. The town went quiet. The stones lead up the hill."
cfg['quests'].insert(0, {"title": "Prologue. The Silent Town", "text": "Where did everyone go?", "done": ANY(F("unlocked"), {"seen": "gate"}), "doneText": "Everyone went down to the valley shelter while you slept. You went up instead.",
  "steps": [{"t": "Find out what happened", "done": ANY(F("heardRadio"), F("readBoard"))}, {"t": "Find a reason to go up into the foothills", "done": ANY(F("gotFlyer"), F("readBoard"))}, {"t": "Follow the cairns", "done": {"seen": "gate"}}]})
cfg['quests'].insert(2, {"title": "The Keeper's Mystery", "text": "Who built this place, and why did he leave it like this?", "show": ANY({"seen": "land"}, F("foundCairnPage")), "done": F("mysterySolved"),
  "doneText": "Wendell Ames and Elias, forty years, one homestead, and a deed signed over to whoever came next and stayed. That's you.",
  "steps": [{"t": "Journal pages found: count them in your Notebook", "done": {"skill": ["page_cairn", "page_gate", "page_compost", "page_loft", "page_seed", "page_spring", "page_buttons", "page_juniper", "page_fire"]}},
            {"t": "Open the padlocked cellar", "done": F("cellarKey")},
            {"t": "Fill the three hollows: water, seed, wing", "done": F("calendarOpen")},
            {"t": "Put the whole year on the wall", "done": F("calendarDone")},
            {"t": "Read the last page", "done": F("mysterySolved")}]})
cfg['bonusEndings'].append({"title": "Keeper of the Mystery", "skills": ["page_cairn", "page_gate", "page_compost", "page_loft", "page_seed", "page_spring", "page_buttons", "page_juniper", "page_fire", "page_last"]})
cfg['epilogue'].insert(0, {"if": F("mysterySolved"), "text": "<b>The deed</b> hangs framed in the kitchen beside the photograph of Wendell and Elias. Under it, in your hand now, a new note for whoever comes next."})
cfg['epilogue'].insert(1, {"if": NF("mysterySolved"), "text": "<b>The calendar room</b> still holds a secret you never found. Maybe next year."})
for e in cfg['endingList']:
    if e['title'] == "The Keeper's Heir":
        e['text'] = ["The first snow, and Wendell sits closest to the cob oven, wrapped in a hide rug, telling {friend} the story of every tree on the place, and of Elias, who planted half of them.",
                     "\"I wrote all those pages for whoever came next,\" he says. \"I didn't think I'd get to watch them be read.\" He taps the calendar wall with his cane. \"It's yours now. Write your own notes. Someone else will come up the road.\""]
cfg['help'].insert(0, "<b>You begin in town</b>, the morning after the lights went out. Explore, find out where everyone went, and follow the cairns up into the foothills.")
cfg['help'].append("<b>The keeper left pages of his journal</b> hidden around the homestead. Found pages are collected in your Notebook under The Keeper's Journal. Some locks open only when you understand the place.")
save('config.json', cfg)

idx = load('index.json')
for f in ('apartment.json', 'street.json', 'trailhead.json'):
    if f not in idx['rooms']: idx['rooms'].insert(0, f)
save('index.json', idx)

# friend lines that point at the mystery
fr_lines = {
  'land.json': R("\"Whoever built this knew what they were doing. And they wanted someone to find it. All those cairns, the notes... it's like a treasure hunt that teaches you how to live.\""),
  'kitchen.json': R("\"That narrow door with the carvings. Water, seed, wing. Bring what the land is made of. I bet the keeper hid those all over.\"", i=NF("calendarOpen")),
  'compost-yard.json': R("\"Something's buried in that finished pile. I saw the corner of a cloth. Feed the land first, the tag said.\"", i=NF("cellarKey")),
}
for f, line in fr_lines.items():
    r_ = room(f); r_['friend'].insert(0, line); save('rooms/' + f, r_)
print('post3 ok')
