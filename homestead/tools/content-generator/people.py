"""The people: the family who lived here (Yoshua, Aja and their daughter Amiya), discovered
through their journals, notes and drawings, and three living neighbours you meet: Farmer
John Clay in the butchery, Trevor in the barn, Emma at the fire circle. Their lines draw on
"Doing It With Your Best Friend". Edits the JSON in place; safe to re-run."""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
FILES = {'compost': 'compost-yard.json'}
def rp(rid): return os.path.join(C, 'rooms', FILES.get(rid, rid + '.json'))
def load(p): return json.load(open(p))
def save(p, d): json.dump(d, open(p, 'w'), indent=2, ensure_ascii=False)

# 1. Name the family everywhere.
SWAPS = [
  ("Yoshua, his partner and their daughter", "Yoshua, Aja and their daughter Amiya"),
  ("The starter is older than our daughter", "The starter is older than Amiya"),
  ("My daughter helped", "Amiya helped"),
  ("my daughter cheering", "Amiya cheering"),
  ("My daughter said, 'That's the circle.' She is five.", "Amiya said, 'That's the circle.' She is three."),
  ("She says I should stop writing riddles", "Aja says I should stop writing riddles"),
  ("The buttons are hers.", "The buttons are Amiya's."),
  ("hers, his, the child's", "Aja's, Yoshua's, Amiya's"),
  ("The child's last drawing", "Amiya's last drawing"),
  ("the child's last drawing", "Amiya's last drawing"),
  ("A child's drawing, in crayon.", "One of Amiya's drawings, in crayon."),
  ("A child's drawing, in crayon", "One of Amiya's drawings, in crayon"),
  ("Her last entry", "Aja's last entry"),
]
def swap(o):
    if isinstance(o, str):
        for a, b in SWAPS: o = o.replace(a, b)
        return o
    if isinstance(o, list): return [swap(x) for x in o]
    if isinstance(o, dict): return {k: swap(v) for k, v in o.items()}
    return o
for root, _, files in os.walk(C):
    for f in files:
        if f.endswith('.json'):
            p = os.path.join(root, f); d = load(p); d2 = swap(d)
            if d2 != d: save(p, d2)

sk = load(os.path.join(C, 'skills.json'))
for k, v in sk.items():
    if v['part'] == 'Her Notes':
        v['part'] = "Aja's Notes"; v['hand'] = "In Aja's round, looping hand, smelling faintly of sage. (Draft fragment, waiting for Aja's own words.)"
    if v['part'] == "The Child's Drawings": v['part'] = "Amiya's Drawings"
    if v['part'] == "Yoshua's Journal" and 'Draft' not in v.get('hand', ''): v['hand'] = "In Yoshua's quick, slanting hand. (Draft fragment, waiting for Yoshua's own words.)"

# 2. New pages, hidden as secrets you find by looking twice.
Y = "In Yoshua's quick, slanting hand. (Draft fragment, waiting for Yoshua's own words.)"
A = "In Aja's round, looping hand, smelling faintly of sage. (Draft fragment, waiting for Aja's own words.)"
M = "One of Amiya's drawings, in crayon."
def drawing(fig):  # a simple crayon picture for Amiya's pages
    return [{"rect": [0, 0, 800, 520], "fill": "#fbf6e8", "r": 0, "noEdge": True}] + fig
