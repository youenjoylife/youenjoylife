"""The rest of the house: a front room, Amiya's room, and Aja and Yoshua's room.

Until now the house was a kitchen with doors off it (pantry, herb cabinet, craft room, the old
refrigerator, the cellar, the calendar room). Nobody's house is only a kitchen. This adds the
rooms a family lives in, and moves a few things out of the crowded kitchen into them:

  Front room (frontroom): the window seat (its drawer holds Aja's first clue), the deep window,
      Yoshua's fiddle on its peg, the oil lamp and the old radio on a side table, the braided
      rug, and the carved door to the calendar room. Doors to the two bedrooms.
  Amiya's room (amiya): her bed and quilt, the drawings on the walls, the crayon tin (every
      color but blue), the treasures on her sill.
  Aja and Yoshua's room (bedroom): the big bed, the knitting basket, the washstand, the pegs
      with their work clothes, the curtained window.

Moved from the kitchen, by id: fiddlepeg, radio, lamp, carveddoor (and the calendar exit).
Every rule on them still works: hotspot ids don't change, and the puzzles that use them
(the chord, the radio, the carved door, the cap in the drawer) point at the new room.
It also draws things that could be noticed but had nothing painted where they are
(the hand mill, the flour bin, the barn bedding, the windfalls).

Runs LAST in the chain, and is undone FIRST (unhouse.py), because the scripts before it
expect those things in the kitchen. What it changes outside its own tag is written to
content/house_undo.json so the next run can put it back exactly. Safe to re-run.
Story, not claims.
"""
import copy, json, os, sys
from chainlib import Kit, R, F, NF, ALL, ANY, sset, give

C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')
UNDO = os.path.join(C, 'house_undo.json')
TAG = 'house'
NEW = ['frontroom', 'amiya', 'bedroom']
MOVE = ['fiddlepeg', 'radio', 'lamp', 'carveddoor']


def _load(p): return json.load(open(os.path.join(C, p)))
def _save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')


def _at(d, path):
    for k in path[:-1]: d = d[k]
    return d


def undo():
    """Put the house back the way the other scripts left it. True if there was anything to undo."""
    if not os.path.exists(UNDO): return False
    u = json.load(open(UNDO))
    files = {}
    for p, path, old in reversed(u['edits']):
        d = files.setdefault(p, _load(p)); _at(d, path)[path[-1]] = old
    for p, d in files.items(): _save(p, d)
    for p, d in u['whole'].items(): _save(p, d)
    for p in u['added']:
        if os.path.exists(os.path.join(C, p)): os.remove(os.path.join(C, p))
    os.remove(UNDO)
    Kit(TAG).save()  # and strip what this script added elsewhere (it's all tagged)
    return True


# ---------------------------------------------------------------- painting
WALL, BEAM, FLOOR = '#d8b888', '#5a3d28', '#7a5a3a'


def shell(wall=WALL):
    return [
        {"brush": "plaster", "area": [0, 0, 1536, 760], "color": wall},
        {"brush": "planks", "area": [0, 760, 1536, 264], "dir": "h", "w": 44, "color": FLOOR},
        {"rect": [0, 0, 1536, 60], "fill": BEAM, "r": 0},
        {"brush": "planks", "area": [0, 0, 1536, 60], "dir": "h", "w": 30, "color": BEAM},
        {"rect": [0, 740, 1536, 24], "fill": BEAM, "opacity": 0.9, "r": 0},
        {"rect": [0, 960, 1536, 64], "fill": "#2a1c10", "opacity": 0.18, "r": 0, "noEdge": True},
    ]


def post(x): return {"brush": "planks", "area": [x, 60, 34, 680], "dir": "v", "w": 34, "color": BEAM}


def window(x, y, w, h, view='#8a9a6a', curtains=None):
    a = [{"rect": [x, y, w, h], "fill": "#4a3020"}, {"rect": [x + 12, y + 12, w - 24, h - 24], "fill": BEAM},
         {"rect": [x + 24, y + 24, w - 48, h - 48], "fill": "#cfe0e4"},
         {"rect": [x + 24, y + 24, w - 48, (h - 48) * 0.5], "fill": "#b8d4e0", "noEdge": True},
         {"path": f"M{x + 24} {y + h * 0.62} q{w * 0.28} -30 {w * 0.5} -10 t{w * 0.5 - 48} 6 L{x + w - 24} {y + h - 24} L{x + 24} {y + h - 24} Z", "fill": view, "noEdge": True},
         {"line": [x + w / 2, y + 24, x + w / 2, y + h - 24], "stroke": BEAM, "width": 8},
         {"line": [x + 24, y + h * 0.5, x + w - 24, y + h * 0.5], "stroke": BEAM, "width": 8},
         {"line": [x + 36, y + 36, x + 72, y + 72], "stroke": "#ffffff", "width": 4, "opacity": 0.5},
         {"rect": [x - 10, y + h - 4, w + 20, 16], "fill": "#6a4a30"}]
    if curtains:
        a += [{"path": f"M{x - 24} {y - 10} L{x + 40} {y - 10} Q{x + 10} {y + h * 0.5} {x + 30} {y + h + 30} L{x - 24} {y + h + 30} Z", "fill": curtains},
              {"path": f"M{x + w + 24} {y - 10} L{x + w - 40} {y - 10} Q{x + w - 10} {y + h * 0.5} {x + w - 30} {y + h + 30} L{x + w + 24} {y + h + 30} Z", "fill": curtains},
              {"rect": [x - 34, y - 18, w + 68, 10], "fill": "#4a3020", "r": 4}]
    return a


