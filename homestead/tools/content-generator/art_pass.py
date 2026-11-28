"""Third pass: dense painted detail layered onto every room (after post.py)."""
import json
from lib import *
D = OUT + '/rooms/'
def load(f): return json.load(open(D + f))
def save(f, o): dump('rooms/' + f, o)
def add(f, shapes, before_dynamic=True):
    r = load(f)
    r['art'] = r['art'] + shapes
    save(f, r)
B = lambda name, **k: dict(brush=name, **k)

# ---------- GATE ----------
gate_rails_closed = [{"rect": [684, 520 + i * 52, 492, 22], "fill": "#7a5a3a"} for i in range(5)] + [B("planks", area=[684, 520 + i * 52, 492, 22], dir="h", w=22, color="#7a5a3a") for i in range(5)] + \
    [{"line": [700, 520, 1160, 730], "stroke": "#6a4a2e", "width": 20}, {"path": "M1120 600 q20 -20 40 0 l0 40 l-40 0 Z", "fill": "#5a5a5a"}, {"rect": [1128, 610, 40, 34], "fill": "#4a4a4a", "r": 6}, {"circle": [1148, 624, 5], "fill": "#2a2a2a"},
     {"path": "M1100 560 q30 20 60 0", "stroke": "#8a8a8a", "width": 5}]
gate_rails_open = [{"poly": "684,520 770,470 770,740 684,790", "fill": "#7a5a3a"}, {"poly": "692,560 760,512 760,560 692,608", "fill": "#8a6a4a"}, {"poly": "692,640 760,592 760,640 692,688", "fill": "#8a6a4a"}]
add('gate.json', [
  B("path", d="M520 1024 Q700 860 760 760 Q820 660 900 560 L960 560 Q900 680 880 780 Q860 900 900 1024 Z", area=[560, 600, 360, 420], n=260),
  {"path": "M640 1024 Q760 820 900 600", "stroke": "#b89a6a", "width": 6, "opacity": .5}, {"path": "M820 1024 Q850 820 930 600", "stroke": "#b89a6a", "width": 6, "opacity": .5},
  B("building", kind="barn", x=990, y=362, w=120, h=70), B("building", kind="shed", x=1128, y=382, w=82, h=50, roof="#4a4a52"),
  B("fence", x0=-20, x1=640, y=690, y1=650, gap=120), B("fence", x0=1220, x1=1556, y=650, y1=690, gap=120),
  {"rect": [640, 470, 44, 320], "fill": "#5a3d28"}, B("planks", area=[640, 470, 44, 320], dir="v", w=22, color="#5a3d28"), {"rect": [1176, 470, 44, 320], "fill": "#5a3d28"}, B("planks", area=[1176, 470, 44, 320], dir="v", w=22, color="#5a3d28"),
  {"ellipse": [662, 470, 26, 8], "fill": "#4a3020"}, {"ellipse": [1198, 470, 26, 8], "fill": "#4a3020"},
  {"if": NF("gateOpen"), "group": gate_rails_closed}, {"if": F("gateOpen"), "group": gate_rails_open},
  B("rocks", area=[380, 860, 200, 120], n=4, size=26), B("rocks", area=[960, 880, 260, 110], n=5, size=24),
  B("yucca", x=200, y=900, s=1.1), B("yucca", x=1360, y=880, s=1.2), B("bush", x=1460, y=760, r=70, kind="rabbitbrush", n=60), B("bush", x=110, y=780, r=60, kind="sage", n=50),
  B("cactus", x=1060, y=960), B("birds", x=300, y=120, w=300, h=80, n=4),
])

