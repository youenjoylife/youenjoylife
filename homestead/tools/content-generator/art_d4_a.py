"""Second detail pass: the orchard, the archery range and the build site.

The review found big plain stretches of ground in these three. This fills them with
lived-in, seasonal detail, in depth order:
  - 'horizon' shapes go just after the distant forest (distant hogback, ponderosa),
  - 'back' shapes go just after the ground color (paths, ruts, a second row of trees),
  - everything else goes on top.
Every added shape is tagged "detail4": 1; re-running strips and re-adds them.
Only `art` is touched; other keys and other scripts' tags are preserved.
"""
import json, os, random

ROOMS = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
TAG = 'detail4'
SUMMER = ["Early Summer", "High Summer"]
FALLING = ["Late Summer", "Early Fall"]
GROWING = ["Late Spring", "Early Summer", "High Summer", "Late Summer"]


def ph(*names):
    return {"phaseIs": list(names)}


def T(shape, layer='front'):
    shape = dict(shape)
    shape[TAG] = 1
    shape['_layer'] = layer
    return shape


def raw(svg, layer='front', cond=None):
    s = {"raw": svg}
    if cond:
        s['if'] = cond
    return T(s, layer)


def place(r, adds):
    art = [a for a in r['art'] if not a.get(TAG)]
    # index just after the last full-width ground color, and just after the distant forest
    ground = max(i for i, a in enumerate(art) if a.get('noEdge') and a.get('rect') and a['rect'][2] >= 1500) + 1
    forest = next(i for i, a in enumerate(art) if a.get('brush') == 'forest') + 1
    horizon = [a for a in adds if a['_layer'] == 'horizon']
    back = [a for a in adds if a['_layer'] == 'back']
    front = [a for a in adds if a['_layer'] == 'front']
    for a in adds:
        a.pop('_layer')
    # insert back first (later index), then horizon (earlier index)
    art = art[:ground] + back + art[ground:]
    art = art[:forest] + horizon + art[forest:]
    r['art'] = art + front
    return r


def load(rid):
    return json.load(open(os.path.join(ROOMS, rid + '.json')))


def save(r):
    p = os.path.join(ROOMS, r['id'] + '.json')
    with open(p, 'w') as f:
        json.dump(r, f, indent=2, ensure_ascii=False)
        f.write('\n')


# ------------------------------------------------------------------ little drawing helpers
def bee_dots(rng, x, y, n=8, spread=60):
    o = ''
    for _ in range(n):
        bx, by = x + rng.uniform(-spread, spread), y + rng.uniform(-spread * 0.6, spread * 0.3)
        o += f'<ellipse cx="{bx:.0f}" cy="{by:.0f}" rx="3" ry="2.2" fill="#3a2a10"/><ellipse cx="{bx + 1:.0f}" cy="{by:.0f}" rx="1.6" ry="2" fill="#e8b830"/>'
    return o


def clover(rng, x, y, w, h, n=40, flowers=True):
    o = ''
    for _ in range(n):
        cx, cy = x + rng.uniform(0, w), y + rng.uniform(0, h)
        for a in (0, 2.1, 4.2):
            import math
            o += f'<circle cx="{cx + math.cos(a) * 4:.1f}" cy="{cy + math.sin(a) * 3:.1f}" r="3.6" fill="#5a8a3a" opacity=".85"/>'
        if flowers and rng.random() < 0.35:
            o += f'<circle cx="{cx:.0f}" cy="{cy - 7:.0f}" r="4" fill="{rng.choice(["#f4f0e8", "#e8c8d8"])}"/><circle cx="{cx:.0f}" cy="{cy - 8:.0f}" r="2" fill="#ffffff" opacity=".7"/>'
    return o


