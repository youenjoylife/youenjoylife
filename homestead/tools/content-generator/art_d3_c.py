"""Detail pass for the magical places: the room under the hill, the circle, and the
five microscopic worlds. Luminous, deep, still storybook.

Adds shapes tagged "detail3": 1 to each room's `art` (re-runs strip and re-add).
Only these seven rooms. Raw SVG is generated with a fixed seed, so output is stable.
"""
import json, math, os, random

R = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
TAG = 'detail3'
def f(n): return f"{n:.1f}".rstrip('0').rstrip('.')

def raw(s): return {"raw": s, TAG: 1}
def wob(rnd, pts, j=3):
    """A crayon line: a slightly wobbly polyline through pts."""
    d = f"M{f(pts[0][0] + rnd.uniform(-j, j))} {f(pts[0][1] + rnd.uniform(-j, j))}"
    for x, y in pts[1:]: d += f" L{f(x + rnd.uniform(-j, j))} {f(y + rnd.uniform(-j, j))}"
    return d
def crayon(rnd, d, col, w=4, op=0.95):
    w = w * 1.5
    # two passes, slightly offset, like a waxy crayon stroke
    return (f'<path d="{d}" stroke="{col}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="{op}"/>'
            f'<path d="{d}" stroke="{col}" stroke-width="{w * 0.45:.1f}" fill="none" stroke-linecap="round" opacity="{op * 0.6:.2f}" transform="translate({rnd.uniform(-1.5, 1.5):.1f} {rnd.uniform(-1.5, 1.5):.1f})"/>')
def blur_defs(i, sd): return f'<defs><filter id="{i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{sd}"/></filter></defs>'
def bokeh(rnd, i, area, n, rr, cols, op, sd=16):
    x, y, w, h = area
    s = blur_defs(i, sd) + f'<g filter="url(#{i})">'
    for _ in range(n):
        s += f'<circle cx="{f(x + rnd.random() * w)}" cy="{f(y + rnd.random() * h)}" r="{f(rnd.uniform(*rr))}" fill="{rnd.choice(cols)}" opacity="{rnd.uniform(*op):.2f}"/>'
    return s + '</g>'
def caustics(rnd, i, area, n, col, op):
    """Soft rippling light lines, like sun through water."""
    x, y, w, h = area
    s = blur_defs(i, 2.5) + f'<g filter="url(#{i})" opacity="{op}">'
    for _ in range(n):
        cx, cy = x + rnd.random() * w, y + rnd.random() * h
        d = f"M{f(cx)} {f(cy)}"
        for _ in range(4):
            cx += rnd.uniform(40, 110); cy += rnd.uniform(-30, 30)
            d += f" Q{f(cx - 30)} {f(cy + rnd.uniform(-40, 40))} {f(cx)} {f(cy)}"
        s += f'<path d="{d}" stroke="{col}" stroke-width="{f(rnd.uniform(1.5, 4))}" fill="none"/>'
    return s + '</g>'