# ---------- LAND ----------
add('land.json', [
  B("water", ellipse=[300, 820, 232, 82], reeds=46),
  B("building", kind="cob", x=760, y=382, w=180, h=110, color="#c8925a", chimney=True, smoke=False),
  {"if": F("stoveLit"), "path": "M900 300 q-20 -40 10 -80 t-10 -80", "stroke": "#eeeef0", "width": 16, "opacity": .45},
  B("building", kind="barn", x=990, y=384, w=160, h=118, roof="#5a5048"), B("building", kind="shed", x=1176, y=420, w=66, h=42, roof="#4a4a52"), B("building", kind="coop", x=1258, y=440, w=50, h=34, roof="#7a3a2a"),
  B("path", d="M850 500 Q820 600 700 700 T420 760 L460 780 Q720 720 860 620 Q900 560 880 500 Z", area=[440, 560, 440, 220], n=120, color="#ccb27e"),
  B("fence", x0=990, x1=1540, y=580, y1=600, gap=100),
  {"rect": [462, 470, 86, 66], "fill": "#a8a49c", "r": 10}, {"ellipse": [505, 470, 44, 12], "fill": "#8a8680"}, {"rect": [470, 462, 70, 10], "fill": "#7a5a3a"}, {"line": [520, 470, 560, 430], "stroke": "#6a6a6a", "width": 6},
  B("rocks", area=[1300, 860, 220, 120], n=4, size=30), B("rocks", area=[40, 940, 200, 70], n=3, size=22),
  B("bush", x=600, y=930, r=70, kind="rabbitbrush", n=60), B("bush", x=1460, y=780, r=50, kind="sage"), B("yucca", x=1000, y=960, s=1.0),
  B("birds", x=500, y=90, w=400, h=100, n=6),
], )

# ---------- COMPOST ----------
add('compost-yard.json', [B("fence", x0=-20, x1=1556, y=450, gap=150), B("rocks", area=[1380, 920, 140, 80], n=3, size=22), B("bush", x=40, y=980, r=60, kind="sage"), B("birds", x=700, y=100, w=300, h=80, n=3),
  B("speckle", area=[200, 720, 1000, 80], n=200, colors=["#6a5030", "#3a2a1a"], size=3)])

# ---------- GARDEN ----------
add('garden.json', [B("fence", x0=-20, x1=1170, y=505, gap=130), B("path", d="M320 690 L1020 690 L1020 760 L320 760 Z", area=[320, 690, 700, 70], n=140, color="#c8b080"),
  B("planks", area=[1180, 304, 300, 56], dir="v", w=22, color="#8a6a48"), B("planks", area=[1180, 560, 300, 0], dir="v", w=22, color="#8a6a48"),
  B("rocks", area=[1440, 900, 90, 100], n=2, size=24), B("bush", x=1500, y=640, r=50, kind="rabbitbrush"), B("birds", x=200, y=120, w=300, h=80, n=3)])

# ---------- ORCHARD ----------
add('orchard.json', [B("bush", x=1310, y=720, r=78, berries=22, n=60), B("bush", x=1440, y=700, r=64, berries=16, n=50), B("bush", x=1380, y=640, r=50, berries=10, n=40),
  {"line": [760, 640, 820, 440], "stroke": "#8a6a40", "width": 8}, {"line": [800, 650, 860, 450], "stroke": "#8a6a40", "width": 8}] + [{"line": [766 + k * 8, 620 - k * 36, 806 + k * 8, 628 - k * 36], "stroke": "#8a6a40", "width": 5} for k in range(5)] + [
  {"rect": [80, 820, 400, 22], "fill": "#7a5a3a"}, B("planks", area=[80, 820, 400, 22], dir="h", w=22, color="#7a5a3a"), {"rect": [100, 842, 14, 60], "fill": "#5a3d28"}, {"rect": [446, 842, 14, 60], "fill": "#5a3d28"},
  B("fence", x0=-20, x1=1556, y=520, gap=150), B("rocks", area=[900, 900, 200, 90], n=3, size=22), B("birds", x=900, y=100, w=300, h=100, n=5)])

# ---------- HILLS ----------
add('hills.json', [B("rocks", area=[200, 540, 600, 120], n=7, size=34), B("rocks", area=[1000, 820, 400, 160], n=5, size=40), B("stones", area=[1150, 690, 160, 40], n=10, size=10),
  B("yucca", x=300, y=980, s=1.3), B("yucca", x=660, y=560, s=0.9), B("yucca", x=1100, y=540, s=0.8), B("cactus", x=520, y=930), B("cactus", x=1240, y=960),
  B("bush", x=60, y=600, r=60, kind="rabbitbrush"), B("bush", x=1480, y=720, r=70, kind="sage"), B("bush", x=860, y=650, r=50, kind="sage"),
  B("speckle", area=[70, 680, 300, 200], n=140, colors=["#8a4a2a", "#c87a4a"], size=3), B("birds", x=600, y=60, w=500, h=100, n=6)])

