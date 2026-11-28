"""Sixth pass: the Ascent. Yoshua and his family, five Acts of evolution, new verbs, the circle.
Journal fragments here are DRAFTS from the design bible, waiting for Yoshua's real words."""
import json, re
from lib import *
D = OUT + '/'
def load(f): return json.load(open(D + f))
def save(f, o): dump(f, o)
B = lambda name, **k: dict(brush=name, **k)
def room(f): return load('rooms/' + f)
def hsfind(r, i): return next(h for h in r['hotspots'] if h['id'] == i)
A = lambda n: {"act": n}
ACTIS = lambda *n: {"actIs": list(n)}

# ======================= JOURNALS: Yoshua, her, the child, and the teachings =======================
YH = "In Yoshua's quick, slanting hand. (Draft fragment, waiting for Yoshua's own words.)"
HH = "In her small, precise hand."
CH_ = "A child's drawing, in crayon."
def page(part, title, text, hand, art=None):
    d = {"part": part, "title": title, "text": text, "source": "story", "hand": hand}
    if art: d["art"] = art
    return d
def drawing(*shapes): return [{"rect": [0, 0, 800, 520], "fill": "#fbf6e8", "r": 0, "noEdge": True}] + list(shapes)
def stick(x, y, h=120, c="#3a3a8a"):
    return [{"circle": [x, y, h * .14], "fill": "none", "stroke": c, "width": 5}, {"line": [x, y + h * .14, x, y + h * .6], "stroke": c, "width": 5},
            {"line": [x, y + h * .3, x - h * .22, y + h * .45], "stroke": c, "width": 5}, {"line": [x, y + h * .3, x + h * .22, y + h * .45], "stroke": c, "width": 5},
            {"line": [x, y + h * .6, x - h * .16, y + h], "stroke": c, "width": 5}, {"line": [x, y + h * .6, x + h * .16, y + h], "stroke": c, "width": 5}]
GOATD = [{"ellipse": [520, 380, 70, 34], "fill": "#efe6d8", "stroke": "#5a5a5a", "width": 4}, {"circle": [590, 340, 24], "fill": "#efe6d8", "stroke": "#5a5a5a", "width": 4}]
sk = load('skills.json')
for k in [k for k, v in sk.items() if v.get('part') == "The Keeper's Journal"]: del sk[k]
J = "Yoshua's Journal"; HN = "Her Notes"; KD = "The Child's Drawings"; TE = "Teachings"
sk.update({
  # Yoshua, Act I: practical, a bit funny
  "page_cairn": page(J, "Under the first cairn", ["\"If you're reading this, you followed the little stacks of stones up from town. Good. People who notice small things are the kind this place needs.", "I built a cairn a week for a year. My daughter helped with the top stones. She says they're doors for ants. — Y.\""], YH),
  "page_gate": page(J, "The note on the gate", ["\"The land will feed you if you feed it first. Start with the compost. The key is where the rain would go, if it ever rained enough.\"", "Below it, smaller: \"She says I should stop writing riddles. I say riddles are how you make people look.\""], YH),
  "page_compost": page(J, "Wrapped with the cellar key", ["\"Day 4. The goat will not be told. I am learning to ask. Pile turned. Fence down on the north side again. Cheese is a disaster. Probably fine.\"", "\"I keep the cellar locked because it's the last thing you should open. Feed the land first.\""], YH),
  "page_loft": page(J, "In the loft chest", ["\"I came from the world of noise. Cities, screens, performing a self all day long. I burned out so completely I couldn't hear a bird for a year.", "We moved up here to learn the old way. Nothing here is as hard as I thought, and everything is harder than I expected.\""], YH),
  "page_fire": page(J, "Under the flat rock at the fire circle", ["\"Last match, April 3rd. We decided not to buy more. Forty minutes with the plough, some language, and my daughter cheering. Fire.\"", "\"You'll do better. You've got someone holding the board.\""], YH),
  # Yoshua, Act II: relationship
  "page_wall": page(J, "In a niche of the cob wall", ["\"Tried to do the wall alone. It leaned. Called my friend. We finished before sunset. I am slowly accepting the lesson.\""], YH),
  "page_control": page(J, "Pinned behind the barn beam", ["\"The land does not respond to control. It responds to relationship. I wrote that down, then argued with it for a week.\""], YH),
  # Yoshua, Act III: reflective
  "page_garlic": page(J, "Tucked under the garlic stake", ["\"Sat with the garlic every morning this week. Third leaf is a different green. I did nothing. By Thursday something else had solved it. Observation, not reaction. I am not good at this.\""], YH),
  "page_circle": page(J, "Folded into the butcher's apron", ["\"The animal gave us its life and we gave it a good one. I cried at the table. My daughter said, 'That's the circle.' She is five.\""], YH),
  "page_quiet": page(J, "In the woodbox, under the kindling", ["\"Before the collapse there was a quiet. Not silence: a kind of holding of breath. Empty shelves, shouting screens, tired neighbours. We didn't run. We started building something that wouldn't need the world to stay together.\""], YH),
  # Yoshua, Act IV: dissolving
  "page_noone": page(J, "Written on the wall of the room under the hill", ["\"Last night I tried to remember who I was. Nobody came. It was the most peaceful thing I have ever felt.\""], YH),
  "page_wave": page(J, "Scratched into the lintel stone", ["\"We are not some solid, static, defined thing. We are an infinite wave of potential. I wrote that in an essay once, thinking it was a metaphor.\""], YH),
  # Yoshua, Act V
  "page_door": page(J, "The last page in his hand", ["\"The door is the same door. It has been in the compost, the oven, the gate, the stars. We are only now learning to walk through it.\""], YH),
  "page_turn": page(J, "Tucked in the ripe apples", ["\"Whoever you are, it is your turn. Do not be afraid. The apples are ripe.\""], YH),
  # Her notes: short, precise
  "page_seed": page(HN, "Behind the oldest seed jar", ["\"Plant some. Save some. Never all of either.\""], HH),
  "page_spring": page(HN, "Under a stone at the spring", ["\"Spring found. Keep the box clean, it keeps you. Gave him the loupe today. Engraved it myself.\""], HH),
  "page_buttons": page(HN, "In the jar marked DO NOT", ["\"The buttons are hers. One from every coat she outgrows. Do not throw away.\"", "And on the back, in the same hand, pressed hard: \"We are not leaving. We are arriving.\""], HH),
  "page_last": page(HN, "In the cedar drawer", ["\"This was never a hideout. It is a school.", "The lessons are on the wall. The teachers are in the soil, the goats, the weather and each other. When you have learned the year, you'll understand the rest. Leave the door unlocked for whoever comes next.\""], HH),
  "page_everywhere": page(HN, "Her last entry", ["\"We are not going anywhere. We are going everywhere.\""], HH),
  # The child's drawings
  "page_juniper": page(KD, "PAPA MAMA GOATS ME", ["On the back of the drawing on the refrigerator: a crayon picture of a man, a woman and a small girl, two goats with enormous ears, and a sun wearing sunglasses. The white goat is labeled JUNIPER. The girl has drawn herself the tallest."], CH_,
       drawing(*stick(150, 260), *stick(260, 250, 130, "#8a3a6a"), *stick(370, 230, 160, "#3a8a4a"), *GOATD, {"circle": [690, 90, 50], "fill": "#f4c838"}, {"rect": [650, 76, 80, 18], "fill": "#2a2a2a"})),
  "page_drawdoor": page(KD, "THE DOOR IN THE PILE", ["Tucked between the slats of the compost bay: a drawing of the three bays, and in the middle one, a small arched door with light coming out of it. A stick-girl is waving at the door. Something tiny is waving back."], CH_,
       drawing({"rect": [80, 240, 640, 220], "fill": "#8a6a48"}, {"rect": [300, 300, 140, 160], "fill": "#f4e070", "r": 70}, {"circle": [370, 380, 10], "fill": "#3a3a3a"}, *stick(560, 240, 140, "#3a8a4a"), *[{"line": [370, 300, 370 + k * 40, 160], "stroke": "#f4c838", "width": 4} for k in (-3, -1, 1, 3)])),
  "page_drawfigure": page(KD, "THE TALL MAN IN THE LONG COAT", ["In the herb cabinet drawer: the family standing by the north field, and behind them a very tall figure in a long coat, drawn in white crayon so it barely shows. It has its hand up. Under it, in careful letters: HE SAYS HI."], CH_,
       drawing(*stick(200, 280), *stick(300, 270, 130, "#8a3a6a"), *stick(400, 300, 100, "#3a8a4a"), {"rect": [560, 120, 70, 300], "fill": "#e8e8f0", "r": 30}, {"circle": [595, 100, 32], "fill": "#e8e8f0"}, {"line": [630, 200, 690, 120], "stroke": "#e8e8f0", "width": 10})),
  "page_drawlight": page(KD, "WE ARE GOING TO THE LIGHT", ["The last drawing, from the cedar drawer: the homestead from far away, and three figures holding hands, walking up the hill into a huge yellow light. Every animal on the place is watching them go. In the corner, very small, two more figures stand at the gate. One of them is holding a bucket."], CH_,
       drawing({"poly": "0,520 0,380 400,240 800,360 800,520", "fill": "#9ac27a"}, {"circle": [420, 150, 140], "fill": "#f8e070"}, *stick(360, 200, 70), *stick(410, 190, 80, "#8a3a6a"), *stick(460, 210, 60, "#3a8a4a"), *stick(80, 400, 60, "#5a5a5a"), *stick(130, 400, 60, "#5a5a5a"))),
  # Teachings, verbatim from Part One
  "t_relationship": {"part": TE, "title": "Painted on the barn beam", "text": ["\"The land doesn't respond to control. It responds to relationship.\""], "source": "teaching"},
  "t_observation": {"part": TE, "title": "Carved on the garden stake", "text": ["\"Observation is the highest skill on a homestead.\""], "source": "teaching"},
  "t_death": {"part": TE, "title": "Burned into the butchery door", "text": ["\"Death is not avoidable at any scale... life and death are not opposites, one isn't good and one isn't bad, they are part of a circle, and feed one another.\""], "source": "teaching"},
  "t_rest": {"part": TE, "title": "On a plank over the woodpile", "text": ["\"The most productive thing you can do in winter is rest.\""], "source": "teaching"},
  "t_noone": {"part": TE, "title": "Scratched on the fire circle stone", "text": ["\"It is in being with the seasons, the cycles, the changes, that we find out who we actually are (which ironically is no one).\""], "source": "teaching"},
  "t_loop": {"part": TE, "title": "Chalked on the pig pen board", "text": ["\"The thing we seek is not a perfect homestead but a place where every output is someone else's input.\""], "source": "teaching"},
  "t_malleable": {"part": TE, "title": "Over the door in the earth", "text": ["\"May we be malleable, malleable with our ideas, our ideals, our beliefs, our bodies, our minds, our relationships.\""], "source": "teaching"},
  "t_circle": {"part": TE, "title": "The last line", "text": ["\"This book has no ending, for life is not a line but a holographic circle.\""], "source": "teaching"},
})
sk['micro_all']['title'] = "One with the small kingdom"
for k in ('page_juniper',): pass
save('skills.json', sk)

