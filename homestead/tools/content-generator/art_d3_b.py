"""Deeper detail: the dairy, the herb cabinet, the pantry and the root cellar.

Adds tagged shapes ("detail3": 1) to these four rooms only. Re-running strips the old
tagged shapes and adds them again; every other key in the room files is kept.
Mostly raw SVG built here (compact), plus a few existing brushes.
"""
import json, os, random

R = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
TAG = 'detail3'
HS_ADD = {}  # extra art drawn on a hotspot, 'room:hotspot' -> shapes

def f(n): return f'{n:.1f}'.rstrip('0').rstrip('.')
def raw(svg, cond=None):
    s = {"raw": svg, TAG: 1}
    if cond: s['if'] = cond
    return s
def shape(d, cond=None):
    d = dict(d); d[TAG] = 1
    if cond: d['if'] = cond
    return d

def strip(r):
    r['art'] = [a for a in r['art'] if not a.get(TAG)]
    for h in r['hotspots']:
        if h.get('art'): h['art'] = [a for a in h['art'] if not a.get(TAG)]

# ---------------------------------------------------------------- small drawing helpers
def jar(x, y, w, h, fill, lid='#9a8a6a', label='#f4ecd8', cloth=None, rnd=None):
    """A glass jar standing on y (its base), contents `fill`."""
    o = f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(w * .55)}" ry="{f(w * .14)}" fill="#2a1c10" opacity=".22"/>'
    o += f'<rect x="{f(x - w / 2)}" y="{f(y - h)}" width="{f(w)}" height="{f(h)}" rx="{f(w * .18)}" fill="#e4ece8" opacity=".75"/>'
    o += f'<rect x="{f(x - w / 2 + 3)}" y="{f(y - h * .78)}" width="{f(w - 6)}" height="{f(h * .76)}" rx="{f(w * .14)}" fill="{fill}" opacity=".9"/>'
    o += f'<rect x="{f(x - w / 2 + 4)}" y="{f(y - h * .74)}" width="{f(w * .16)}" height="{f(h * .62)}" rx="2" fill="#fff" opacity=".45"/>'
    if label: o += f'<rect x="{f(x - w * .32)}" y="{f(y - h * .5)}" width="{f(w * .64)}" height="{f(h * .22)}" rx="1.5" fill="{label}" opacity=".85"/><line x1="{f(x - w * .22)}" y1="{f(y - h * .4)}" x2="{f(x + w * .2)}" y2="{f(y - h * .4)}" stroke="#5a4a3a" stroke-width="1" opacity=".6"/>'
    if cloth:
        o += f'<path d="M{f(x - w * .62)} {f(y - h + 2)} q{f(w * .62)} {f(-h * .22)} {f(w * 1.24)} 0 l{f(-w * .1)} {f(h * .16)} q{f(-w * .52)} {f(h * .06)} {f(-w * 1.04)} 0 z" fill="{cloth}"/><line x1="{f(x - w * .5)}" y1="{f(y - h + h * .1)}" x2="{f(x + w * .5)}" y2="{f(y - h + h * .1)}" stroke="#8a6a48" stroke-width="1.6"/>'
    else:
        o += f'<rect x="{f(x - w * .46)}" y="{f(y - h - 6)}" width="{f(w * .92)}" height="8" rx="2" fill="{lid}"/>'
    return o

def crock(x, y, w, h, fill='#b8a888', band='#4a5a7a'):
    o = f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(w * .6)}" ry="{f(w * .14)}" fill="#2a1c10" opacity=".25"/>'
    o += f'<path d="M{f(x - w / 2)} {f(y - h)} q{f(-w * .12)} {f(h * .6)} {f(w * .08)} {f(h)} h{f(w * .84)} q{f(w * .2)} {f(-h * .4)} {f(w * .08)} {f(-h)} z" fill="{fill}"/>'
    o += f'<path d="M{f(x + w * .2)} {f(y - h + 4)} q{f(w * .3)} {f(h * .5)} {f(w * .12)} {f(h - 4)}" stroke="#2a1c10" stroke-width="{f(w * .18)}" opacity=".15" fill="none"/>'
    o += f'<ellipse cx="{f(x)}" cy="{f(y - h)}" rx="{f(w * .5)}" ry="{f(w * .12)}" fill="#6a5a42"/><rect x="{f(x - w * .5)}" y="{f(y - h * .62)}" width="{f(w)}" height="{f(h * .07)}" fill="{band}" opacity=".55"/>'
    return o

def cheese(x, y, R, rind='#d8b060', face='#f2dc98'):
    """A wheel of cheese lying on a shelf (y = shelf top)."""
    return (f'<ellipse cx="{f(x)}" cy="{f(y - R * .32)}" rx="{f(R)}" ry="{f(R * .32)}" fill="{rind}"/>'
            f'<rect x="{f(x - R)}" y="{f(y - R * .62)}" width="{f(R * 2)}" height="{f(R * .3)}" fill="{rind}"/>'
            f'<ellipse cx="{f(x)}" cy="{f(y - R * .62)}" rx="{f(R)}" ry="{f(R * .32)}" fill="{face}"/>'
            f'<ellipse cx="{f(x - R * .3)}" cy="{f(y - R * .66)}" rx="{f(R * .3)}" ry="{f(R * .08)}" fill="#fff" opacity=".35"/>')

