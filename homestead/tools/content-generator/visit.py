"""The visit: people whose family lived along this creek long before the homestead.

DRAFT FOR THE USER TO REVIEW WITH CARE. Before release, consider reading it with a cultural
consultant from the nation it depicts. The scene deliberately does not name a nation, say
whose land this is, or make any legal or political claim.

Late Summer or Early Fall, once, arriving at the gate or the land: a grandmother and her
teenage grandson drive up the dirt road to see a place their family remembers. They are
living, ordinary people: warm, a little dry, needing nothing from you. They don't lecture.
What they notice (the creek was wider, the chokecherries at the bend, the grass up to the
horses' bellies, the bison and elk) is what lets you see the land as it was. Afterward,
alone, Look or Stay at the pasture: for a minute the fence, the ditch and the house go, and
the old valley is there, getting ready for winter the way it always has. Then you're back,
and the fence looks very new. A handful of chokecherries stays on the gatepost.

No ceremonies, no spirituality put in their mouths, no stereotypes. Story, not claims.
Short text on purpose. Safe to re-run; runs last, after house.py.
"""
from chainlib import Kit, R, F, NF, ALL, ANY, sset, unset, give, take, mark, skill
import json, os, sys

K = Kit('visit')
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')
if '--strip' in sys.argv:  # unvisit.py: take it all out before the chain (house.py's undo is positional)
    K.save()
    sk = json.load(open(os.path.join(C, 'skills.json'))); sk = {k: v for k, v in sk.items() if v.get('tag') != 'visit'}
    with open(os.path.join(C, 'skills.json'), 'w') as f: json.dump(sk, f, indent=2, ensure_ascii=False); f.write('\n')
    sys.exit(0)

WALK = ("Ruth stops where the ditch leaves the creek. \"It was wider here. Braided, my grandmother said, all through the willows.\" "
        "At the bend she finds the chokecherries without looking and pulls a branch down for Eli. \"Bitter now. After a frost they sweeten.\" "
        "Then she looks at the pasture a long time. \"Grass up to the horses' bellies. Bison, elk. You heard them before you saw them.\" "
        "She doesn't say it sadly. She says it the way you'd tell someone where you grew up.")
LEAVE = ("At the truck, Eli sets a handful of chokecherries on the gatepost. \"For your jam,\" Ruth says. \"Or the birds. Somebody will eat them.\" "
         "The pickup goes back down the road slowly, the way people drive when they're still looking. "
         "You find yourself looking out at the pasture.")
DONE = [sset('visitDone'), unset('visitNow'), mark('visitAt')]

def opt(text, reply, extra=None, cond=None):
    o = {"text": text, "then": [{"text": reply + " " + WALK + " " + LEAVE, "do": DONE + (extra or [])}]}
    if cond: o['if'] = cond
    return o

GREW = ['tomatoes', 'squash', 'bread', 'eggs', 'potatoes', 'cured_potatoes', 'onions', 'cured_onions', 'cabbage', 'apples', 'cheese', 'butter']
K.event({
    "id": "visitArrives",
    "if": ALL({"phaseIs": ["Late Summer", "Early Fall"]}, {"room": ["gate", "land"]}, F('stoveLit'), NF('visitDone')),
    "text": ("A dusty pickup idles at the gate. An older woman in a denim jacket climbs down slowly, and a teenage boy comes around to take her arm. "
             "\"Don't mind us,\" she says. \"I'm Ruth. This is my grandson, Eli. My grandmother's people camped along this creek, "
             "a long time before there was a road. I wanted him to see it.\""),
    "do": [sset('visitNow'), {"choice": {"prompt": "Ruth looks past you, up at the hills. What do you do?", "options": [
        opt("Walk with them.", "You go down toward the creek together. Ruth takes her time, and so do you."),
        opt("Offer them water from the spring.", "Eli drinks two cups and fills a jar. \"Tastes like rock,\" he says. Ruth laughs. \"That's how you know it's good.\""),
        opt("Send them home with something you grew.", "You fill a bag. Ruth weighs it in her hand and nods. \"Good dirt,\" she says.",
            cond={"hasAny": GREW}),
        opt("Let them be.", "You nod and go back to your work. A while later you look up. They're down by the creek, and Ruth is waving you over."),
    ]}}],
})