def door(x, y, w, h, color='#7a5034', knob='left'):
    kx = x + 18 if knob == 'left' else x + w - 18
    return [{"rect": [x - 8, y - 8, w + 16, h + 8], "fill": "#4a3020", "r": 4},
            {"rect": [x, y, w, h], "fill": color, "r": 4},
            {"rect": [x + 16, y + 18, w - 32, h * 0.4], "fill": "none", "stroke": "#4a3020", "width": 3, "r": 4, "opacity": 0.6},
            {"rect": [x + 16, y + h * 0.5, w - 32, h * 0.44], "fill": "none", "stroke": "#4a3020", "width": 3, "r": 4, "opacity": 0.6},
            {"circle": [kx, y + h * 0.52, 7], "fill": "#c8a040"}]


def fiddle(x, y):
    """Yoshua's fiddle on its peg, the bow beside it. x, y: the peg."""
    return [{"rect": [x - 7, y - 6, 14, 12], "fill": "#3a2414", "r": 3},
            {"circle": [x, y + 16, 9], "fill": "#6a3418"},
            {"rect": [x - 7, y + 20, 14, 110], "fill": "#2a1a10", "r": 3},
            {"ellipse": [x, y + 168, 40, 44], "fill": "#8a4a2a"},
            {"ellipse": [x, y + 238, 50, 54], "fill": "#8a4a2a"},
            {"ellipse": [x, y + 203, 30, 18], "fill": "#8a4a2a", "noEdge": True},
            {"rect": [x - 6, y + 120, 12, 96], "fill": "#2a1a10", "r": 3},
            {"path": f"M{x - 22} {y + 190} q-6 14 0 28", "stroke": "#2a1a10", "width": 3},
            {"path": f"M{x + 22} {y + 190} q6 14 0 28", "stroke": "#2a1a10", "width": 3},
            {"rect": [x - 16, y + 226, 32, 6], "fill": "#e8d8a8", "r": 2},
            {"rect": [x - 10, y + 270, 20, 18], "fill": "#2a1a10", "r": 4},
            {"line": [x - 3, y + 26, x - 5, y + 272], "stroke": "#e8e0c8", "width": 1.2, "opacity": 0.8},
            {"line": [x + 3, y + 26, x + 5, y + 272], "stroke": "#e8e0c8", "width": 1.2, "opacity": 0.8},
            {"ellipse": [x - 14, y + 160, 10, 22], "fill": "#b8784a", "opacity": 0.35, "noEdge": True},
            {"line": [x + 62, y + 4, x + 84, y + 290], "stroke": "#5a3a20", "width": 5},
            {"line": [x + 68, y + 10, x + 88, y + 280], "stroke": "#efe6d0", "width": 2, "opacity": 0.8}]


def apples(x, y, w, h, n, seed):
    import random
    r = random.Random(seed); a = []
    for _ in range(n):
        cx, cy, rr = x + r.random() * w, y + h * 0.35 + r.random() * h * 0.55, 9 + r.random() * 5
        a.append({"circle": [round(cx, 1), round(cy, 1), round(rr, 1)], "fill": r.choice(['#c8402a', '#b8382a', '#d8a030', '#a85a2a'])})
        a.append({"circle": [round(cx - rr * 0.35, 1), round(cy - rr * 0.35, 1), round(rr * 0.3, 1)], "fill": "#ffffff", "opacity": 0.3, "noEdge": True})
    return a