NEW = {
  'page_worm': ("Yoshua's Journal", "Pinned inside the starter cupboard", ["\"Fed the starter. Fed the goats. Fed the pile. Forgot to feed myself. Amiya offered me a worm. I declined. Thank you, God, for all of it, the worm included.\""], Y, None, ('kitchen', 'starter')),
  'page_eleven': ("Yoshua's Journal", "Wrapped around the fork handle", ["\"Started eleven projects today. Finished none. Aja asked what I was doing and I said, 'Becoming.' She handed me the fork. I turned the pile. That was the project.\""], Y, None, ('compost', 'fork')),
  'page_bramble': ("Yoshua's Journal", "Tucked behind the barn bell", ["\"Sat in the goat pen to meditate on non-attachment. Bramble ate my notes. Lesson complete. Ding.\""], Y, None, ('barn', 'bell')),
  'page_rafters': ("Aja's Notes", "Rolled in a jar of dried calendula", ["\"Tinctures, hydrosols, oxymels. The rafters full of drying herbs from June to frost. Medicine isn't a thing you buy, it's a relationship you keep, one plant at a time, every year.\"", "Under it, a list: nettle, oat tops, calendula, yarrow, mint. And in the margin: \"Ask the plant first. Then listen.\""], A, None, ('herbs', 'jars')),
  'page_sweetgrass': ("Aja's Notes", "Braided into the herb bed's edge", ["\"We braided the sweetgrass together today, Yoshua and Amiya and I. The quietest work of the whole herbal year. Our hands knew what to do before we did.\"", "\"Earthsilk: our own tallow and lard, plants from this bed. An animal raised here, fat rendered here, flowers grown here, back onto skin. The whole circle in one little jar.\""], A, None, ('garden', 'herbbed')),
  'page_ants': ("Amiya's Drawings", "THE ANTS ARE NOT LATE", ["A long line of ants drawn very carefully, every leg counted. Above them, a big person running with a blur behind. Underneath, dictated in her father's hand: \"Why are you walking so fast? The ants aren't late.\""], M,
     drawing([{"line": [60, 400, 740, 400], "stroke": "#8a6a3a", "width": 4}] + [{"circle": [90 + i * 46, 392, 6], "fill": "#2a2a2a"} for i in range(14)] + [{"circle": [600, 160, 22], "fill": "none", "stroke": "#3a3a8a", "width": 5}, {"line": [600, 182, 600, 250], "stroke": "#3a3a8a", "width": 5}, {"line": [600, 250, 570, 300], "stroke": "#3a3a8a", "width": 5}, {"line": [600, 250, 640, 290], "stroke": "#3a3a8a", "width": 5}, {"line": [520, 200, 470, 200], "stroke": "#8a8ac8", "width": 4}, {"line": [520, 230, 450, 230], "stroke": "#8a8ac8", "width": 4}]), ('land', 'ditchbank')),
  'page_feet': ("Amiya's Drawings", "MY FEET CAN HEAR", ["Two bare feet, each with a small ear drawn on the sole, standing on brown earth full of worms. Under it: \"Shoes make the ground quiet.\""], M,
     drawing([{"rect": [0, 380, 800, 140], "fill": "#8a6a4a", "r": 0, "noEdge": True}, {"ellipse": [300, 330, 60, 100], "fill": "#f0c8a0", "stroke": "#8a5a3a", "width": 4}, {"ellipse": [480, 330, 60, 100], "fill": "#f0c8a0", "stroke": "#8a5a3a", "width": 4}, {"path": "M290 330 q20 -20 20 10 q-10 20 -20 0", "stroke": "#8a3a5a", "width": 4}, {"path": "M470 330 q20 -20 20 10 q-10 20 -20 0", "stroke": "#8a3a5a", "width": 4}, {"path": "M120 450 q20 -10 40 0 t40 0", "stroke": "#e8a0a0", "width": 6}, {"path": "M600 470 q20 -10 40 0 t40 0", "stroke": "#e8a0a0", "width": 6}]), ('garden', 'beds')),
  'page_sunsleep': ("Amiya's Drawings", "WHERE DOES THE SUN SLEEP", ["A big yellow sun curled up asleep between two goats, all three with their eyes shut. Under it, dictated: \"The sun sleeps in the goats. That's why they're warm.\""], M,
     drawing([{"ellipse": [240, 340, 120, 70], "fill": "#efe6d8", "stroke": "#5a5a5a", "width": 4}, {"ellipse": [560, 340, 120, 70], "fill": "#c8a880", "stroke": "#5a5a5a", "width": 4}, {"circle": [400, 330, 70], "fill": "#f4c838"}, {"path": "M370 320 q10 8 20 0 M410 320 q10 8 20 0", "stroke": "#8a5a1a", "width": 4}]), ('fire', 'benches')),
}
for sid, (part, title, text, hand, art, (rid, hid)) in NEW.items():
    page = {"part": part, "title": title, "text": text, "source": "story", "hand": hand}
    if art: page["art"] = art
    sk[sid] = page
    r = load(rp(rid))
    for h in r['hotspots']:
        if h['id'] == hid:
            h['secret'] = {"verb": "look", "times": 2, "skill": sid, "evo": 1,
                           "text": {"page_worm": "Behind the starter, a page pinned with a clothes peg.", "page_eleven": "Something wrapped around the fork handle under the tape: a strip of paper.",
                                    "page_bramble": "Behind the bell, folded small and slightly chewed: a page.", "page_rafters": "One jar holds more than calendula: a rolled note.",
                                    "page_sweetgrass": "Braided into the edge of the bed with the sweetgrass: a strip of paper.", "page_ants": "Weighted with a pebble on the ditch bank: a crayon drawing.",
                                    "page_feet": "Pressed into the soil at the end of a bed, under a stone: a drawing.", "page_sunsleep": "Wedged under a bench: a drawing, a little sooty."}[sid]}
    save(rp(rid), r)