def apples_on_ground(rng, pts, n=10, spread=120):
    o = ''
    for (x, y) in pts:
        for _ in range(n):
            ax, ay = x + rng.uniform(-spread, spread), y + rng.uniform(-14, 22)
            c = rng.choice(['#b8402a', '#c8582a', '#a8382a', '#c89a3a'])
            o += f'<ellipse cx="{ax:.0f}" cy="{ay + 6:.0f}" rx="9" ry="3" fill="#2a1c10" opacity=".2"/><circle cx="{ax:.0f}" cy="{ay:.0f}" r="7.5" fill="{c}"/><circle cx="{ax - 2.5:.0f}" cy="{ay - 2.5:.0f}" r="2.2" fill="#fff" opacity=".35"/>'
    return o


def footprints(rng, pts, color='#6a4a30', op=0.45):
    o = ''
    for (x, y, ang) in pts:
        for side in (-1, 1):
            o += (f'<g transform="translate({x + side * 9} {y}) rotate({ang})"><ellipse cx="0" cy="0" rx="6" ry="11" fill="{color}" opacity="{op}"/>'
                  f'<ellipse cx="0" cy="-15" rx="4.5" ry="5" fill="{color}" opacity="{op}"/></g>')
            y -= 26
    return o


# ================================================================== orchard
def orchard():
    rng = random.Random(41)
    r = load('orchard')
    adds = []
    # a distant barn roof and a second row of trees beyond the fence, hazed by distance
    adds.append(raw('<g opacity=".8"><rect x="1300" y="452" width="92" height="48" fill="#9a4a3a"/><polygon points="1292,454 1346,422 1400,454" fill="#5a4a40"/>'
                    '<rect x="1336" y="470" width="20" height="30" fill="#5a2a20"/><path d="M1336 470 l20 30 M1356 470 l-20 30" stroke="#e8dcc8" stroke-width="2"/></g>', 'back'))
    for (x, y) in [(70, 372), (480, 362), (900, 368), (1230, 374)]:
        adds.append(T({"brush": "tree", "x": x, "y": y, "s": 0.42, "kind": "apple", "seed": x}, 'back'))
    adds.append(T({"rect": [0, 330, 1536, 200], "fill": "#d4dcd0", "opacity": 0.16, "r": 0, "noEdge": True}, 'back'))
    # mown paths between the trees, and the dappled shade under each crown
    adds.append(raw('<g fill="none" stroke-linecap="round"><path d="M760 1030 C740 900 720 780 700 650" stroke="#dcd6a0" stroke-width="80" opacity=".28"/>'
                    '<path d="M720 760 C560 720 420 680 310 640" stroke="#dcd6a0" stroke-width="56" opacity=".22"/>'
                    '<path d="M730 740 C880 710 1000 680 1110 650" stroke="#dcd6a0" stroke-width="56" opacity=".22"/>'
                    + ''.join(f'<path d="M{690 + i * 14} 1020 L{684 + i * 6} 660" stroke="#e8e2b0" stroke-width="3" opacity=".25"/>' for i in range(6)) + '</g>', 'back'))
    shade = ''
    for (x, y, rx) in [(320, 600, 150), (720, 600, 165), (1120, 612, 150)]:
        shade += f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="30" fill="#3a2a10" opacity=".13"/>'
        for _ in range(9):
            shade += f'<ellipse cx="{x + rng.uniform(-rx * .8, rx * .8):.0f}" cy="{y + rng.uniform(-14, 14):.0f}" rx="{rng.uniform(8, 18):.0f}" ry="4" fill="#fff6d0" opacity=".2"/>'
    adds.append(raw(shade, 'back', ph(*GROWING, "Early Fall")))
    adds.append(raw(clover(rng, 470, 690, 620, 280, 70), 'back', ph(*GROWING, "Early Fall")))
    # grass tufts in the open middle
    adds.append(T({"brush": "grass", "area": [420, 780, 700, 200], "seed": 7}))
    adds.append(T({"brush": "flowers", "area": [500, 820, 560, 120], "n": 22, "seed": 9}))
    # windfalls and drops under the trees in late summer and fall
    adds.append(raw(apples_on_ground(rng, [(300, 610), (1100, 625)], 7, 110), 'front', ph(*FALLING)))
    # a beehive on a stand, bees on summer days
    hive = ('<g><ellipse cx="1012" cy="842" rx="70" ry="10" fill="#2a1c10" opacity=".22"/>'
            '<rect x="960" y="812" width="10" height="30" fill="#6a4a30"/><rect x="1050" y="812" width="10" height="30" fill="#6a4a30"/>'
            '<rect x="950" y="804" width="120" height="12" fill="#7a5a3a"/>'
            '<rect x="960" y="752" width="100" height="52" fill="#e8dcb8" stroke="#a8946a" stroke-width="2"/><rect x="960" y="712" width="100" height="40" fill="#f0e6c8" stroke="#a8946a" stroke-width="2"/>'
            '<rect x="954" y="700" width="112" height="14" fill="#c8b890" stroke="#8a7a5a" stroke-width="2"/><rect x="996" y="796" width="28" height="6" fill="#3a2a1a"/>'
            '<path d="M962 752 h96" stroke="#a8946a" stroke-width="1.5"/></g>')
    adds.append(raw(hive))
    adds.append(raw(bee_dots(rng, 1010, 760, 10, 70), 'front', ph(*GROWING)))
    # a bird bath with a robin
    adds.append(raw('<g><ellipse cx="560" cy="958" rx="46" ry="9" fill="#2a1c10" opacity=".2"/><path d="M548 952 h24 l-4 -58 h-16 z" fill="#b8b0a0"/>'
                    '<ellipse cx="560" cy="890" rx="50" ry="13" fill="#c8c0b0"/><ellipse cx="560" cy="888" rx="40" ry="8" fill="#8ab0c8"/><ellipse cx="548" cy="886" rx="12" ry="3" fill="#fff" opacity=".5"/>'
                    '<g transform="translate(590 872)"><ellipse cx="0" cy="0" rx="11" ry="8" fill="#5a4a40"/><ellipse cx="2" cy="3" rx="7" ry="5" fill="#c8602a"/><circle cx="9" cy="-6" r="5" fill="#3a302a"/><path d="M13 -6 l5 1 l-5 1 z" fill="#e8b830"/><path d="M-10 0 l-9 -3" stroke="#3a302a" stroke-width="4" stroke-linecap="round"/></g></g>'))
    # picking baskets by the ladder, full in fall
    basket = ''
    for (x, y) in [(880, 700), (944, 716)]:
        basket += (f'<ellipse cx="{x}" cy="{y + 22}" rx="34" ry="7" fill="#2a1c10" opacity=".2"/><path d="M{x - 28} {y} h56 l-6 22 h-44 z" fill="#b8884a" stroke="#7a5a30" stroke-width="2"/>'
                   + ''.join(f'<path d="M{x - 26 + i * 9} {y} l{2} 22" stroke="#7a5a30" stroke-width="1.2" opacity=".6"/>' for i in range(7))
                   + f'<path d="M{x - 22} {y} q22 -26 44 0" stroke="#7a5a30" stroke-width="3" fill="none"/>')
    adds.append(raw(basket))
    full = ''
    for (x, y) in [(880, 700), (944, 716)]:
        for i in range(6):
            full += f'<circle cx="{x - 18 + i * 7}" cy="{y - 4 - (i % 2) * 5}" r="7" fill="{rng.choice(["#b8402a", "#c8582a", "#a8382a"])}"/>'
    adds.append(raw(full, 'front', ph(*FALLING)))
    # wild roses along the fence: blooms in summer, hips in fall
    roses, hips = '', ''
    for x0, x1 in [(0, 190), (1190, 1460)]:
        for _ in range(16):
            x, y = rng.uniform(x0, x1), rng.uniform(486, 528)
            roses += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="10" fill="#4a6a32" opacity=".8"/><circle cx="{x + 3:.0f}" cy="{y - 3:.0f}" r="5" fill="#e8a0b8"/><circle cx="{x + 3:.0f}" cy="{y - 3:.0f}" r="1.8" fill="#f0d050"/>'
            hips += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="9" fill="#6a5a32" opacity=".7"/><ellipse cx="{x + 2:.0f}" cy="{y - 2:.0f}" rx="3.2" ry="4.2" fill="#c8301a"/>'
    adds.append(raw(roses, 'front', ph(*SUMMER)))
    adds.append(raw(hips, 'front', ph("Late Summer", "Early Fall", "First Frost")))
    # a few stones and a fallen branch in the foreground
    adds.append(T({"brush": "rocks", "area": [1160, 900, 300, 60], "n": 3, "size": 14, "seed": 4}))
    adds.append(raw('<path d="M1180 980 q60 -14 130 -6 M1240 975 l24 -18 M1280 974 l18 12" stroke="#6a4a30" stroke-width="6" fill="none" stroke-linecap="round"/>'))
    save(place(r, adds))