# ------------------------------------------------------------------ the room under the hill
def underhill():
    rnd = random.Random(301); out = []
    # earthen dome: dark warm rim, strata in the clay
    out.append(raw('<defs><radialGradient id="d3uhv" cx=".5" cy=".46" r=".62"><stop offset=".55" stop-color="#3a2210" stop-opacity="0"/><stop offset="1" stop-color="#2a160a" stop-opacity=".7"/></radialGradient></defs><rect width="1536" height="1024" fill="url(#d3uhv)"/>'))
    s = ''
    for k in range(9):
        y = 230 + k * 62; s += f'<path d="M-20 {y} Q768 {y - 90 + rnd.uniform(-10, 10)} 1556 {y + rnd.uniform(-12, 12)}" stroke="#a87a48" stroke-width="{f(rnd.uniform(1, 2.6))}" fill="none" opacity=".22"/>'
    out.append(raw(s))
    # roots coming down through the ceiling like the ribs of a basket
    s = ''
    for k in range(15):
        x0 = -40 + k * 115 + rnd.uniform(-20, 20)
        x1 = 768 + (x0 - 768) * 0.78 + rnd.uniform(-30, 30)
        y1 = rnd.uniform(150, 300)
        w = rnd.uniform(7, 16)
        d = f"M{f(x0)} -10 C{f(x0 + rnd.uniform(-40, 40))} {f(y1 * 0.35)} {f(x1 + rnd.uniform(-50, 50))} {f(y1 * 0.7)} {f(x1)} {f(y1)}"
        s += f'<path d="{d}" stroke="#3e2410" stroke-width="{f(w * 1.2)}" fill="none" stroke-linecap="round" opacity="1"/><path d="{d}" stroke="#a8784a" stroke-width="{f(w * 0.3)}" fill="none" opacity=".45" transform="translate(-2 -1)"/>'
        for _ in range(3):  # rootlets
            t = rnd.uniform(0.35, 0.9); px = x0 + (x1 - x0) * t; py = y1 * t
            s += f'<path d="M{f(px)} {f(py)} q{f(rnd.uniform(-30, 30))} {f(rnd.uniform(10, 30))} {f(rnd.uniform(-50, 50))} {f(rnd.uniform(30, 70))}" stroke="#6a4626" stroke-width="{f(rnd.uniform(1.5, 3))}" fill="none" opacity=".75"/>'
        # glowing root tip: the room is lit by nothing you can see
        s += f'<circle cx="{f(x1)}" cy="{f(y1 + 4)}" r="{f(rnd.uniform(5, 9))}" fill="#fff0b8" opacity=".55"/><circle cx="{f(x1)}" cy="{f(y1 + 4)}" r="{f(rnd.uniform(16, 26))}" fill="#ffe08a" opacity=".14"/>'
    out.append(raw(s))
    # the walls: dense crayon drawings and handwriting, the family's whole year
    s = ''
    C = ['#c8402a', '#3a6ac8', '#4a9a3a', '#e8a020', '#8a3a8a', '#2a2a2a', '#d86a9a']
    def goat(x, y, c):
        return crayon(rnd, wob(rnd, [(x, y), (x + 40, y - 4), (x + 52, y - 22), (x + 60, y - 18), (x + 50, y + 2), (x + 44, y + 22), (x + 40, y + 2), (x + 10, y + 4), (x + 6, y + 24), (x, y)]), c, 3.5)
    def figure(x, y, c, tall=1.0):
        h = 60 * tall
        return (crayon(rnd, f"M{x} {y - h} m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0", c, 3)
                + crayon(rnd, wob(rnd, [(x, y - h + 9), (x, y - h * 0.35)]), c, 3.5)
                + crayon(rnd, wob(rnd, [(x - 16, y - h * 0.7), (x + 16, y - h * 0.7)]), c, 3)
                + crayon(rnd, wob(rnd, [(x - 12, y), (x, y - h * 0.35), (x + 12, y)]), c, 3))
    # goats
    s += goat(120, 560, '#7a5a3a') + goat(190, 600, '#a87a4a')
    # the pile with a door in it
    s += crayon(rnd, wob(rnd, [(300, 640), (350, 560), (410, 548), (470, 640), (300, 640)]), '#6a4a2a', 4)
    s += crayon(rnd, "M372 640 v-42 q14 -18 28 0 v42", '#e8a020', 3.5) + '<path d="M372 640 v-42 q14 -18 28 0 v42 z" fill="#ffe8a0" opacity=".55"/>'
    # the fire circle, flames reaching
    s += crayon(rnd, "M520 650 a60 18 0 1 0 120 0 a60 18 0 1 0 -120 0", '#5a5a5a', 3.5)
    for k in range(4):
        x = 545 + k * 22; s += crayon(rnd, f"M{x} 648 q-10 -26 4 -48 q4 22 12 16 q4 -14 -2 -28", rnd.choice(['#e8a020', '#c8402a']), 3.5)
    # the tall man in the long coat
    s += crayon(rnd, wob(rnd, [(760, 520), (742, 640), (778, 640), (760, 520)]), '#3a3a6a', 4) + figure(760, 520, '#3a3a6a', 0.7)
    # the three figures holding hands, the little one in the middle, walking into a doorway of light
    s += '<path d="M1080 650 v-150 q60 -70 120 0 v150 z" fill="#fff6c8" opacity=".75"/>' + crayon(rnd, "M1080 650 v-150 q60 -70 120 0 v150", '#e8b020', 4)
    for k in range(8):
        a = -math.pi * (k + 1) / 9; s += crayon(rnd, f"M{f(1140 + math.cos(a) * 92)} {f(560 + math.sin(a) * 92)} l{f(math.cos(a) * 26)} {f(math.sin(a) * 26)}", '#e8b020', 2.5)
    s += figure(960, 650, '#3a6ac8', 1.25) + figure(1000, 650, '#d86a9a', 0.8) + figure(1040, 650, '#4a9a3a', 1.15)
    s += crayon(rnd, "M976 600 L992 610 M1008 610 L1024 600", '#2a2a2a', 2.5)
    # the gate with two people and a bucket
    s += crayon(rnd, wob(rnd, [(1270, 650), (1270, 580)]), '#6a4a2a', 4) + crayon(rnd, wob(rnd, [(1400, 650), (1400, 580)]), '#6a4a2a', 4)
    for y in (592, 612, 632): s += crayon(rnd, wob(rnd, [(1270, y), (1400, y)]), '#8a6a3a', 3)
    s += figure(1430, 650, '#c8402a', 0.9) + figure(1462, 650, '#3a6ac8', 0.95)
    s += crayon(rnd, "M1418 610 h18 l-3 16 h-12 z M1418 610 q9 -10 18 0", '#7a7a7a', 2.5)
    # sun, hills, an apple tree, the moon, stars
    s += crayon(rnd, "M210 300 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0", '#e8a020', 4) + ''.join(crayon(rnd, f"M{f(236 + math.cos(k) * 34)} {f(300 + math.sin(k) * 34)} l{f(math.cos(k) * 14)} {f(math.sin(k) * 14)}", '#e8a020', 2.5) for k in range(0, 63, 9) if True)
    s += crayon(rnd, "M330 420 q60 -80 120 -10 q50 -60 110 0", '#4a9a3a', 4)
    s += crayon(rnd, "M640 470 v-70", '#6a4a2a', 5) + crayon(rnd, "M610 410 a30 26 0 1 0 60 0 a30 26 0 1 0 -60 0", '#4a9a3a', 4)
    for k in range(4): s += f'<circle cx="{f(620 + k * 13)}" cy="{f(408 + (k % 2) * 10)}" r="5" fill="#c8402a" opacity=".85"/>'
    s += crayon(rnd, "M1320 330 a28 28 0 1 0 30 -26 a20 20 0 1 1 -30 26", '#e8d070', 4)
    for k in range(7): s += crayon(rnd, f"M{f(1200 + rnd.random() * 260)} {f(270 + rnd.random() * 110)} m-6 0 h12 m-6 -6 v12", '#e8d070', 2)
    # handwriting: rows of tall slanting scrawl, and a child's capitals
    for row in range(10):
        x = 860 + rnd.uniform(-20, 20) if row < 5 else 90 + rnd.uniform(-10, 10)
        y = 290 + (row % 5) * 34
        if row >= 5: y = 690 + (row - 5) * 0  # placeholder, replaced below
        if row >= 5: continue
        d = f"M{f(x)} {f(y)}"
        for k in range(26): d += f" q{f(rnd.uniform(3, 6))} {f(-rnd.uniform(6, 14))} {f(rnd.uniform(6, 10))} 0"
        s += f'<path d="{d}" stroke="#3a2a1a" stroke-width="1.6" fill="none" opacity=".6"/>'
    for k, word in enumerate(["WE ARE NOT LEAVING", "WE ARE ARRIVING"]):
        s += f'<text x="{150 + k * 40}" y="{720 + k * 34}" font-family="Patrick Hand, Comic Sans MS, cursive" font-size="28" fill="{C[k + 1]}" opacity=".8" transform="rotate({rnd.uniform(-4, 3):.1f} 200 720)">{word}</text>'
    s += f'<text x="1180" y="730" font-family="Patrick Hand, Comic Sans MS, cursive" font-size="24" fill="#8a3a8a" opacity=".75" transform="rotate(3 1180 730)">THE LESSONS ARE THE DOOR</text>'
    out.append(raw(s))
    # the five hollows over the low door (the lintel), with crayon symbols beside each
    s = '<path d="M640 72 Q768 30 896 72 L896 150 L640 150 Z" fill="#8a5a32" opacity=".55"/><path d="M640 72 Q768 30 896 72" stroke="#4a2a14" stroke-width="6" fill="none"/>'
    syms = [
        lambda x, y: crayon(rnd, f"M{x - 6} {y + 8} v-14 m4 14 v-18 m4 18 v-16 m4 16 v-12 m-20 10 q2 10 14 12 q10 0 10 -10", '#c8402a', 2.5),
        lambda x, y: crayon(rnd, f"M{x - 9} {y} a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0", '#3a6ac8', 2.5),
        lambda x, y: crayon(rnd, f"M{x - 11} {y} q11 -10 22 0 q-11 10 -22 0 M{x - 2} {y} a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0", '#4a9a3a', 2.5),
        lambda x, y: crayon(rnd, f"M{x - 9} {y + 8} q-2 -8 2 -16 m2 16 v-18 m4 18 v-18 m4 18 v-14 m-14 14 q8 6 16 0", '#e8a020', 2.5),
        lambda x, y: crayon(rnd, f"M{x - 9} {y} a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0", '#8a3a8a', 2.5) + f'<circle cx="{x}" cy="{y}" r="2.4" fill="#8a3a8a"/>',
    ]
    for k in range(5):
        x = 668 + k * 50
        s += f'<ellipse cx="{x}" cy="102" rx="14" ry="12" fill="#2a160a" opacity=".8"/><ellipse cx="{x}" cy="99" rx="11" ry="8" fill="#1a0e06"/><ellipse cx="{x - 3}" cy="96" rx="4" ry="2.5" fill="#c89a6a" opacity=".35"/>'
        s += syms[k](x, 134)
    # the low door itself, under the lintel: a dark arched opening breathing light at its edges
    s += '<path d="M690 330 L690 196 Q768 140 846 196 L846 330 Z" fill="#1a0e06" opacity=".85"/><path d="M690 330 L690 196 Q768 140 846 196 L846 330" stroke="#ffe8a0" stroke-width="3" fill="none" opacity=".55"/>'
    s += blur_defs('d3uhdg', 10) + '<path d="M690 330 L690 196 Q768 140 846 196 L846 330" stroke="#fff0c0" stroke-width="14" fill="none" opacity=".35" filter="url(#d3uhdg)"/>'
    out.append(raw(s))
    # the floor: a sitting place worn smooth by years, the worn path to it
    s = '<ellipse cx="768" cy="900" rx="330" ry="62" fill="#c8945a" opacity=".55"/><ellipse cx="768" cy="898" rx="260" ry="46" fill="#dcaa6e" opacity=".55"/><ellipse cx="768" cy="896" rx="170" ry="30" fill="#ecc488" opacity=".6"/><ellipse cx="740" cy="890" rx="70" ry="10" fill="#fff0c8" opacity=".35"/>'
    for k in range(4): s += f'<ellipse cx="768" cy="898" rx="{200 + k * 40}" ry="{38 + k * 7}" fill="none" stroke="#8a5a30" stroke-width="1.2" opacity=".25"/>'
    for _ in range(9):  # a few dry leaves blown in
        x, y = rnd.uniform(380, 1160), rnd.uniform(850, 990)
        s += f'<path d="M{f(x)} {f(y)} q8 -8 16 0 q-8 8 -16 0 z" fill="{rnd.choice(["#c8803a", "#a85a2a", "#d8a050"])}" opacity=".8" transform="rotate({rnd.randint(0, 180)} {f(x + 8)} {f(y)})"/>'
    out.append(raw(s))
    out.append({"brush": "motes", "x": 200, "y": 200, "w": 1136, "h": 700, "n": 50, TAG: 1})
    out.append(raw('<defs><radialGradient id="d3uhr" cx=".5" cy=".5" r=".66"><stop offset=".45" stop-color="#2a1608" stop-opacity="0"/><stop offset=".85" stop-color="#3a200c" stop-opacity=".45"/><stop offset="1" stop-color="#1a0c04" stop-opacity=".8"/></radialGradient></defs><rect width="1536" height="1024" fill="url(#d3uhr)"/>'))
    return out