def label(x, y, text, size=12, color='#4a3a2a', rot=0):
    return f'<text x="{f(x)}" y="{f(y)}" font-family="Patrick Hand, Comic Sans MS, cursive" font-size="{size}" fill="{color}" text-anchor="middle" transform="rotate({rot} {f(x)} {f(y)})">{text}</text>'

def bundle(x, y, kind, rnd, L=70):
    """A drying bundle hung head-down from a line at (x, y)."""
    o = f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x)}" y2="{f(y + 14)}" stroke="#8a6a48" stroke-width="1.5"/><rect x="{f(x - 6)}" y="{f(y + 12)}" width="12" height="8" rx="2" fill="#c8a060"/>'
    stem = {'lavender': '#7a8a6a', 'yarrow': '#8a9a6a', 'mint': '#4a7a3a', 'calendula': '#6a8a4a', 'sage': '#8a9a88', 'chamomile': '#7a9a5a'}[kind]
    for j in range(11):
        a = (rnd.random() - .5) * .8; l = L * (.75 + rnd.random() * .3)
        ex, ey = x + a * l * .55, y + 20 + l
        o += f'<path d="M{f(x)} {f(y + 20)} q{f(a * l * .2)} {f(l * .5)} {f(ex - x)} {f(l)}" stroke="{stem}" stroke-width="{f(1.6 + rnd.random())}" fill="none" stroke-linecap="round"/>'
        if kind == 'lavender': o += f'<ellipse cx="{f(ex)}" cy="{f(ey + 6)}" rx="2.6" ry="8" fill="#9a7ac8"/>'
        elif kind == 'yarrow': o += f'<ellipse cx="{f(ex)}" cy="{f(ey + 3)}" rx="7" ry="3.5" fill="#f2eedc"/>'
        elif kind == 'calendula': o += f'<circle cx="{f(ex)}" cy="{f(ey + 4)}" r="5" fill="#f0a030"/><circle cx="{f(ex)}" cy="{f(ey + 4)}" r="2" fill="#c86a1a"/>'
        elif kind == 'chamomile': o += f'<circle cx="{f(ex)}" cy="{f(ey + 3)}" r="4" fill="#fbf8ee"/><circle cx="{f(ex)}" cy="{f(ey + 3)}" r="1.6" fill="#e8c030"/>'
        elif kind == 'mint':
            for k in range(3): o += f'<ellipse cx="{f(x + (ex - x) * (k + 1) / 4 + 4)}" cy="{f(y + 20 + l * (k + 1) / 4)}" rx="5" ry="3" fill="#5a8a42" transform="rotate(30 {f(x + (ex - x) * (k + 1) / 4 + 4)} {f(y + 20 + l * (k + 1) / 4)})"/>'
        elif kind == 'sage':
            for k in range(2): o += f'<ellipse cx="{f(x + (ex - x) * (k + 1) / 3 - 4)}" cy="{f(y + 20 + l * (k + 1) / 3)}" rx="6" ry="3" fill="#a8b4a0"/>'
    return o

def roots(rnd, x0, x1, y, n, col='#5a3a22'):
    o = ''
    for _ in range(n):
        x = x0 + rnd.random() * (x1 - x0); L = 30 + rnd.random() * 90; w = 1 + rnd.random() * 2.5
        o += f'<path d="M{f(x)} {f(y)} q{f((rnd.random() - .5) * 30)} {f(L * .5)} {f((rnd.random() - .5) * 24)} {f(L)}" stroke="{col}" stroke-width="{f(w)}" fill="none" stroke-linecap="round" opacity=".8"/>'
        if rnd.random() < .5: o += f'<path d="M{f(x)} {f(y + L * .4)} q{f(10 + rnd.random() * 10)} {f(10)} {f(16)} {f(26)}" stroke="{col}" stroke-width="{f(w * .6)}" fill="none" opacity=".7"/>'
    return o

