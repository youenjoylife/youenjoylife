"""Detail pass 3 (a): the gate, Main Street, the garden and the compost yard.

Richer, more immersive paintings: weathered wood, wire and cairns at the gate in
evening light; Main Street abandoned but not ruined; the garden's beds, rows,
trellis, tools and shed; the compost bays, layered piles, steam, worms and a robin.
Seasonal and story state follows flags and phases.

Every shape added carries "detail3": 1. Re-running strips them and adds them again.
Shapes that must sit behind existing objects are inserted after an anchor shape.
Only `art` arrays of these four rooms are touched; every other key is preserved.
"""
import json, os, random, math

ROOMS = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
TAG = 'detail3'

def f(n): return f'{n:.1f}'.rstrip('0').rstrip('.')

def S(raw, **kw):
    d = {"raw": raw, TAG: 1}
    d.update(kw)
    return d

# ---------------------------------------------------------------- small painters
def grain(x, y, w, h, color='#3a2818', n=None, rnd=None, o=0.35, vertical=True):
    """Wood grain: wavering lines along a board or post."""
    rnd = rnd or random.Random(1)
    n = n or max(3, int((w if vertical else h) / 7))
    out = ''
    for i in range(n):
        if vertical:
            gx = x + (i + 0.5) * w / n + rnd.uniform(-1.5, 1.5)
            out += f'<path d="M{f(gx)} {f(y + 2)} q{f(rnd.uniform(-3, 3))} {f(h / 2)} {f(rnd.uniform(-2, 2))} {f(h - 4)}" stroke="{color}" stroke-width="{f(rnd.uniform(.6, 1.4))}" fill="none" opacity="{o}"/>'
        else:
            gy = y + (i + 0.5) * h / n + rnd.uniform(-1, 1)
            out += f'<path d="M{f(x + 2)} {f(gy)} q{f(w / 2)} {f(rnd.uniform(-2.5, 2.5))} {f(w - 4)} {f(rnd.uniform(-1.5, 1.5))}" stroke="{color}" stroke-width="{f(rnd.uniform(.6, 1.3))}" fill="none" opacity="{o}"/>'
    # a knot or two
    for _ in range(max(1, int(w * h / 9000))):
        kx, ky = x + rnd.uniform(.2, .8) * w, y + rnd.uniform(.2, .8) * h
        out += f'<ellipse cx="{f(kx)}" cy="{f(ky)}" rx="{f(rnd.uniform(2, 4))}" ry="{f(rnd.uniform(3, 6))}" fill="none" stroke="{color}" stroke-width="1.2" opacity="{o + .1}"/>'
    return out

def lichen(x, y, w, h, rnd, n=7):
    out = ''
    for _ in range(n):
        cx, cy, r = x + rnd.uniform(0, w), y + rnd.uniform(0, h), rnd.uniform(2.5, 7)
        c = rnd.choice(['#a8b08a', '#c8c89a', '#8a9a7a', '#d8c87a'])
        out += f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(r)}" ry="{f(r * .7)}" fill="{c}" opacity=".55"/>'
    return out

def cairn(x, y, k, rnd):
    """Flat stones stacked with care, largest at the bottom."""
    out = f'<ellipse cx="{f(x + 6 * k)}" cy="{f(y + 4 * k)}" rx="{f(30 * k)}" ry="{f(6 * k)}" fill="#2a1c10" opacity=".25"/>'
    cy, w = y, 28 * k
    cols = ['#9a9488', '#b0a898', '#8a8478', '#c0b8a8', '#a49a8a', '#bcb4a2']
    for i in range(5):
        h = (9 - i) * k * rnd.uniform(.85, 1.1)
        c = cols[(i + int(x)) % len(cols)]
        dx = rnd.uniform(-3, 3) * k
        out += f'<ellipse cx="{f(x + dx)}" cy="{f(cy - h / 2)}" rx="{f(w)}" ry="{f(h / 2 + 1)}" fill="{c}" stroke="#5a544a" stroke-width="{f(.8 * k)}" stroke-opacity=".5"/>'
        out += f'<path d="M{f(x + dx - w * .6)} {f(cy - h * .8)} q{f(w * .6)} {f(-h * .3)} {f(w * 1.1)} 0" stroke="#e8e2d4" stroke-width="{f(1.2 * k)}" fill="none" opacity=".55"/>'
        cy -= h * 0.92
        w *= 0.78
    return out

def flowerclump(x, y, kind, rnd, n=7, k=1.0):
    """Wildflowers true to the Front Range: paintbrush, blue flax, blanketflower, yarrow."""
    out = ''
    for _ in range(n):
        sx, sy = x + rnd.uniform(-22, 22) * k, y + rnd.uniform(-6, 6) * k
        hgt = rnd.uniform(18, 34) * k
        out += f'<path d="M{f(sx)} {f(sy)} q{f(rnd.uniform(-4, 4))} {f(-hgt / 2)} {f(rnd.uniform(-3, 3))} {f(-hgt)}" stroke="#5a7a3a" stroke-width="{f(1.3 * k)}" fill="none"/>'
        tx, ty = sx + rnd.uniform(-3, 3), sy - hgt
        if kind == 'paintbrush':
            out += f'<path d="M{f(tx - 3 * k)} {f(ty + 6 * k)} q{f(3 * k)} {f(-12 * k)} {f(6 * k)} 0 z" fill="{rnd.choice(["#d84a2a", "#e8602a", "#c83a2a"])}"/>'
        elif kind == 'flax':
            out += f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(3.4 * k)}" fill="{rnd.choice(["#6a8ad8", "#7a9ae8", "#5a7ac8"])}"/><circle cx="{f(tx)}" cy="{f(ty)}" r="{f(1 * k)}" fill="#f4e8a0"/>'
        elif kind == 'blanket':
            out += f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(4.2 * k)}" fill="#e8a030"/><circle cx="{f(tx)}" cy="{f(ty)}" r="{f(2.4 * k)}" fill="#b03a1a"/>'
        elif kind == 'yarrow':
            for j in range(5):
                out += f'<circle cx="{f(tx + rnd.uniform(-4, 4) * k)}" cy="{f(ty + rnd.uniform(-2, 2) * k)}" r="{f(1.8 * k)}" fill="#f4f0e4"/>'
        elif kind == 'aster':
            out += f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(3.6 * k)}" fill="#a888d0"/><circle cx="{f(tx)}" cy="{f(ty)}" r="{f(1.3 * k)}" fill="#e8c040"/>'
    return out