# ------------------------------------------------------------------ the circle
def circle():
    rnd = random.Random(402); out = []
    # deep space behind the light: a faint starfield, a nebula of every season's color
    s = '<defs><radialGradient id="d3cn" cx=".5" cy=".52" r=".7"><stop offset=".35" stop-color="#fff8e0" stop-opacity="0"/><stop offset=".75" stop-color="#6a4a9a" stop-opacity=".4"/><stop offset="1" stop-color="#1e1438" stop-opacity=".8"/></radialGradient></defs><rect width="1536" height="1024" fill="url(#d3cn)"/>'
    for _ in range(120):
        x, y = rnd.uniform(0, 1536), rnd.uniform(0, 1024)
        if (x - 768) ** 2 / 600 ** 2 + (y - 530) ** 2 / 470 ** 2 < 1: continue
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(1, 2.8))}" fill="#fffbe8" opacity="{rnd.uniform(.5, 1):.2f}"/>'
    out.append(raw(s))
    out.append(raw(bokeh(rnd, 'd3cbk', (0, 0, 1536, 1024), 16, (30, 90), ['#f4c8e8', '#c8e0f8', '#f8e8a8', '#c8f0c8'], (.12, .3), 22)))
    # orbits: the ring of places seen at a tilt, the path everything has been walking
    s = ''
    for k, (rx, ry) in enumerate([(470, 400), (520, 446), (580, 500)]):
        s += f'<ellipse cx="768" cy="530" rx="{rx}" ry="{ry}" fill="none" stroke="#f0d890" stroke-width="{2.2 - k * 0.5:.1f}" stroke-dasharray="{4 + k * 6} {10 + k * 6}" opacity="{0.5 - k * 0.12:.2f}"/>'
    # spokes: from each place, a thread of gold to the center
    for k in range(8):
        a = -math.pi / 2 + k * math.pi / 4
        x1, y1 = 768 + math.cos(a) * 380, 530 + math.sin(a) * 380
        s += f'<path d="M{f(x1)} {f(y1)} Q{f(768 + math.cos(a + .3) * 200)} {f(530 + math.sin(a + .3) * 200)} 768 530" stroke="#ffe8a0" stroke-width="1.6" fill="none" opacity=".45" stroke-dasharray="2 7"/>'
    out.append(raw(s))
    # rays out of the center
    s = blur_defs('d3crb', 6) + '<g filter="url(#d3crb)">'
    for k in range(18):
        a = k * math.pi * 2 / 18 + rnd.uniform(-.05, .05); L = rnd.uniform(300, 520); w = rnd.uniform(.03, .07)
        s += f'<path d="M768 530 L{f(768 + math.cos(a - w) * L)} {f(530 + math.sin(a - w) * L)} L{f(768 + math.cos(a + w) * L)} {f(530 + math.sin(a + w) * L)} Z" fill="#fff6d0" opacity="{rnd.uniform(.12, .28):.2f}"/>'
    out.append(raw(s + '</g>'))
    # the doorway of light at the center, with depth: arches receding into it
    s = ''
    for k in range(6):
        sc = 1 - k * 0.15
        w, h = 150 * sc, 250 * sc
        s += f'<path d="M{f(768 - w / 2)} {f(650 - k * 18)} v{f(-h * 0.6)} q{f(w / 2)} {f(-h * 0.5)} {f(w)} 0 v{f(h * 0.6)} z" fill="#fffdf0" opacity="{0.2 + k * 0.1:.2f}" stroke="#d89a20" stroke-width="{4.5 - k * 0.6:.2f}"/>'
    s += blur_defs('d3cdg', 14) + '<ellipse cx="768" cy="540" rx="58" ry="100" fill="#ffffff" opacity="1" filter="url(#d3cdg)"/><path d="M738 640 v-110 q30 -40 60 0 v110 z" fill="#ffffff"/><path d="M738 640 v-110 q30 -40 60 0 v110" stroke="#e8a820" stroke-width="3" fill="none"/>'
    out.append(raw(s))
    # each tended place gets a halo and a little glint
    s = ''
    for k in range(8):
        a = -math.pi / 2 + k * math.pi / 4
        x, y = 768 + math.cos(a) * 380, 530 + math.sin(a) * 380
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="126" fill="none" stroke="#fff4c8" stroke-width="10" opacity=".18"/><path d="M{f(x - 70)} {f(y - 60)} q20 -24 52 -30" stroke="#ffffff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>'
    out.append(raw(s))
    out.append({"brush": "motes", "x": 260, "y": 120, "w": 1016, "h": 800, "n": 70, TAG: 1})
    s = ''
    for _ in range(30):  # sparkles drifting toward the light
        x, y = rnd.uniform(300, 1236), rnd.uniform(140, 920); r = rnd.uniform(3, 7)
        s += f'<path d="M{f(x)} {f(y - r)} L{f(x + r * .25)} {f(y - r * .25)} L{f(x + r)} {f(y)} L{f(x + r * .25)} {f(y + r * .25)} L{f(x)} {f(y + r)} L{f(x - r * .25)} {f(y + r * .25)} L{f(x - r)} {f(y)} L{f(x - r * .25)} {f(y - r * .25)} Z" fill="#fffbe0" opacity="{rnd.uniform(.4, .9):.2f}"/>'
    out.append(raw(s))
    return out