# ---------- BUILD SITE ----------
add('build.json', [B("plaster", area=[180, 380, 520, 300], color="#b0785a"), {"if": F("cobDone"), "brush": "plaster", "area": [180, 280, 520, 110], "color": "#b8805e"},
  {"rect": [300, 470, 120, 210], "fill": "#3a2a1c", "r": 60}, B("planks", area=[900, 424, 380, 256], dir="v", w=24, color="#8a6a48"), {"rect": [1040, 520, 90, 160], "fill": "#3a2a1c"},
  B("hay", area=[1180, 700, 140, 80]), B("hay", area=[1250, 650, 140, 70], color="#e0c070"), B("speckle", area=[1200, 800, 260, 120], n=300, colors=["#c8b080", "#a89060"], size=2.5),
  B("rocks", area=[60, 900, 200, 100], n=3, size=26), B("birds", x=600, y=80, w=300, h=80, n=3)])

# ---------- FIRE CIRCLE ----------
add('fire.json', [B("stones", area=[560, 650, 420, 140], n=26, size=22, color="#7a7670"), {"ellipse": [768, 715, 150, 46], "fill": "#2a2220"}, B("speckle", area=[640, 690, 260, 50], n=80, colors=["#6a6460", "#c8c4bc"], size=3),
  {"if": F("fireMade"), "brush": "glow", "x": 768, "y": 690, "r": 260, "color": "#ffb060", "o": .5},
  B("planks", area=[380, 760, 200, 50], dir="h", w=25, color="#7a5034"), B("planks", area=[960, 760, 200, 50], dir="h", w=25, color="#7a5034"),
  B("rocks", area=[60, 880, 300, 120], n=4, size=30), B("yucca", x=1300, y=930, s=1.1), B("bush", x=1460, y=800, r=60, kind="rabbitbrush"), B("birds", x=400, y=80, w=300, h=80, n=3)])

# ---------- RANGE ----------
add('range.json', [B("hay", area=[1100, 480, 200, 200]), {"circle": [1200, 560, 70], "fill": "#efe6d0"}, {"circle": [1200, 560, 52], "fill": "#3a6aa8"}, {"circle": [1200, 560, 36], "fill": "#c83a2a"}, {"circle": [1200, 560, 18], "fill": "#efe6d0"},
  {"poly": "1060,700 1340,700 1440,420 1500,700", "fill": "#9a8458"}, B("rocks", area=[200, 880, 400, 100], n=4, size=26), B("bush", x=60, y=760, r=50, kind="sage"), B("birds", x=800, y=80, w=300, h=80, n=3)])

# ---------- INTERIORS ----------
add('kitchen.json', [{"rect": [140, 600, 120, 130], "fill": "#1a1a1c", "r": 4}, {"rect": [150, 610, 100, 110], "fill": "#2a2a2e", "r": 4}, {"circle": [236, 666, 6], "fill": "#8a8a90"},
  {"rect": [130, 430, 280, 12], "fill": "#4a4a50"}] + [{"circle": [140 + k * 34, 470, 3], "fill": "#6a6a70"} for k in range(8)] + [
  {"if": F("stoveLit"), "brush": "glow", "x": 200, "y": 660, "r": 200, "color": "#ffa040", "o": .4},
  B("planks", area=[560, 560, 460, 30], dir="h", w=30, color="#8a6040"), {"rect": [620, 800, 360, 120], "fill": "#8a3a2a", "r": 14, "opacity": .7}, B("speckle", area=[630, 810, 340, 100], n=140, colors=["#c86a4a", "#5a2a1a"], size=3)])
add('cellar.json', [B("stones", area=[0, 60, 1536, 680], n=160, size=26, color="#6a5a48")], )
# the stones should sit behind everything in the cellar: move them to the front of the list
r = load('cellar.json'); r['art'] = [r['art'][-1]] + r['art'][:-1]; save('cellar.json', r)
for f in ('dairy.json', 'butchery.json'):
    r = load(f); r['art'] = r['art'][:1] + [B("stones", area=[0, 60, 1536, 300], n=60, size=24, color="#9a9488")] + r['art'][1:]; save(f, r)
print('art_pass ok')