# ---------------------------------------------------------------- the rooms
def build_frontroom(moved):
    art = shell('#dcc090') + [post(222), post(1124)]
    art += window(340, 120, 300, 290, curtains='#b8784a')
    art += [{"brush": "rays", "x": 364, "y": 400, "w": 252, "len": 520, "dx": 0.25, "o": 0.28},
            {"brush": "motes", "x": 340, "y": 410, "w": 480, "h": 340, "n": 22},
            # the window seat, built into the wall under the window
            {"rect": [302, 470, 386, 276], "fill": "#6a4a30"},
            {"rect": [294, 452, 402, 26], "fill": "#8a6040"},
            {"rect": [312, 430, 366, 28], "fill": "#a8584a", "r": 12},
            {"ellipse": [352, 418, 36, 22], "fill": "#d8b060"},
            {"rect": [572, 410, 86, 24], "fill": "#5a7a9a", "r": 6},
            {"rect": [350, 520, 290, 70], "fill": "#7a5434", "r": 4},
            {"circle": [495, 555, 8], "fill": "#c8a040"},
            {"rect": [350, 620, 290, 100], "fill": "#7a5434", "r": 4},
            # the side table
            {"rect": [862, 470, 248, 20], "fill": "#8a6040"},
            {"rect": [876, 490, 16, 256], "fill": "#6a4a30"}, {"rect": [1080, 490, 16, 256], "fill": "#6a4a30"},
            {"rect": [876, 640, 220, 12], "fill": "#6a4a30"},
            {"rect": [896, 596, 26, 44], "fill": "#5a6a8a"}, {"rect": [924, 604, 22, 36], "fill": "#8a3a2a"},
            {"rect": [948, 592, 30, 48], "fill": "#4a6a4a"}, {"rect": [980, 610, 60, 30], "fill": "#c8a868"},
            # the braided rug
            {"ellipse": [770, 878, 250, 62], "fill": "#8a5a4a", "opacity": 0.9},
            {"ellipse": [770, 878, 196, 46], "fill": "none", "stroke": "#c8905a", "width": 6},
            {"ellipse": [770, 878, 140, 32], "fill": "none", "stroke": "#5a7a8a", "width": 6},
            {"ellipse": [770, 878, 80, 18], "fill": "none", "stroke": "#d8b060", "width": 6},
            # Amiya's door, with her sun on it; the other bedroom door, plain
            ] + door(60, 300, 140, 450, '#8a5a3a', knob='right') + [
            {"rect": [92, 360, 76, 64], "fill": "#f4ecd8", "r": 2},
            {"circle": [130, 392, 15], "fill": "#f0b030"},
            {"path": "M130 368 v-6 M130 416 v6 M106 392 h-6 M154 392 h6 M113 375 l-4 -4 M147 409 l4 4 M147 375 l4 -4 M113 409 l-4 4", "stroke": "#e8802a", "width": 3},
            ] + door(1370, 300, 130, 450, '#7a5034', knob='left') + [
            {"brush": "shadow", "ellipse": [985, 752, 150, 12]},
            {"brush": "shadow", "ellipse": [495, 752, 210, 12]}]
    fid = moved['fiddlepeg']; fid['rect'] = [700, 170, 170, 320]; fid['art'] = fiddle(760, 190)
    lamp = moved['lamp']; lamp['rect'] = [890, 380, 70, 90]; lamp['art'] = [{"group": lamp.get('art', []), "dx": -30, "dy": 200}]
    radio = moved['radio']; radio['rect'] = [985, 404, 90, 70]; radio['art'] = [{"group": radio.get('art', []), "dx": 20, "dy": -66}]
    cd = moved['carveddoor']; cd['rect'] = [1172, 292, 156, 466]
    cd['art'] = [{"rect": [1172, 292, 156, 466], "fill": "#4a3020", "r": 6},
                 {"rect": [1180, 300, 140, 458], "fill": "#7a5034", "r": 6},
                 {"rect": [1194, 316, 112, 150], "fill": "#6a4428", "r": 6},
                 {"circle": [1214, 368, 17], "fill": "#3a2010"}, {"circle": [1250, 368, 17], "fill": "#3a2010"}, {"circle": [1286, 368, 17], "fill": "#3a2010"},
                 {"path": "M1203 369 q5 -7 11 0 t11 0", "stroke": "#a87850", "width": 3},
                 {"ellipse": [1250, 368, 5, 9], "fill": "#a87850"},
                 {"path": "M1277 374 q10 -18 18 -9 q-7 3 -18 9", "fill": "#a87850"},
                 {"rect": [1204, 404, 92, 4], "fill": "#2a1608", "opacity": 0.6, "noEdge": True},
                 {"rect": [1210, 416, 80, 4], "fill": "#2a1608", "opacity": 0.6, "noEdge": True},
                 {"circle": [1250, 600, 40], "fill": "none", "stroke": "#4a2a14", "width": 4},
                 {"circle": [1250, 600, 12], "fill": "#4a2a14"},
                 {"path": "M1250 548 v18 M1250 634 v18 M1198 600 h18 M1284 600 h18 M1213 563 l13 13 M1274 624 l13 13 M1287 563 l-13 13 M1226 624 l-13 13", "stroke": "#4a2a14", "width": 4}]
    cd['anim'] = {"type": "door", "hinge": "left", "inside": "warm"}
    for h in moved.values(): h['home'] = 'kitchen'
    # the radio's coil "sits on the counter"; it's a side table here
    for v in moved['radio']['actions'].values():
        for x in (v if isinstance(v, list) else [v]):
            if isinstance(x, dict) and isinstance(x.get('text'), str): x['text'] = x['text'].replace('on the counter', 'on the side table')
    hs = [
        {"id": "windowseat", "name": "Window Seat", "rect": [294, 412, 402, 336], "tag": TAG,
         "actions": {
             "look": [R("A seat built into the thick wall under the window, a long cushion, a pillow worn soft. A drawer under it that sticks.")],
             "open": [R("In the window-seat drawer, folded flannel squares and a knitted cap no bigger than your fist, washed and stacked. Amiya is six. These are for someone smaller.",
                        sset('ajaClue1'), i=ALL({"act": 2}, NF('ajaClue1'))),
                      R("Folded flannel squares, and the little knitted cap. You put them back the way they were.", i=F('ajaClue1')),
                      R("The drawer sticks, then gives. Folded flannel, soft from washing. You close it again.")],
             "stay": [R("You sit in the window seat with your knees up. The glass is cool. Somebody built this for watching weather, and you watch it.")],
             "listen": [R("The wall around the window is two feet of earth. Outside sounds come in slow and soft, like they've walked a long way.")]}},
        {"id": "frontwindow", "name": "Deep Window", "rect": [330, 110, 320, 300], "tag": TAG,
         "actions": {"look": [R("The walls are so thick the window is a little room of its own. Through it: the land, the pasture, the line of the hills.", i={"before": "Early Fall"}),
                              R("The walls are so thick the window is a little room of its own. Through it, the land going gold.")],
                     "open": [R("The latch is stiff. Air comes in smelling of whatever the land is doing today.")]}},
        {"id": "braidrug", "name": "Braided Rug", "rect": [520, 810, 500, 136], "tag": TAG,
         "actions": {"look": [R("Braided from old shirts and dresses, round and round. You can find the same blue plaid three times, smaller each time.")],
                     "stay": [R("You lie on the rug and look at the ceiling beams. Someone carved a small bird into one of them, where only a person lying here would see it.")],
                     "take": [R("It belongs where it is.")]}},
        {"id": "amiyadoor", "name": "Door with a Crayon Sun", "rect": [52, 292, 156, 466], "tag": TAG,
         "actions": {"look": [R("A crayon sun taped to the door at a child's height, the rays going every way at once. Amiya's room.")],
                     "open": [R("It opens on a small room full of drawings.")]}},
        {"id": "bedroomdoor", "name": "Plain Door", "rect": [1362, 292, 146, 466], "tag": TAG,
         "actions": {"look": [R("A plain plank door, the latch worn bright. Aja and Yoshua's room.")],
                     "open": [R("It opens on a quiet room with a big bed.")]}},
    ]
    return {
        "id": "frontroom", "name": "The Front Room", "tag": TAG,
        "first": "Through the doorway from the kitchen, the front room: a deep window with a seat built under it, a fiddle on a peg, an oil lamp and an old radio on a side table, a braided rug. In the far wall, a narrow carved door. Two more doors: one with a crayon sun taped to it, one plain.",
        "desc": [{"text": "The window seat, the fiddle, the lamp and the radio, the carved door, two bedroom doors."}],
        "art": art, "hotspots": hs + [fid, lamp, radio, cd],
        "early": ["windowseat", "fiddlepeg", "amiyadoor", "bedroomdoor"],
        "exits": [{"to": "kitchen", "label": "Back to the kitchen"},
                  {"to": "amiya", "label": "Amiya's room", "via": ["amiyadoor"]},
                  {"to": "bedroom", "label": "Aja and Yoshua's room", "via": ["bedroomdoor"]}],
        "friend": [{"if": {"elapsed": ["fiddleAt", 5]}, "text": "\"Play something?\" {Friend} nods at the fiddle."},
                   {"text": "{Friend} sits in the window seat, knees up. \"Best seat in the house. Somebody built it for watching weather.\""},
                   {"text": "\"Somebody braided this whole rug out of old clothes,\" {Friend} says. \"That's a whole family on the floor.\""}],
        "hint": [{"text": "The window seat has a drawer that sticks.", "if": ALL({"act": 2}, NF('ajaClue1'))},
                 {"text": "The window seat, the fiddle, the lamp and the radio."},
                 {"text": "A crayon sun on one door. A plain latch on the other."}],
        "ambient": ["room", "wood"],
    }