# ------------------------------------------------------------------ microscopic worlds
def cells(rnd, area, n, col, op):
    """Plant cell walls: an irregular honeycomb."""
    x, y, w, h = area; s = ''
    cols, rows = n, max(2, int(n * h / w))
    cw, ch = w / cols, h / rows
    for i in range(cols + 1):
        for j in range(rows + 1):
            cx, cy = x + i * cw + (j % 2) * cw / 2 + rnd.uniform(-6, 6), y + j * ch + rnd.uniform(-6, 6)
            pts = [(cx + math.cos(a) * cw * .52 + rnd.uniform(-4, 4), cy + math.sin(a) * ch * .55 + rnd.uniform(-4, 4)) for a in [k * math.pi / 3 for k in range(6)]]
            s += '<path d="M' + ' L'.join(f"{f(px)} {f(py)}" for px, py in pts) + f' Z" fill="none" stroke="{col}" stroke-width="3" opacity="{op}"/>'
            s += f'<circle cx="{f(cx + rnd.uniform(-6, 6))}" cy="{f(cy + rnd.uniform(-6, 6))}" r="{f(rnd.uniform(4, 8))}" fill="{col}" opacity="{op * .5:.2f}"/>'
    return s
def chains(rnd, area, n, col, kind='rod'):
    x, y, w, h = area; s = ''
    for _ in range(n):
        cx, cy, a = x + rnd.random() * w, y + rnd.random() * h, rnd.uniform(0, math.pi)
        for k in range(rnd.randint(2, 5)):
            px, py = cx + math.cos(a) * k * (34 if kind == 'rod' else 15), cy + math.sin(a) * k * (34 if kind == 'rod' else 15)
            a += rnd.uniform(-.25, .25)
            if kind == 'rod':
                s += f'<rect x="{f(px - 15)}" y="{f(py - 5)}" width="30" height="10" rx="5" fill="{col}" opacity=".85" transform="rotate({math.degrees(a):.0f} {f(px)} {f(py)})"/><rect x="{f(px - 11)}" y="{f(py - 3.5)}" width="18" height="3" rx="1.5" fill="#ffffff" opacity=".45" transform="rotate({math.degrees(a):.0f} {f(px)} {f(py)})"/>'
            else:
                s += f'<circle cx="{f(px)}" cy="{f(py)}" r="7" fill="{col}" opacity=".85"/><circle cx="{f(px - 2)}" cy="{f(py - 2)}" r="2.4" fill="#ffffff" opacity=".5"/>'
    return s
