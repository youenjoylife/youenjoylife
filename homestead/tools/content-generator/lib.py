import json, os
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')
def dump(name, obj):
    path = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w') as f:
        json.dump(obj, f, indent=2, ensure_ascii=False); f.write('\n')

# ---- rule DSL ----
def R(text=None, *do, i=None, w=None):
    r = {}
    if w: r['with'] = w
    if i: r['if'] = i
    if text is not None: r['text'] = text
    if do: r['do'] = list(do)
    return r
def O(text, *rules, i=None):
    o = {"text": text, "then": list(rules)}
    if i: o['if'] = i
    return o
def CH(prompt, *opts): return {"choice": {"prompt": prompt, "options": list(opts)}}
give = lambda *x: {"give": list(x) if len(x) > 1 else x[0]}
take = lambda *x: {"take": list(x) if len(x) > 1 else x[0]}
swap = lambda a, b: {"swap": [a, b]}
sset = lambda *x: {"set": list(x) if len(x) > 1 else x[0]}
unset = lambda *x: {"unset": list(x) if len(x) > 1 else x[0]}
clock = lambda n: {"clock": n}
meter = lambda **k: {"meter": k}
skill = lambda *x: {"skill": list(x) if len(x) > 1 else x[0]}
mark = lambda *x: {"mark": list(x) if len(x) > 1 else x[0]}
inc = lambda x: {"inc": x}
die = lambda x: {"die": x}
F = lambda *x: {"flag": list(x) if len(x) > 1 else x[0]}
NF = lambda *x: {"notFlag": list(x) if len(x) > 1 else x[0]}
H = lambda *x: {"has": list(x) if len(x) > 1 else x[0]}
NH = lambda *x: {"notHas": list(x) if len(x) > 1 else x[0]}
ALL = lambda *x: {"all": list(x)}
ANY = lambda *x: {"any": list(x)}
NOT = lambda x: {"not": x}
PH = lambda p: {"phase": p}
BEF = lambda p: {"before": p}
EL = lambda m, n: {"elapsed": [m, n]}
NEL = lambda m, n: {"notElapsed": [m, n]}
FR = {"friend": True}
NOFR = {"friend": False}

def hs(id, name, rect, actions, i=None, art=None):
    h = {"id": id, "name": name, "rect": rect, "actions": actions}
    if i: h['if'] = i
    if art: h['art'] = art
    return h

# ---- watercolor art helpers (procedural brushes, painted in js/paint.js) ----
PHASES = ["Late Spring", "Early Summer", "High Summer", "Late Summer", "Early Fall", "First Frost"]
GROUND = ["#a8a868", "#b4a862", "#c4a860", "#c49e58", "#b88e52", "#c8c4b8"]
def sky(c1=None, c2=None):
    return [{"brush": "sky", "h": 600}]
def foothills(y=330):
    return [{"brush": "range", "y": y - 30, "amp": 140, "color": "#9aa6b8", "snow": True, "seed": 3, "depth": 320, "n": 30},
            {"brush": "range", "y": y + 40, "amp": 90, "color": "#8a9878", "seed": 9, "strata": 14, "depth": 300, "n": 22},
            {"brush": "forest", "y": y + 110, "x0": -20, "x1": 1556, "n": 140, "s": 0.32},
            {"brush": "range", "y": y + 150, "amp": 40, "color": "#8f9a62", "seed": 21, "depth": 260, "n": 16}]
def flatirons(x=1080, y=300):
    return [{"brush": "flatirons", "x": x, "y": y, "s": 1}]
def ground(y=560, c='#c9a86a'):
    out = [{"rect": [0, y, 1536, 1024 - y], "fill": GROUND[i], "r": 0, "noEdge": True, "if": {"phaseIs": p}} for i, p in enumerate(PHASES)]
    out += [{"path": f"M0 {y+30} Q400 {y-10} 800 {y+40} T1536 {y+20} L1536 {y+90} L0 {y+90} Z", "fill": "#9a8450", "opacity": 0.35, "noEdge": True},
            {"brush": "speckle", "area": [0, y, 1536, 1024 - y], "n": 500, "colors": ["#7a6440", "#9a8458", "#6a7a40"], "size": 2.2},
            {"brush": "grass", "area": [0, y - 10, 1536, 1024 - y + 10], "n": 1300},
            {"brush": "flowers", "area": [0, y + 40, 1536, 1024 - y - 60], "n": 45}]
    return out
def pine(x, y, s=1.0):
    return [{"brush": "pine", "x": x, "y": y, "s": s}]
def cottonwood(x, y, s=1.0):
    return [{"brush": "tree", "x": x, "y": y + 40 * s, "s": s, "kind": "cottonwood"}]