def build_amiya():
    art = shell('#e0c8a0') + [post(1420)]
    art += window(1000, 150, 230, 210, view='#9aaa6a', curtains='#e8a0a0')
    art += [{"brush": "rays", "x": 1024, "y": 350, "w": 182, "len": 440, "dx": -0.2, "o": 0.24},
            {"brush": "motes", "x": 880, "y": 360, "w": 380, "h": 320, "n": 16},
            # the drawings, pinned up crooked
            {"rect": [300, 160, 130, 100], "fill": "#f4ecd8", "r": 2},
            {"path": "M312 236 q30 -40 60 -6 q20 -24 46 4", "stroke": "#3a9a5a", "width": 4},
            {"circle": [400, 186, 14], "fill": "#f0b030"},
            {"rect": [450, 150, 110, 130], "fill": "#f4ecd8", "r": 2},
            {"path": "M470 262 v-40 l24 -22 l24 22 v40 z", "fill": "none", "stroke": "#c0402a", "width": 4},
            {"path": "M480 200 l-4 -10 M528 214 l14 -6", "stroke": "#3a6ad0", "width": 3},
            {"rect": [585, 170, 140, 96], "fill": "#f4ecd8", "r": 2},
            {"path": "M600 240 q14 -20 26 0 M640 244 q12 -26 24 0 M680 240 q10 -16 22 0", "stroke": "#8a4ac8", "width": 4},
            {"circle": [612, 222, 6], "fill": "#d94a3a"}, {"circle": [652, 222, 6], "fill": "#e8902a"}, {"circle": [690, 224, 5], "fill": "#3a9a5a"},
            {"rect": [360, 300, 120, 110], "fill": "#f4ecd8", "r": 2},
            {"path": "M378 384 q40 -60 84 0 q-42 22 -84 0", "fill": "none", "stroke": "#e05aa0", "width": 4},
            {"rect": [520, 296, 150, 100], "fill": "#f4ecd8", "r": 2},
            {"path": "M536 372 h118 M560 372 v-34 l14 -12 l14 12 v34 M612 372 v-24 q10 -14 20 0 v24", "stroke": "#4a4038", "width": 3},
            {"path": "M308 172 q30 -6 60 0 t52 0", "stroke": "#3a6ad0", "width": 5, "opacity": 0.85},
            {"path": "M458 160 q24 -6 48 0 t46 0", "stroke": "#3a6ad0", "width": 5, "opacity": 0.85},
            {"path": "M594 180 q30 -6 60 0 t60 0", "stroke": "#3a6ad0", "width": 5, "opacity": 0.85},
            {"path": "M528 310 q30 -6 60 0 t74 0", "stroke": "#3a6ad0", "width": 5, "opacity": 0.85},
            {"circle": [366, 166, 4], "fill": "#c0402a"}, {"circle": [505, 156, 4], "fill": "#3a6ad0"}, {"circle": [655, 176, 4], "fill": "#3a9a5a"},
            {"circle": [420, 306, 4], "fill": "#e8902a"}, {"circle": [595, 302, 4], "fill": "#c0402a"},
            # the little table and the crayon tin
            {"rect": [120, 560, 200, 18], "fill": "#a8784a"},
            {"rect": [134, 578, 14, 168], "fill": "#8a6040"}, {"rect": [292, 578, 14, 168], "fill": "#8a6040"},
            {"rect": [160, 522, 110, 38], "fill": "#c8402a", "r": 6},
            {"rect": [160, 522, 110, 8], "fill": "#e8d8a0", "r": 3},
            {"rect": [172, 506, 8, 20], "fill": "#d94a3a"}, {"rect": [184, 504, 8, 22], "fill": "#e8902a"}, {"rect": [196, 507, 8, 19], "fill": "#f0d030"},
            {"rect": [208, 505, 8, 21], "fill": "#3a9a5a"}, {"rect": [220, 506, 8, 20], "fill": "#8a4ac8"}, {"rect": [232, 504, 8, 22], "fill": "#e05aa0"},
            {"rect": [244, 509, 8, 17], "fill": "#6a4a30"},
            {"rect": [150, 548, 70, 10], "fill": "#f4ecd8", "r": 1},
            # her treasures on the sill
            {"circle": [1050, 352, 9], "fill": "#a8a29a"}, {"circle": [1076, 354, 7], "fill": "#d8d0c0"},
            {"path": "M1110 354 q6 -34 20 -40 q-4 20 -20 40", "fill": "#5a6a8a"},
            {"rect": [1146, 330, 26, 26], "fill": "#cfe0e4", "opacity": 0.7, "r": 6}, {"circle": [1159, 344, 6], "fill": "#e8a030"},
            {"ellipse": [1196, 352, 14, 6], "fill": "#e8e0d0"},
            # the bed and the quilt
            {"rect": [1290, 420, 70, 330], "fill": "#8a6040", "r": 8},
            {"rect": [880, 560, 420, 110], "fill": "#efe6d0", "r": 10},
            {"rect": [880, 600, 400, 140], "fill": "#c87a5a", "r": 8},
            {"rect": [880, 600, 100, 70], "fill": "#e8b060", "noEdge": True}, {"rect": [980, 670, 100, 70], "fill": "#5a8aa0", "noEdge": True},
            {"rect": [1080, 600, 100, 70], "fill": "#e05aa0", "opacity": 0.8, "noEdge": True}, {"rect": [1180, 670, 100, 70], "fill": "#8aaa5a", "noEdge": True},
            {"ellipse": [1220, 560, 56, 26], "fill": "#f8f0e0"},
            {"rect": [880, 736, 16, 20], "fill": "#6a4a30"}, {"rect": [1270, 736, 16, 20], "fill": "#6a4a30"},
            # a knitted goat on the pillow
            {"ellipse": [1140, 552, 26, 16], "fill": "#d8d0c0"}, {"circle": [1164, 540, 10], "fill": "#d8d0c0"},
            {"rect": [1124, 562, 5, 12], "fill": "#d8d0c0"}, {"rect": [1150, 562, 5, 12], "fill": "#d8d0c0"},
            {"brush": "shadow", "ellipse": [1090, 752, 230, 12]},
            {"brush": "shadow", "ellipse": [220, 752, 110, 10]},
            # a little round mat, and a wooden horse that has been ridden a long way
            {"ellipse": [560, 880, 170, 42], "fill": "#c87a8a", "opacity": 0.85},
            {"ellipse": [560, 880, 120, 28], "fill": "none", "stroke": "#f0d070", "width": 5},
            {"rect": [520, 820, 70, 26], "fill": "#b8844a", "r": 10},
            {"circle": [596, 812, 14], "fill": "#b8844a"},
            {"line": [530, 846, 524, 872], "stroke": "#8a6040", "width": 6}, {"line": [580, 846, 586, 872], "stroke": "#8a6040", "width": 6},
            {"path": "M520 826 q-16 4 -18 22", "stroke": "#5a3a20", "width": 4}]
    hs = [
        {"id": "drawings", "name": "Amiya's Drawings", "rect": [290, 140, 450, 280], "tag": TAG,
         "actions": {
             "look": [R("Goats, the sun, the house with smoke coming out, three people holding hands, a fourth small one drawn in later in a different crayon. Every sky is blue.", i=F('ajaClue1')),
                      R("Goats, the sun, the house with smoke coming out, three people holding hands. Every sky is the same bright blue.")],
             "take": [R("You leave them where she pinned them. They're doing their job.")],
             "stay": [R("You stand in front of the drawings a long time. The goats in them are very sure of themselves.")]}},
        {"id": "crayons", "name": "Crayon Tin", "rect": [140, 496, 150, 70], "tag": TAG,
         "anim": {"type": "lid", "inside": "dark"},
         "actions": {
             "look": [R("A red tin of crayons, sorted by color. Every color but blue. You know where the blue went.", i=F('crow_done')),
                      R("A red tin of crayons, sorted by color, and a slot for blue with nothing in it. The blue is the one that runs out first, when every sky is that color.")],
             "open": [R("Red, orange, yellow, green, purple, pink, brown, and an empty slot. You close the lid gently.")],
             "take": [R("They're hers. You leave them sorted.")]}},
        {"id": "treasures", "name": "Treasures on the Sill", "rect": [1020, 300, 210, 70], "tag": TAG,
         "actions": {
             "look": [R("A row on the sill: a gray stone with a white ring all the way around, a smooth white one, a jay feather, a jar with a marble in it, a snail shell. Lined up by size.")],
             "take": [R("You pick up the ringed stone. It's warm from the window. You put it back in its place in the row.")],
             "listen": [R("You hold the snail shell to your ear. Something like wind, or the creek, or blood. You put it back.")]}},
        {"id": "amiyabed", "name": "Amiya's Bed", "rect": [870, 420, 500, 330], "tag": TAG,
         "actions": {
             "look": [R("A small bed under a patchwork quilt, the squares cut from somebody's old shirts. A knitted goat lies on the pillow, missing one ear, much loved.")],
             "stay": [R("You sit on the edge of the bed. The quilt is cool and a little dusty. The room is very quiet, the way a room is when someone is coming back to it.")],
             "take": [R("You straighten the quilt and set the goat back on the pillow.")]}},
    ]
    return {
        "id": "amiya", "name": "Amiya's Room", "tag": TAG,
        "first": "A small room that smells of crayon and dust and sun. Drawings pinned up crooked on every wall. A little bed under a patchwork quilt. A red tin of crayons on a low table. A row of treasures on the windowsill.",
        "desc": [{"text": "The drawings, the bed, the crayon tin, the treasures on the sill."}],
        "art": art, "hotspots": hs, "early": ["drawings", "amiyabed", "crayons", "treasures"],
        "exits": [{"to": "frontroom", "label": "Back to the front room"}],
        "friend": [{"text": "{Friend} picks up a drawing that has come unpinned and pins it back, exactly where it was."},
                   {"text": "\"Every sky,\" {Friend} says. \"Same blue. She knew what she liked.\""}],
        "hint": [{"text": "Drawings on every wall. Every sky the same blue."}, {"text": "A row of small treasures on the sill, lined up by size."}],
        "ambient": ["room"],
    }