def stream(rnd, x, y0, y1, n, size):
    s = ''
    for k in range(n):
        t = k / max(1, n - 1); y = y0 + (y1 - y0) * t; r = size * (0.4 + t * 0.8)
        xx = x + math.sin(k * 1.3) * 10
        s += f'<circle cx="{f(xx)}" cy="{f(y)}" r="{f(r)}" fill="none" stroke="#ffffff" stroke-width="1.6" opacity=".7"/><circle cx="{f(xx - r * .35)}" cy="{f(y - r * .35)}" r="{f(r * .22)}" fill="#ffffff" opacity=".7"/>'
    return s

def micro_brine():
    rnd = random.Random(503); out = []
    out.append(raw(caustics(rnd, 'd3bc', (0, 80, 1536, 600), 26, '#f4fff0', .45)))
    out.append(raw(bokeh(rnd, 'd3bb', (0, 0, 1536, 1024), 14, (40, 110), ['#a8e8c8', '#e8fff0', '#6ac0a0'], (.15, .3), 24)))
    # cabbage cell walls in the leaf cliffs
    out.append(raw(f'<g opacity=".9">{cells(rnd, (70, 320, 300, 700), 4, "#c8f0a8", .55)}{cells(rnd, (1250, 380, 280, 640), 4, "#c8f0a8", .55)}</g>'))
    # lactobacillus chains and leuconostoc pairs
    out.append(raw(chains(rnd, (380, 300, 760, 520), 16, '#f8e890', 'rod') + chains(rnd, (300, 220, 900, 560), 14, '#e8f8b8', 'coccus')))
    # salt cubes tumbling, with facets
    s = ''
    for _ in range(16):
        x, y, k = rnd.uniform(40, 1500), rnd.uniform(140, 960), rnd.uniform(14, 30)
        a = rnd.uniform(0, 45)
        s += f'<g transform="rotate({a:.0f} {f(x)} {f(y)})"><rect x="{f(x - k / 2)}" y="{f(y - k / 2)}" width="{f(k)}" height="{f(k)}" fill="#ffffff" opacity=".8"/><path d="M{f(x - k / 2)} {f(y - k / 2)} l{f(k * .3)} {f(-k * .3)} h{f(k)} l{f(-k * .3)} {f(k * .3)} z" fill="#f0f8ff" opacity=".9"/><path d="M{f(x + k / 2)} {f(y - k / 2)} l{f(k * .3)} {f(-k * .3)} v{f(k)} l{f(-k * .3)} {f(k * .3)} z" fill="#c8e0e8" opacity=".9"/></g>'
    out.append(raw(s))
    # CO2 rising in streams, the brine fizzing
    out.append(raw(stream(rnd, 620, 900, 160, 10, 9) + stream(rnd, 980, 860, 180, 9, 8) + stream(rnd, 1160, 940, 300, 8, 7)))
    out.append(raw(bokeh(rnd, 'd3bf', (0, 760, 1536, 300), 6, (60, 140), ['#1a4a44', '#2a6a5a'], (.25, .45), 26)))
    return out