def tufts(n=30, y0=600, y1=1000, c=None):
    return [{"brush": "grass", "area": [0, y0, 1536, y1 - y0], "n": n * 14}]
def interior(wall='#d8c4a0', floor='#8a6a48', beam='#5a3d28'):
    return [{"brush": "plaster", "area": [0, 0, 1536, 760], "color": wall},
            {"brush": "planks", "area": [0, 760, 1536, 264], "dir": "h", "w": 44, "color": floor},
            {"rect": [0, 0, 1536, 60], "fill": beam, "r": 0}, {"brush": "planks", "area": [0, 0, 1536, 60], "dir": "h", "w": 30, "color": beam},
            {"rect": [0, 740, 1536, 24], "fill": beam, "opacity": .9, "r": 0},
            {"brush": "planks", "area": [200, 60, 40, 680], "dir": "v", "w": 40, "color": beam}, {"brush": "planks", "area": [1296, 60, 40, 680], "dir": "v", "w": 40, "color": beam},
            {"rect": [0, 960, 1536, 64], "fill": "#2a1c10", "opacity": .18, "r": 0, "noEdge": True}]
def window(x, y, w=220, h=170):
    return [{"rect": [x - 10, y - 10, w + 20, h + 20], "fill": "#4a3020"}, {"rect": [x, y, w, h], "fill": "#5a3d28"},
            {"rect": [x+12, y+12, w-24, h-24], "fill": "#cfe0e4"}, {"rect": [x+12, y+12, w-24, (h-24) * .55], "fill": "#b8d4e0", "noEdge": True},
            {"path": f"M{x+12} {y+h*.62} q{w*.3} -30 {w*.55} -10 t{w*.45-24} 6 L{x+w-12} {y+h-12} L{x+12} {y+h-12} Z", "fill": "#8a9a6a", "noEdge": True},
            {"line": [x+w/2, y+12, x+w/2, y+h-12], "stroke": "#5a3d28", "width": 8}, {"line": [x+12, y+h/2, x+w-12, y+h/2], "stroke": "#5a3d28", "width": 8},
            {"line": [x+24, y+24, x+60, y+60], "stroke": "#ffffff", "width": 4, "opacity": .5},
            {"rect": [x - 20, y + h + 6, w + 40, 16], "fill": "#6a4a30"},
            {"brush": "rays", "x": x + 12, "y": y + h, "w": w - 24, "len": 560, "dx": 0.25, "o": 0.3},
            {"brush": "motes", "x": x, "y": y + h, "w": w + 200, "h": 400, "n": 26}]
def shelf(x, y, w, n=3, gap=110):
    out = []
    for k in range(n):
        out += [{"rect": [x, y + k*gap, w, 16], "fill": "#6a4a30"}, {"brush": "planks", "area": [x, y + k*gap, w, 16], "dir": "h", "w": 16, "color": "#7a5a3a"},
                {"rect": [x + 4, y + k*gap + 16, w - 8, 6], "fill": "#2a1c10", "opacity": .25, "r": 0, "noEdge": True},
                {"path": f"M{x+10} {y+k*gap+16} l12 30 l12 -30 Z", "fill": "#5a3d28"}, {"path": f"M{x+w-34} {y+k*gap+16} l12 30 l12 -30 Z", "fill": "#5a3d28"}]
    return out
def crock(x, y, s=1.0, c='#b8a888'):
    return [{"brush": "shadow", "ellipse": [x + 6*s, y + 100*s, 52*s, 12*s]},
            {"path": f"M{x-40*s} {y} Q{x-50*s} {y+70*s} {x-30*s} {y+100*s} L{x+30*s} {y+100*s} Q{x+50*s} {y+70*s} {x+40*s} {y} Z", "fill": c},
            {"path": f"M{x+18*s} {y+6*s} Q{x+40*s} {y+60*s} {x+24*s} {y+98*s} L{x+30*s} {y+100*s} Q{x+50*s} {y+70*s} {x+40*s} {y} Z", "fill": "#2a1c10", "opacity": .18, "noEdge": True},
            {"path": f"M{x-28*s} {y+14*s} Q{x-34*s} {y+50*s} {x-22*s} {y+80*s}", "stroke": "#ffffff", "width": 5*s, "opacity": .35},
            {"ellipse": [x, y, 42*s, 10*s], "fill": "#8a7a5a"}, {"ellipse": [x, y - 2*s, 36*s, 7*s], "fill": "#6a5a42"},
            {"rect": [x-44*s, y+30*s, 88*s, 8*s], "fill": "#4a5a7a", "opacity": .55, "noEdge": True}, {"rect": [x-44*s, y+42*s, 88*s, 3*s], "fill": "#4a5a7a", "opacity": .4, "noEdge": True}]