# ================================================================ DAIRY
def dairy():
    rnd = random.Random(31); A = []
    # cool blue light falling from the window, and a cold sheen over everything
    A.append(raw('<defs><linearGradient id="d3cool" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd8ee" stop-opacity=".35"/><stop offset=".6" stop-color="#9ab8d0" stop-opacity=".08"/><stop offset="1" stop-color="#6a8aa0" stop-opacity=".18"/></linearGradient></defs><rect width="1536" height="760" fill="url(#d3cool)"/>'))
    # flagstone floor over the boards: a stone room
    fl = '<rect x="0" y="760" width="1536" height="264" fill="#8a867c" opacity=".88"/>'
    y = 764
    for row, hgt in enumerate([60, 78, 126]):
        x = -rnd.random() * 120
        while x < 1536:
            w = 150 + rnd.random() * 140
            c = rnd.choice(['#9a968a', '#8e8a7e', '#a4a094', '#868276'])
            fl += f'<rect x="{f(x + 3)}" y="{f(y + 3)}" width="{f(w - 6)}" height="{f(hgt - 6)}" rx="8" fill="{c}"/><path d="M{f(x + 10)} {f(y + 8)} h{f(w * .4)}" stroke="#fff" stroke-width="2" opacity=".18"/>'
            x += w
        y += hgt
    fl += '<path d="M560 1024 q20 -120 60 -260" stroke="#5a6a70" stroke-width="10" fill="none" opacity=".25"/>'  # wet drain line
    fl += '<ellipse cx="610" cy="840" rx="160" ry="16" fill="#cfe2ee" opacity=".18"/>'
    A.append(raw(fl))
    # the spring-fed trough: water running in from a stone spout, cans standing in it
    t = '<path d="M60 452 h40 v-30 h-40 z" fill="#7a8a8e"/><path d="M70 438 q30 -4 46 14 q8 10 10 36" stroke="#a8c8dc" stroke-width="9" fill="none" opacity=".85"/><path d="M118 470 q4 14 0 26" stroke="#e8f4fa" stroke-width="3" fill="none" opacity=".8"/>'
    for i in range(7): t += f'<path d="M{110 + i * 52} {f(500 + (i % 2) * 18)} q14 -6 28 0 t28 0" stroke="#e4f2fa" stroke-width="2.2" fill="none" opacity=".6"/>'
    t += '<ellipse cx="128" cy="500" rx="26" ry="6" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/><ellipse cx="128" cy="500" rx="44" ry="10" fill="none" stroke="#fff" stroke-width="1.5" opacity=".3"/>'
    for cx in (230, 370):
        t += f'<rect x="{cx - 28}" y="420" width="56" height="92" rx="10" fill="#c8ccd0"/><rect x="{cx - 20}" y="404" width="40" height="22" rx="6" fill="#b0b4b8"/><rect x="{cx - 24}" y="398" width="48" height="10" rx="4" fill="#9a9ea2"/><rect x="{cx - 22}" y="426" width="8" height="80" rx="3" fill="#fff" opacity=".45"/><path d="M{cx - 30} 470 h60" stroke="#8a8e92" stroke-width="3"/>'
    for i in range(10): t += f'<line x1="{f(84 + i * 42)}" y1="604" x2="{f(84 + i * 42)}" y2="756" stroke="#6a7a80" stroke-width="2" opacity=".4"/>'
    t += '<path d="M84 680 h412 M84 720 h412" stroke="#6a7a80" stroke-width="2" opacity=".35"/>'
    A.append(raw(t))
    # the churn: hoops, a lid and the dasher
    c = '<rect x="620" y="420" width="120" height="340" rx="30" fill="none"/>'
    for yy in (470, 560, 650, 730): c += f'<rect x="616" y="{yy}" width="128" height="10" rx="4" fill="#4a4a4e"/><rect x="618" y="{yy + 1}" width="124" height="3" fill="#9a9aa0" opacity=".5"/>'
    for xx in (640, 664, 690, 716): c += f'<line x1="{xx}" y1="430" x2="{xx}" y2="756" stroke="#6a4a30" stroke-width="2" opacity=".45"/>'
    c += '<ellipse cx="680" cy="420" rx="58" ry="12" fill="#a08060"/><ellipse cx="680" cy="418" rx="20" ry="6" fill="#6a4a30"/><rect x="672" y="300" width="16" height="122" rx="6" fill="#b89068"/><rect x="650" y="292" width="60" height="14" rx="7" fill="#8a6a48"/>'
    A.append(raw(c))
    # the cheese press: threaded screw, beam and stone weight, a mold in cheesecloth, whey dripping to a bucket
    p = ''
    for i in range(9): p += f'<line x1="988" y1="{336 + i * 10}" x2="1012" y2="{342 + i * 10}" stroke="#3a2a1a" stroke-width="2" opacity=".6"/>'
    p += '<rect x="880" y="390" width="250" height="20" rx="6" fill="#6a4a30"/><rect x="1110" y="360" width="60" height="50" rx="10" fill="#8a8478"/><path d="M1118 372 q18 -8 40 4" stroke="#b8b4a8" stroke-width="4" fill="none" opacity=".6"/>'
    p += '<rect x="950" y="440" width="100" height="70" rx="6" fill="#e8dfc8"/>'
    for i in range(6): p += f'<line x1="{956 + i * 16}" y1="444" x2="{962 + i * 14}" y2="508" stroke="#c8bca0" stroke-width="1.5"/>'
    p += '<path d="M944 440 q56 -14 112 0 l-6 18 q-50 -8 -100 0 z" fill="#f4eedc"/><path d="M1000 520 v34" stroke="#e8eef0" stroke-width="3" stroke-dasharray="4 6" opacity=".8"/>'
    p += '<path d="M972 560 h56 l-6 70 h-44 z" fill="#8a9098"/><ellipse cx="1000" cy="560" rx="28" ry="6" fill="#dfe8e0"/><path d="M972 560 q28 -36 56 0" stroke="#6a6a70" stroke-width="2" fill="none"/>'
    A.append(raw(p))
    # the shelves: aging wheels, molds, a block of butter, cheesecloth over the edge
    sh = cheese(620, 160, 32) + cheese(700, 160, 26, '#c8a04a') + cheese(780, 160, 34, '#b8904a', '#ecd28a') + cheese(880, 160, 22, '#e0c070', '#f6e6b0')
    for i, mx in enumerate((960, 1010, 1060)):
        sh += f'<rect x="{mx - 18}" y="112" width="36" height="48" rx="4" fill="#e4e0d4"/>'
        for k in range(5): sh += f'<circle cx="{mx - 10 + (k % 3) * 10}" cy="{122 + (k // 3) * 16 + i}" r="2" fill="#8a8478"/>'
    sh += cheese(640, 270, 40, '#b8803a', '#e8c878') + cheese(740, 270, 30) + '<rect x="820" y="242" width="70" height="28" rx="4" fill="#f4e6a0"/><path d="M826 250 h58" stroke="#fff" stroke-width="3" opacity=".5"/>'
    sh += '<path d="M920 270 q40 6 90 0 l4 70 q-20 -10 -40 4 q-24 -12 -48 2 z" fill="#f4f0e2" opacity=".92"/><path d="M930 280 l4 54 M950 280 l2 56 M972 280 l0 52 M994 278 l-2 54" stroke="#d8d0bc" stroke-width="1.2"/>'
    sh += label(1060, 258, 'aging', 13, '#5a4a3a')
    A.append(raw(sh))
    # butter paddles and a skimmer on pegs, a slate: WHEY TO THE PIGS
    w = '<circle cx="300" cy="200" r="6" fill="#5a3d28"/><circle cx="380" cy="200" r="6" fill="#5a3d28"/><circle cx="460" cy="200" r="6" fill="#5a3d28"/>'
    w += '<rect x="292" y="206" width="16" height="70" rx="6" fill="#c8a070"/><rect x="284" y="270" width="32" height="56" rx="10" fill="#d4ae7e"/><path d="M290 280 v40 M300 280 v40 M310 280 v40" stroke="#a88050" stroke-width="1.5"/>'
    w += '<rect x="372" y="206" width="16" height="70" rx="6" fill="#c8a070"/><rect x="364" y="270" width="32" height="56" rx="10" fill="#d4ae7e"/>'
    w += '<line x1="460" y1="206" x2="460" y2="292" stroke="#8a8e92" stroke-width="4"/><ellipse cx="460" cy="304" rx="24" ry="14" fill="#a8acb0"/><g fill="#6a6e72">' + ''.join(f'<circle cx="{454 + (k % 3) * 6}" cy="{300 + (k // 3) * 6}" r="1.6"/>' for k in range(6)) + '</g>'
    w += '<rect x="250" y="360" width="150" height="90" rx="4" fill="#3a3a3a"/><rect x="244" y="354" width="162" height="102" rx="6" fill="none" stroke="#8a6a48" stroke-width="6"/>'
    w += label(325, 392, 'WHEY → PIGS', 15, '#e8e8e0') + label(325, 420, 'curd: 12 + 12 hr', 13, '#d8d8d0')
    A.append(raw(w))
    # crocks: cloth tied over the tops
    k = '<path d="M1254 616 q46 -14 92 0 l-4 12 q-42 -6 -84 0 z" fill="#f2ece0"/><path d="M1256 626 h88" stroke="#8a6a48" stroke-width="2"/>'
    k += '<path d="M1394 636 q36 -12 72 0 l-4 10 q-32 -5 -64 0 z" fill="#f2ece0"/><path d="M1396 644 h68" stroke="#8a6a48" stroke-width="2"/>'
    A.append(raw(k))
    A.append(shape({"brush": "cobweb", "x": 1536, "y": 60, "r": 80, "dir": -1}))
    A.append(shape({"brush": "glow", "x": 1300, "y": 200, "r": 360, "color": "#dcecf8", "o": 0.35, "id": "d3dairy"}))
    return A