def micro_compost():
    rnd = random.Random(604); out = []
    out.append(raw(bokeh(rnd, 'd3cmb', (0, 0, 1536, 1024), 14, (50, 120), ['#ffe0a0', '#ff9a5a', '#fff4d0'], (.15, .32), 26)))
    # cellulose fibrils along the straw timbers
    s = ''
    for (x0, y0, x1, y1) in [(-40, 300, 1600, 380), (-40, 760, 1600, 640), (300, -20, 520, 1050)]:
        for k in range(7):
            o = (k - 3) * 7
            nx, ny = -(y1 - y0), (x1 - x0); L = math.hypot(nx, ny); nx, ny = nx / L * o, ny / L * o
            s += f'<path d="M{f(x0 + nx)} {f(y0 + ny)} L{f(x1 + nx)} {f(y1 + ny)}" stroke="#fff0c0" stroke-width="1.2" opacity=".35"/>'
    out.append(raw(s))
    # actinomycetes: fine white branching threads (the earthy smell of a finished pile)
    s = ''
    for _ in range(9):
        x, y, a = rnd.uniform(100, 1400), rnd.uniform(120, 900), rnd.uniform(0, math.pi * 2)
        def branch(x, y, a, depth, L):
            nonlocal s
            if depth == 0: return
            x2, y2 = x + math.cos(a) * L, y + math.sin(a) * L
            s += f'<path d="M{f(x)} {f(y)} L{f(x2)} {f(y2)}" stroke="#fffaf0" stroke-width="{f(depth * .6)}" opacity=".7" stroke-linecap="round"/>'
            branch(x2, y2, a + rnd.uniform(.3, .7), depth - 1, L * .72); branch(x2, y2, a - rnd.uniform(.3, .7), depth - 1, L * .72)
        branch(x, y, a, 5, rnd.uniform(28, 46))
    out.append(raw(s))
    # fungal hyphae with spore heads
    s = ''
    for _ in range(10):
        x, y = rnd.uniform(100, 1400), rnd.uniform(150, 900)
        d = f"M{f(x)} {f(y)}"
        for _ in range(5): x += rnd.uniform(-60, 60); y += rnd.uniform(-60, 20); d += f" L{f(x)} {f(y)}"
        s += f'<path d="{d}" stroke="#f8f0e0" stroke-width="3" fill="none" opacity=".75" stroke-linejoin="round"/><circle cx="{f(x)}" cy="{f(y)}" r="8" fill="#e8f0d8" opacity=".85"/><circle cx="{f(x)}" cy="{f(y)}" r="13" fill="none" stroke="#e8f0d8" stroke-width="1.5" stroke-dasharray="2 3" opacity=".7"/>'
    out.append(raw(s))
    # heat rising: steam wisps and shimmer
    s = blur_defs('d3cms', 6) + '<g filter="url(#d3cms)">'
    for _ in range(9):
        x, y = rnd.uniform(100, 1450), rnd.uniform(700, 1000)
        s += f'<path d="M{f(x)} {f(y)} q-30 -80 10 -160 q40 -80 0 -170" stroke="#fff8ec" stroke-width="{f(rnd.uniform(14, 26))}" fill="none" opacity="{rnd.uniform(.15, .3):.2f}" stroke-linecap="round"/>'
    out.append(raw(s + '</g>'))
    # water film droplets on the straw
    s = ''
    for _ in range(26):
        x, y, r = rnd.uniform(0, 1536), rnd.uniform(0, 1024), rnd.uniform(5, 12)
        s += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r)}" ry="{f(r * .8)}" fill="#fff6e0" opacity=".35"/><circle cx="{f(x - r * .3)}" cy="{f(y - r * .3)}" r="{f(r * .25)}" fill="#ffffff" opacity=".8"/>'
    out.append(raw(s))
    return out

def micro_milk():
    rnd = random.Random(705); out = []
    out.append(raw(caustics(rnd, 'd3mc', (0, 0, 1536, 700), 24, '#ffffff', .55)))
    out.append(raw(bokeh(rnd, 'd3mb', (0, 0, 1536, 1024), 16, (40, 120), ['#ffffff', '#e8eef8', '#fff6e0'], (.25, .5), 22)))
    # fat globules with their membranes and highlights, rising like lanterns
    s = ''
    for _ in range(30):
        x, y, r = rnd.uniform(0, 1536), rnd.uniform(40, 960), rnd.uniform(10, 34)
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="#fffbea" opacity=".75"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="none" stroke="#f0d890" stroke-width="1.4" opacity=".7"/><circle cx="{f(x - r * .35)}" cy="{f(y - r * .4)}" r="{f(r * .28)}" fill="#ffffff" opacity=".95"/><circle cx="{f(x)}" cy="{f(y + r * 1.6)}" r="{f(r * .3)}" fill="#fffbea" opacity=".35"/>'
    out.append(raw(s))
    # whey proteins: a fine sparkle everywhere
    s = ''
    for _ in range(160):
        s += f'<circle cx="{f(rnd.uniform(0, 1536))}" cy="{f(rnd.uniform(0, 1024))}" r="{f(rnd.uniform(1, 2.4))}" fill="#c8d0f0" opacity="{rnd.uniform(.3, .7):.2f}"/>'
    out.append(raw(s))
    # sleepy lactococci in pairs, drifting, with little z's
    s = ''
    for _ in range(8):
        x, y = rnd.uniform(200, 1400), rnd.uniform(380, 900)
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="8" fill="#d8c8a0" opacity=".85"/><circle cx="{f(x + 15)}" cy="{f(y)}" r="8" fill="#d8c8a0" opacity=".85"/><text x="{f(x + 26)}" y="{f(y - 12)}" font-size="13" fill="#9a8ab8" opacity=".7" font-family="Patrick Hand, Comic Sans MS, cursive">z</text>'
    out.append(raw(s))
    out.append(raw(bokeh(rnd, 'd3mf', (0, 820, 1536, 240), 6, (80, 160), ['#c8d4e8', '#a8b8d0'], (.25, .4), 30)))
    return out