def build_bedroom():
    art = shell('#d4b48a') + [post(200), post(1300)]
    art += window(1340, 150, 170, 230, view='#8a9a6a', curtains='#7a8a9a')
    art += [{"brush": "rays", "x": 1364, "y": 370, "w": 122, "len": 420, "dx": -0.35, "o": 0.22},
            {"brush": "motes", "x": 1000, "y": 380, "w": 440, "h": 300, "n": 14},
            # the washstand and the mirror
            {"rect": [250, 300, 120, 150], "fill": "#6a4a30", "r": 8}, {"rect": [262, 312, 96, 126], "fill": "#cfd8dc", "r": 6},
            {"line": [276, 330, 300, 360], "stroke": "#ffffff", "width": 4, "opacity": 0.5},
            {"rect": [230, 520, 160, 20], "fill": "#8a6040"}, {"rect": [240, 540, 140, 206], "fill": "#6a4a30"},
            {"ellipse": [310, 512, 66, 16], "fill": "#e8e0d0"},
            {"path": "M286 512 q-8 -40 10 -60 h28 q18 20 10 60 Z", "fill": "#e8e0d0"},
            {"path": "M334 470 q22 6 10 30", "stroke": "#c8c0b0", "width": 5},
            {"rect": [250, 600, 120, 4], "fill": "#4a3020", "noEdge": True}, {"circle": [310, 640, 6], "fill": "#c8a040"},
            # the pegs, his work shirt and her shawl
            {"rect": [640, 186, 320, 14], "fill": "#6a4a30"},
            {"circle": [690, 206, 7], "fill": "#4a3020"}, {"circle": [800, 206, 7], "fill": "#4a3020"}, {"circle": [910, 206, 7], "fill": "#4a3020"},
            {"path": "M690 210 l-46 30 l10 110 h72 l10 -110 Z", "fill": "#5a6a8a"},
            {"path": "M672 222 l18 26 l18 -26", "stroke": "#3a4a6a", "width": 3},
            {"path": "M800 210 q-60 40 -40 170 l40 -30 l40 30 q20 -130 -40 -170 Z", "fill": "#a85a4a"},
            {"path": "M766 360 l-6 24 M786 364 l-2 24 M814 364 l2 24 M834 360 l6 24", "stroke": "#a85a4a", "width": 3},
            {"path": "M910 210 q-12 30 -6 90 q6 10 12 0 q6 -60 -6 -90", "fill": "#d8b060"},
            # the big bed
            {"rect": [500, 400, 600, 150], "fill": "#7a5034", "r": 14},
            {"rect": [520, 418, 560, 10], "fill": "#5a3a20", "noEdge": True},
            {"rect": [500, 540, 600, 210], "fill": "#efe6d0", "r": 10},
            {"ellipse": [640, 552, 90, 26], "fill": "#f8f0e0"}, {"ellipse": [960, 552, 90, 26], "fill": "#f8f0e0"},
            {"rect": [500, 590, 600, 160], "fill": "#4a6a8a", "r": 8},
            {"rect": [500, 590, 600, 22], "fill": "#efe6d0", "r": 6},
            {"path": "M540 640 q30 -20 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0", "stroke": "#d8b060", "width": 3},
            {"path": "M540 690 q30 -20 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0", "stroke": "#c87a5a", "width": 3},
            {"rect": [504, 740, 18, 16], "fill": "#5a3a20"}, {"rect": [1078, 740, 18, 16], "fill": "#5a3a20"},
            # the knitting basket
            {"path": "M1150 690 h120 l-12 62 h-96 Z", "fill": "#a8844a"},
            {"path": "M1158 706 h104 M1162 724 h96", "stroke": "#7a5a30", "width": 3},
            {"circle": [1190, 684, 20], "fill": "#f0d070"}, {"circle": [1228, 688, 16], "fill": "#e8c060"},
            {"line": [1196, 690, 1252, 630], "stroke": "#8a6a4a", "width": 4}, {"line": [1206, 694, 1266, 640], "stroke": "#8a6a4a", "width": 4},
            {"rect": [1230, 640, 30, 26], "fill": "#f0d070", "r": 4},
            {"brush": "shadow", "ellipse": [800, 754, 330, 14]},
            {"brush": "shadow", "ellipse": [310, 752, 100, 10]}]
    hs = [
        {"id": "bigbed", "name": "The Big Bed", "rect": [490, 392, 620, 360], "tag": TAG,
         "actions": {
             "look": [R("A wide bed with a carved headboard, made up tight under a blue quilt stitched with waves. Two pillows, one with a dent in it still.")],
             "stay": [R("You sit on the end of the bed. It creaks once and settles. The room smells like cedar and wool and, faintly, a person.")],
             "take": [R("You smooth the quilt where you sat.")]}},
        {"id": "knitting", "name": "Knitting Basket", "rect": [1136, 620, 150, 136], "tag": TAG,
         "actions": {
             "look": [R("Yellow wool on two needles, a few inches done. A tiny sleeve. You know who it's for now.", i=F('ajaClue2')),
                      R("Yellow wool on two needles, a few inches done. Small. Too small to tell what it will be.")],
             "take": [R("You leave it on the needles. Someone will want to pick up where it stopped.")],
             "listen": [R("The needles tick together when you touch the basket, like a clock that only runs when somebody's knitting.")]}},
        {"id": "washstand", "name": "Washstand and Mirror", "rect": [230, 290, 170, 460], "tag": TAG,
         "actions": {
             "look": [R("A pitcher and a bowl on a washstand, a little mirror above. In the mirror, you, a little more brown from the sun than you remember.", i={"act": 2}),
                      R("A pitcher and a bowl on a washstand, a little mirror above. In the mirror: you, standing in somebody else's house.")],
             "use": [R("You pour a little water and wash your face. Cold, and good.")]}},
        {"id": "pegs", "name": "Pegs by the Bed", "rect": [630, 180, 340, 210], "tag": TAG,
         "actions": {
             "look": [R("Three pegs. A blue work shirt worn white at the elbows, a red wool shawl, a yellow scarf. Hung up as if somebody meant to wear them tomorrow.")],
             "take": [R("You leave them on their pegs.")]}},
        {"id": "curtains", "name": "Curtained Window", "rect": [1306, 132, 230, 290], "tag": TAG,
         "actions": {
             "look": [R("Gray-blue curtains, tied back. The window looks east, over the barn roof. Whoever slept here woke up with the goats.")],
             "open": [R("You untie the curtains and let them fall. The room goes dim and soft. You tie them back again.")]}},
    ]
    return {
        "id": "bedroom", "name": "Aja and Yoshua's Room", "tag": TAG,
        "first": "A quiet room. A wide bed under a blue quilt stitched with waves. Work clothes on pegs. A washstand and a little mirror. A basket of knitting on the floor by the bed, as if someone set it down a minute ago.",
        "desc": [{"text": "The big bed, the pegs, the washstand, the knitting basket, the curtained window."}],
        "art": art, "hotspots": hs, "early": ["bigbed", "knitting", "pegs", "washstand"],
        "exits": [{"to": "frontroom", "label": "Back to the front room"}],
        "friend": [{"text": "{Friend} stops in the doorway. \"Feels like we ought to knock.\""},
                   {"text": "{Friend} touches the shawl on its peg, very lightly, and doesn't say anything."}],
        "hint": [{"text": "A basket of knitting by the bed, set down a minute ago."}, {"text": "Work clothes on the pegs, ready for tomorrow."}],
        "ambient": ["room"],
    }