save(os.path.join(C, 'skills.json'), sk)

# 3. The living neighbours.
def talk(key, lines, first_do=None, extra_first=None):
    rules = list(extra_first or [])
    for i, t in enumerate(lines):
        last = i == len(lines) - 1
        rule = {"if": {"count": [key, "==", i]}, "text": t, "do": ([{"inc": key}] if not last else [{"reset": key}, {"inc": key}])}
        if i == 0 and first_do: rule["do"] = first_do + rule["do"]
        if last: rule.pop("if")
        rules.append(rule)
    return rules
JOHN = talk("talk_john", [
  "He looks up from the steel without stopping the knife. \"John Clay. Farmer, and a whole-animal butcher by training. Yoshua learned from me. Looks like you will too.\"",
  "\"Slaughter day starts heavy. Grief is right there, and that's all right. Once the spirit has left the body, something shifts. Now it's meat. Now we can rejoice: we've done a powerful, sacred thing and we can feed our people.\"",
  "\"Hang it by the hind legs on the gambrel, clear of the ground. Keep the gut tract intact. A punctured gut contaminates the meat.\"",
  "\"Age it. That's the single biggest thing. Dry aging is 34 to 38 degrees, 75 to 85 percent humidity, good airflow. Chicken and rabbit, a day or two at most. Goat and lamb, five to ten days. Pork, five to seven, never past ten.\"",
  "\"Raise it yourself and nothing is anonymous. Every bite knows the whole story.\" He tests the edge on a hair of his forearm. \"Come back when you've got questions. Or meat.\"",
], first_do=[{"meter": {"spirit": 1}}, {"evo": 1}])
TREVOR = talk("talk_trevor", [
  "Juniper has her chin on his arm and won't move it. \"Trevor. I was the first apprentice up here. I come by to check on the animals. They tell you everything if you hang around long enough.\"",
  "\"Minerals, a salt lick, alfalfa, and free range of whatever's growing. Plus all the weeds out of the garden. That's most of what keeps them healthy.\"",
  "\"One doe here's got one side of her udder bigger than the other. Not mastitis. Her kids favored one teat her first year, so that side got milked less. Sometimes a little blood in the milk. It clears up on its own.\"",
  "\"When they kid, let them. Hands off, mostly. Watch. Don't hover.\"",
  "\"We built the North Star garden, John and Yoshua and me. Fifty by fifty. About ten beds two and a half feet wide, a foot and a half of path between.\" He scratches Bramble behind the ear. Bramble allows it, for once.",
], first_do=[{"meter": {"spirit": 1}}, {"evo": 1}])
EMMA = talk("talk_emma", [
  "She doesn't get up. \"Emma. I wintered here once. Mostly I sleep outside. The house keeps out everything worth hearing.\"",
  "\"Deer and elk killed on the road can be salvaged in Colorado with a free permit. Call Parks and Wildlife, or the sheriff or state patrol, within 48 hours. Rules change. Check before you count on it.\"",
  "\"Heat's the enemy. In warm weather, two or three hours in the sun before field dressing and the meat starts to go. Gut it, bag it, get it cold.\"",
  "\"Trust your nose. Good wild meat smells of iron, grass and something sweet. Sour, green or sulfur, you stop. The backstraps are usually the cleanest part of the animal.\"",
  "She looks at you a long moment. \"You're doing all right. Sleep out one night. You'll wake up already inside the day.\"",
], first_do=[{"meter": {"spirit": 1}}, {"evo": 1}],
  extra_first=[
    {"if": {"all": [{"has": "whistle"}, {"notFlag": "known_whistle"}]}, "text": "Her eyes go straight to your pocket. \"You found my whistle. Lost it in those ashes a winter ago. Keep it. Blow it on open ground. The land answers.\"", "do": [{"reveal": "whistle"}]},
    {"if": {"all": [{"count": ["talk_emma", ">=", 3]}, {"notFlag": "emmaGift"}]}, "text": "\"Here.\" She unwraps a cloth: a long dark strip of meat. \"Cow elk, off the road below the canyon. Clean side. Backstrap. Get it cold.\"", "do": [{"set": "emmaGift"}, {"give": "backstrap"}]},
  ])