# ================================================================== range
def range_():
    rng = random.Random(77)
    r = load('range')
    adds = []
    # the distant hogback and ponderosa on the horizon
    adds.append(raw('<g opacity=".72">' + ''.join(
        f'<polygon points="{x},{476} {x + 44},{446 - (i % 3) * 7} {x + 58},{450 - (i % 3) * 7} {x + 30},{476}" fill="{rng.choice(["#b8684a", "#c87a52", "#a85a40"])}"/>'
        f'<path d="M{x + 44} {446 - (i % 3) * 7} L{x + 16} {476}" stroke="#e8a878" stroke-width="2" opacity=".6"/>' for i, x in enumerate(range(330, 1000, 40)))
        + '</g>', 'horizon'))
    for (x, y) in [(40, 352), (980, 356), (1440, 346)]:
        adds.append(T({"brush": "pine", "x": x, "y": y, "s": 0.4, "seed": x}, 'horizon'))
    # a worn footpath from the shooting line to the target
    adds.append(T({"group": [{"brush": "path", "d": "M620 1030 C760 900 960 790 1120 700 L1160 702 C1000 800 820 910 700 1030 Z", "area": [700, 720, 420, 300], "n": 80}], "opacity": 0.55}, 'back'))
    # stones marking the shooting line
    stones = ''.join(f'<ellipse cx="{x}" cy="967" rx="16" ry="6" fill="#a8a094"/><ellipse cx="{x - 3}" cy="964" rx="9" ry="3" fill="#d0c8bc" opacity=".7"/>' for x in range(330, 1150, 82))
    adds.append(raw(stones))
    # more bales, a bench, a quiver stand
    adds.append(T({"brush": "hay", "area": [1230, 770, 150, 62], "seed": 3}))
    adds.append(T({"brush": "hay", "area": [1290, 712, 140, 60], "seed": 5}))
    adds.append(raw('<g><ellipse cx="600" cy="690" rx="90" ry="10" fill="#2a1c10" opacity=".2"/><rect x="530" y="650" width="140" height="14" rx="3" fill="#8a6a42"/>'
                    '<rect x="540" y="664" width="10" height="26" fill="#6a4a30"/><rect x="650" y="664" width="10" height="26" fill="#6a4a30"/>'
                    '<path d="M534 654 h132" stroke="#b8946a" stroke-width="2" opacity=".6"/></g>'))
    quiver = ('<g><ellipse cx="262" cy="972" rx="40" ry="7" fill="#2a1c10" opacity=".2"/><rect x="256" y="880" width="12" height="92" fill="#7a5a3a"/>'
              '<path d="M244 888 l24 -6 l6 64 l-22 6 z" fill="#8a4a2a" stroke="#5a2a18" stroke-width="2"/>'
              + ''.join(f'<line x1="{250 + i * 5}" y1="884" x2="{246 + i * 6}" y2="852" stroke="#c8a878" stroke-width="2"/><path d="M{246 + i * 6} 852 l-4 -10 l8 0 z" fill="{c}"/>'
                        for i, c in enumerate(['#d84a3a', '#f0f0e8', '#3a6ab0', '#d84a3a']))
              + '</g>')
    adds.append(raw(quiver))
    # prairie: grass, flowers, yucca, a few rocks
    adds.append(T({"brush": "grass", "area": [0, 800, 320, 200], "seed": 11}))
    adds.append(T({"brush": "grass", "area": [1180, 840, 356, 180], "seed": 12}))
    adds.append(T({"brush": "flowers", "area": [560, 600, 420, 150], "n": 26, "seed": 13}))
    adds.append(T({"brush": "flowers", "area": [1300, 880, 230, 120], "n": 14, "seed": 14}))
    adds.append(T({"brush": "yucca", "x": 880, "y": 650, "s": 0.7, "seed": 15}))
    adds.append(T({"brush": "yucca", "x": 1450, "y": 720, "s": 0.8, "seed": 16}))
    adds.append(T({"brush": "bush", "x": 40, "y": 860, "r": 50, "kind": "rabbitbrush", "seed": 17}))
    # a red-tailed hawk riding the thermals
    adds.append(raw('<g transform="translate(640 170) rotate(-8) scale(.72)"><path d="M0 0 C-30 -10 -60 -6 -86 6 C-60 0 -36 6 -10 10 Z" fill="#5a3a24"/>'
                    '<path d="M0 0 C30 -10 60 -6 86 6 C60 0 36 6 10 10 Z" fill="#5a3a24"/><ellipse cx="0" cy="4" rx="11" ry="7" fill="#e8d8c0"/>'
                    '<path d="M-6 8 l6 22 l6 -22 z" fill="#b8502a"/><circle cx="0" cy="-4" r="5" fill="#4a2a18"/>'
                    '<path d="M-80 5 l-10 4 M80 5 l10 4" stroke="#3a2010" stroke-width="3"/></g>'))
    save(place(r, adds))