def seedheads(x0, x1, y, rnd, n=40, dark='#3a3018', h0=40, h1=90):
    """Tall grass seedheads silhouetted in the foreground, for depth."""
    out = ''
    for _ in range(n):
        x = rnd.uniform(x0, x1)
        h = rnd.uniform(h0, h1)
        bend = rnd.uniform(-14, 14)
        out += f'<path d="M{f(x)} {f(y)} q{f(bend * .4)} {f(-h * .5)} {f(bend)} {f(-h)}" stroke="{dark}" stroke-width="{f(rnd.uniform(1, 2.2))}" fill="none" opacity=".75"/>'
        if rnd.random() < .6:
            out += f'<ellipse cx="{f(x + bend)}" cy="{f(y - h - 5)}" rx="2.2" ry="7" fill="{dark}" opacity=".75" transform="rotate({f(bend * 1.2)} {f(x + bend)} {f(y - h - 5)})"/>'
    return out

def wire(x0, y0, x1, y1, sag, barbs=True, color='#4a4440'):
    out = f'<path d="M{f(x0)} {f(y0)} Q{f((x0 + x1) / 2)} {f((y0 + y1) / 2 + sag)} {f(x1)} {f(y1)}" stroke="{color}" stroke-width="1.6" fill="none" opacity=".8"/>'
    if barbs:
        n = int(abs(x1 - x0) / 46)
        for i in range(1, n):
            t = i / n
            bx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t ** 2 * x1
            by = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag) + t ** 2 * y1
            out += f'<path d="M{f(bx - 4)} {f(by - 3)} l8 6 M{f(bx - 4)} {f(by + 3)} l8 -6" stroke="{color}" stroke-width="1.2" opacity=".8"/>'
    return out

def leaf(x, y, rot, c, s=1.0):
    return f'<path d="M{f(x)} {f(y)} q{f(6 * s)} {f(-8 * s)} {f(12 * s)} 0 q{f(-6 * s)} {f(8 * s)} {f(-12 * s)} 0 z" fill="{c}" transform="rotate({f(rot)} {f(x)} {f(y)})"/>'