def micro_soil():
    rnd = random.Random(806); out = []
    out.append(raw(bokeh(rnd, 'd3sb', (0, 0, 1536, 1024), 14, (40, 120), ['#6a4a2a', '#8a6a3a', '#3a2412'], (.25, .45), 24)))
    # root hairs: hundreds of fine hairs along the root
    s = ''
    for k in range(70):
        y = rnd.uniform(0, 1000); side = rnd.choice([-1, 1])
        x = (718 if side < 0 else 850) + rnd.uniform(-6, 6)
        s += f'<path d="M{f(x)} {f(y)} q{f(side * 20)} {f(rnd.uniform(-8, 8))} {f(side * rnd.uniform(34, 70))} {f(rnd.uniform(-14, 14))}" stroke="#f0dcb0" stroke-width="1.3" fill="none" opacity=".75"/>'
    out.append(raw(s))
    # mycorrhizal hyphae wrapping the root and running off into the dark, with arbuscule branches
    s = ''
    for k in range(10):
        y = 60 + k * 95
        s += f'<path d="M700 {y} q80 30 160 0" stroke="#f0c860" stroke-width="2.2" fill="none" opacity=".75"/>'
        x, yy = (860, y) if k % 2 else (700, y)
        d = f"M{x} {yy}"; dx = 1 if k % 2 else -1
        for _ in range(6): x += dx * rnd.uniform(60, 120); yy += rnd.uniform(-60, 60); d += f" L{f(x)} {f(yy)}"
        s += f'<path d="{d}" stroke="#f0c860" stroke-width="2" fill="none" opacity=".7" stroke-linejoin="round"/>'
        for _ in range(2):
            s += f'<path d="M{f(x)} {f(yy)} l{f(dx * 18)} -12 m{f(-dx * 18)} 12 l{f(dx * 18)} 10 m{f(-dx * 18)} -10 l{f(dx * 22)} 0" stroke="#ffe08a" stroke-width="1.4" opacity=".8"/>'
    out.append(raw(s))
    # soil crumbs: aggregates with bacterial colonies on them
    s = ''
    for _ in range(14):
        x, y, r = rnd.uniform(40, 1500), rnd.uniform(250, 980), rnd.uniform(30, 60)
        if 650 < x < 900: continue
        s += f'<path d="M{f(x - r)} {f(y)} q{f(r * .2)} {f(-r)} {f(r)} {f(-r * .9)} q{f(r)} {f(r * .1)} {f(r * .9)} {f(r)} q{f(-r * .2)} {f(r * .8)} {f(-r)} {f(r * .8)} q{f(-r * .8)} 0 {f(-r * .9)} {f(-r * .9)} z" fill="#5a3a20" opacity=".85"/>'
        for _ in range(8): s += f'<circle cx="{f(x + rnd.uniform(-r * .6, r * .6))}" cy="{f(y + rnd.uniform(-r * .6, r * .4))}" r="{f(rnd.uniform(2, 4))}" fill="#e8d8a0" opacity=".8"/>'
    out.append(raw(s))
    # mineral grains: angular, glinting
    s = ''
    for _ in range(18):
        x, y, k = rnd.uniform(0, 1536), rnd.uniform(500, 1000), rnd.uniform(10, 24)
        pts = [(x + math.cos(a) * k * rnd.uniform(.6, 1.1), y + math.sin(a) * k * rnd.uniform(.6, 1.1)) for a in [j * math.pi * 2 / 5 + rnd.uniform(0, .5) for j in range(5)]]
        s += '<path d="M' + ' L'.join(f"{f(px)} {f(py)}" for px, py in pts) + f' Z" fill="{rnd.choice(["#d8d0c8", "#c8a888", "#e8e0f0"])}" opacity=".85"/><path d="M{f(pts[0][0])} {f(pts[0][1])} L{f(pts[1][0])} {f(pts[1][1])}" stroke="#ffffff" stroke-width="1.5" opacity=".8"/>'
    out.append(raw(s))
    # water films catching the light, and a springtail
    out.append(raw(caustics(rnd, 'd3sc', (0, 40, 1536, 300), 10, '#f8e8b0', .3)))
    out.append(raw('<g transform="translate(1250 860)"><ellipse cx="0" cy="0" rx="22" ry="8" fill="#c8b8d8" opacity=".9"/><circle cx="24" cy="-2" r="7" fill="#c8b8d8"/><path d="M28 -6 l10 -10 M28 -4 l12 -6" stroke="#a898b8" stroke-width="1.5"/><path d="M-20 4 q-14 6 -22 -2" stroke="#a898b8" stroke-width="2" fill="none"/><path d="M-8 6 l-4 8 M2 7 l0 8 M12 6 l3 8" stroke="#a898b8" stroke-width="1.4"/><circle cx="27" cy="-4" r="1.6" fill="#3a2a4a"/></g>'))
    return out