# ================================================================ HERBS
def herbs():
    rnd = random.Random(7); A = []
    # warm afternoon light from the window
    A.append(shape({"brush": "glow", "x": 1210, "y": 260, "r": 420, "color": "#fff0c8", "o": 0.4, "id": "d3herbs"}))
    # more jars on every shelf, each with a handwritten label
    names = [['calendula', 'mint', 'yarrow', 'nettle', 'sage', 'rose hips'], ['plantain', 'comfrey', 'chamomile', 'lemon balm', 'oat straw', 'elder'],
             ['beeswax', 'arnica oil', 'tincture', 'honey', 'mullein', 'lavender'], ['salt', 'vinegar', 'garlic oil', 'yarrow tinc.', 'bandages', 'clay']]
    fills = ['#e8a030', '#5a8a42', '#e8e0c0', '#4a6a3a', '#8a9a88', '#b8402a', '#7a9a4a', '#3a5a2a', '#f0e0a0', '#d8e0a0', '#c8b890', '#3a2a4a']
    o = ''
    for si, sy in enumerate((200, 320, 440, 560)):
        xs = [230, 410, 590, 140, 320, 500] if si < 3 else [140, 230, 320, 410, 500, 590]
        for j, x in enumerate(xs[:3] if si < 3 else xs):
            nm = names[si][j]; fc = fills[(si * 3 + j) % len(fills)]
            if si == 3 and j % 2: o += crock(x, sy, 52, 56, '#c8b898')
            else: o += jar(x, sy, 40 + (j % 2) * 8, 58 - (j % 3) * 6, fc, label='#f6efdc')
            o += label(x, sy - 22 if si < 3 or not j % 2 else sy - 26, nm, 10, '#3a2a1a')
    # small amber tincture bottles with droppers
    for k, x in enumerate((616, 640, 664)):
        o += f'<rect x="{x - 9}" y="{548 - 30}" width="18" height="30" rx="4" fill="#8a4a1a" opacity=".9"/><rect x="{x - 4}" y="{548 - 42}" width="8" height="14" rx="2" fill="#2a2a2a"/><ellipse cx="{x}" cy="{548 - 44}" rx="5" ry="3" fill="#3a3a3a"/><rect x="{x - 6}" y="{548 - 24}" width="4" height="18" rx="2" fill="#fff" opacity=".3"/>'
    A.append(raw(o))
    # the drying line: identifiable bundles between the old ones
    line = ''
    for x, kind in zip((844, 892, 940, 988, 1036), ('lavender', 'yarrow', 'calendula', 'chamomile', 'sage')):
        line += bundle(x, 118, kind, rnd, 64)
    line += bundle(1066, 118, 'mint', rnd, 58)
    A.append(raw(line))
    # a work table: mortar and pestle, brass scales, an open book, a beeswax block, a cutting board of fresh leaves
    t = '<rect x="740" y="548" width="330" height="18" rx="4" fill="#7a5a3a"/><rect x="748" y="566" width="14" height="190" fill="#5a3d28"/><rect x="1048" y="566" width="14" height="190" fill="#5a3d28"/><rect x="744" y="552" width="322" height="4" fill="#a8885a" opacity=".6"/>'
    t += '<path d="M770 548 q-6 -40 30 -44 h40 q36 4 30 44 z" fill="#9a9488"/><ellipse cx="820" cy="506" rx="50" ry="10" fill="#6a665c"/><ellipse cx="820" cy="506" rx="40" ry="7" fill="#7a9a4a"/><rect x="826" y="452" width="14" height="66" rx="7" fill="#b8b2a4" transform="rotate(24 833 485)"/>'
    t += '<line x1="930" y1="548" x2="930" y2="470" stroke="#b8902a" stroke-width="5"/><rect x="910" y="544" width="40" height="8" rx="3" fill="#a8802a"/><line x1="890" y1="470" x2="970" y2="474" stroke="#c8a030" stroke-width="5"/><path d="M890 470 l-14 34 h28 z M970 474 l-14 32 h28 z" fill="none" stroke="#b8902a" stroke-width="2"/><ellipse cx="890" cy="504" rx="18" ry="5" fill="#c8a030"/><ellipse cx="970" cy="506" rx="18" ry="5" fill="#c8a030"/><circle cx="970" cy="500" r="5" fill="#8a7a6a"/>'
    t += '<path d="M990 546 l36 -10 l34 10 v6 h-70 z" fill="#f4ecd8"/><path d="M1026 536 v12" stroke="#c8b898" stroke-width="1"/><path d="M998 544 h24 M998 540 h20 M1032 540 h22 M1032 544 h18" stroke="#8a7a6a" stroke-width="1"/>'
    t += '<rect x="1004" y="520" width="34" height="18" rx="3" fill="#e8c860"/><path d="M1006 524 h30" stroke="#fff4c0" stroke-width="2" opacity=".6"/>'
    A.append(raw(t))
    # a dried-flower wreath on the post, a basket of fresh-cut herbs on the floor
    w = '<circle cx="1000" cy="400" r="46" fill="none" stroke="#8a7048" stroke-width="10"/>'
    for i in range(16):
        import math
        a = i / 16 * 6.283; x, y = 1000 + math.cos(a) * 46, 400 + math.sin(a) * 46
        w += f'<circle cx="{f(x)}" cy="{f(y)}" r="7" fill="{rnd.choice(["#c86a8a", "#e8c030", "#9a7ac8", "#f2eedc", "#d88a3a"])}"/>'
    w += '<path d="M990 446 q10 20 -6 40 M1010 446 q-4 22 10 38" stroke="#b8402a" stroke-width="3" fill="none"/>'
    w += '<path d="M420 860 q120 30 240 0 l-20 110 q-100 24 -200 0 z" fill="#b8905a"/>'
    for i in range(7): w += f'<path d="M{430 + i * 32} {870 + (i % 2) * 6} q-8 50 6 96" stroke="#8a6a3a" stroke-width="2" fill="none" opacity=".6"/>'
    for i in range(14):
        x = 440 + rnd.random() * 200
        w += f'<path d="M{f(x)} 862 q{f((rnd.random() - .5) * 40)} -40 {f((rnd.random() - .5) * 50)} -70" stroke="#5a8a3a" stroke-width="3" fill="none"/><ellipse cx="{f(x + (rnd.random() - .5) * 40)}" cy="{f(800 + rnd.random() * 30)}" rx="8" ry="4" fill="{rnd.choice(["#6a9a4a", "#88aa5a", "#4a7a3a"])}"/>'
    A.append(raw(w))
    A.append(shape({"brush": "cobweb", "x": 0, "y": 60, "r": 70, "dir": 1}))
    A.append(shape({"brush": "motes", "x": 760, "y": 300, "w": 500, "h": 400, "n": 18}))
    return A