# ---------------------------------------------------------------- the gate
def gate():
    rnd = random.Random(11)
    behind = []   # sky level: evening light, the distant homestead
    road_l = []   # over the road fill: ruts, the grassy crown, gravel
    front = []    # appended at the end: posts' texture, wire, cairns, flowers, foreground
    # evening light: a warm, low sun over the far ridge and a long golden wash
    behind.append(S('<defs><linearGradient id="d3gEve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd8a0" stop-opacity="0"/><stop offset=".55" stop-color="#ffc880" stop-opacity=".28"/><stop offset="1" stop-color="#e8a060" stop-opacity=".12"/></linearGradient></defs><rect x="0" y="120" width="1536" height="480" fill="url(#d3gEve)"/>'))
    behind.append({"brush": "glow", "x": 1380, "y": 330, "r": 380, "color": "#ffd890", "o": 0.38, "id": "d3gsun", TAG: 1})
    # the distant homestead: a cottonwood, a fence line, a glint of the pond, a windmill
    dist = '<g opacity=".85">'
    dist += '<path d="M940 432 Q1080 420 1240 440" stroke="#6a5a40" stroke-width="2" fill="none" stroke-dasharray="6 5"/>'
    dist += '<ellipse cx="1290" cy="446" rx="34" ry="5" fill="#b8d0d8" opacity=".7"/><ellipse cx="1282" cy="445" rx="12" ry="1.6" fill="#fff" opacity=".7"/>'
    dist += '<rect x="946" y="366" width="5" height="66" fill="#5a4a38"/>'
    for i in range(7):
        a = i * 0.9
        dist += f'<circle cx="{f(948 + math.cos(a) * 20)}" cy="{f(360 + math.sin(a) * 14)}" r="{f(13 + rnd.uniform(-3, 4))}" fill="{rnd.choice(["#7a8a4a", "#8a9a5a", "#6a7a3a"])}"/>'
    dist += '<line x1="1240" y1="360" x2="1240" y2="436" stroke="#5a5048" stroke-width="2.4"/><line x1="1226" y1="436" x2="1240" y2="372" stroke="#5a5048" stroke-width="1.4"/><line x1="1254" y1="436" x2="1240" y2="372" stroke="#5a5048" stroke-width="1.4"/>'
    for i in range(8):
        a = i * math.pi / 4
        dist += f'<line x1="1240" y1="360" x2="{f(1240 + math.cos(a) * 13)}" y2="{f(360 + math.sin(a) * 13)}" stroke="#7a7068" stroke-width="2"/>'
    dist += '</g>'
    behind.append(S(dist))
    # the road: deep wheel ruts, a grassy crown down the middle, loose gravel
    road = ''
    road += '<path d="M610 1024 Q740 830 905 565" stroke="#a08458" stroke-width="16" fill="none" opacity=".45" stroke-linecap="round"/>'
    road += '<path d="M815 1024 Q845 820 940 565" stroke="#a08458" stroke-width="16" fill="none" opacity=".45" stroke-linecap="round"/>'
    for i in range(70):
        t = rnd.random()
        x = (1 - t) * 712 + t * 922 + rnd.uniform(-14, 14) * (1 - t)
        y = 1024 - t * 460
        h = rnd.uniform(6, 16) * (1 - t * .7)
        road += f'<path d="M{f(x)} {f(y)} l{f(rnd.uniform(-3, 3))} {f(-h)}" stroke="{rnd.choice(["#7a8a3a", "#8a9a48", "#6a7a30"])}" stroke-width="{f(1.6 * (1 - t * .6))}"/>'
    for i in range(120):
        t = rnd.random()
        x = (1 - t) * rnd.uniform(560, 880) + t * rnd.uniform(895, 955)
        y = 1024 - t * 460 + rnd.uniform(-4, 4)
        r = rnd.uniform(1.2, 3.6) * (1 - t * .7)
        road += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r)}" ry="{f(r * .7)}" fill="{rnd.choice(["#8a7a62", "#a89878", "#6a5e4e", "#c0b090"])}"/>'
    road_l.append(S(road))
    # wire strung between the fence posts, behind the gate posts
    w = ''
    w += wire(-10, 600, 646, 548, 14) + wire(-10, 640, 646, 588, 12)
    w += wire(1214, 560, 1546, 600, 12) + wire(1214, 600, 1546, 640, 10)
    front.append(S(w))
    # weathered gateposts: grain, cracks, lichen, iron hinges and a strap
    posts = ''
    for px in (640, 1176):
        posts += grain(px, 472, 44, 316, '#2a1a10', 6, rnd, .45)
        posts += f'<path d="M{px + 12} 490 l4 60 l-3 40" stroke="#1e140c" stroke-width="1.6" fill="none" opacity=".6"/>'
        posts += lichen(px, 480, 44, 120, rnd, 8)
        posts += f'<rect x="{px - 2}" y="468" width="48" height="6" rx="3" fill="#3a2818" opacity=".6"/>'
    for hy in (540, 730):
        posts += f'<rect x="672" y="{hy}" width="30" height="12" rx="2" fill="#3a3430"/><circle cx="676" cy="{hy + 6}" r="2.4" fill="#6a625a"/><circle cx="696" cy="{hy + 6}" r="2.4" fill="#6a625a"/><rect x="664" y="{hy - 4}" width="12" height="20" rx="3" fill="#2a2420"/>'
    posts += '<path d="M1166 560 q-14 18 2 34 q16 14 4 30" stroke="#5a5450" stroke-width="5" fill="none"/>'
    front.append(S(posts))
    # a weathered road sign
    sign = '<rect x="1396" y="548" width="9" height="150" fill="#5a3d28"/><rect x="1336" y="536" width="132" height="38" rx="4" fill="#8a6a48" stroke="#4a3020" stroke-width="2"/>'
    sign += grain(1336, 536, 132, 38, '#4a3020', 3, rnd, .4, vertical=False)
    sign += '<text x="1402" y="563" text-anchor="middle" font-family="Georgia, serif" font-size="19" font-weight="bold" fill="#efe2c4" opacity=".9" letter-spacing="2">GATE RD</text>'
    sign += '<circle cx="1346" cy="555" r="2.4" fill="#3a2818"/><circle cx="1458" cy="555" r="2.4" fill="#3a2818"/>'
    front.append(S(sign))
    # cairns: the last few of the trail of stones that led here
    front.append(S(cairn(470, 936, 1.15, rnd) + cairn(1010, 860, 0.8, rnd) + cairn(590, 802, 0.62, rnd) + cairn(946, 700, 0.42, rnd)))
    # wildflowers along the road edges, by season
    front.append(S(flowerclump(420, 780, 'paintbrush', rnd, 8) + flowerclump(1090, 760, 'flax', rnd, 9) + flowerclump(300, 860, 'flax', rnd, 6) + flowerclump(1250, 900, 'paintbrush', rnd, 6),
                   **{"if": {"before": "High Summer"}}))
    front.append(S(flowerclump(420, 780, 'blanket', rnd, 8) + flowerclump(1090, 760, 'yarrow', rnd, 8) + flowerclump(300, 860, 'blanket', rnd, 6) + flowerclump(1250, 900, 'yarrow', rnd, 6),
                   **{"if": {"all": [{"phase": "High Summer"}, {"before": "Early Fall"}]}}))
    front.append(S(flowerclump(420, 780, 'aster', rnd, 8) + flowerclump(1090, 760, 'aster', rnd, 6),
                   **{"if": {"phaseIs": "Early Fall"}}))
    # long evening shadows from the posts across the road
    front.append(S('<path d="M684 790 L520 860 L540 878 L700 800 Z" fill="#2a1c10" opacity=".14"/><path d="M1220 790 L1060 862 L1080 880 L1236 800 Z" fill="#2a1c10" opacity=".14"/>'))
    # foreground seedheads at the corners, for depth
    front.append(S(seedheads(0, 260, 1030, rnd, 34) + seedheads(1290, 1536, 1030, rnd, 34)))
    return [(lambda a: a.get('brush') == 'flatirons', behind), (lambda a: a.get('brush') == 'path', road_l), (None, front)]