# ======================= ITEMS =======================
it = load('items.json'); I = it['items']
I['flyer']['look'] = "A hand-lettered flyer: FARM EGGS, GOAT CHEESE, SATURDAYS. JUNIPER RISE, UP GATE ROAD. FOLLOW THE CAIRNS. — Y. A small child has added a crayon goat in the corner."
I['letter']['name'] = "Yoshua's Letter"
I['letter']['look'] = "A letter in a quick, slanting hand."
I['letter']['actions'] = {"look": [R("\"To whoever comes next. We've gone on. Don't look for us: you'll understand later. The goats are Juniper and Bramble; Juniper is kind and Bramble is not. Moth the cat came with the house. The starter is older than our daughter. The compost will teach you everything if you let it. Look closer: there's a brass loupe in the herb drawer. My journal is scattered about the place, because she said a book you have to find is a book you'll actually read. And don't do any of this alone. Do it with your best friend. — Y.\"")]}
I['note']['actions']['look'] = [R("The note on the gatepost, in your own handwriting. You don't remember writing it. \"The land will feed you if you feed it first. Start with the compost. It's your turn again.\"", skill("page_gate"), i={"cycle": 1}), R(I['note']['look'], skill("page_gate"))]
I['pig_manure'] = {"name": "Bucket of Pig Bedding", "size": 2, "look": "Straw and manure from the pig pen. Nitrogen and carbon together, steaming. It belongs in the compost bay.", "glyph": {"shape": "bucket", "color": "#9a8a78", "fill": "#6a5030"}}
for keep in ('bucket', 'pail', 'loupe', 'key', 'stone', 'oldseed', 'feather', 'pitchfork', 'thermometer', 'bow', 'fire_plough', 'skillet', 'crock', 'seedjar'):
    if keep in I: I[keep]['keep'] = True
save('items.json', it)

# ======================= STORY TEXT FIXES (remove the old keeper) =======================
def fix_texts(o):
    if isinstance(o, dict): return {k: fix_texts(v) for k, v in o.items()}
    if isinstance(o, list): return [fix_texts(v) for v in o]
    if isinstance(o, str):
        s = o
        for a, b in [("the old keeper's", "Yoshua's"), ("The old keeper's", "Yoshua's"), ("the old keeper", "Yoshua"), ("The old keeper", "Yoshua"), ("old keeper's", "Yoshua's"),
                     ("an old man with a cane and very kind eyes", "a tall man with a quiet laugh, a woman who counted the change twice, and a small girl selling crayon drawings for a penny"),
                     ("in the old keeper's hand", "in Yoshua's hand"), ("Elias's grandmother's beans, 1952", "the oldest beans, saved forty seasons"), ("ELIAS'S GRANDMOTHER'S BEANS, 1952", "THE OLDEST BEANS. PLANT SOME, SAVE SOME."),
                     ("1952, the label said.", "Forty seasons saved, the label said."), ("neat, unhurried hand", "quick, slanting hand"), ("— W.", "— Y."), ("JUNIPER AMES", "WHOEVER COMES UP THE HILL"), ("to someone in the city: WHOEVER COMES UP THE HILL", "to WHOEVER COMES UP THE HILL")]:
            s = s.replace(a, b)
        return s
    return o
for f in json.load(open(D + 'index.json'))['rooms']:
    save('rooms/' + f, fix_texts(room(f)))
cfg = fix_texts(load('config.json'))