NPCS = {
  'butchery': {"id": "john", "name": "Farmer John Clay", "rect": [985, 440, 120, 340], "if": {"phase": "High Summer"},
    "art": [{"brush": "person", "x": 1045, "y": 770, "s": 1.0, "coat": "#5a6a7a", "pants": "#3a3a40", "skin": "#e8b894", "hair": "#8a8a88", "beard": "#a8a8a4", "hat": "cap", "hatColor": "#4a5a3a", "apron": "#e8e0d0", "prop": "knife", "seed": 2}],
    "actions": {"look": "Farmer John Clay: broad, gray-bearded, a striped apron over his work shirt, running a knife along a steel until the edge goes whisper-quiet. He's done this ten thousand times and still does it carefully.",
                "speak": JOHN, "take": "John is not portable. He'd also object.", "listen": "Steel on steel, slow and even. Under it, he's humming something old."}},
  'barn': {"id": "trevor", "name": "Trevor", "rect": [1000, 560, 130, 350], "if": {"phase": "Early Summer"},
    "art": [{"brush": "person", "x": 1062, "y": 900, "s": 1.05, "coat": "#8a3a2a", "plaid": "#2a2a2a", "pants": "#4a5a6a", "skin": "#d8a884", "hair": "#6a4a2a", "hat": "brim", "hatColor": "#b8985a", "prop": "bucket", "seed": 4}],
    "actions": {"look": "Trevor: tall, a wide-brimmed hat, a flannel shirt with the sleeves rolled, a bucket of fresh water in one hand. The goats keep drifting toward him the way plants lean at a window.",
                "speak": TREVOR, "take": "Trevor laughs. \"I'll carry myself, thanks.\"", "listen": "He's talking to the goats under his breath. They seem to be answering."}},
  'fire': {"id": "emma", "name": "Emma", "rect": [1375, 430, 110, 300], "if": {"phase": "Early Summer"},
    "art": [{"brush": "person", "x": 1430, "y": 720, "s": 0.88, "coat": "#6a5a3a", "vest": "#8a6a4a", "pants": "#5a4a38", "skin": "#d0a078", "hair": "#4a3018", "hairStyle": "wild", "barefoot": True, "prop": "bow", "seed": 9}],
    "actions": {"look": "Emma: barefoot, hair full of grass and a jay feather, a bow across her back, a fur-trimmed vest worn soft. She's sitting on her heels by the ring like she grew there.",
                "speak": EMMA, "take": "\"Try it,\" she says, not moving. You don't.", "listen": "She's so quiet you can hear the grass. Then you realize that's what she's doing too."}},
}
for rid, h in NPCS.items():
    r = load(rp(rid)); r['hotspots'] = [x for x in r['hotspots'] if x['id'] != h['id']] + [h]; save(rp(rid), r)

it = load(os.path.join(C, 'items.json'))
it['items']['backstrap'] = {"name": "Elk Backstrap", "look": "A long dark strip of clean elk backstrap from Emma, wrapped in cloth. It smells of iron and grass and something sweet. It wants to be cold.",
  "glyph": {"shape": "scraps", "color": "#8a2a2a", "color2": "#c8a080"},
  "actions": {"use": [{"if": {"room": ["cellar", "kitchen", "icebox", "butchery"]}, "text": "You trim it and hang it somewhere cold. It'll feed you for days.", "do": [{"take": "backstrap"}, {"meter": {"food": 1}}]},
                      {"text": "Not here. It wants to be cold: the cellar, the kitchen, the butchery."}],
              "eat": "Raw? Emma would. You'd rather put it by properly first."}}
save(os.path.join(C, 'items.json'), it)
print('people ok')