# ---------------------------------------------------------------- Main Street
def street():
    rnd = random.Random(23)
    behind, front = [], []
    # dead power lines strung across the sky
    lines = '<g opacity=".75">'
    lines += '<rect x="940" y="120" width="10" height="420" fill="#4a3a2a"/><rect x="900" y="132" width="90" height="8" fill="#4a3a2a"/>'
    for y0 in (136, 150):
        lines += f'<path d="M-10 {y0 + 40} Q460 {y0 + 110} 906 {y0}" stroke="#2a2420" stroke-width="1.6" fill="none"/>'
        lines += f'<path d="M984 {y0} Q1250 {y0 + 70} 1546 {y0 + 20}" stroke="#2a2420" stroke-width="1.6" fill="none"/>'
    lines += '</g>'
    behind.append(S(lines))
    # a narrow brick building in the gap, with a street tree in front
    gap = '<rect x="930" y="300" width="240" height="232" fill="#9a5a48"/>'
    for row in range(14):
        y = 304 + row * 16
        off = 0 if row % 2 else 14
        for c in range(9):
            gap += f'<rect x="{932 + off + c * 28}" y="{y}" width="25" height="13" fill="{rnd.choice(["#a8604a", "#9a5440", "#b06a52", "#8a4c3c"])}"/>'
    gap += '<rect x="925" y="288" width="250" height="16" fill="#6a3a2a"/><rect x="960" y="360" width="70" height="90" fill="#2a3038"/><rect x="1070" y="360" width="70" height="90" fill="#2a3038"/>'
    gap += '<rect x="960" y="360" width="70" height="90" fill="#c8d4e0" opacity=".18"/><rect x="1070" y="360" width="70" height="90" fill="#c8d4e0" opacity=".18"/>'
    gap += '<text x="1050" y="338" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="bold" fill="#f0e0c0" opacity=".85" letter-spacing="3">CAFE</text>'
    behind.append(S(gap))
    # sidewalk and curb, with joints and weeds pushing through the cracks
    walk = '<rect x="0" y="528" width="1536" height="50" fill="#a8a49c"/><rect x="0" y="574" width="1536" height="10" fill="#c8c4bc"/><rect x="0" y="584" width="1536" height="6" fill="#5a5854" opacity=".5"/>'
    for x in range(0, 1536, 96):
        walk += f'<line x1="{x}" y1="528" x2="{x - 10}" y2="578" stroke="#7a7670" stroke-width="1.4"/>'
    walk += '<path d="M120 900 l40 -20 l30 10 l50 -30 M760 980 l30 -40 l40 -6 M1300 860 l-40 -16 l-30 20" stroke="#4a4844" stroke-width="2" fill="none" opacity=".7"/>'
    for (x, y) in [(160, 880), (240, 850), (800, 940), (1260, 846), (60, 580), (620, 582), (1110, 580)]:
        for j in range(5):
            walk += f'<path d="M{x + rnd.uniform(-6, 6):.0f} {y} q{rnd.uniform(-6, 6):.0f} -8 {rnd.uniform(-8, 8):.0f} -{rnd.uniform(10, 20):.0f}" stroke="#6a8a3a" stroke-width="1.8" fill="none"/>'
    # a crosswalk, worn
    for i in range(6):
        walk += f'<rect x="{1290 + i * 40}" y="600" width="22" height="400" fill="#e8e4d8" opacity=".35"/>'
    behind.append(S(walk))
    # storefront signs, panes, reflections, flower boxes
    fronts = ''
    for x0, name in [(30, 'BAKERY'), (330, 'HARDWARE'), (630, 'GRANGE HALL'), (1180, 'POST OFFICE')]:
        fronts += f'<text x="{x0 + 140}" y="261" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="bold" fill="#f0e4c8" letter-spacing="3">{name}</text>'
        # window mullions and a sweep of reflected sky
        fronts += f'<line x1="{x0 + 80}" y1="330" x2="{x0 + 80}" y2="480" stroke="#2a2a30" stroke-width="3"/><line x1="{x0 + 20}" y1="405" x2="{x0 + 140}" y2="405" stroke="#2a2a30" stroke-width="2"/>'
        fronts += f'<path d="M{x0 + 30} 470 L{x0 + 70} 340 L{x0 + 90} 340 L{x0 + 50} 470 Z" fill="#fff" opacity=".14"/><path d="M{x0 + 100} 470 L{x0 + 128} 360 L{x0 + 136} 360 L{x0 + 108} 470 Z" fill="#fff" opacity=".1"/>'
        # door glass and handle
        fronts += f'<rect x="{x0 + 184}" y="378" width="52" height="60" fill="#8a9aa8" opacity=".4"/><circle cx="{x0 + 232}" cy="458" r="4" fill="#c8a848"/>'
        # window box, still blooming
        fronts += f'<rect x="{x0 + 16}" y="482" width="140" height="18" fill="#6a4a2e"/>'
        for j in range(12):
            fx = x0 + 22 + j * 11 + rnd.uniform(-2, 2)
            fronts += f'<path d="M{f(fx)} 482 q{rnd.uniform(-3, 3):.1f} -8 {rnd.uniform(-3, 3):.1f} -14" stroke="#4a7a3a" stroke-width="2" fill="none"/><circle cx="{f(fx)}" cy="{f(466 + rnd.uniform(-3, 2))}" r="4" fill="{rnd.choice(["#d84a6a", "#e87a8a", "#f0e0e8", "#8a4ab8"])}"/>'
        # the shadow the awning throws
        fronts += f'<rect x="{x0}" y="330" width="280" height="22" fill="#1e1a16" opacity=".18"/>'
    # the bakery's door sign still says OPEN
    fronts += '<rect x="226" y="392" width="40" height="18" rx="2" fill="#f4ecd8" stroke="#6a4a30"/><text x="246" y="405" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#a83a2a">OPEN</text>'
    # hardware window: tools hanging in silhouette
    fronts += '<path d="M370 350 v40 M366 392 h8 M400 350 v50 M392 400 l8 8 l8 -8 M430 350 v32 M424 382 h12 v10 h-12 z" stroke="#1a1a1e" stroke-width="3" fill="none" opacity=".75"/>'
    # Grange: posters taped inside the glass
    for (x, y, c) in [(662, 342, '#e8d8a8'), (704, 352, '#d8e0e8'), (676, 410, '#f0c8a8')]:
        fronts += f'<rect x="{x}" y="{y}" width="34" height="44" fill="{c}" opacity=".85"/><line x1="{x + 5}" y1="{y + 12}" x2="{x + 28}" y2="{y + 12}" stroke="#6a5a4a" stroke-width="2"/><line x1="{x + 5}" y1="{y + 20}" x2="{x + 24}" y2="{y + 20}" stroke="#6a5a4a" stroke-width="1.4"/>'
    # Post office: a flag hanging limp, and a blue mail drop box on the walk
    fronts += '<line x1="1470" y1="200" x2="1470" y2="300" stroke="#8a8a8a" stroke-width="3"/><path d="M1470 204 q10 4 8 30 q-2 20 6 30 l-12 0 q-4 -30 -2 -60 z" fill="#8a3a3a" opacity=".9"/>'
    fronts += '<rect x="1272" y="500" width="50" height="62" rx="10" fill="#3a5a98"/><rect x="1278" y="510" width="38" height="8" fill="#2a3a68"/><rect x="1276" y="560" width="8" height="20" fill="#2a3a68"/><rect x="1310" y="560" width="8" height="20" fill="#2a3a68"/><text x="1297" y="545" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#e8ecf4">MAIL</text>'
    front.append(S(fronts))
    # life left in the middle of it: a bench, a bicycle, a dropped grocery bag, newspaper pages
    life = '<rect x="54" y="540" width="120" height="10" rx="3" fill="#6a5038"/><rect x="54" y="522" width="120" height="8" rx="3" fill="#6a5038"/><rect x="62" y="550" width="8" height="26" fill="#3a3a3a"/><rect x="158" y="550" width="8" height="26" fill="#3a3a3a"/>'
    # bicycle leaning on the hardware window
    bx, by = 380, 560
    life += f'<circle cx="{bx}" cy="{by}" r="22" fill="none" stroke="#2a2a2e" stroke-width="3"/><circle cx="{bx + 66}" cy="{by}" r="22" fill="none" stroke="#2a2a2e" stroke-width="3"/>'
    life += f'<path d="M{bx} {by} l24 -30 l34 0 l8 30 M{bx + 24} {by - 30} l10 30 l22 0 M{bx + 58} {by - 30} l-2 -10 l10 -2 M{bx + 24} {by - 30} l-4 -8 l-10 0" stroke="#3a7a8a" stroke-width="3.4" fill="none" stroke-linejoin="round"/>'
    life += f'<line x1="{bx}" y1="{by}" x2="{bx + 1}" y2="{by - 22}" stroke="#6a6a70" stroke-width="1" opacity=".6"/>'
    # a paper grocery bag on its side, oranges rolled out
    gx, gy = 560, 640
    life += f'<path d="M{gx} {gy} l50 -14 l12 30 l-50 14 z" fill="#c8a878" stroke="#8a6a48" stroke-width="1.5"/><path d="M{gx} {gy} l-8 -10 l50 -14 l8 10" fill="#b89868"/>'
    for (ox, oy) in [(gx + 70, gy + 18), (gx + 92, gy + 30), (gx + 130, gy + 26), (gx + 64, gy + 40)]:
        life += f'<circle cx="{ox}" cy="{oy}" r="8" fill="#e8882a"/><circle cx="{ox - 2}" cy="{oy - 3}" r="2.4" fill="#f8c070" opacity=".7"/>'
    life += f'<path d="M{gx + 26} {gy + 26} q14 6 24 -2" stroke="#4a7a3a" stroke-width="4" fill="none"/>'
    # newspaper pages
    for (px, py, rot) in [(300, 700, -14), (1340, 760, 22), (470, 880, 8)]:
        life += f'<g transform="rotate({rot} {px} {py})"><rect x="{px}" y="{py}" width="56" height="40" fill="#e8e4d8" opacity=".9"/>'
        for k in range(5):
            life += f'<line x1="{px + 5}" y1="{py + 8 + k * 6}" x2="{px + 50}" y2="{py + 8 + k * 6}" stroke="#8a8478" stroke-width="1.2"/>'
        life += '</g>'
    # leaves gathered against the curb
    for _ in range(26):
        life += leaf(rnd.uniform(0, 1500), rnd.uniform(578, 600), rnd.uniform(0, 360), rnd.choice(['#b8862a', '#a86a2a', '#c8a040', '#8a5a2a']), rnd.uniform(.7, 1.2))
    front.append(S(life))
    # the dark traffic light: a third lens, hoods, and dead glass
    tl = '<rect x="1438" y="358" width="74" height="30" rx="5" fill="#2a2a2a"/>'
    for i, cx in enumerate((1452, 1475, 1498)):
        tl += f'<circle cx="{cx}" cy="373" r="8" fill="{["#3a2222", "#3a3622", "#223a26"][i]}"/><path d="M{cx - 10} 366 q10 -10 20 0" stroke="#1a1a1a" stroke-width="4" fill="none"/><circle cx="{cx - 3}" cy="370" r="2" fill="#fff" opacity=".25"/>'
    front.append(S(tl))
    # the car: a door open, keys in it, a jacket on the seat, the dome light dark
    car = '<rect x="1206" y="606" width="8" height="10" fill="#c8c8c8"/><circle cx="1212" cy="622" r="3" fill="#d8b848"/>'
    car += '<path d="M988 608 l40 0 l10 30 l-50 0 z" fill="#6a3a2a" opacity=".85"/>'
    car += '<ellipse cx="1050" cy="756" rx="170" ry="10" fill="#1a1612" opacity=".3"/>'
    front.append(S(car))
    return [(lambda a: a.get('brush') == 'speckle', behind), (None, front)]