# ======================= ACTS, VERBS, THRESHOLDS =======================
cfg['acts'] = [
  {"title": "Survivor", "margin": "You made it up the hill."},
  {"title": "Tender", "margin": "You are no longer lost."},
  {"title": "Observer", "margin": "You have stopped hurrying.", "verbs": ["Listen", "Stay"]},
  {"title": "Unfolder", "margin": "You were never as solid as you thought.", "verbs": ["Soften", "Release"]},
  {"title": "Transcendent", "margin": "It is your turn."},
]
cfg['verbs'] += [{"id": "listen", "label": "Listen", "act": 3}, {"id": "stay", "label": "Stay", "act": 3}, {"id": "soften", "label": "Soften", "act": 4}, {"id": "release", "label": "Release", "act": 4}]
cfg['friendVerbs'].update({
  "listen": "You listen to {friend} breathing beside you. Neither of you needs to say anything.",
  "stay": "You stay with {friend} a while. The work can wait. This is the work.",
  "soften": "You let go of something you were holding against {friend}. You hadn't even noticed you were holding it.",
  "release": "You can't release {friend}. You notice you don't want to. That's allowed."})
cfg['deathTeaching'] = "\"Death is not avoidable at any scale... life and death are not opposites, one isn't good and one isn't bad, they are part of a circle, and feed one another.\""
SHELF = ANY(*[F(x) for x in ("st_potatoes", "st_onions", "st_squash", "st_cheese", "st_eggs", "st_kraut", "st_butter", "st_apples", "st_berries", "st_meat", "st_sauce", "st_chile")])
LOOP = ALL(F("bedsAmended"), ANY(F("tomatoesPicked"), F("dugPotatoes"), F("gotCabbage"), F("squashIn")), F("pigsFed"), F("pigManureIn"), {"skill": "milking"})
cfg['events'] = [e for e in cfg['events'] if e['id'] not in ('keeper',)]
cfg['events'] += [
  {"id": "act2", "room": "land", "if": ALL(ACTIS(1), {"evo": 18}, ANY(F("stoveLit"), F("winterFireLaid")), SHELF),
   "text": "<span class=\"phase\">At the far end of the north field</span>, where the grass meets the pines, a figure in a long coat is standing very still. It raises one hand, once. You blink, and the field is only a field. {Friend} saw it too. Neither of you says so.", "do": [{"act": 2}, {"evo": 2}]},
  {"id": "dream", "room": "land", "if": ALL(ACTIS(2), {"evo": 26}), "text": "That night you dream of a child on the hill above the orchard, sitting in the grass with a box of crayons, drawing you. When you wake there's crayon dust on the windowsill. Moth is sitting in it, unbothered.", "do": [{"evo": 1}]},
  {"id": "loopClosed", "if": ALL(LOOP, NF("loopClosed")), "text": "<span class=\"phase\">The loop closes.</span> Goat to compost to garden to kitchen to pigs and back to compost: every output has become someone else's input. You stand in the yard and feel it turning, like a slow wheel, and for the first time the homestead feels like it knows you.", "do": [sset("loopClosed"), {"evo": 5}, meter(spirit=2)]},
  {"id": "act3", "if": ALL(ACTIS(2), {"evo": 38}, F("loopClosed")), "text": "<span class=\"phase\">Something has slowed down.</span> Not the work. You. You notice you've stopped walking fast between chores. The pile hums at night now, and you can hear it from the kitchen.", "do": [{"act": 3}]},
  {"id": "aphids", "room": "garden", "if": ALL(A(3), NF("aphidsGone"), F("gotCabbage") if False else {}, NF("aphids")), "text": "The kale and the young cabbages are crawling with aphids, gray-green and clustered thick on the undersides of the leaves. Your hands itch to do something.", "do": [sset("aphids")]},
  {"id": "act4", "if": ALL(ACTIS(3), {"evo": 58}, F("nightVigil")), "text": "", "do": [{"act": 4}]},
  {"id": "figureWalks", "room": "land", "if": A(4), "text": "The long-coated figure walks beside you along the ditch for a while. It doesn't speak. Up close it's hard to see, like heat over a road. When you turn to look, there's only the ditch, and the water, and {friend} smiling at you strangely.", "do": [{"evo": 1}]},
  {"id": "act5", "if": ALL(ACTIS(4), {"evo": 82}, F("noticedFine")), "text": "<span class=\"phase\">The map folds.</span> The land, the barn, the kitchen, the orchard, the pile, the cellar, the hills: you are standing in all of them at once, a circle of every place you've tended, and in the middle of it the light from the child's last drawing. {Friend} takes your hand.", "do": [{"act": 5}, {"go": "circle"}]},
]
cfg['help'] = [h for h in cfg['help'] if 'keeper left pages' not in h]
cfg['help'] += ["<b>You will change.</b> As you learn, tend and pay attention, you'll find new ways of being: new verbs appear when you're ready for them. Your title is written quietly in the margin of your Notebook.",
                "<b>Listen</b> and <b>Stay</b> let you hear and wait instead of fix. <b>Soften</b> and <b>Release</b> let you stop pushing. Release an item in your pack to let it go."]

# Quest: remove the keeper's return, rename the mystery, add The Way
cfg['quests'] = [q for q in cfg['quests'] if "Keeper's Return" not in q['title']]
for q in cfg['quests']:
    if q['title'] == "The Keeper's Mystery":
        q['title'] = "The Family on the Hill"; q['text'] = "Who lived here? Where did they go?"
        q['doneText'] = "Yoshua, his partner and their daughter built a school, not a hideout. The lessons were on the wall all along."
        q['steps'][0] = {"t": "Gather their journal pages and drawings (see the Notebook)", "done": {"skill": ["page_cairn", "page_compost", "page_loft", "page_seed", "page_spring", "page_buttons", "page_juniper", "page_fire"]}}
        q['steps'][-1]['t'] = "Open the cedar drawer"
cfg['quests'].insert(1, {"title": "The Way", "text": "You are learning more than skills.",
  "steps": [
    {"t": "Survive: light the stove and fill a cellar shelf", "done": A(2)},
    {"t": "Tend: close the loop. Goat, compost, garden, kitchen, pigs.", "done": F("loopClosed"), "show": A(2)},
    {"t": "Observe: watch instead of fix. Sit with the fire through a whole night.", "done": A(4), "show": A(3)},
    {"t": "Unfold: find the door in the earth, and open it with an empty hand", "done": F("noticedFine"), "show": A(4)},
    {"t": "Be", "done": F("ascended"), "show": A(5)}], "done": F("ascended")})