# ================================================================ PANTRY
def pantry():
    rnd = random.Random(19); A = []
    A.append(shape({"brush": "glow", "x": 760, "y": 300, "r": 640, "color": "#ffe8b8", "o": 0.22, "id": "d3pantry"}))
    o = ''
    # left shelf, y300: preserves of every kind, cloth-capped
    pres = [('#e8a040', 'peaches'), ('#6a8a3a', 'pickles'), ('#c8402a', 'tomato'), ('#4a2a4a', 'berry jam'), ('#d8b040', 'apricot'), ('#8a3a2a', 'chokecherry'), ('#e0c070', 'applesauce'), ('#5a7a2a', 'relish')]
    for i, (c, n) in enumerate(pres):
        x = 92 + i * 84
        o += jar(x, 300, 46 if i % 3 else 38, 66 if i % 2 else 56, c, cloth=rnd.choice(['#d8c8a8', '#c86a5a', '#8aa0c0', None]))
        o += label(x, 300 - 26, n, 9.5, '#3a2a1a')
    # left shelf, y440: tins, bottles and a crock
    for i in range(4):
        x = 100 + i * 60
        o += f'<rect x="{x - 22}" y="{440 - 62}" width="44" height="62" rx="4" fill="{rnd.choice(["#8a9aa8", "#a8a090", "#9aa098"])}"/><rect x="{x - 22}" y="{440 - 62}" width="44" height="8" rx="2" fill="#6a7078"/><rect x="{x - 18}" y="{440 - 40}" width="36" height="18" fill="#f0e6cc"/>'
        o += label(x, 440 - 27, ['rice', 'cornmeal', 'salt', 'sugar'][i], 10)
    for i in range(5):
        x = 360 + i * 36
        o += f'<path d="M{x - 9} 440 v-44 q0 -10 6 -14 v-14 h6 v14 q6 4 6 14 v44 z" fill="{rnd.choice(["#5a3a1a", "#8a6a2a", "#3a4a2a"])}" opacity=".9"/><rect x="{x - 7}" y="406" width="4" height="30" rx="2" fill="#fff" opacity=".3"/>'
    o += crock(640, 440, 70, 66, '#b8a080') + label(640, 410, 'lard', 11)
    # left shelf, y580: an egg basket, a wrapped cheese, a tin of matches (empty)
    o += '<path d="M90 580 q40 -46 90 0 z" fill="#b8905a"/><path d="M96 572 q40 -66 78 0" stroke="#8a6a3a" stroke-width="4" fill="none"/>' + ''.join(f'<ellipse cx="{104 + k * 14}" cy="566" rx="8" ry="10" fill="{rnd.choice(["#f4ead8", "#c89a6a", "#e8d8c0"])}"/>' for k in range(5))
    o += '<rect x="230" y="548" width="70" height="32" rx="12" fill="#f0e6cc"/><path d="M236 556 h58 M265 550 v28" stroke="#b8a888" stroke-width="2"/>'
    # right shelves, y440 and y580: a row of squat jars and a flour bin
    for i in range(7):
        x = 870 + i * 90
        if 860 < x < 1200 and False: continue
        o += jar(x, 580, 50, 44, rnd.choice(['#c8402a', '#e8a040', '#6a8a3a', '#d8c870', '#4a2a4a']), label='#f6efdc')
    A.append(raw(o))
    # garlic and onion braids hanging in the gap between the shelf runs
    b = '<line x1="790" y1="60" x2="790" y2="200" stroke="#a88a5a" stroke-width="2"/><line x1="815" y1="60" x2="815" y2="210" stroke="#a88a5a" stroke-width="2"/>'
    for i in range(12):
        y = 200 + i * 26; s = 1 if i % 2 else -1
        b += f'<ellipse cx="{790 + s * 7}" cy="{y}" rx="12" ry="13" fill="#f2ecdc"/><path d="M{790 + s * 7} {y - 13} q2 -6 0 -10" stroke="#c8b898" stroke-width="2"/><path d="M{786 + s * 7} {y - 4} q4 8 0 14 M{794 + s * 7} {y - 4} q-4 8 0 14" stroke="#d8ccb0" stroke-width="1.2" fill="none"/>'
    for i in range(10):
        y = 214 + i * 30; s = -1 if i % 2 else 1
        b += f'<ellipse cx="{815 + s * 8}" cy="{y}" rx="14" ry="13" fill="#c8862a"/><ellipse cx="{811 + s * 8}" cy="{y - 4}" rx="5" ry="4" fill="#e8b060" opacity=".6"/>'
    A.append(raw(b))
    # sacks: burlap weave, stenciled names, tied tops, a scoop and a few spilled beans
    s = ''
    for (x, y, w, h, nm) in ((60, 600, 220, 160, 'OATS'), (300, 620, 180, 140, 'BEANS')):
        for i in range(int(w / 10)): s += f'<line x1="{x + i * 10}" y1="{y}" x2="{x + i * 10 + 3}" y2="{y + h}" stroke="#a89060" stroke-width="1" opacity=".45"/>'
        for i in range(int(h / 10)): s += f'<line x1="{x}" y1="{y + i * 10}" x2="{x + w}" y2="{y + i * 10 + 2}" stroke="#a89060" stroke-width="1" opacity=".35"/>'
        s += f'<path d="M{x + 10} {y + 4} q{w / 2 - 10} -40 {w - 20} 0" fill="#c8b890"/><path d="M{x + w / 2 - 14} {y - 10} q14 -10 28 0" stroke="#8a6a3a" stroke-width="5" fill="none"/>'
        s += f'<text x="{x + w / 2}" y="{y + h * .6}" font-family="Georgia, serif" font-weight="700" font-size="30" fill="#5a3a2a" opacity=".65" text-anchor="middle" letter-spacing="3">{nm}</text>'
    s += '<path d="M200 596 l50 -30 l14 12 l-44 28 z" fill="#b8b8b0"/><ellipse cx="196" cy="600" rx="22" ry="10" fill="#9a9a92"/>'
    for i in range(12): s += f'<ellipse cx="{f(330 + rnd.random() * 150)}" cy="{f(772 + rnd.random() * 20)}" rx="5" ry="3.5" fill="{rnd.choice(["#c8a070", "#8a4a2a", "#f0e8d8"])}"/>'
    A.append(raw(s))
    # the tally slate: chalk marks and the stub of chalk
    t = ''
    for row in range(3):
        for g in range(3):
            gx = 548 + g * 34; gy = 624 + row * 34
            for k in range(4): t += f'<line x1="{gx + k * 6}" y1="{gy}" x2="{gx + k * 6 + 1}" y2="{gy + 22}" stroke="#ecece4" stroke-width="2" opacity=".85"/>'
            t += f'<line x1="{gx - 3}" y1="{gy + 18}" x2="{gx + 24}" y2="{gy + 4}" stroke="#ecece4" stroke-width="2" opacity=".85"/>'
    t += '<rect x="640" y="724" width="18" height="7" rx="3" fill="#f4f4ee"/><line x1="600" y1="600" x2="600" y2="592" stroke="#6a5a42" stroke-width="2"/>'
    HS_ADD['pantry:tally'] = [raw(t)]   # drawn on the slate itself, which sits over the room art
    # a crate of apples on the floor, and a mousetrap with no mouse
    c = '<rect x="700" y="860" width="200" height="110" rx="4" fill="#a88050"/>' + ''.join(f'<line x1="700" y1="{884 + i * 26}" x2="900" y2="{884 + i * 26}" stroke="#7a5a3a" stroke-width="3"/>' for i in range(3))
    for i in range(9): c += f'<circle cx="{f(718 + (i % 5) * 40 + (i // 5) * 20)}" cy="{f(850 - (i // 5) * 18)}" r="20" fill="{rnd.choice(["#b8302a", "#c84a2a", "#a8402a", "#d0a040"])}"/>'
    c += '<rect x="1000" y="940" width="60" height="22" rx="3" fill="#c8a070"/><path d="M1008 940 q22 -24 44 0" stroke="#8a8a90" stroke-width="2" fill="none"/>'
    A.append(raw(c))
    A.append(shape({"brush": "cobweb", "x": 1536, "y": 60, "r": 90, "dir": -1}))
    return A