# ================================================================== build site
def build():
    rng = random.Random(23)
    r = load('build')
    adds = []
    # wheel ruts to the wheelbarrow, and trodden mud around the mixing tarp
    adds.append(raw('<g fill="none" stroke="#6a5038" stroke-linecap="round" opacity=".3"><path d="M915 1030 C900 920 870 840 828 778" stroke-width="9"/>'
                    '<path d="M968 1030 C950 920 920 840 876 778" stroke-width="9"/></g>'
                    '<ellipse cx="600" cy="862" rx="330" ry="104" fill="#8a6a48" opacity=".18"/>', 'back'))
    # straw scattered everywhere cob gets mixed
    adds.append(T({"brush": "straw", "area": [180, 700, 700, 70], "n": 90, "seed": 31}))
    adds.append(T({"brush": "straw", "area": [870, 690, 420, 60], "n": 50, "seed": 32}))
    adds.append(T({"brush": "straw", "area": [330, 940, 560, 60], "n": 50, "seed": 33}))
    # muddy footprints from mixing cob with your feet
    adds.append(raw(footprints(rng, [(380, 990, 20), (900, 980, -25), (640, 780, 70), (300, 840, -60)])))
    # tarp ropes to stakes
    ropes = ''
    for (x, y, sx, sy) in [(340, 792, 300, 760), (860, 792, 905, 760), (340, 930, 296, 968), (860, 930, 910, 966)]:
        ropes += f'<path d="M{x} {y} Q{(x + sx) / 2} {(y + sy) / 2 + 6} {sx} {sy}" stroke="#d8c8a0" stroke-width="2" fill="none"/><rect x="{sx - 3}" y="{sy - 10}" width="6" height="16" fill="#7a5a3a"/>'
    adds.append(raw(ropes))
    # buckets of water and clay slip
    buckets = ''
    for (x, y, fill) in [(902, 878, '#5a7a9a'), (952, 902, '#9a5a3a')]:
        buckets += (f'<ellipse cx="{x}" cy="{y + 30}" rx="28" ry="6" fill="#2a1c10" opacity=".22"/><path d="M{x - 22} {y} h44 l-5 30 h-34 z" fill="#8a8a90" stroke="#5a5a60" stroke-width="2"/>'
                    f'<ellipse cx="{x}" cy="{y}" rx="22" ry="6" fill="{fill}"/><path d="M{x - 22} {y} q22 -26 44 0" stroke="#5a5a60" stroke-width="2" fill="none"/>')
    adds.append(raw(buckets))
    # a row of cob test bricks drying on a plank in front of the wall
    bricks = '<rect x="440" y="716" width="270" height="9" fill="#8a6a48"/>'
    for i in range(7):
        x = 446 + i * 37
        bricks += f'<rect x="{x}" y="696" width="30" height="20" rx="3" fill="{rng.choice(["#a8643a", "#b8744a", "#98583a"])}" stroke="#6a3a20" stroke-width="1.5"/>' \
                  f'<path d="M{x + 4} {700 + i % 3} l18 6" stroke="#e8d0a0" stroke-width="1.2" opacity=".6"/>'
    bricks += '<text x="575" y="738" font-family="Patrick Hand, Comic Sans MS, cursive" font-size="15" fill="#5a3a20" text-anchor="middle">TEST: 1 clay : 2 sand : straw</text>'
    adds.append(raw(bricks))
    # stacked timbers at the left edge
    timbers = '<ellipse cx="96" cy="706" rx="92" ry="9" fill="#2a1c10" opacity=".22"/>'
    for row, y in enumerate([684, 666, 648]):
        for i in range(4 - row):
            x = 18 + row * 18 + i * 36
            timbers += f'<rect x="{x}" y="{y}" width="34" height="18" rx="2" fill="{rng.choice(["#a87a4a", "#b8885a", "#9a6a40"])}" stroke="#6a4a30" stroke-width="1"/>' \
                       f'<circle cx="{x + 17}" cy="{y + 9}" r="5" fill="none" stroke="#7a5a38" stroke-width="1"/>'
    timbers += '<rect x="10" y="640" width="170" height="6" fill="#8a6a42" transform="rotate(-4 95 643)"/>'
    adds.append(raw(timbers))
    # a sawhorse with a half-cut board, a saw, a level and a tape
    saw = ('<g><ellipse cx="1080" cy="926" rx="90" ry="10" fill="#2a1c10" opacity=".22"/>'
           '<path d="M1010 920 l20 -60 l20 60 M1110 920 l20 -60 l20 60" stroke="#7a5a3a" stroke-width="8" stroke-linecap="round" fill="none"/>'
           '<rect x="1010" y="852" width="150" height="10" fill="#8a6a42"/>'
           '<rect x="990" y="838" width="180" height="16" fill="#c8a070" stroke="#8a6a42" stroke-width="1.5"/><path d="M1095 838 v16" stroke="#3a2a1a" stroke-width="2"/>'
           '<path d="M1098 846 l40 -36 l14 4 l-40 38 z" fill="#b8b8c0" stroke="#6a6a70" stroke-width="1"/><rect x="1136" y="800" width="20" height="12" rx="3" fill="#6a3a20" transform="rotate(-42 1146 806)"/>'
           '<rect x="1000" y="828" width="66" height="8" rx="2" fill="#d8b030"/><rect x="1028" y="829" width="10" height="6" rx="2" fill="#8ac8a8"/>'
           '<circle cx="1176" cy="900" r="10" fill="#e8c030" stroke="#6a5a20" stroke-width="2"/><path d="M1176 900 l18 6" stroke="#e8e0c0" stroke-width="3"/>'
           '<path d="M1140 920 q10 -4 22 0" stroke="#c8a878" stroke-width="2" fill="none"/></g>')
    adds.append(raw(saw))
    # wildflowers at the edges
    adds.append(T({"brush": "flowers", "area": [0, 570, 170, 70], "n": 14, "seed": 34}))
    adds.append(T({"brush": "flowers", "area": [1300, 580, 236, 60], "n": 14, "seed": 35}))
    adds.append(T({"brush": "flowers", "area": [1440, 820, 90, 160], "n": 10, "seed": 36}))
    adds.append(T({"brush": "grass", "area": [1180, 930, 356, 90], "seed": 37}))
    save(place(r, adds))


if __name__ == '__main__':
    orchard()
    range_()
    build()
    for rid in ['orchard', 'range', 'build']:
        r = load(rid)
        print(rid, sum(1 for a in r['art'] if a.get(TAG)), 'detail4 shapes')