# Endings: drop the keeper's, add Act V endings (chosen at the door), final line
cfg['endingList'] = [e for e in cfg['endingList'] if e['title'] != "The Keeper's Heir"]
FINAL = "\"This book has no ending, for life is not a line but a holographic circle.\""
W_ = cfg['endings']['win']['art']
light = [{"rect": [0, 0, 1536, 640], "fill": "#fff6e0", "r": 0}, {"brush": "glow", "x": 768, "y": 260, "r": 700, "color": "#ffe8a0", "o": .9, "id": "endglow"}, {"poly": "0,640 0,500 700,360 1536,480 1536,640", "fill": "#c8d8a0"}]
cfg['endingList'] = [
  {"id": "through", "title": "Everywhere", "art": light, "final": FINAL, "text": [
     "You and {friend} walk up the hill, hand in hand, into the light from the child's drawing. It doesn't hurt. It doesn't even feel like leaving. It feels like the moment just before you remember a word you've been reaching for.",
     "Behind you, the homestead hums: the pile, the brine, the starter, the goats, the roots trading in the dark. In front of you, three figures turn and wave, a tall man, a woman, a small girl with a crayon behind her ear.",
     "\"We are not going anywhere,\" she says. \"We are going everywhere.\""]},
  {"id": "stay", "title": "The Next Keeper", "art": W_, "final": FINAL, "text": [
     "You look at the light for a long time. Then you look back down the hill at the gate, and the road, and the silent town, and you think about whoever will wake up there next.",
     "You stay. You and {friend} tend the place through the winter, and the next, and the next. You write your own pages and hide them. You build a cairn a week, all the way down to the edge of town.",
     "Years later, on a gray morning with no power and no traffic, someone wakes in a silent city, finds a flyer on their refrigerator, and follows the little stacks of stones up the hill. Start a new game, and it will be them."]},
] + cfg['endingList']
cfg['epilogue'] = [e for e in cfg['epilogue'] if 'keeper' not in json.dumps(e['if']).lower() and 'Wendell' not in e['text'] and "old keeper" not in e['text']]
cfg['epilogue'] = [e for e in cfg['epilogue'] if 'deed' not in e['text']]
cfg['epilogue'].insert(0, {"if": F("mysterySolved"), "text": "<b>The child's last drawing</b> hangs in the kitchen now. Two small figures at the gate, one holding a bucket. You know who they are."})
cfg['bonusEndings'] = [b for b in cfg['bonusEndings'] if b['title'] != "Keeper of the Mystery"]
cfg['bonusEndings'].append({"title": "Reader of the Family", "skills": ["page_cairn", "page_gate", "page_compost", "page_loft", "page_fire", "page_seed", "page_spring", "page_buttons", "page_juniper", "page_drawdoor", "page_drawfigure", "page_drawlight", "page_last"]})
cfg['bonusEndings'].append({"title": "Keeper of the Teachings", "skills": ["t_relationship", "t_observation", "t_death", "t_rest", "t_noone", "t_loop", "t_malleable", "t_circle"]})
cfg['intro'][2] = "Above the town the foothills shine in the sun. Years ago a family up there sold eggs on Saturdays: a tall man, a quiet woman, a small girl with crayons. They left a trail of little stacked stones for whoever might follow."
save('config.json', cfg)

# ======================= ACT I: practical hints of magic =======================
k = room('kitchen.json')
k['hotspots'].append(hs("lamp", "Oil Lamp", [920, 180, 70, 90], {
  "look": [R("The lamp glows on its own, very softly, with no oil in it. You've stopped asking.", i=A(4)), R("An oil lamp on the shelf by the window. You touch the glass chimney: it's warm. Still warm. Nobody has lit it, and there's no oil in the reservoir. You take your hand back.")],
  "listen": R("A sound like someone humming in the next room, just below hearing.", {"evo": 1}), "use": "There's no oil. It's warm anyway."},
  art=[{"path": "M935 260 q20 -50 40 0 Z", "fill": "#c8a040"}, {"rect": [945, 190, 20, 45], "fill": "#e8f0f0", "opacity": .7, "r": 8}, {"if": A(3), "brush": "glow", "x": 955, "y": 215, "r": 60, "color": "#ffd890", "o": .5, "id": "lampglow"}]))
k['hotspots'].append(hs("radio", "Old Radio", [960, 470, 90, 70], {
  "look": "A wooden battery radio on the counter. The batteries are long dead. It's not plugged into anything.",
  "use": [R("Static. Then, out of nothing, very far away, a voice like a woman reading slowly: \"...we... are... not...\" And then static again. The radio has no batteries.", sset("radio3"), i=ACTIS(1, 2, 3)),
          R("Static. Then the voice, closer: \"...we... are... not... leaving.\" The fourth word. You've been waiting all summer for the fourth word.", sset("radio4"), {"evo": 2}, i=ACTIS(4)),
          R("No static at all. Just her voice, warm, close, as if she were leaning over your shoulder: \"We are not leaving. We are arriving.\"", {"evo": 1}, i=A(5))],
  "listen": [R("You put your ear to the speaker. \"...we... are... not...\" Then breathing, maybe, or wind.", i=ACTIS(1, 2, 3)), R("\"...leaving,\" it says, so softly. \"We are not leaving.\"", sset("radio4"), {"evo": 2}, i=A(4))]},
  art=[{"rect": [965, 480, 80, 56], "fill": "#7a5034", "r": 10}, {"circle": [990, 508, 14], "fill": "#3a2a1a"}, {"rect": [1012, 494, 24, 8], "fill": "#e8d8a0"}]))
wb = hsfind(k, 'woodbox'); wb['actions']['open'] = [R("You dig under the kindling. A page, folded small.", skill("page_quiet"), i=A(3)), R("Kindling, dry and waiting.")]
save('rooms/kitchen.json', k)
o_ = room('orchard.json'); ap = hsfind(o_, 'apples')
ap['actions']['look'] = [R("The apples are ripe, every one, at once, glowing. Tucked into the crook of the oldest tree, a folded page.", skill("page_turn"), i=A(5)),
  R("Up close, the apples look painted: each one a perfect stroke of red over gold, as if an unseen hand finished them in the night. You touch one. It's an apple.", i=ALL(ACTIS(1, 2), PH("Late Summer"))), *ap['actions']['look']]
ap['actions']['stay'] = [R("You stay in the orchard as the light goes. The bees slow. The shadows slow. Then time itself slows, until a single falling leaf takes as long as a whole thought. When it touches the grass, it's dark, and you've been here an hour.", {"evo": 2}, meter(spirit=1), i=A(3))]
save('rooms/orchard.json', o_)
bn = room('barn.json'); gts = hsfind(bn, 'goats')
gts['actions']['look'] = [R("Juniper watches you with a patience that is almost unsettling, as if she knows exactly how this all turns out and has decided to let you find out for yourself.", i=ACTIS(1)), R("Juniper and Bramble, chewing, watching. Lately when you look at them, they look back.", i=A(2))] + ([gts['actions']['look']] if isinstance(gts['actions']['look'], str) else gts['actions']['look'])
gts['actions']['listen'] = R("You listen to the goats: chewing, the small creak of the barn, Bramble's stomach. Underneath it all, a hum, like the whole barn is purring.", {"evo": 1})
# relationship puzzle at the stanchion (Act II) and ceremony (Act IV)
st = hsfind(bn, 'stanchion')
st['actions']['make'].insert(0, R("", CH("Juniper won't get up on the stand today. She plants her feet and looks at you.",
    O("Take her collar and pull her up. She's done it a hundred times.", R("You pull. She pulls back, harder. She's stronger than she looks, and she has all day. The land doesn't respond to control. Try something else.", meter(spirit=-1))),
    O("Stand beside her. Offer the grain. Wait. Ask.", R("You stand next to her, grain in your open hand, and wait. You say, out loud, \"Would you?\" After a long minute she steps up onto the stand as if it were her idea. It was. You learn something you'll be learning for years.", sset("goatAsked"), {"evo": 3}, skill("t_relationship")))), i=ALL(A(2), NF("goatAsked"), {"friend": True})))
for r_ in st['actions']['make']:
    if r_.get('do') and isinstance(r_['do'][0], dict) and 'choice' in r_['do'][0] and 'How do you milk' in r_['do'][0]['choice']['prompt']:
        r_['do'][0]['choice']['options'].insert(1, O("Slowly, as a ceremony: thank her, hum to her, and milk clean and unhurried.", R("You thank Juniper before you begin, out loud, and mean it. You milk slowly, humming, {friend} humming the harmony. The milk rings into the pail. It is the same chore it always was. It feels entirely different.", swap("pail", "milk"), mark("milkedAt"), unset("dirtyMilk"), clock(0.5), skill("milking"), meter(spirit=2), {"evo": 2}), i=A(4)))