def jar(x, y, c='#c84a2a'):
    return [{"brush": "shadow", "ellipse": [x + 22, y + 60, 26, 6], "o": .18},
            {"rect": [x, y, 40, 58], "fill": "#dfe8e4", "opacity": .8, "r": 8}, {"rect": [x+4, y+16, 32, 38], "fill": c, "opacity": .85, "r": 6},
            {"rect": [x+6, y+20, 6, 28], "fill": "#ffffff", "opacity": .55, "r": 3, "noEdge": True}, {"rect": [x+8, y+32, 24, 12], "fill": "#f4ecd8", "opacity": .7, "r": 2, "noEdge": True},
            {"rect": [x+2, y-8, 36, 10], "fill": "#9a8a6a"}, {"line": [x+4, y-4, x+36, y-4], "stroke": "#6a5a42", "width": 1.5}]
def goat(x, y, c='#e8e0d0', s=1.0):
    dk = "#c8bca8" if c.lower().startswith('#e') else "#a8885a"
    return [{"brush": "shadow", "ellipse": [x + 10*s, y + 104*s, 110*s, 14*s]},
            {"rect": [x-60*s, y+30*s, 12*s, 70*s], "fill": dk}, {"rect": [x+50*s, y+30*s, 12*s, 70*s], "fill": dk},
            {"ellipse": [x, y, 90*s, 46*s], "fill": c}, {"ellipse": [x + 10*s, y + 22*s, 70*s, 20*s], "fill": dk, "opacity": .55, "noEdge": True},
            {"path": f"M{x-70*s} {y-20*s} q50 -24 130 -8", "stroke": "#ffffff", "width": 6*s, "opacity": .4},
            {"ellipse": [x+90*s, y-40*s, 30*s, 26*s], "fill": c}, {"ellipse": [x+112*s, y-26*s, 16*s, 12*s], "fill": dk},
            {"path": f"M{x+86*s} {y-62*s} q-10 -30 -30 -40 M{x+100*s} {y-62*s} q0 -30 -14 -44", "stroke": "#8a7a6a", "width": 6*s},
            {"ellipse": [x+70*s, y-48*s, 22*s, 8*s], "fill": c}, {"ellipse": [x+70*s, y-47*s, 16*s, 4*s], "fill": "#d8a8a0", "noEdge": True},
            {"path": f"M{x+104*s} {y-16*s} q4 18 -4 30", "stroke": dk, "width": 5*s},
            {"rect": [x-30*s, y+30*s, 12*s, 66*s], "fill": c}, {"rect": [x+24*s, y+30*s, 12*s, 66*s], "fill": c},
            {"rect": [x-31*s, y+92*s, 14*s, 8*s], "fill": "#3a2a1a"}, {"rect": [x+23*s, y+92*s, 14*s, 8*s], "fill": "#3a2a1a"},
            {"circle": [x+102*s, y-44*s, 4.5*s], "fill": "#2a1a10"}, {"circle": [x+103*s, y-45.5*s, 1.4*s], "fill": "#ffffff"},
            {"path": f"M{x-88*s} {y-6*s} q-14 -10 -10 -26", "stroke": c, "width": 6*s}]
def hen(x, y, c='#a85a2a'):
    out = [{"brush": "shadow", "ellipse": [x + 4, y + 26, 34, 7]}, {"ellipse": [x, y, 34, 26], "fill": c}]
    out += [{"path": f"M{x-20+k*9} {y-8+k*2} q8 6 14 0", "stroke": "#5a2a10" if c != '#e8e0d0' else "#b8b0a0", "width": 2, "opacity": .6} for k in range(5)]
    out += [{"path": f"M{x-30} {y-10} q-18 -20 -6 -30 q10 12 10 24", "fill": "#3a3a2a" if c != '#e8e0d0' else "#d8d0c0"},
            {"circle": [x+30, y-22, 14], "fill": c}, {"path": f"M{x+26} {y-36} l4 -10 l4 8 l4 -8 l2 10", "fill": "#c83a2a"},
            {"poly": f"{x+42},{y-22} {x+54},{y-18} {x+42},{y-14}", "fill": "#d8a030"}, {"ellipse": [x+40, y-10, 4, 6], "fill": "#c83a2a"},
            {"circle": [x+34, y-24, 2.4], "fill": "#1a1010"}, {"line": [x-6, y+24, x-8, y+38], "stroke": "#d8a030", "width": 3}, {"line": [x+8, y+24, x+10, y+38], "stroke": "#d8a030", "width": 3}]
    return out
