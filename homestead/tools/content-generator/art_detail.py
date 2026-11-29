"""Hand-detail pass for the Land, the kitchen and the barn (run once on the current JSON).
Swaps the old shape-built goats and hens for the goat/hen brushes, puts the stove fire in
front of the firebox, and adds herbs, pots, a chile ristra, sunflowers, barn tools,
cobwebs, straw and light shafts. Safe to re-run: it checks for its own marker."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
def load(n): return json.load(open(os.path.join(ROOT, n)))
def save(n, d): json.dump(d, open(os.path.join(ROOT, n), 'w'), indent=2, ensure_ascii=False)
MARK = {"rect": [0, 0, 0, 0], "fill": "none", "noEdge": True, "detail": 1}

def done(art): return any(a.get('detail') for a in art)

land = load('land.json'); a = land['art']
if not done(a):
    assert a[34]['ellipse'][:2] == [1150, 640] and a[53]['ellipse'][:2] == [1300, 660]
    goats = [{"brush": "goat", "x": 1150, "y": 640, "s": 1.1, "color": "#efe6d8", "udder": True, "seed": 4},
             {"brush": "goat", "x": 1300, "y": 660, "s": 1.0, "color": "#c8a880", "patch": "#8a6a48", "seed": 9}]
    a[31:69] = goats  # 38 shapes -> 2
    i = next(n for n, s in enumerate(a) if s.get('brush') == 'building' and s.get('kind') == 'coop')
    a.insert(i + 1, {"brush": "sunflowers", "x": 950, "y": 500, "n": 3, "seed": 5})
    a.insert(0, MARK)
    save('land.json', land)

kit = load('kitchen.json'); a = kit['art']
if not done(a):
    fire = a.pop(48); laid = a.pop(48)  # the old fire group and the laid winter fire, both hidden under the firebox
    assert fire['if'] == {"flag": "stoveLit"} and laid['if'] == {"flag": "winterFireLaid"}
    i = next(n for n, s in enumerate(a) if s.get('rect') == [150, 610, 100, 110])
    a[i + 1:i + 1] = [
        {"if": {"notFlag": "stoveLit"}, "group": [{"rect": [158, 698, 84, 16], "fill": "#4a4440", "noEdge": True}, {"brush": "speckle", "area": [158, 698, 84, 16], "n": 30, "colors": ["#8a8480", "#2a2420"], "size": 2}]},
        {"if": {"flag": "winterFireLaid"}, "group": [{"rect": [160, 694, 80, 14], "fill": "#a8784a"}, {"rect": [168, 680, 64, 14], "fill": "#c8a060"}]},
        {"if": {"flag": "stoveLit"}, "brush": "flame", "x": 156, "y": 620, "w": 88, "h": 94, "seed": 3},
        {"rect": [150, 610, 100, 110], "fill": "none", "stroke": "#4a4a50", "width": 7, "r": 4},
        {"line": [200, 612, 200, 718], "stroke": "#4a4a50", "width": 4},
        {"line": [152, 664, 248, 664], "stroke": "#4a4a50", "width": 3},
        {"rect": [282, 600, 110, 120], "fill": "#232326", "r": 4},
        {"rect": [292, 610, 90, 100], "fill": "none", "stroke": "#3a3a40", "width": 3, "r": 3},
        {"rect": [300, 596, 74, 8], "fill": "#c8c8cc", "r": 4},
        {"circle": [337, 508, 15], "fill": "#e8e0cc", "stroke": "#8a8a90", "width": 3},
        {"line": [337, 508, 344, 499], "stroke": "#2a2a2e", "width": 2},
        {"rect": [126, 756, 18, 10], "fill": "#1a1a1c"}, {"rect": [402, 756, 18, 10], "fill": "#1a1a1c"},
        {"rect": [236, 286, 58, 10], "fill": "#2a2a2e", "r": 3}, {"line": [294, 291, 316, 286], "stroke": "#2a2a2e", "width": 4},
        {"line": [132, 432, 408, 432], "stroke": "#c8c8d0", "width": 2, "opacity": 0.55},
    ]
    j = next(n for n, s in enumerate(a) if s.get('brush') == 'planks' and s.get('area') == [1296, 60, 40, 680])
    a[j + 1:j + 1] = [
        {"brush": "herbs", "x": 330, "y": 70, "w": 230, "n": 5, "seed": 12},
        {"brush": "pots", "x": 340, "y": 232, "n": 3, "seed": 2},
        {"brush": "ristra", "x": 584, "y": 110, "len": 170, "seed": 8},
    ]
    a.insert(0, MARK)
    save('kitchen.json', kit)

barn = load('barn.json'); a = barn['art']
if not done(a):
    assert a[28]['ellipse'][:2] == [300, 640] and a[47]['ellipse'][:2] == [1150, 640] and a[64]['ellipse'][:2] == [800, 640] and a[79]['ellipse'][:2] == [900, 660]
    new = [{"brush": "goat", "x": 300, "y": 640, "s": 1.75, "color": "#efe6d8", "udder": True, "seed": 4},
           {"brush": "goat", "x": 1150, "y": 640, "s": 1.55, "color": "#c8a880", "patch": "#8a6a48", "seed": 9},
           {"brush": "hen", "x": 800, "y": 640, "s": 1.1, "color": "#a85a2a", "seed": 2},
           {"brush": "hen", "x": 900, "y": 660, "s": 1.1, "color": "#ece4d4", "flip": False, "seed": 6}]
    a[25:93] = new
    for s in a:
        if s.get('if') == {"notFlag": "bucklingTaken"} and 'group' in s:
            s.pop('group'); s.update({"brush": "goat", "x": 1300, "y": 702, "s": 0.85, "color": "#d8c0a0", "seed": 11})
    # wall and floor detail, behind the animals
    k = next(n for n, s in enumerate(a) if s.get('brush') == 'hay' and s.get('color'))
    a[k + 1:k + 1] = [
        {"brush": "cobweb", "x": 240, "y": 306, "r": 70, "dir": 1},
        {"brush": "cobweb", "x": 1296, "y": 306, "r": 70, "dir": -1},
        {"brush": "tools", "x": 420, "y": 360, "s": 0.85, "seed": 3},
        {"brush": "straw", "area": [0, 770, 1536, 240], "n": 340, "seed": 7},
        {"brush": "rays", "x": 700, "y": 306, "w": 22, "len": 470, "dx": 0.35, "o": 0.26},
        {"brush": "rays", "x": 890, "y": 306, "w": 14, "len": 470, "dx": 0.35, "o": 0.2},
        {"brush": "motes", "x": 700, "y": 320, "w": 360, "h": 420, "n": 30},
    ]
    a.insert(0, MARK)
    save('barn.json', barn)
print('art_detail ok')