# pigs: the loop
bn['hotspots'].append(hs("pigs", "Pig Pen", [1180, 780, 340, 220], {
  "look": [R("Two pigs, Turnip and Fig, deeply asleep in clean straw, full of whey and windfalls. A board on the pen is chalked with a diagram: goat, pile, garden, kitchen, pigs, arrows in a circle.", i=F("pigsFed")),
           R("Two pigs, Turnip and Fig, pink-and-black and very interested in you. A board on the pen gate is chalked with a circle of arrows: GOAT → PILE → GARDEN → KITCHEN → PIGS → PILE. Under it, a line in chalk.")],
  "use": [R("You tip the scraps over the fence. Turnip and Fig fall on them like it's a holiday. Kitchen waste, turned into pigs. And pigs, turned into compost.", take("scraps"), sset("pigsFed"), {"evo": 2}, w="scraps"),
          R("You pour the whey from the cheese into their trough. They drink it like it's the best thing that ever happened. Maybe it is.", sset("pigsFed"), {"evo": 2}, w="cold_milk"),
          R("You toss in the windfall apples. Joy, in pig form.", take("apples"), sset("pigsFed"), {"evo": 2}, w="apples"),
          R("You fork a bucket of the pigs' straw bedding and manure. It's steaming, rich: the pigs' output, about to be the pile's input.", swap("bucket", "pig_manure"), w="bucket")],
  "speak": "You tell the pigs about your day. They are extremely supportive.", "listen": R("Grunting, snuffling, a happy sigh. The sound of something with no worries at all.", {"evo": 1}),
  "make": R("You read the chalk line on the board.", skill("t_loop"))},
  art=[{"rect": [1190, 820, 320, 160], "fill": "#8a6a48"}, {"brush": "planks", "area": [1190, 820, 320, 30], "dir": "h", "w": 30, "color": "#7a5a3a"}, {"ellipse": [1290, 930, 56, 30], "fill": "#e8a8a0"}, {"ellipse": [1420, 940, 52, 28], "fill": "#3a2a2a"}, {"ellipse": [1416, 932, 18, 12], "fill": "#e8a8a0"}, {"rect": [1200, 790, 120, 40], "fill": "#3a3a3a", "r": 4}]))
hsfind(bn, 'pigs')['actions']['look'][1]['do'] = [skill("t_loop")]
bn['hotspots'].append(hs("beam", "Painted Beam", [500, 300, 500, 40], {"look": R("Painted along the beam over the stalls, in faded green letters: THE LAND DOESN'T RESPOND TO CONTROL. IT RESPONDS TO RELATIONSHIP. Pinned behind it, a folded page.", skill("t_relationship", "page_control"))},
  art=[{"rect": [500, 306, 500, 26], "fill": "#6a8a5a", "opacity": .35, "noEdge": True}]))
save('rooms/barn.json', bn)
cp = room('compost-yard.json')
# pig bedding counts as a green for a layer; and it closes the loop
bb = hsfind(cp, 'buildbay')
bb['actions']['use'].insert(0, R("You fork the pig bedding onto the pile in a good thick layer. The pigs' output, the pile's input.", swap("pig_manure", "bucket"), sset("pigManureIn"), {"evo": 2}, w="pig_manure"))
hb = hsfind(cp, 'hotbay')
hb['actions']['use'].insert(0, R("You fork the pig bedding into the hot pile as you turn it. The heat-lovers will make short work of it.", swap("pig_manure", "bucket"), sset("pigManureIn"), {"evo": 2}, w="pig_manure"))
hb['actions']['look'] = [R("In the middle bay, the pile breathes. Where the steam rises, for half a second, you see the shape of a small arched door, lit from inside. Then it's steam.", i=A(4)), R("At night you can hear it from here: the pile hums, a low, contented sound, like a hive.", i=ALL(A(1), PH("High Summer"), NF("hotDone"), F("hotPile")))] + hb['actions']['look']
hb['actions']['listen'] = R("You put your ear close to the hot pile. It's working: a crackle, a seethe, billions of small appetites, a sound like distant applause. The pile is alive and it knows you're there.", {"evo": 2})
agb = hsfind(cp, 'agebay')
agb['actions']['open'] = [R("Between the slats of the bay, a folded crayon drawing.", skill("page_drawdoor"), i=A(2)), R("Just slats and compost.")]
agb['actions']['look'] = [R("Between the slats of the aging bay, the corner of a folded piece of paper.", i=ALL(A(2), {"not": {"skill": "page_drawdoor"}}))] + agb['actions']['look']
save('rooms/compost-yard.json', cp)

# ======================= ACT II: relate =======================
bd = room('build.json'); wl = hsfind(bd, 'wall')
wl['actions']['open'] = [R("In a niche in the cob, packed with straw, a page.", skill("page_wall"), i=F("cobDone")), R("Solid cob. There's a little niche near the top, but it's out of reach until the wall is built up.")]
save('rooms/build.json', bd)
gd = room('garden.json')
beds = hsfind(gd, 'beds')
beds['actions']['speak'] = [R("You sing to the tomatoes. Badly. {Friend} joins in, worse. You'd swear the plants lean toward you a little. Over the next week they put on growth you can't explain.", sset("sangToTomatoes"), {"evo": 2}, meter(spirit=1), i=ALL(F("tomatoesPlanted"), A(2), NF("sangToTomatoes"))),
  R("You hum to the beds as you work.", i=F("tomatoesPlanted"))]
beds['actions']['listen'] = R("You kneel and listen to the soil. Under the quiet, a faint crackle and seethe: the root market, open for business. In the low sun you could swear the dirt is faintly colored, gold where the fungi run.", {"evo": 2})
# ======================= ACT III: watch =======================
gd['hotspots'].append(hs("aphids", "Aphids on the Kale", [690, 840, 330, 120], {
  "look": [R("Gone. Ladybugs on every leaf, fat and slow. The kale is unharmed.", i=F("aphidsGone")), R("Aphids, gray-green and thick under the kale and cabbage leaves. Some leaves are curling. Your hands itch to do something about it.")],
  "use": [R("You spray the leaves with soapy water. It knocks some aphids off. Tomorrow there are more. Fixing it is making you busy, not making it better.", meter(spirit=-1), w="*")],
  "take": R("You pick them off by hand for an hour. Your fingers are green and sticky. Tomorrow there are more. Something here wants a different kind of attention."),
  "stay": [R("Already gone.", i=F("aphidsGone")),
           R("You resist the urge. You sit on the edge of the bed with {friend} and watch. Just watch, every morning, for three days. On the second day, a ladybug. On the third, dozens, and lacewing eggs on their little stalks, and a wren working the rows. By the end of the week the aphids are gone, and you did nothing at all. Observation, not reaction.", sset("aphidsGone"), unset("aphids"), {"evo": 4}, meter(spirit=1), clock(1.5), skill("t_observation"))],
  "listen": R("A faint, busy sound from the leaves. Then, from the hedge, a lighter one: wings. Something is coming. Maybe you just need to let it.")},
  i=ALL(F("aphids"), NF("aphidsGone")), art=[{"brush": "speckle", "area": [700, 860, 310, 80], "n": 120, "colors": ["#8a9a6a", "#a8b880"], "size": 2.5}]))