# ================================================================ CELLAR
def cellar():
    rnd = random.Random(53); A = []
    # packed-earth floor over the boards
    fl = '<rect x="0" y="760" width="1536" height="264" fill="#4a3a2a" opacity=".9"/>'
    A.append(raw(fl)); A.append(shape({"brush": "speckle", "area": [0, 770, 1536, 250], "n": 260, "size": 2.2, "colors": ["#2a1e14", "#6a5440", "#5a4632"]}))
    # stonework showing through the old plaster, and roots coming through the ceiling arch
    A.append(shape({"group": [{"brush": "stones", "area": [0, 70, 1536, 670], "n": 50, "size": 34, "color": "#7a6a56"}], "opacity": 0.45}))
    A.append(raw(roots(rnd, 30, 1500, 62, 26)))
    # six stone steps coming down from the kitchen trapdoor, a shaft of light at the top
    st = '<path d="M250 0 h150 v60 h-150 z" fill="#f4dca0" opacity=".25"/>'
    st += '<path d="M396 120 L396 200 L276 536 L118 536 Z" fill="#5e5242"/><path d="M396 120 L118 536" stroke="#2a1e14" stroke-width="4" opacity=".35"/>'
    for i in range(7): st += f'<path d="M{f(380 - i * 40)} {f(170 + i * 52)} h{f(30 + (i % 2) * 14)}" stroke="#3a2e22" stroke-width="2" opacity=".45"/>'
    for i in range(6):
        y = 60 + i * 76; x = 380 - i * 22
        st += f'<path d="M{x - 130} {y + 60} h132 l6 -16 h-128 z" fill="#9a8e7c"/><rect x="{x - 130}" y="{y + 60}" width="132" height="16" fill="#7a6e5c"/><path d="M{x - 124} {y + 48} h110" stroke="#c8bca8" stroke-width="2" opacity=".5"/>'
    st += '<path d="M392 60 l-140 456" stroke="#2a1e14" stroke-width="6" opacity=".25"/>'
    A.append(raw(st))
    # the bins: slats, chalked names, straw bedding
    bn = ''
    for i in range(5): bn += f'<line x1="60" y1="{560 + i * 40}" x2="360" y2="{560 + i * 40}" stroke="#4a3220" stroke-width="3"/>'
    bn += '<rect x="196" y="540" width="10" height="220" fill="#4a3220"/>'
    bn += label(130, 700, 'POTATOES', 16, '#e8e0d0') + label(282, 700, 'SQUASH', 16, '#e8e0d0')
    A.append(raw(bn)); A.append(shape({"brush": "straw", "area": [80, 600, 260, 40], "n": 60}))
    # shelves: planks, brackets, and a few dusty empty jars waiting for the summer
    sh = ''
    for y in (200, 330, 460):
        sh += f'<rect x="400" y="{y}" width="360" height="5" fill="#a8885a" opacity=".6"/><path d="M412 {y + 14} l14 24 v-24 z M736 {y + 14} l-14 24 v-24 z" fill="#5a3d28"/>'
    for i, x in enumerate((440, 490, 700)):
        sh += f'<rect x="{x - 16}" y="{200 - 46}" width="32" height="46" rx="6" fill="#c8d0cc" opacity=".35"/><rect x="{x - 14}" y="{200 - 52}" width="28" height="8" rx="2" fill="#8a7a5a" opacity=".6"/>'
    A.append(raw(sh))
    # the hook beam: iron hooks waiting for hams and braids
    hk = ''.join(f'<path d="M{850 + i * 52} 172 v16 q0 14 -10 14 q-8 0 -8 -8" stroke="#3a3a3e" stroke-width="3.5" fill="none"/>' for i in range(6))
    A.append(raw(hk))
    # crocks: weighted plates and cloth over the kraut, a ladle on the water crock
    kc = '<path d="M700 640 q40 -14 80 0" stroke="#e8e0d0" stroke-width="6" fill="none" opacity=".7"/><ellipse cx="740" cy="630" rx="22" ry="8" fill="#8a8478"/>'
    kc += '<path d="M1336 600 q20 -30 26 -60" stroke="#6a6a70" stroke-width="4" fill="none"/><ellipse cx="1330" cy="604" rx="10" ry="5" fill="#6a6a70"/>'
    A.append(raw(kc))
    A.append(shape({"brush": "cobweb", "x": 1536, "y": 70, "r": 110, "dir": -1}))
    A.append(shape({"brush": "cobweb", "x": 240, "y": 70, "r": 80, "dir": 1}))
    # --- light: the lantern lit fills the cellar with warm light and shows the back
    lit = {"flag": "lanternLit"}; dark = {"notFlag": "lanternLit"}
    A.append(shape({"brush": "glow", "x": 1415, "y": 120, "r": 700, "color": "#ffcc70", "o": 0.4, "id": "d3lantern"}, lit))
    A.append(raw('<path d="M1415 140 L900 760 L1536 760 Z" fill="#ffd890" opacity=".08"/>', lit))
    # old jars on the back shelf: dusty, labeled in an older hand
    oj = ''
    for i, (c, n) in enumerate((('#7a3a2a', '1987'), ('#5a5a2a', 'plums?'), ('#3a2a3a', 'Y.'), ('#9a7a3a', 'for A.'), ('#6a4a3a', 'don\'t'), ('#4a3a2a', ''))):
        x = 420 + i * 56
        oj += jar(x, 460, 40, 52 + (i % 3) * 8, c, label='#d8ccb0') + f'<rect x="{x - 20}" y="{460 - 70}" width="40" height="70" fill="#d8d0c0" opacity=".18"/>'
        if n: oj += label(x, 460 - 26, n, 9, '#3a2a1a')
    A.append(raw(oj, lit))
    # the low door: before it opens, only the stones laid differently, in an arch, where the light reaches
    A.append(raw('<path d="M60 470 v-260 q60 -70 120 0 v260" stroke="#2a1e14" stroke-width="7" fill="none" opacity=".45"/><path d="M70 470 v-250 q50 -58 100 0 v250" stroke="#b8a888" stroke-width="2" fill="none" opacity=".35"/>',
                 {"all": [lit, {"not": {"act": 4}}]}))
    # dark: the back of the cellar is black, with only faint shapes
    A.append(raw('<defs><filter id="d3blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="28"/></filter></defs>'
                 '<g filter="url(#d3blur)"><rect x="-40" y="90" width="290" height="440" fill="#0a0604" opacity=".9"/><rect x="380" y="352" width="400" height="118" fill="#0a0604" opacity=".85"/><rect x="0" y="-40" width="1536" height="150" fill="#0a0604" opacity=".6"/></g>'
                 + ''.join(f'<rect x="{426 + i * 56 - 18}" y="{400 + (i % 2) * 6}" width="36" height="56" rx="6" fill="none" stroke="#8a7a6a" stroke-width="1.5" opacity=".2"/>' for i in range(6))
                 + '<path d="M60 470 v-260 q60 -70 120 0 v260" stroke="#8a7a6a" stroke-width="2" fill="none" opacity=".14"/>', dark))
    return A

ROOMS = {'dairy': dairy, 'herbs': herbs, 'pantry': pantry, 'cellar': cellar}
for rid, build in ROOMS.items():
    p = os.path.join(R, rid + '.json')
    r = json.load(open(p))          # read fresh right before writing; every other key is kept
    strip(r)
    add = build()
    # put the darkness and the lantern light last so they sit over everything
    r['art'] = r['art'] + add
    for key, shapes in HS_ADD.items():
        hr, hid = key.split(':')
        if hr == rid:
            h = next(x for x in r['hotspots'] if x['id'] == hid)
            h['art'] = (h.get('art') or []) + shapes
    with open(p, 'w') as fh: json.dump(r, fh, indent=2, ensure_ascii=False); fh.write('\n')
    print(rid, '+', len(add), 'shapes')