# ---------------------------------------------------------------- the garden
def garden():
    rnd = random.Random(37)
    behind, front = [], []
    # stepping stones from the gate to the shed
    st = ''
    for (x, y) in [(1060, 620), (1110, 650), (1170, 668), (1240, 640), (1300, 610), (1350, 590)]:
        st += f'<ellipse cx="{x}" cy="{y}" rx="22" ry="9" fill="#8a8478" stroke="#5a544a" stroke-opacity=".5"/><ellipse cx="{x - 4}" cy="{y - 2}" rx="12" ry="4" fill="#b0a898" opacity=".6"/>'
    behind.append(S(st))
    # straw mulch on the paths between beds
    mulch = [{"brush": "straw", "area": [330, 688, 690, 66], "n": 150, TAG: 1}, {"brush": "straw", "area": [636, 600, 60, 230], "n": 50, TAG: 1}]
    # bean and pea trellis along the fence behind the beds
    tr = ''
    for x in range(340, 1000, 60):
        tr += f'<line x1="{x}" y1="600" x2="{x + 6}" y2="440" stroke="#8a6a48" stroke-width="5"/>'
    tr += '<line x1="330" y1="450" x2="1010" y2="450" stroke="#a88a5a" stroke-width="3"/>'
    for y in (480, 520, 560):
        tr += f'<path d="M336 {y} Q670 {y + 6} 1004 {y}" stroke="#d8c8a0" stroke-width="1" fill="none" opacity=".7"/>'
    behind.append(S(tr))
    vines = ''
    for x in range(340, 1000, 30):
        h = rnd.uniform(60, 140)
        vines += f'<path d="M{x} 600 q{rnd.uniform(-14, 14):.0f} {-h / 2:.0f} {rnd.uniform(-8, 8):.0f} {-h:.0f}" stroke="#5a8a3a" stroke-width="2.2" fill="none"/>'
        for j in range(int(h / 18)):
            vines += leaf(x + rnd.uniform(-10, 10), 596 - j * 18, rnd.uniform(0, 360), rnd.choice(['#5a8a3a', '#6a9a48', '#4a7a32']), 1.1)
    behind.append(S(vines, **{"if": {"all": [{"phase": "Early Summer"}, {"before": "First Frost"}]}}))
    pods = ''
    for _ in range(40):
        x, y = rnd.uniform(340, 1000), rnd.uniform(470, 590)
        pods += f'<path d="M{f(x)} {f(y)} q2 10 0 18" stroke="#7aa84a" stroke-width="3" fill="none" stroke-linecap="round"/>'
    for _ in range(18):
        pods += f'<circle cx="{f(rnd.uniform(340, 1000))}" cy="{f(rnd.uniform(470, 580))}" r="3" fill="{rnd.choice(["#f4f0f8", "#c8a8e0"])}"/>'
    behind.append(S(pods, **{"if": {"all": [{"phase": "High Summer"}, {"before": "First Frost"}]}}))
    # bed walls: grain, corner posts, and soil furrows
    beds = ''
    for (x, y) in [(330, 600), (700, 600), (330, 760), (700, 760)]:
        beds += grain(x, y + 30, 300, 40, '#3a2414', 3, rnd, .35, vertical=False)
        beds += f'<rect x="{x - 4}" y="{y - 6}" width="12" height="80" fill="#5a3d28"/><rect x="{x + 292}" y="{y - 6}" width="12" height="80" fill="#5a3d28"/>'
        for k in range(4):
            beds += f'<path d="M{x + 14} {y + 12 + k * 5} Q{x + 150} {y + 9 + k * 5} {x + 286} {y + 12 + k * 5}" stroke="#1e140c" stroke-width="1.2" fill="none" opacity=".35"/>'
    front.append(S(beds))
    # seedling rows in the top beds, spring and early summer, before anything else is planted
    rows = ''
    for (x, y) in [(330, 600), (700, 600)]:
        for k in range(3):
            for j in range(14):
                sx, sy = x + 20 + j * 19 + rnd.uniform(-2, 2), y + 14 + k * 7
                rows += f'<path d="M{f(sx)} {f(sy)} q-4 -6 -7 -5 M{f(sx)} {f(sy)} q4 -6 7 -5" stroke="#7ab84a" stroke-width="2" fill="none"/>'
    front.append(S(rows, **{"if": {"all": [{"before": "High Summer"}, {"notFlag": "tomatoesPlanted"}]}}))
    # leafy chard and lettuce in the lower-left bed through summer
    greens = ''
    for j in range(9):
        cx = 350 + j * 32
        for a in (-40, -15, 15, 40):
            greens += f'<path d="M{cx} 768 q{a / 3:.0f} -20 {a / 2:.0f} -30 q-{a / 6:.0f} 8 -{a / 2:.0f} 30 z" fill="{rnd.choice(["#4a8a3a", "#5a9a48", "#3a7a2a"])}"/>'
        greens += f'<line x1="{cx}" y1="768" x2="{cx}" y2="748" stroke="{rnd.choice(["#d84a4a", "#e8c040", "#f0f0e0"])}" stroke-width="2.4"/>'
    front.append(S(greens, **{"if": {"all": [{"phase": "Early Summer"}, {"before": "First Frost"}, {"notFlag": "garlicPlanted"}]}}))
    # hail: white pellets and shredded leaves for a few weeks after the storm
    hail = ''
    for _ in range(160):
        hail += f'<circle cx="{f(rnd.uniform(300, 1440))}" cy="{f(rnd.uniform(560, 1000))}" r="{f(rnd.uniform(2, 4.5))}" fill="#f4f8fc" opacity=".85"/>'
    for _ in range(40):
        x, y = rnd.uniform(320, 1420), rnd.uniform(600, 990)
        hail += f'<path d="M{f(x)} {f(y)} l6 -3 l-2 7 l7 -2" stroke="#4a7a32" stroke-width="2" fill="none"/>'
    front.append(S(hail, **{"if": {"all": [{"flag": "hailDone"}, {"before": "Late Summer"}]}}))
    # the potting shed: shingles, a window with pots, a horseshoe, a gutter to the barrel
    shed = ''
    for i in range(5):
        y = 236 + i * 14
        shed += f'<path d="M{1180 - i * 5} {y + 10} L{1480 + i * 5} {y + 10}" stroke="#3a2e26" stroke-width="1.6" opacity=".5"/>'
        for x in range(1180 - i * 5 + (i % 2) * 12, 1480 + i * 5, 24):
            shed += f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y + 10}" stroke="#3a2e26" stroke-width="1" opacity=".4"/>'
    shed += '<rect x="1350" y="440" width="80" height="60" fill="#2a3038"/><rect x="1350" y="440" width="80" height="60" fill="#c8d4e0" opacity=".2"/><line x1="1390" y1="440" x2="1390" y2="500" stroke="#6a4a30" stroke-width="3"/><line x1="1350" y1="470" x2="1430" y2="470" stroke="#6a4a30" stroke-width="3"/><rect x="1344" y="500" width="92" height="8" fill="#6a4a30"/>'
    shed += '<path d="M1360 500 l4 -14 h12 l4 14 z M1396 500 l3 -10 h10 l3 10 z" fill="#b4683a"/><path d="M1370 486 q-6 -12 0 -18 M1370 486 q6 -12 2 -20" stroke="#5a8a3a" stroke-width="2" fill="none"/>'
    shed += '<path d="M1243 326 a12 12 0 1 1 24 0" stroke="#7a7470" stroke-width="5" fill="none"/>'
    shed += '<path d="M1170 304 L1170 304 L1124 304 L1124 470" stroke="#7a7470" stroke-width="7" fill="none" stroke-linejoin="round"/><rect x="1116" y="296" width="60" height="10" rx="3" fill="#8a8480"/>'
    shed += grain(1200, 360, 110, 200, '#1e140c', 5, rnd, .4)
    front.append(S(shed))
    # tools leaning by the shed, a watering can by the table
    front.append({"brush": "tools", "x": 1488, "y": 640, "s": 0.95, TAG: 1})
    can = '<path d="M1360 820 h48 l6 -40 h-60 z" fill="#7a8a8a" stroke="#4a5454" stroke-width="2"/><path d="M1414 790 l34 -22 l4 6 l-32 22" fill="#7a8a8a" stroke="#4a5454" stroke-width="2"/><path d="M1352 790 q-14 -26 22 -30 q30 0 34 20" stroke="#4a5454" stroke-width="4" fill="none"/><ellipse cx="1384" cy="822" rx="34" ry="6" fill="#1e140c" opacity=".2"/>'
    front.append(S(can))
    # a bumblebee on the squash flowers, a ladybug on the cabbage, a cabbage white
    bugs = '<g><ellipse cx="1150" cy="896" rx="7" ry="5" fill="#2a2018"/><path d="M1145 892 h10 M1145 898 h10" stroke="#e8c030" stroke-width="2.4"/><ellipse cx="1148" cy="889" rx="5" ry="3" fill="#e8f0f8" opacity=".8"/></g>'
    bugs += '<circle cx="1180" cy="905" r="7" fill="#f0b830"/><circle cx="1180" cy="905" r="2.6" fill="#a86a20"/>'
    bugs += '<g><circle cx="900" cy="905" r="5" fill="#c82a2a"/><line x1="900" y1="900" x2="900" y2="910" stroke="#1a1a1a"/><circle cx="898" cy="903" r="1" fill="#1a1a1a"/><circle cx="902" cy="907" r="1" fill="#1a1a1a"/></g>'
    front.append(S(bugs, **{"if": {"all": [{"phase": "Early Summer"}, {"before": "Early Fall"}]}}))
    # sunflowers along the fence, late summer into fall
    front.append({"brush": "sunflowers", "x": 1020, "y": 500, "n": 3, TAG: 1, "if": {"phase": "High Summer"}})
    # frost on the bed edges in the first frost
    fr = ''
    for (x, y) in [(330, 600), (700, 600), (330, 760), (700, 760), (60, 860), (1080, 880)]:
        fr += f'<path d="M{x} {y} h300" stroke="#f4f8fc" stroke-width="4" opacity=".7"/>'
    front.append(S(fr, **{"if": {"phaseIs": "First Frost"}}))
    return [(lambda a: a.get('brush') == 'flowers', behind), (lambda a: a.get('brush') == 'path', mulch), (None, front)]