gd['hotspots'].append(hs("stake", "Garlic Stake", [600, 690, 50, 60], {
  "look": R("The garlic bed's stake. Carved down its length: OBSERVATION IS THE HIGHEST SKILL ON A HOMESTEAD.", skill("t_observation")),
  "stay": [R("You sit with the garlic bed in the early light, every morning for a week, doing nothing but looking. Under the stake, wedged in the soil, a page in a tin.", skill("page_garlic"), {"evo": 2}, clock(1), i=A(3)), R("You look at the stake. It looks back, in its way.")]},
  art=[{"rect": [618, 690, 12, 60], "fill": "#8a6a48"}]))
save('rooms/garden.json', gd)
# the night vigil at the fire circle
fr = room('fire.json'); ring = hsfind(fr, 'ring')
ring['actions']['stay'] = [R("You sit by the fire, but it's broad day and the night is far off. Come back when the fire's lit and you're ready to sit through the dark.", i=NF("fireMade")),
  R("You sit at the fire, and you stay. The sun goes. The stars come. {Friend} feeds the fire and doesn't speak. Your legs ache, then stop aching. Around the darkest hour the fire burns down to a red eye, and something answers: not a sound, exactly. A presence on the far side of the circle, attentive, warm, the way a field is attentive. It stays with you until the sky grays. When the sun comes up you are not the person who sat down.", sset("nightVigil"), {"evo": 8}, meter(spirit=3), clock(1), i=A(3)),
  R("You sit by the fire a long while. It's good. Something in you isn't ready to stay all night yet.", meter(spirit=1))]
ring['actions']['listen'] = R("The fire talks: pops, sighs, the hiss of sap. If you listen long enough it sounds almost like a language.", {"evo": 1})
fr['hotspots'].append(hs("stone", "Carved Stone", [380, 690, 160, 60], {"look": R("A flat stone by the bench, words scratched into it: IT IS IN BEING WITH THE SEASONS, THE CYCLES, THE CHANGES, THAT WE FIND OUT WHO WE ACTUALLY ARE (WHICH IRONICALLY IS NO ONE).", skill("t_noone"))}))
save('rooms/fire.json', fr)
bt = room('butchery.json'); door = {"look": R("Burned into the inside of the butchery door, in careful letters: DEATH IS NOT AVOIDABLE AT ANY SCALE... LIFE AND DEATH ARE NOT OPPOSITES, ONE ISN'T GOOD AND ONE ISN'T BAD, THEY ARE PART OF A CIRCLE, AND FEED ONE ANOTHER. A butcher's apron hangs beside it.", skill("t_death")),
  "open": [R("In the apron pocket, a folded page.", skill("page_circle"), i=A(3)), R("An apron, clean and folded. Nothing in the pockets that you can find. Yet.")]}
bt['hotspots'].append(hs("teach", "Butchery Door", [0, 140, 120, 600], door))
save('rooms/butchery.json', bt)
ld = room('land.json'); sw = hsfind(ld, 'seasoned')
sw['actions']['look'] = [R("Split, stacked off the ground on rails, covered on top, open to the wind. A plank nailed over the woodpile reads: THE MOST PRODUCTIVE THING YOU CAN DO IN WINTER IS REST.", skill("firewood", "t_rest"))]
sw['actions']['stay'] = R("You sit on the woodpile in the low autumn sun and rest. Actually rest. Not planning, not counting. Just resting. It turns out to be the hardest chore on the place.", {"evo": 2}, meter(spirit=1), clock(1))
# residents at the edge of seeing (Act IV+)
ld['art'] = ld['art'] + [{"if": A(4), "group": [{"rect": [1430, 470, 26, 110], "fill": "#f0ecff", "opacity": .35, "r": 13, "noEdge": True}, {"circle": [1443, 456, 15], "fill": "#f0ecff", "opacity": .35, "noEdge": True},
   {"rect": [1466, 490, 22, 92], "fill": "#f0ecff", "opacity": .3, "r": 11, "noEdge": True}, {"circle": [1477, 478, 12], "fill": "#f0ecff", "opacity": .3, "noEdge": True},
   {"rect": [1498, 520, 16, 60], "fill": "#f0ecff", "opacity": .3, "r": 8, "noEdge": True}, {"circle": [1506, 510, 9], "fill": "#f0ecff", "opacity": .3, "noEdge": True}]}]
ld['hotspots'].append(hs("northfield", "North Field", [1380, 430, 156, 160], {
  "look": [R("Three shapes at the edge of the trees, a tall one, a middle one, a small one, like heat over a road. They don't move. They don't need to.", i=A(4)), R("The north field, where the grass meets the pines. Sometimes, out of the corner of your eye, there's someone standing there.", i=A(2)), R("The north field, running up to the pines.")],
  "speak": [R("You lift your hand to the shapes at the edge of the trees. The small one lifts hers back.", {"evo": 2}, i=A(4)), R("You call hello toward the trees. The wind answers. Probably the wind.")],
  "listen": R("From the north field: wind in the grass, and under it, for a moment, a child laughing.", {"evo": 1}, i=A(3))}))
ld['exits'].append({"to": "circle", "label": "The circle", "show": A(5)})
save('rooms/land.json', ld)
hb2 = room('herbs.json'); lp = hsfind(hb2, 'loupe')
lp['actions']['look'] = [R("The little drawer. At the back, under the seed packets, a crayon drawing you didn't notice before.", i=A(3))] + ([lp['actions']['look']] if isinstance(lp['actions']['look'], str) else lp['actions']['look'])
lp['actions']['take'] = [R("You slide the drawing out from under the seed packets.", skill("page_drawfigure"), i=A(3)), R("Just seed packets.")]
save('rooms/herbs.json', hb2)

# ======================= ACT IV: the door in the earth =======================
ce = room('cellar.json')
ce['hotspots'].append(hs("deepdoor", "Low Door in the Earth", [40, 120, 160, 360], {
  "look": [R("The low door stands open. Earth-warm light comes from beyond it.", i=F("deepOpen")),
           R("Behind the potato bins, set into the bare earth of the hillside, a low wooden door with no handle and no lock. Carved on the lintel stone: MAY WE BE MALLEABLE. You push it. It doesn't move. You push harder. Nothing.", skill("t_malleable"), i=A(4)),
           R("Behind the potato bins, the back wall is bare earth. Once, in the lantern light, you thought you saw the outline of a low door in it. Probably roots.")],
  "open": [R("It's open.", i=F("deepOpen")), R("You push. Pull. Brace your feet and heave. It's like pushing the hill. The harder you push, the more solid it gets.", i=A(4)), R("Just earth.")],
  "use": R("Nothing you're holding will open it. Your hands are too full, maybe."),
  "soften": [R("It's open.", i=F("deepOpen")),
             R("You soften toward the door. But your hands are full of things: tools, jars, plans. The door waits, patient as a goat. (Set down what you carry, or release it. Some doors only open to an empty hand.)", i=ALL(A(4), {"handsEmpty": False})),
             R("You set down everything. Your hands are empty. You stop pushing, and stop wanting it to open, and just rest your open palm against the wood. It's warm. The door swings inward on its own, without a sound. The key was the hand you stopped clenching.", sset("deepOpen"), {"evo": 5}, i=A(4)), R("You lean against the earth wall. It's cool and solid. Just a wall.")],
  "stay": [R("You stay with the door, empty-handed, until it opens on its own. It does.", sset("deepOpen"), {"evo": 4}, i=ALL(A(4), {"handsEmpty": True}, NF("deepOpen"))), R("You stand before the door. Your hands are full. You can feel how full.", i=ALL(A(4), NF("deepOpen")))]},
  art=[{"if": A(4), "group": [{"rect": [60, 150, 120, 320], "fill": "#6a4a30", "r": 40}, {"rect": [70, 120, 100, 30], "fill": "#8a8478"}]}, {"if": F("deepOpen"), "group": [{"rect": [66, 160, 108, 300], "fill": "#f4e0a8", "r": 38}, {"brush": "glow", "x": 120, "y": 300, "r": 220, "color": "#ffe8a0", "o": .6, "id": "deepglow"}]}]))