def micro_starter():
    rnd = random.Random(907); out = []
    out.append(raw(bokeh(rnd, 'd3stb', (0, 0, 1536, 1024), 14, (50, 130), ['#fff4d0', '#f8d890', '#ffffff'], (.2, .4), 24)))
    # gluten: stretched glossy strands, the cathedral's ribs
    s = ''
    for _ in range(22):
        x0, y0 = rnd.uniform(0, 1536), rnd.uniform(0, 860)
        x1, y1 = x0 + rnd.uniform(-400, 400), y0 + rnd.uniform(-260, 260)
        cx, cy = (x0 + x1) / 2 + rnd.uniform(-120, 120), (y0 + y1) / 2 + rnd.uniform(-120, 120)
        w = rnd.uniform(3, 9)
        s += f'<path d="M{f(x0)} {f(y0)} Q{f(cx)} {f(cy)} {f(x1)} {f(y1)}" stroke="#f0d088" stroke-width="{f(w)}" fill="none" opacity=".55" stroke-linecap="round"/><path d="M{f(x0)} {f(y0)} Q{f(cx)} {f(cy)} {f(x1)} {f(y1)}" stroke="#ffffff" stroke-width="{f(w * .25)}" fill="none" opacity=".55" transform="translate(-1 -2)"/>'
    out.append(raw(s))
    # big bubbles with window reflections, the breath of the yeast
    s = ''
    for _ in range(9):
        x, y, r = rnd.uniform(80, 1450), rnd.uniform(80, 800), rnd.uniform(40, 110)
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="#fffbf0" opacity=".25"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="none" stroke="#fff8e0" stroke-width="2.4" opacity=".8"/><path d="M{f(x - r * .55)} {f(y - r * .35)} q{f(r * .2)} {f(-r * .35)} {f(r * .55)} {f(-r * .4)}" stroke="#ffffff" stroke-width="{f(r * .09)}" fill="none" opacity=".9" stroke-linecap="round"/><rect x="{f(x + r * .2)}" y="{f(y - r * .55)}" width="{f(r * .16)}" height="{f(r * .22)}" fill="#ffffff" opacity=".7"/>'
    out.append(raw(s))
    # budding yeast with bud scars, mother and daughter
    s = ''
    for _ in range(12):
        x, y, r = rnd.uniform(150, 1350), rnd.uniform(150, 820), rnd.uniform(16, 28)
        a = rnd.uniform(0, math.pi * 2)
        s += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r)}" ry="{f(r * .86)}" fill="#f8e4b0" opacity=".9"/><circle cx="{f(x + math.cos(a) * r * 1.2)}" cy="{f(y + math.sin(a) * r * 1.2)}" r="{f(r * .5)}" fill="#fbecc4" opacity=".9"/><circle cx="{f(x - r * .3)}" cy="{f(y + r * .2)}" r="{f(r * .18)}" fill="none" stroke="#c89a50" stroke-width="1.4" opacity=".7"/><circle cx="{f(x + r * .1)}" cy="{f(y - r * .3)}" r="{f(r * .12)}" fill="#c89a50" opacity=".4"/>'
    out.append(raw(s))
    # lactobacilli rafts and the dark hooch below, with refracted light
    out.append(raw(chains(rnd, (100, 200, 1300, 600), 10, '#e8a858', 'rod')))
    out.append(raw(caustics(rnd, 'd3stc', (0, 880, 1536, 130), 10, '#fff0c8', .5)))
    return out

PLAN = {'underhill': underhill, 'circle': circle, 'micro_brine': micro_brine, 'micro_compost': micro_compost,
        'micro_milk': micro_milk, 'micro_soil': micro_soil, 'micro_starter': micro_starter}
for rid, fn in PLAN.items():
    p = os.path.join(R, rid + '.json')
    r = json.load(open(p))
    r['art'] = [a for a in r['art'] if not a.get(TAG)]
    add = fn()
    # micro rooms: depth layers go behind the existing critters; the rest sits on top of the base art
    if rid == 'circle':
        # rays, the doorway and the sparkles live in the light itself, which is drawn over the room
        light = next(h for h in r['hotspots'] if h['id'] == 'light')
        light['art'] = [a for a in light.get('art', []) if not a.get(TAG)] + [add[i] for i in (3, 4, 7)]
        add = [a for i, a in enumerate(add) if i not in (3, 4, 7)]
        nebula = [add[0]]; add = add[1:]
        r['art'] = r['art'][:2] + add[:2] + r['art'][2:] + add[2:] + nebula
    elif rid.startswith('micro_'):
        crit = next((i for i, a in enumerate(r['art']) if a.get('brush') == 'critter'), len(r['art']))
        r['art'] = r['art'][:crit] + add + r['art'][crit:]
    elif rid == 'underhill':
        r['art'] = r['art'][:2] + add[:2] + r['art'][2:] + add[2:]
    with open(p, 'w') as fh: json.dump(r, fh, indent=2, ensure_ascii=False); fh.write('\n')
    print(rid, '+', len(add), 'shapes', sum(len(a.get('raw', '')) for a in add) // 1024, 'KB')