# they stand at the gate (or the near edge of the land) while you decide
def folks(x, y, s=1.0):
    return {"if": F('visitNow'), "group": [
        {"brush": "person", "x": x, "y": y, "s": 0.9 * s, "seed": 61, "skin": "#b98458", "coat": "#4a6a8a", "pants": "#3a3a48", "hairStyle": "long", "hair": "#c8c4bc"},
        {"brush": "person", "x": x + 95 * s, "y": y + 4, "s": 0.82 * s, "seed": 62, "skin": "#b07a50", "coat": "#8a3a32", "pants": "#2e3440", "hair": "#1e1610", "flip": True}]}
# (Ruth and Eli are drawn by r10acts, beside their hotspot; drawing them here too showed them twice)

# the chokecherries on the gatepost
# (the chokecherries item is fixes3's: fruit only, never the pits)
K.hotspot('gate', {"id": "chokecherries", "name": "Chokecherries on the Gatepost", "rect": [1155, 372, 100, 60],
                   "if": ALL(F('visitDone'), NF('tookChokecherries')),
                   "actions": {"look": "A handful of chokecherries on the gatepost, where Eli left them. The birds haven't found them yet.",
                               "take": [{"text": "You cup them in your hand. Still warm from the post.", "do": [give('chokecherries'), sset('tookChokecherries')]}],
                               "listen": "A jay somewhere, deciding about the chokecherries."}})
K.art('gate', *[{"ellipse": [1205 + dx, 398 + dy, 8, 8], "fill": c, "if": ALL(F('visitDone'), NF('tookChokecherries'))} for dx, dy, c in
    [(-14, 2, '#4a1a24'), (0, -4, '#5a1e2a'), (13, 1, '#3e1620'), (-6, 9, '#62222e'), (8, 10, '#4a1a24'), (20, 8, '#5a1e2a'), (-20, 10, '#3e1620')]])

# alone, afterward: the land as it was
DEEP = ("You sit at the edge of the pasture and let it go quiet. The fence goes first. Then the ditch, the barn, the house. "
        "The grass comes up thick and gold, short on the hills, tall in the bottoms. The creek spreads wide and shallow through the willows, three channels, four. "
        "A dark line of bison drifts along the far slope, grazing. Down at the foot of the hills, thin smoke from camps, and a dog barking, far off. "
        "The year is turning here too. People are getting ready for winter, the way they always have. "
        "Then a goat calls, and the fence is back, and the barn. You look at the fence for a long time. It looks very new.")
SEEN = [sset('deepTimeSeen'), skill('visit_page')]
for verb in ('look', 'stay', 'listen'):
    K.rules('land', 'pasture', verb, R(DEEP, *SEEN, i=ALL(F('visitDone'), NF('deepTimeSeen'))))
K.hint('land', "The pasture. Ruth looked at it a long time.", cond=ALL(F('visitDone'), NF('deepTimeSeen')))
K.save()

# a page in your own hand: a reflection, not facts
sk = json.load(open(os.path.join(C, 'skills.json')))
sk = {k: v for k, v in sk.items() if v.get('tag') != 'visit'}
sk['visit_page'] = {"tag": "visit", "part": "The Land", "source": "story", "title": "What was here",
                    "hand": "In your own hand. A draft.",
                    "text": ["Ruth said the grass came up to the horses' bellies. I sat at the pasture and for a minute I could see it.",
                             "The chokecherries at the bend are older than the fence I mended. So is the creek's old path, under the ditch.",
                             "People have gotten ready for winter here for a very long time. I'm just the newest one."]}
with open(os.path.join(C, 'skills.json'), 'w') as f: json.dump(sk, f, indent=2, ensure_ascii=False); f.write('\n')
print('visit: the people who camped along the creek; the land as it was')