ce['exits'].append({"to": "underhill", "label": "Through the low door", "show": F("deepOpen")})
save('rooms/cellar.json', ce)
under = {"id": "underhill", "name": "The Room Under the Hill", "ambient": ["aura", "drip"], "music": False,
  "first": "Beyond the low door the earth opens into a round room, warm as bread, lit by nothing you can see. Roots come down through the ceiling like the ribs of a basket. The walls are covered, every inch, with crayon drawings and handwriting: hers, his, the child's. It smells like the compost, the cellar and the cob oven all at once. In the middle there's nothing at all, just a soft floor, worn smooth, as if people sat here often.",
  "desc": [R("The round room under the hill, its walls covered in drawings and handwriting.")],
  "art": [B("bg", c1="#f8e8c0", c2="#c89a60", c3="#5a3a20", id="uh"), B("glow", x=768, y=480, r=620, color="#fff4d0", o=.7, id="uh1"),
          B("hyphae", area=[0, 0, 1536, 300], n=26, color="#e8c890")] + [sh for k in range(18) for sh in [
          {"rect": [80 + (k * 137) % 1300, 260 + (k * 61) % 420, 90, 70], "fill": "#fbf6e8", "opacity": .85, "r": 4},
          {"circle": [110 + (k * 137) % 1300, 290 + (k * 61) % 420, 9], "fill": "none", "stroke": ["#3a3a8a", "#8a3a6a", "#3a8a4a", "#c8902a"][k % 4], "width": 3},
          {"line": [110 + (k * 137) % 1300, 299 + (k * 61) % 420, 110 + (k * 137) % 1300, 318 + (k * 61) % 420], "stroke": ["#3a3a8a", "#8a3a6a", "#3a8a4a", "#c8902a"][k % 4], "width": 3},
          {"ellipse": [145 + (k * 137) % 1300, 312 + (k * 61) % 420, 16, 9], "fill": ["#efe6d8", "#f4c838", "#6a9a48", "#c8402a"][(k + 1) % 4]},
          {"path": f"M{88 + (k * 137) % 1300} {322 + (k * 61) % 420} q20 -8 40 0 t36 0", "stroke": "#6a9a48", "width": 2.5}]] + [
          {"ellipse": [768, 900, 420, 80], "fill": "#e8c890", "opacity": .6}],
  "hotspots": [
    hs("walls", "The Walls", [60, 240, 1420, 480], {"look": R("Drawings of goats, the pile with a door in it, the fire circle, the tall man in the long coat. Scrawled between them in his hand, a line, and in another place, another. You read them all.", skill("page_noone")),
       "listen": R("If you hold still, the walls murmur: three voices, laughing at something, far away and very close.", {"evo": 2})}),
    hs("lintel", "Lintel Stone", [620, 40, 300, 120], {"look": R("On the underside of the lintel, scratched with a nail, his hand again.", skill("page_wave"))}),
    hs("floor", "The Worn Floor", [348, 820, 840, 160], {
      "look": "The floor in the middle of the room, worn smooth and soft by people sitting.",
      "stay": [R("You've already noticed.", i=F("noticedFine")),
               R("You sit down in the middle of the room, and you stay. For a long time you think about the winter, and the cellar, and whether there's enough. Then, slowly, you stop. Nothing is wrong. Nothing has ever been wrong, really, under all the worrying. You are breathing. {Friend} is breathing. The roots are breathing. You stop trying to survive, and notice you are fine.", sset("noticedFine"), {"evo": 8}, meter(spirit=3))],
      "release": R("You let go of the last thing you didn't know you were carrying: the idea that you had to earn being here. The room gets a little brighter.", {"evo": 2})}),
  ],
  "exits": [{"to": "cellar", "label": "Back through the low door"}],
  "friend": [R("\"I don't feel like I'm underground. I feel like I'm inside something that's glad we came.\""), R("\"Look. That's us. At the gate. In the drawing.\"")]}
save('rooms/underhill.json', under)
# calendar compartment: the school reveal
cal = room('calendar.json'); cm = hsfind(cal, 'compartment')
TXT = "Inside the cedar drawer: a photograph of a tall man, a quiet woman and a small girl in front of a half-built cob wall, all three laughing at something outside the frame. A crayon drawing, the last one. And a note in her small, precise hand."
cm['actions']['open'] = [R("Empty now, but for the smell of cedar.", i=F("mysterySolved")), R(TXT, sset("mysterySolved"), skill("page_last", "page_drawlight"), meter(spirit=3), {"evo": 4})]
cm['actions']['take'] = cm['actions']['open']
save('rooms/calendar.json', cal)
pn = room('pantry.json'); spc = hsfind(pn, 'spices')
spc['actions']['open'] = R("You unscrew the jar labeled \"DO NOT.\" It's full of small buttons, every color. Under them, folded small, a note.", meter(spirit=1), skill("page_buttons"))
save('rooms/pantry.json', pn)

# ======================= ACT V: the circle =======================
vign = []
def mini(kind, cx, cy):
    if kind == 'pile': return [{"rect": [cx-60, cy-10, 36, 50], "fill": "#7a5a3a"}, {"rect": [cx-18, cy-10, 36, 50], "fill": "#7a5a3a"}, {"rect": [cx+24, cy-10, 36, 50], "fill": "#7a5a3a"}, {"ellipse": [cx, cy, 16, 14], "fill": "#4a3424"}, {"path": f"M{cx-6} {cy-14} q-6 -16 4 -30 M{cx+6} {cy-14} q6 -16 -4 -30", "stroke": "#fff", "width": 3, "opacity": .7}]
    if kind == 'barn': return [{"rect": [cx-40, cy-10, 80, 55], "fill": "#8a3a28"}, {"poly": f"{cx-48},{cy-10} {cx},{cy-46} {cx+48},{cy-10}", "fill": "#5a5048"}, {"rect": [cx-14, cy+10, 28, 35], "fill": "#3a2414"}, {"line": [cx-14, cy+10, cx+14, cy+45], "stroke": "#e8d8c8", "width": 3}]
    if kind == 'garden': return [{"rect": [cx-60, cy-30+k*26, 120, 16], "fill": "#4a3424"} for k in range(3)] + [{"circle": [cx-45+j*22, cy-34+k*26, 7], "fill": "#5a9a3a"} for k in range(3) for j in range(5)]
    if kind == 'cellar': return [{"rect": [cx-60, cy+20, 120, 8], "fill": "#6a4a30"}] + [{"ellipse": [cx-40+j*28, cy+8, 12, 16], "fill": c} for j, c in enumerate(["#b8a888", "#c8402a", "#d08a3a", "#e8d8a0"])] + [{"rect": [cx-60, cy-24, 120, 8], "fill": "#6a4a30"}, {"circle": [cx-30, cy-34, 9], "fill": "#b89060"}, {"circle": [cx, cy-34, 9], "fill": "#b89060"}, {"circle": [cx+30, cy-34, 9], "fill": "#c89a5a"}]
    if kind == 'kitchen': return [{"rect": [cx-40, cy-10, 60, 55], "fill": "#2a2a2e"}, {"rect": [cx-30, cy+15, 40, 24], "fill": "#e8823a"}, {"rect": [cx-18, cy-60, 14, 50], "fill": "#3a3a3e"}, {"ellipse": [cx+42, cy+20, 22, 14], "fill": "#b8783a"}]
    if kind == 'orchard': return [{"rect": [cx-6, cy, 12, 50], "fill": "#6a4a30"}, {"circle": [cx, cy-14, 42], "fill": "#6a8a3a"}] + [{"circle": [cx-26+(j*17)%52, cy-30+(j*13)%34, 6], "fill": "#c8402a"} for j in range(7)]
    if kind == 'hills': return [{"poly": f"{cx-70},{cy+30} {cx-20},{cy-40} {cx+20},{cy} {cx+50},{cy-30} {cx+80},{cy+30}", "fill": "#7a8a6a"}, {"path": f"M{cx-10} {cy+50} q20 -30 0 -50 t10 -40", "stroke": "#8ab0c8", "width": 7}, {"poly": f"{cx+40},{cy-10} {cx+30},{cy+20} {cx+50},{cy+20}", "fill": "#3f5a3a"}]
    if kind == 'cob': return [{"rect": [cx-60, cy-20, 120, 60], "fill": "#b0785a", "r": 16}, {"rect": [cx-16, cy, 32, 40], "fill": "#3a2a1c", "r": 14}, {"path": f"M{cx-66} {cy-18} q66 -40 132 0", "fill": "#6a9a48"}]
    return []