# ---------------------------------------------------------------- the compost yard
def compost():
    rnd = random.Random(53)
    behind, front = [], []
    # a sign over the bays, carved: the note at the gate said start here
    sign = '<rect x="560" y="366" width="250" height="40" rx="4" fill="#8a6a48" stroke="#4a3020" stroke-width="2"/>'
    sign += grain(560, 366, 250, 40, '#4a3020', 3, rnd, .35, vertical=False)
    sign += '<text x="685" y="393" text-anchor="middle" font-family="Georgia, serif" font-size="17" font-weight="bold" fill="#f0e2c0" letter-spacing="2">FEED THE LAND FIRST</text>'
    sign += '<line x1="580" y1="406" x2="580" y2="424" stroke="#4a3020" stroke-width="5"/><line x1="790" y1="406" x2="790" y2="424" stroke="#4a3020" stroke-width="5"/>'
    behind.append(S(sign))
    # trodden earth between the bays and the bench
    behind.append(S('<path d="M200 760 Q700 730 1240 770 L1240 820 Q700 790 200 820 Z" fill="#8a6a44" opacity=".45"/>'))
    # the bays: plank grain, nail heads, painted numbers, and the gaps where the pile shows through
    bays = ''
    for bx, label in [(240, '1 BUILD'), (560, '2 HOT'), (880, '3 AGE')]:
        for row in range(6):
            y = 440 + row * 46
            bays += grain(bx, y, 250, 22, '#3a2414', 2, rnd, .35, vertical=False)
            bays += f'<circle cx="{bx + 8}" cy="{y + 11}" r="2" fill="#2a2420"/><circle cx="{bx + 242}" cy="{y + 11}" r="2" fill="#2a2420"/>'
        bays += f'<text x="{bx + 125}" y="457" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#f0e6d0" opacity=".8" letter-spacing="2">{label}</text>'
        for px in (bx - 10, bx + 240):
            bays += grain(px, 420, 20, 320, '#2a1a10', 3, rnd, .4)
            bays += f'<rect x="{px - 2}" y="414" width="24" height="8" rx="3" fill="#4a3020"/>'
    front.append(S(bays))
    # the build bay's layers: straw, greens, leaves, in stripes
    def layers(cx, cy, rx, n):
        out = ''
        for i in range(n):
            y = cy + 14 - i * 12
            c = ['#c8a850', '#5a8a3a', '#a86a2a', '#d8b860', '#4a7a32'][i % 5]
            out += f'<path d="M{cx - rx + i * 6} {y} Q{cx} {y - 10} {cx + rx - i * 6} {y}" stroke="{c}" stroke-width="5" fill="none" opacity=".85"/>'
        return out
    front.append(S(layers(365, 690, 96, 3), **{"if": {"count": ["layers", ">=", 2]}}))
    front.append(S(layers(365, 650, 86, 5), **{"if": {"count": ["layers", ">=", 3]}}))
    # the hot bay: a domed pile, dark and wet, steaming; a long thermometer stuck in it
    hot = '<defs><radialGradient id="d3cHot"><stop offset="0" stop-color="#6a4a28"/><stop offset="1" stop-color="#3a2414"/></radialGradient></defs>'
    hot += '<ellipse cx="685" cy="652" rx="112" ry="78" fill="url(#d3cHot)"/>'
    for _ in range(40):
        hot += f'<circle cx="{f(rnd.uniform(600, 770))}" cy="{f(rnd.uniform(600, 700))}" r="{f(rnd.uniform(1.2, 3))}" fill="{rnd.choice(["#c8a850", "#2a1a0e", "#8a6a3a", "#5a8a3a"])}" opacity=".8"/>'
    hot += '<line x1="720" y1="600" x2="742" y2="540" stroke="#9a9a9a" stroke-width="3"/><circle cx="745" cy="532" r="12" fill="#e8e4d8" stroke="#6a6a6a" stroke-width="2"/><line x1="745" y1="532" x2="751" y2="525" stroke="#a83a2a" stroke-width="2"/>'
    front.append(S(hot, **{"if": {"flag": "hotPile"}}))
    steam = ''
    for i in range(9):
        x = 610 + i * 18 + rnd.uniform(-6, 6)
        steam += f'<ellipse cx="{f(x)}" cy="{f(560 - (i % 3) * 30)}" rx="{f(18 + (i % 3) * 6)}" ry="{f(12 + (i % 3) * 4)}" fill="#f4f4f0" opacity="{0.22 - (i % 3) * 0.05:.2f}"/>'
    steam += '<path d="M640 590 q-16 -30 6 -56 q20 -24 0 -50 M690 584 q16 -34 -6 -62 q-18 -24 4 -48 M738 592 q-14 -26 8 -50" stroke="#f8f8f4" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>'
    front.append(S(steam, **{"if": {"all": [{"flag": "hotPile"}, {"notFlag": "hotDone"}]}}))
    # the aging bay: dark, crumbly, threaded with white fungus
    age = ''
    for _ in range(50):
        age += f'<circle cx="{f(rnd.uniform(930, 1080))}" cy="{f(rnd.uniform(590, 640))}" r="{f(rnd.uniform(1.5, 3.5))}" fill="{rnd.choice(["#2a1a0e", "#4a3424", "#5a4030"])}"/>'
    for _ in range(14):
        x, y = rnd.uniform(940, 1070), rnd.uniform(595, 635)
        age += f'<path d="M{f(x)} {f(y)} q{f(rnd.uniform(-10, 10))} {f(rnd.uniform(-6, 6))} {f(rnd.uniform(-18, 18))} {f(rnd.uniform(-4, 4))}" stroke="#f0ece0" stroke-width="1" fill="none" opacity=".75"/>'
    front.append(S(age, **{"if": {"flag": "aging"}}))
    # the finished heap: crumbly black earth, worms, a volunteer squash, a robin hunting
    heap = ''
    for _ in range(90):
        heap += f'<circle cx="{f(rnd.uniform(1150, 1450))}" cy="{f(rnd.uniform(650, 770))}" r="{f(rnd.uniform(1.5, 4))}" fill="{rnd.choice(["#2a1a0e", "#4a3424", "#1e140a", "#5a4030"])}"/>'
    for (x, y) in [(1180, 760), (1240, 774), (1420, 750)]:
        heap += f'<path d="M{x} {y} q8 -8 16 0 t16 0" stroke="#d88a8a" stroke-width="4" fill="none" stroke-linecap="round"/>'
    heap += '<path d="M1330 640 v-16 M1330 628 q-16 -10 -20 -2 q8 10 20 2 M1330 628 q16 -12 22 -4 q-8 10 -22 4" stroke="#4a8a3a" stroke-width="3" fill="#5a9a48"/>'
    # the robin
    heap += '<g transform="translate(1380 646)"><ellipse cx="0" cy="0" rx="16" ry="11" fill="#5a4a40"/><ellipse cx="4" cy="4" rx="11" ry="7" fill="#d86a3a"/><circle cx="14" cy="-8" r="7" fill="#3a3028"/><path d="M20 -8 l8 2 l-8 2 z" fill="#e8b030"/><circle cx="16" cy="-10" r="1.4" fill="#fff"/><path d="M-14 -2 l-14 -4 l2 6 z" fill="#3a3028"/><path d="M-2 10 v8 M4 10 v8" stroke="#8a6a4a" stroke-width="2"/><path d="M27 -6 q6 4 10 -2" stroke="#d88a8a" stroke-width="3" fill="none"/></g>'
    front.append(S(heap))
    # cottonwood leaves drifted against the fence and across the yard
    lv = ''
    for _ in range(50):
        lv += leaf(rnd.uniform(0, 300), rnd.uniform(600, 700), rnd.uniform(0, 360), rnd.choice(['#c8a040', '#b8862a', '#a86a2a', '#d8b850']), rnd.uniform(.8, 1.4))
    for _ in range(24):
        lv += leaf(rnd.uniform(0, 1536), rnd.uniform(760, 1010), rnd.uniform(0, 360), rnd.choice(['#c8a040', '#b8862a', '#a86a2a']), rnd.uniform(.6, 1.0))
    front.append(S(lv))
    # straw spilled around the bale
    front.append({"brush": "straw", "area": [1270, 880, 260, 60], "n": 80, TAG: 1})
    # kitchen scraps by the pail: eggshells and carrot tops
    sc = '<path d="M250 900 q6 -8 12 0 z M268 906 q6 -8 12 0 z" fill="#f4efe4" stroke="#c8c0b0"/><path d="M286 902 l14 -4 l-12 8 z" fill="#e88a2a"/><path d="M298 898 q4 -12 -2 -18 M298 898 q8 -10 6 -18" stroke="#5a9a3a" stroke-width="2" fill="none"/>'
    front.append(S(sc))
    # foreground grass seedheads for depth
    front.append(S(seedheads(0, 200, 1030, rnd, 26) + seedheads(1340, 1536, 1030, rnd, 20)))
    return [(lambda a: a.get('brush') == 'tree', behind), (None, front)]

# ---------------------------------------------------------------- apply
def anchor_index(art, pred):
    for i, a in enumerate(art):
        if pred(a):
            return i
    return None

PLAN = {'gate': gate, 'street': street, 'garden': garden, 'compost-yard': compost}
for fname, painter in PLAN.items():
    p = os.path.join(ROOMS, fname + '.json')
    layers = painter()
    r = json.load(open(p))  # re-read right before writing
    art = [a for a in r.get('art', []) if not a.get(TAG)]
    # insert anchored layers from the last anchor to the first, so indices stay valid
    placed = []
    for pred, shapes in layers:
        if pred is None: continue
        i = anchor_index(art, pred)
        placed.append((len(art) if i is None else i + 1, shapes))
    for i, shapes in sorted(placed, key=lambda t: -t[0]):
        art = art[:i] + shapes + art[i:]
    for pred, shapes in layers:
        if pred is None: art += shapes
    r['art'] = art
    with open(p, 'w') as fh:
        json.dump(r, fh, indent=2, ensure_ascii=False)
        fh.write('\n')
    size = sum(len(json.dumps(x)) for _, sh in layers for x in sh)
    print(f'{fname}: +{sum(len(sh) for _, sh in layers)} shapes, ~{size // 1024} KB')