# ---------------------------------------------------------------- doing it
class Edits:
    """Changes to other scripts' content, recorded so unhouse.py can put them back."""
    def __init__(self): self.log = []
    def set(self, fname, root, path, new):
        d = _at(root, path); old = d[path[-1]]
        if old == new: return
        self.log.append([fname, list(path), copy.deepcopy(old)]); d[path[-1]] = new
    def text(self, fname, root, old, new):
        """Replace a phrase in every string under root."""
        def walk(o, p):
            items = o.items() if isinstance(o, dict) else enumerate(o) if isinstance(o, list) else []
            for k, v in list(items):
                if isinstance(v, str) and old in v: self.set(fname, root, p + [k], v.replace(old, new))
                elif isinstance(v, (dict, list)): walk(v, p + [k])
        walk(root, [])


def main():
    undo()
    K = Kit(TAG)
    kitchen = K.rooms['kitchen']; cal = K.rooms['calendar']
    idx = _load('index.json'); idx['rooms'] = [f for f in idx['rooms'] if f not in [r + '.json' for r in NEW]]
    for r in NEW: K.rooms.pop(r, None)
    whole = {'rooms/kitchen.json': copy.deepcopy(kitchen), 'rooms/calendar.json': copy.deepcopy(cal), 'index.json': copy.deepcopy(idx)}

    # ---- out of the kitchen
    moved = {}
    for hid in MOVE:
        h = next(x for x in kitchen['hotspots'] if x['id'] == hid)
        kitchen['hotspots'].remove(h); moved[hid] = h
    # the fiddle was painted on the kitchen wall itself
    FID = [{"path": "M900 360 q20 -60 50 -80 l10 10 q-30 20 -50 80 Z", "fill": "#8a4a2a"}, {"rect": [880, 360, 60, 100], "fill": "#8a4a2a", "r": 20}]
    kitchen['art'] = [a for a in kitchen['art'] if a not in FID]
    calx = next(e for e in kitchen['exits'] if e['to'] == 'calendar')
    kitchen['exits'].remove(calx)
    kitchen['exits'].insert(1, {"to": "frontroom", "label": "The front room"})
    for e in kitchen['exits']:
        if e.get('hidden') and 'lamp' in e['hidden'].get('by', []): e['hidden']['by'] = [b for b in e['hidden']['by'] if b != 'lamp']
    kitchen['firstAwake'] = kitchen['firstAwake'].replace(' A fiddle on a peg.', '').replace('and a narrow door to the calendar room', 'and a doorway through to the front room')
    for d in kitchen['desc']:
        d['text'] = d['text'].replace('table, fiddle, cob oven', 'table, cob oven').replace('calendar room.', 'the front room.')
    kitchen['friend'] = [f for f in kitchen['friend'] if 'fiddle' not in f.get('text', '')]
    kitchen['art'] += [  # the hand mill on its shelf, and the flour bin on top of the old refrigerator
        {"rect": [852, 470, 136, 12], "fill": "#6a4a30", "tag": TAG},
        {"path": "M872 482 l14 18 M968 482 l-14 18", "stroke": "#6a4a30", "width": 5, "tag": TAG},
        {"poly": "880,352 962,352 944,404 898,404", "fill": "#4a4a50", "tag": TAG},
        {"ellipse": [921, 354, 41, 7], "fill": "#d8b860", "tag": TAG},
        {"rect": [892, 402, 58, 66], "fill": "#3a3a3e", "r": 10, "tag": TAG},
        {"rect": [906, 456, 30, 14], "fill": "#2a2a2e", "r": 3, "tag": TAG},
        {"line": [950, 424, 984, 398], "stroke": "#2a2a2e", "width": 5, "tag": TAG},
        {"circle": [986, 396, 8], "fill": "#8a5a2a", "tag": TAG},
        {"ellipse": [921, 420, 12, 12], "fill": "#4a4a50", "tag": TAG},
        {"rect": [1124, 318, 142, 14], "fill": "#8a6040", "r": 4, "tag": TAG},
        {"rect": [1130, 330, 130, 90], "fill": "#a8784a", "r": 6, "tag": TAG},
        {"rect": [1164, 356, 62, 24], "fill": "#efe6d0", "r": 3, "tag": TAG},
        {"rect": [1172, 364, 46, 3], "fill": "#6a4a30", "opacity": 0.7, "noEdge": True, "tag": TAG},
        {"rect": [1172, 371, 34, 3], "fill": "#6a4a30", "opacity": 0.7, "noEdge": True, "tag": TAG},
        {"path": "M1280 420 q-6 -50 12 -78 q18 -8 30 0 q14 30 6 78 Z", "fill": "#d8c8a0", "tag": TAG},
        {"path": "M1294 344 q12 -10 24 0", "stroke": "#a89878", "width": 4, "tag": TAG}]

    # ---- the new rooms
    fr = build_frontroom(moved)
    calx = copy.deepcopy(calx); calx['label'] = 'The calendar room'
    fr['exits'].insert(1, calx)
    for rid, r in (('frontroom', fr), ('amiya', build_amiya()), ('bedroom', build_bedroom())):
        K.rooms[rid] = r
    for e in cal['exits']:
        if e['to'] == 'kitchen': e['to'] = 'frontroom'; e['label'] = 'Back to the front room'
    new_index = dict(idx, rooms=[x for x in idx['rooms']])
    at = new_index['rooms'].index('kitchen.json') + 1
    new_index['rooms'][at:at] = [f'{r}.json' for r in NEW]

    # ---- other things that drew these, painted where they had no picture
    K.art('barn', {"ellipse": [750, 872, 236, 56], "fill": "#7a5a30", "opacity": 0.75},
          {"brush": "straw", "area": [540, 826, 420, 96], "n": 130, "seed": 19, "color": "#a8884a"},
          {"ellipse": [660, 880, 18, 9], "fill": "#4a3a20"}, {"ellipse": [820, 862, 14, 8], "fill": "#4a3a20"}, {"ellipse": [890, 890, 16, 8], "fill": "#4a3a20"})
    K.art('orchard', *apples(612, 640, 270, 110, 9, 7))

    # ---- the story's pointers follow the things (recorded, so they can be put back)
    E = Edits()
    for i, p in enumerate(K.cfg['puzzles']):
        if p['id'] == 'chord':
            E.set('config.json', K.cfg, ['puzzles', i, 'where'], 'frontroom')
            h = dict(p['hints']); h = {('frontroom' if k == 'kitchen' else k): v for k, v in h.items()}
            E.set('config.json', K.cfg, ['puzzles', i, 'hints'], h)
        if p['id'] == 'radio':
            h = {('frontroom' if k == 'kitchen' else k): v.replace('on the counter', 'on the side table') for k, v in p['hints'].items()}
            E.set('config.json', K.cfg, ['puzzles', i, 'hints'], h)
    for i, e in enumerate(K.cfg['events']):
        if e['id'] == 'aja1':
            E.set('config.json', K.cfg, ['events', i, 'room'], 'frontroom')
            E.set('config.json', K.cfg, ['events', i, 'if'], ALL({"act": 2}, F('stoveLit'), NF('ajaClue1')))
    E.text('config.json', K.cfg, 'In the kitchen, the string on the window latch', 'In the front room, the string on the window latch')
    E.text('config.json', K.cfg, '(Not the narrow door in the kitchen: that one has three.)', '(Not the narrow door in the front room: that one has three.)')
    E.text('rooms/land.json', K.rooms['land'], 'down through the kitchen window to the screw marked ANT', 'down through the front-room window to the screw marked ANT')

    K.save()
    _save('index.json', new_index)
    json.dump({"whole": whole, "edits": E.log, "added": [f'rooms/{r}.json' for r in NEW]}, open(UNDO, 'w'), ensure_ascii=False)
    print(f"house: {len(NEW)} rooms, moved {', '.join(MOVE)}; {len(E.log)} pointers updated")


if __name__ == '__main__':
    if '--undo' in sys.argv: print('house: undone' if undo() else 'house: nothing to undo')
    else: main()