for i_, (cx, cy) in enumerate([(768, 140), (1110, 260), (1250, 540), (1110, 820), (768, 920), (420, 820), (280, 540), (420, 260)]):
    kind = ['pile', 'barn', 'garden', 'cellar', 'kitchen', 'orchard', 'hills', 'cob'][i_]
    c_ = ['#e8dcb0', '#d8e4c8', '#d8e8c0', '#c8b8a0', '#e8d4b0', '#d8e8c8', '#d0dce0', '#e8d0b8'][i_]
    vign += [{"circle": [cx, cy, 112], "fill": "#fbf6e8"}, {"circle": [cx, cy, 100], "fill": c_}] + mini(kind, cx, cy) + [{"circle": [cx, cy, 100], "fill": "none", "stroke": "#f0d890", "width": 5}]
figs = []
for (fx, fy, h, op) in [(720, 470, 130, .5), (770, 480, 115, .45), (812, 520, 70, .5)]:
    figs += [{"rect": [fx - h * .13, fy, h * .26, h * .8], "fill": "#e8d8b0", "opacity": op, "r": h * .13, "noEdge": True}, {"circle": [fx, fy - h * .1, h * .14], "fill": "#e8d8b0", "opacity": op, "noEdge": True}]
circle = {"id": "circle", "name": "The Circle", "ambient": ["aura", "bells"], "music": False,
  "first": "Every place you have tended stands around you at once, in a ring: the pile, the barn, the beds, the cellar, the kitchen, the orchard, the hills, the cob wall. Old chores move around the circle on their own, like a dance: a fork turning, a pail ringing, dough folding, a goat stepping up onto the stand. In the middle, the light from the child's last drawing. {Friend}'s hand is in yours.",
  "desc": [R("The circle of every place you've tended, and the light in the middle.")],
  "art": [B("bg", c1="#fffbe8", c2="#f4dca8", c3="#c8a8e0", id="cir"), B("glow", x=768, y=530, r=520, color="#fff8d8", o=.95, id="cir1")] + vign + [
          {"circle": [768, 530, 190], "fill": "#fff8e0", "opacity": .9}, B("glow", x=768, y=530, r=300, color="#ffffff", o=.9, id="cir2")] + figs,
  "hotspots": [
    hs("ring", "Every Place at Once", [160, 20, 1216, 990], {"look": "The ring of every place you tended. Each one is still going: the pile steaming, the brine fizzing, Juniper chewing, the oven warm. None of it needs you, and all of it is glad of you.",
       "listen": R("Every place hums its own note. Together they make a chord you've been hearing all year without knowing it.", {"evo": 1})}),
    hs("hand", "{Friend}'s Hand", [560, 760, 420, 120], {"look": "{Friend}'s hand in yours. Calloused now. Dirt in the creases. Warm.", "speak": "\"Whatever you choose,\" {friend} says, \"I'm with you. That was always the point.\"",
       "release": "You loosen your grip on {friend}'s hand, and they don't let go. Neither do you. That's what this was about."}),
    hs("light", "The Light", [578, 340, 380, 380], {
      "look": R("The light in the middle of the circle. In it, three figures, a tall man, a woman, a small girl with a crayon behind her ear, turn toward you and wait. They aren't calling you. They're just glad you came.", skill("page_door", "page_everywhere")),
      "listen": R("From inside the light, a child's voice: \"Papa, they're here. The ones with the bucket.\"", skill("page_door")),
      "use": R("You can't use the light. You can only choose.", ),
      "stay": R("", CH("The door is the same door. It has been in the compost, the oven, the gate, the stars. What do you do?",
          O("Step through, together.", R("", sset("ascended"), skill("t_circle"), {"ending": "through"})),
          O("Stay, and tend, for whoever comes next.", R("", sset("ascended"), skill("t_circle"), {"ending": "stay"})),
          O("Not yet. Stand here a little longer.", R("You stand in the circle a little longer. There's no hurry. There was never any hurry.")))),
      "open": R("", CH("The door is the same door. It has been in the compost, the oven, the gate, the stars. What do you do?",
          O("Step through, together.", R("", sset("ascended"), skill("t_circle"), {"ending": "through"})),
          O("Stay, and tend, for whoever comes next.", R("", sset("ascended"), skill("t_circle"), {"ending": "stay"})),
          O("Not yet. Stand here a little longer.", R("You stand in the circle a little longer. There's no hurry. There was never any hurry."))))}),
  ],
  "exits": [{"to": "land", "label": "Walk back into the land for now"}],
  "friend": [R("\"I'm not scared. I thought I would be.\""), R("\"Whichever way. Together.\"")]}
save('rooms/circle.json', circle)

idx = load('index.json')
for f in ('underhill.json', 'circle.json'):
    if f not in idx['rooms']: idx['rooms'].append(f)
save('index.json', idx)
# tidy leftovers from the old keeper story
_it = fix_texts(load('items.json')); _it['items']['note']['look'] = _it['items']['note']['look'].replace('In a neat, unhurried hand', 'In a quick, slanting hand'); _it['items']['note']['actions']['look'][1]['text'] = _it['items']['note']['look']; save('items.json', _it)
sk2 = load('skills.json'); sk2.pop('keeper_wisdom', None); save('skills.json', sk2)
it2 = load('items.json'); it2['items'].pop('seedjar', None); save('items.json', it2)
cf2 = load('config.json')
cf2['epilogue'] = [e for e in cf2['epilogue'] if 'keeperHome' not in json.dumps(e) and 'keeperBlessed' not in json.dumps(e) and 'keeperTurned' not in json.dumps(e)]
cf2['endingList'] = [e for e in cf2['endingList'] if 'keeperHome' not in json.dumps(e.get('if', {}))]
for e in cf2['endingList']:
    if 'if' in e: e['if'] = json.loads(json.dumps(e['if']).replace('{"flag": "keeperHome"}, ', '').replace(', {"flag": "keeperHome"}', ''))
save('config.json', cf2)
print('post4 ok')
