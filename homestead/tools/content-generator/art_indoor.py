"""Richer paintings for four indoor rooms: craft, calendar, icebox, apartment.

Adds detail shapes tagged {"detail2": 1}. Safe to re-run: marked shapes are stripped first.
Only the `art` arrays (and two hotspot `art` arrays) are touched; every other key is kept.
"""
import json, os, math

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
MARK = 'detail2'


def tag(shapes):
    out = []
    for s in shapes:
        s = dict(s)
        s[MARK] = 1
        out.append(s)
    return out


def strip(arr):
    return [s for s in arr if not (isinstance(s, dict) and s.get(MARK))]


def R(x, y, w, h, fill, **k):
    d = {'rect': [x, y, w, h], 'fill': fill}
    d.update(k)
    return d


def E(cx, cy, rx, ry, fill, **k):
    d = {'ellipse': [cx, cy, rx, ry], 'fill': fill}
    d.update(k)
    return d


def C(cx, cy, r, fill, **k):
    d = {'circle': [cx, cy, r], 'fill': fill}
    d.update(k)
    return d


def L(x1, y1, x2, y2, stroke, width=3, **k):
    d = {'line': [x1, y1, x2, y2], 'stroke': stroke, 'width': width}
    d.update(k)
    return d


def P(d, fill='none', **k):
    s = {'path': d, 'fill': fill}
    s.update(k)
    return s


def raw(svg):
    return {'raw': svg}


def text(x, y, t, size=18, fill='#5a4030', op=0.7, anchor='middle', family="Georgia,'Times New Roman',serif", extra=''):
    return raw(f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" fill="{fill}" opacity="{op}" text-anchor="{anchor}" {extra}>{t}</text>')


# ---------------------------------------------------------------- craft
def craft():
    s = []
    # skeins of naturally dyed yarn on pegs, left wall
    s.append(L(14, 96, 190, 96, '#5a3d28', 8))
    dyes = [('#7a4a2a', 'walnut'), ('#b0473a', 'madder'), ('#3e5a8a', 'indigo'), ('#d8a83a', 'onion skin'), ('#8a8a4a', 'nettle')]
    for i, (col, _) in enumerate(dyes):
        x = 30 + i * 34
        s.append(C(x, 96, 4, '#3a2a1a'))
        s.append(P(f'M{x-9} 100 Q{x-14} 170 {x-6} 230 Q{x} 244 {x+6} 230 Q{x+14} 170 {x+9} 100 Z', col, noEdge=True))
        for j in range(5):
            s.append(P(f'M{x-8+j*4} 104 Q{x-10+j*5} 170 {x-4+j*2} 228', stroke='#ffffff', width=1.2, opacity=0.22))
        s.append(R(x - 10, 128, 20, 6, col, r=2, opacity=0.9))
    # shelf of dye stuffs and jars above the hide frame
    s.append(R(268, 236, 300, 12, '#6a4a30', r=2))
    s.append(P('M290 248 l14 22 h6 l-10 -22 Z M540 248 l-14 22 h-6 l10 -22 Z', '#5a3d28', noEdge=True))
    jars = [(290, '#7a4a2a', 46), (330, '#b0473a', 40), (366, '#d8a83a', 52), (404, '#3e5a8a', 38), (440, '#a89a6a', 44)]
    for x, col, h in jars:
        s.append(R(x, 236 - h, 30, h, '#e4ecea', r=5, opacity=0.55))
        s.append(R(x + 3, 236 - h * 0.62, 24, h * 0.62 - 2, col, r=4, opacity=0.85, noEdge=True))
        s.append(R(x + 2, 236 - h - 6, 26, 8, '#8a6a48', r=2))
        s.append(L(x + 7, 236 - h + 6, x + 7, 230, '#ffffff', 2, opacity=0.45))
    # mortar and pestle, and a bundle of dried marigolds
    s.append(P('M486 236 q2 -26 30 -26 q28 0 30 26 Z', '#9a9088'))
    s.append(L(522, 214, 540, 182, '#b8a898', 7))
    s.append({'brush': 'herbs', 'x': 268, 'y': 72, 'w': 300, 'n': 5, 'seed': 4101})
    # hide stretched and laced in the frame (inside the frame hotspot)
    hide = 'M150 372 q40 -22 80 -8 q36 -26 76 -4 q40 -16 84 10 q10 60 0 120 q20 70 -4 136 q14 50 -20 80 q-60 18 -110 6 q-56 16 -100 -12 q-20 -60 -4 -120 q-14 -60 -2 -100 q-14 -60 0 -108 Z'
    s.append(P(hide, '#c49a68', stroke='#8a6640', width=2))
    s.append(P('M190 430 q60 -20 130 6 q30 80 -8 170 q-60 30 -120 0 q-20 -90 -2 -176 Z', '#d8b080', opacity=0.6, noEdge=True))
    for (hx, hy, fx, fy) in [(150, 372, 112, 334), (230, 364, 230, 332), (306, 360, 306, 332), (390, 370, 428, 334),
                             (392, 490, 428, 490), (388, 626, 428, 640), (368, 706, 410, 728), (258, 718, 258, 728),
                             (150, 700, 112, 728), (146, 580, 112, 580), (146, 470, 112, 470)]:
        s.append(L(hx, hy, fx, fy, '#7a5a38', 2.5))
    s.append(L(100, 750, 300, 770, '#6a6a70', 5))  # a flesher leaning at the foot
    s.append(R(84, 742, 28, 12, '#7a5a38', r=3))
    # candles: wick loops over the rod, longer pairs, drips
    for x in [1060, 1110, 1160, 1210]:
        s.append(P(f'M{x+7} 200 q8 -16 -2 -22', stroke='#4a3a2a', width=1.5))
        s.append(E(x + 7, 342, 7, 4, '#f4ecd0', noEdge=True))
        s.append(L(x + 4, 210, x + 4, 320, '#ffffff', 2, opacity=0.4))
    for x, ln in [(1268, 120), (1318, 104), (1368, 128), (1418, 86), (1462, 112)]:
        s.append(P(f'M{x+7} 200 q8 -16 -2 -22', stroke='#4a3a2a', width=1.5))
        s.append(R(x, 200, 14, ln, '#efe2b8'))
        s.append(E(x + 7, 200 + ln, 7, 4, '#efe2b8', noEdge=True))
        s.append(L(x + 4, 210, x + 4, 190 + ln, '#ffffff', 2, opacity=0.4))
    for x in [1086, 1136, 1290]:
        s.append(E(x, 356, 3, 5, '#efe2b8', noEdge=True))
    # soap: a wooden mold of cut bars on the table, a cooling crock, a knife
    s.append(R(770, 520, 120, 40, '#8a6040', r=3))
    for i in range(4):
        s.append(R(776 + i * 28, 526, 24, 28, '#eee4c8', r=3, noEdge=True))
    s.append(L(604, 556, 660, 548, '#9a9aa0', 4))
    s.append(L(580, 558, 604, 556, '#5a3d28', 6))
    # wool basket with spun yarn and a drop spindle (the wool hotspot)
    s.append(P('M886 520 q64 -14 128 0 l-10 44 q-54 10 -108 0 Z', '#b08a50', stroke='#7a5a30', width=2))
    for i in range(6):
        s.append(L(892 + i * 20, 522, 898 + i * 18, 562, '#7a5a30', 1.5, opacity=0.6))
    s.append(P('M890 534 q60 -8 124 0', stroke='#7a5a30', width=1.5, opacity=0.6))
    for cx, cy, col in [(920, 510, '#f0ead8'), (952, 504, '#d8cfb8'), (984, 512, '#7a5a40'), (940, 500, '#efe6d0')]:
        s.append(C(cx, cy, 16, col, stroke='#b8a888', width=1))
        s.append(P(f'M{cx-10} {cy-4} q10 -8 20 4 M{cx-12} {cy+4} q12 -8 22 4', stroke='#ffffff', width=1, opacity=0.4))
    s.append(L(1000, 470, 1022, 548, '#8a6a48', 3))
    s.append(E(1012, 512, 14, 4, '#7a5a38'))
    # dye vat: sheen, a stirring paddle, a skein hung over the rim, steam, the little stove's glow
    s.append({'brush': 'glow', 'x': 1240, 'y': 770, 'r': 120, 'color': '#ff8a3a', 'o': 0.35, 'id': 'craftvat'})
    s.append(R(1120, 752, 240, 18, '#2a2a2e', r=3))
    for i in range(5):
        s.append(R(1150 + i * 40, 756, 20, 8, '#f0802a', r=2, opacity=0.8, noEdge=True))
    s.append(E(1210, 632, 50, 10, '#f0c860', opacity=0.5, noEdge=True))
    s.append(L(1290, 540, 1250, 650, '#8a6040', 8))
    s.append(P('M1110 636 q-14 30 -6 66 q8 8 16 0 q-6 -30 6 -64', '#d8a83a', stroke='#a87a20', width=1.5))
    for i, x in enumerate([1180, 1236, 1300]):
        s.append(P(f'M{x} 600 q-18 -30 4 -60 q18 -24 -2 -56', stroke='#ffffff', width=7, opacity=0.18))
    # kindling stacked beside the vat
    for i, (x, y) in enumerate([(1400, 744), (1430, 744), (1460, 744), (1415, 722), (1445, 722), (1430, 700)]):
        s.append(C(x + 14, y + 10, 12, '#8a6040', stroke='#5a3d28', width=2))
        s.append(C(x + 14, y + 10, 5, '#c89a68', noEdge=True))
    # jars of colour on the sill catching the light
    for x, col in [(640, '#3e5a8a'), (676, '#b0473a'), (856, '#d8a83a')]:
        s.append(R(x, 296, 24, 30, col, r=5, opacity=0.65))
        s.append(L(x + 6, 302, x + 6, 320, '#ffffff', 2, opacity=0.5))
    # floor: shavings, a tuft of wool, shadows
    s.append({'brush': 'shadow', 'ellipse': [790, 764, 240, 12], 'o': 0.18})
    s.append({'brush': 'shadow', 'ellipse': [1250, 776, 160, 12]})
    for cx, cy in [(660, 860), (690, 880), (1020, 830), (1060, 900), (360, 880)]:
        s.append(P(f'M{cx} {cy} q8 -8 16 0 q-8 6 -16 0', '#d8b888', noEdge=True, opacity=0.8))
    s.append(E(470, 812, 18, 8, '#efe6d8', opacity=0.8, noEdge=True))
    s.append({'brush': 'cobweb', 'x': 1536, 'y': 60, 'r': 80, 'dir': -1})
    return s


# ---------------------------------------------------------------- calendar
def calendar():
    s = []
    # a narrow window on the left wall, a pine bough outside, cool light
    s.append(R(24, 150, 120, 260, '#4a3020'))
    s.append(R(36, 162, 96, 236, '#cfe0e4'))
    s.append(R(36, 162, 96, 120, '#b8d4e0', noEdge=True))
    s.append(P('M36 300 q40 -24 96 -4 L132 398 L36 398 Z', '#7a8a6a', noEdge=True))
    s.append(P('M36 350 q50 -12 96 -6 L132 398 L36 398 Z', '#6a7a58', noEdge=True))
    s.append(P('M36 196 Q80 214 132 250', stroke='#4a3a28', width=4))
    for i in range(16):
        t = i / 15
        bx, by = 36 + 96 * t, 196 + 54 * t * t + 18 * t
        s.append(L(round(bx, 1), round(by, 1), round(bx + 6, 1), round(by - 14, 1), '#3a5a38', 2.5))
        s.append(L(round(bx, 1), round(by, 1), round(bx + 8, 1), round(by + 12, 1), '#4a6a40', 2.5))
    s.append(L(84, 162, 84, 398, '#4a3020', 6))
    s.append(L(36, 280, 132, 280, '#4a3020', 6))
    s.append(R(18, 406, 132, 12, '#5a3d28', r=2))
    s.append({'brush': 'rays', 'x': 36, 'y': 410, 'w': 96, 'len': 360, 'dx': 0.35, 'o': 0.22})
    s.append({'brush': 'herbs', 'x': 14, 'y': 66, 'w': 140, 'n': 3, 'seed': 4202})
    # on the chart: faint band names, week lines, the sun's path, moon phases, painted motifs
    names = ['LATE SPRING', 'EARLY SUMMER', 'HIGH SUMMER', 'LATE SUMMER', 'EARLY FALL', 'FIRST FROST']
    for i, n in enumerate(names):
        x = 180 + i * 200
        s.append(text(x + 95, 168, n, 15, '#5a4030', 0.55, extra='letter-spacing="2"'))
        for w in range(1, 6):
            s.append(L(x + 12, 140 + w * 86, x + 178, 140 + w * 86, '#8a6a48', 1, opacity=0.18))
    # the sun's arc across the year: low, high, low
    s.append(P('M270 300 Q776 40 1280 320', stroke='#c8902a', width=3, opacity=0.45))
    for i in range(6):
        t = (i + 0.5) / 6
        x = 270 + (1280 - 270) * t
        y = (1 - t) ** 2 * 300 + 2 * (1 - t) * t * 40 + t * t * 320
        s.append(C(round(x), round(y), 9, '#e8a830', opacity=0.7))
    # moon phases along the foot
    for i in range(12):
        x = 230 + i * 96
        s.append(C(x, 640, 10, '#3a3a48', opacity=0.25))
        ph = i / 11
        off = (ph - 0.5) * 2 * 10
        s.append(C(round(x + off, 1), 640, 10, '#fbf6ea', opacity=0.75))
    # little painted motifs, faint, low in each band
    motifs = []
    # late spring: seedlings
    for dx in (40, 90, 140):
        motifs += [L(180 + dx, 590, 180 + dx, 560, '#5a8a3a', 3), E(180 + dx - 8, 560, 9, 4, '#6f9a48'), E(180 + dx + 8, 556, 9, 4, '#6f9a48')]
    # early summer: rain and peas
    for dx in (40, 80, 120, 160):
        motifs.append(L(380 + dx, 520, 380 + dx - 6, 540, '#6a8aa8', 2))
    motifs += [P('M420 590 q40 -30 100 -10', stroke='#5a8a3a', width=3), C(450, 590, 7, '#8ab05a'), C(470, 590, 7, '#8ab05a'), C(490, 588, 7, '#8ab05a')]
    # high summer: sunflower
    motifs += [L(675, 600, 675, 540, '#5a8a3a', 4), C(675, 535, 22, '#e8b830'), C(675, 535, 10, '#6a4a2a')]
    # late summer: squash and a jar
    motifs += [E(840, 585, 30, 18, '#d8902a'), L(840, 568, 846, 558, '#5a6a3a', 3), R(890, 556, 30, 40, '#e4ecea', r=5, opacity=0.8), R(893, 572, 24, 22, '#a8402a', r=3, noEdge=True)]
    # early fall: falling leaves
    for dx, dy, col in [(40, 540, '#c8702a'), (90, 570, '#d8a030'), (140, 530, '#a8402a'), (110, 600, '#c8902a')]:
        motifs.append(P(f'M{980+dx} {dy} q10 -12 20 0 q-10 12 -20 0 Z', col))
    # first frost: a snowflake
    for a in range(6):
        ang = a * math.pi / 3
        motifs.append(L(1275, 565, round(1275 + 30 * math.cos(ang)), round(565 + 30 * math.sin(ang)), '#7a8aa8', 2.5))
    s.append({'group': motifs, 'opacity': 0.55})
    # Yoshua's last note, pinned in the corner of the chart
    s.append(R(1250, 452, 110, 76, '#fbf6ea', r=2, stroke='#c8b898', width=1))
    for i in range(4):
        s.append(L(1262, 474 + i * 12, 1340 - (i % 2) * 18, 474 + i * 12, '#5a4a3a', 1.5, opacity=0.6))
    s.append(C(1305, 458, 5, '#a8281a'))
    # low bench with blank cards and the pot of pins (the cards hotspot)
    s.append({'brush': 'shadow', 'ellipse': [770, 872, 200, 14]})
    s.append(R(600, 790, 340, 18, '#7a5a40', r=3))
    s.append(R(620, 808, 14, 60, '#5a3d28'))
    s.append(R(906, 808, 14, 60, '#5a3d28'))
    for i in range(5):
        s.append(R(650 + i * 3, 772 - i * 3, 110, 18, '#fbf6ea', r=1, stroke='#d8c8a8', width=1))
    s.append(R(800, 750, 56, 40, '#8a5a3a', r=8))
    s.append(E(828, 750, 28, 7, '#5a3a22'))
    for i, (dx, col) in enumerate([(-14, '#a8281a'), (-4, '#3e5a8a'), (6, '#e8b830'), (14, '#5a8a3a'), (0, '#fbf6ea')]):
        s.append(L(828 + dx, 750, 828 + dx * 1.4, 734, '#9a9aa0', 1.5))
        s.append(C(round(828 + dx * 1.4, 1), 732, 4, col))
    s.append(R(880, 776, 36, 14, '#c8b898', r=2))
    # a braided rug, pine needles carried in on a boot
    s.append(E(770, 930, 300, 50, '#9a6a4a', opacity=0.85))
    s.append(E(770, 930, 250, 38, '#b8885a', opacity=0.85, noEdge=True))
    s.append(E(770, 930, 190, 26, '#8a5a3a', opacity=0.7, noEdge=True))
    for x, y in [(1100, 880), (1110, 892), (380, 950), (1180, 940)]:
        s.append(L(x, y, x + 14, y - 4, '#6a7a4a', 2))
    # mystery: a soft breathing glow at the chart's middle, motes in the window light
    s.append({'brush': 'glow', 'x': 776, 'y': 400, 'r': 520, 'color': '#fff2cc', 'o': 0.18, 'id': 'calglow'})
    s.append({'brush': 'motes', 'x': 40, 'y': 420, 'w': 600, 'h': 360, 'n': 24, 'seed': 4203})
    s.append({'brush': 'cobweb', 'x': 0, 'y': 60, 'r': 60})
    return s


# ---------------------------------------------------------------- icebox
def icebox():
    s = []
    dirty = {'notFlag': 'iceClean'}
    # gaskets and liner details
    for x, y, w, h in [(200, 80, 1136, 260), (200, 380, 860, 580), (1100, 380, 236, 580)]:
        s.append(R(x - 6, y - 6, w + 12, h + 12, 'none', stroke='#b8bcb4', width=4, opacity=0.6, r=18))
    # freezer: vents, a dry ice-cube tray, the popsicle puddle, water stains
    for i in range(10):
        s.append(R(240 + i * 22, 100, 10, 40, '#c8d0cc', r=3, noEdge=True))
    s.append(R(270, 270, 190, 44, '#e8f0f4', r=6, stroke='#b8c4cc', width=2))
    for i in range(1, 8):
        s.append(L(270 + i * 24, 274, 270 + i * 24, 310, '#b8c4cc', 2))
    s.append(L(274, 292, 456, 292, '#b8c4cc', 2))
    s.append({'if': dirty, 'group': [
        R(560, 236, 150, 70, '#e8e0d0', r=4, stroke='#c8b8a0', width=2),
        text(635, 270, 'POPS', 18, '#a8402a', 0.7),
        P('M520 318 q40 -14 100 -6 q60 -8 120 4 q40 10 10 16 q-120 10 -230 0 q-20 -6 0 -14 Z', '#e86a8a', opacity=0.55, noEdge=True),
        P('M560 320 q60 -6 120 2', stroke='#f0c040', width=4, opacity=0.6),
        P('M600 326 q50 -4 90 2', stroke='#6aa8d8', width=4, opacity=0.6),
        E(880, 140, 40, 16, '#c8c0a0', opacity=0.35, noEdge=True),
        P('M300 330 q4 -30 -2 -60', stroke='#c8c0a0', width=3, opacity=0.4),
    ]})
    # interior: dead light housing, shelf glass edge
    s.append(R(560, 386, 120, 18, '#d8dcd4', r=6))
    s.append(E(620, 404, 18, 10, '#c8c4b0'))
    s.append(L(220, 556, 1040, 556, '#ffffff', 2, opacity=0.6))
    # leftovers: before cleaning
    s.append({'if': dirty, 'group': [
        # jar of something, takeout box, a covered bowl, half a lemon, eggs
        R(260, 470, 70, 86, '#e4ecea', r=8, opacity=0.8), R(264, 500, 62, 54, '#8a7a3a', r=6, opacity=0.8, noEdge=True), R(258, 460, 74, 14, '#c8402a', r=3),
        P('M380 556 l12 -60 h110 l12 60 Z', '#f0ece4', stroke='#c8c0b0', width=2), P('M392 496 l20 -18 h70 l20 18', stroke='#c8c0b0', width=2),
        L(440, 478, 448, 456, '#c8402a', 2),
        E(830, 530, 80, 26, '#c8d0d4'), P('M750 530 q80 -40 160 0', '#d8dce0', stroke='#a8b0b8', width=2),
        E(960, 548, 26, 10, '#d8c860'), E(960, 546, 20, 6, '#b8a840', noEdge=True),
        # lower shelf: a carton of eggs, a sad bag of greens, a bottle on its side
        R(260, 700, 200, 40, '#c8b8a0', r=4), C(290, 700, 14, '#f0e8d8'), C(330, 700, 14, '#f0e8d8'), C(370, 700, 14, '#f0e8d8'),
        P('M520 740 q-10 -50 40 -70 q70 -10 90 30 q20 40 -10 40 Z', '#7a8a4a', opacity=0.85), P('M560 690 q30 10 60 0', stroke='#5a6a3a', width=3),
        R(760, 712, 200, 28, '#5a7a4a', r=12, opacity=0.8), R(960, 718, 40, 16, '#5a7a4a', r=4, opacity=0.8),
        E(660, 744, 70, 8, '#7a6a3a', opacity=0.4, noEdge=True),
    ]})
    # cold box: straw lining
    s.append({'if': {'flag': 'iceCold'}, 'group': [{'brush': 'straw', 'area': [222, 690, 816, 50], 'n': 260, 'seed': 4301}]})
    # crisper: frosted front, ribs, handle, something that was once lettuce
    s.append({'if': dirty, 'group': [
        P('M300 900 q40 -70 120 -60 q80 10 70 70 Z', '#6a7a3a', opacity=0.45, noEdge=True),
        P('M560 900 q30 -40 90 -40 q40 0 40 40 Z', '#8a7a3a', opacity=0.4, noEdge=True),
        E(820, 910, 40, 16, '#7a6a2a', opacity=0.35, noEdge=True),
    ]})
    s.append(R(220, 760, 820, 180, '#eef4f0', r=10, opacity=0.45, noEdge=True))
    for i in range(1, 6):
        s.append(L(220 + i * 136, 772, 220 + i * 136, 930, '#ffffff', 3, opacity=0.35))
    s.append(R(560, 772, 140, 16, '#c8ccc8', r=6))
    # door shelves: the condiments like old soldiers
    shelf = {550: [('#c8281a', 22, 92, 'ketchup'), ('#e8c020', 22, 80, None), ('#efe6d0', 40, 50, None)],
             680: [('#6a8a3a', 44, 70, None), ('#a8281a', 14, 60, None), ('#3a2a1a', 18, 74, None)],
             810: [('#f0e6a0', 40, 46, None), ('#8a3a5a', 34, 56, None)],
             940: [('#e8e0c8', 120, 40, None)]}
    for y, items in shelf.items():
        x = 1124
        for col, w, h, which in items:
            g = []
            if w >= 34:  # jar
                g += [R(x, y - h, w, h, col, r=6), R(x - 2, y - h - 8, w + 4, 10, '#8a8a8a', r=3)]
            else:        # bottle
                g += [R(x, y - h, w, h, col, r=6), R(x + w / 2 - 4, y - h - 16, 8, 18, col, r=2), R(x + w / 2 - 5, y - h - 22, 10, 7, '#f4f4ee', r=2)]
            g.append(L(x + 5, y - h + 6, x + 5, y - 8, '#ffffff', 2, opacity=0.45))
            if which == 'ketchup':
                s.append({'if': {'notHas': 'ketchup'}, 'group': g})
            else:
                s.extend(g)
            x += w + 14
        s.append(R(1110, y - 30, 216, 30, '#e8ece8', r=4, opacity=0.35, noEdge=True))
    # pickle jar on the bottom shelf, half a lemon gone to fossil
    s.append(E(1290, 932, 18, 8, '#c8a840'))
    s.append(E(1290, 930, 12, 4, '#a8882a', noEdge=True))
    for cx, cy in [(1150, 916), (1180, 922), (1210, 914)]:
        s.append(E(cx, cy, 8, 14, '#6a8a3a', opacity=0.7, noEdge=True))
    # rust and age at the edges, the dark kitchen around the open fridge
    for cx, cy in [(180, 980), (1356, 960), (1340, 60), (176, 520)]:
        s.append(E(cx, cy, 10, 6, '#a8683a', opacity=0.35, noEdge=True))
    s.append(R(0, 0, 150, 1024, '#3a3a34', r=0, opacity=0.18, noEdge=True))
    s.append(R(1386, 0, 150, 1024, '#3a3a34', r=0, opacity=0.18, noEdge=True))
    return s


def icebox_drawing():
    # GRANPA + GOATS in crayon, held up by a tomato magnet
    return [
        L(1210, 150, 1210, 190, '#3a6aa8', 3), L(1210, 160, 1196, 174, '#3a6aa8', 3), L(1210, 160, 1226, 170, '#3a6aa8', 3),
        L(1210, 190, 1200, 210, '#3a6aa8', 3), L(1210, 190, 1222, 210, '#3a6aa8', 3), C(1210, 140, 9, '#f0c8a0', stroke='#3a6aa8', width=2),
        P('M1196 132 q14 -14 28 0', stroke='#e8e8e8', width=3),
        L(1266, 186, 1266, 204, '#8a6a48', 3), L(1294, 186, 1294, 204, '#8a6a48', 3), L(1302, 172, 1312, 160, '#8a6a48', 3),
        P('M1306 162 l-4 -8 M1312 160 l6 -6', stroke='#8a6a48', width=2),
        L(1232, 196, 1252, 196, '#3a8a3a', 4, opacity=0.7),
        text(1262, 84, 'GRANPA + GOATS', 12, '#c8402a', 0.85, family='Comic Sans MS,Chalkboard,sans-serif', extra='font-weight="bold" transform="rotate(-3 1262 84)"'),
        L(1194, 214, 1316, 216, '#3a8a3a', 3, opacity=0.6),
        C(1198, 70, 13, '#d8382a'), P('M1190 60 l8 6 l8 -6 l-4 8 h-8 Z', '#4a8a3a'), E(1193, 66, 4, 3, '#f8a090', noEdge=True),
    ]


# ---------------------------------------------------------------- apartment
def apartment():
    s = []
    # dawn haze over the city, a far smoke plume, birds on a wire; all the windows dark
    s.append(R(575, 115, 370, 120, '#e8c8b0', opacity=0.25, noEdge=True))
    s.append(P('M890 180 q-20 -30 6 -60 q30 -30 10 -60', stroke='#8a8a90', width=14, opacity=0.25))
    s.append(P('M575 200 Q760 230 945 196', stroke='#2a2a30', width=1.5, opacity=0.6))
    for x, y in [(640, 210), (668, 213)]:
        s.append(E(x, y - 6, 7, 5, '#2a2a30'))
        s.append(C(x + 5, y - 11, 3.5, '#2a2a30'))
    # half-drawn blinds
    for i in range(7):
        s.append(R(575, 115 + i * 11, 370, 8, '#d8d4cc', r=1, opacity=0.85))
    s.append(L(930, 192, 930, 250, '#8a8a8a', 1.5))
    # sill and a dead basil plant
    s.append(R(548, 398, 424, 14, '#c8c4c0', r=2))
    s.append(P('M880 398 l6 -34 h44 l6 34 Z', '#b8683a'))
    for dx, h in [(-12, 40), (0, 52), (10, 36), (18, 44)]:
        s.append(P(f'M{908+dx} 364 q{dx/2} -{h/2} {dx} -{h}', stroke='#7a6a3a', width=2))
        s.append(E(908 + dx * 1.5, 364 - h, 7, 4, '#8a7a3a', opacity=0.9))
    s.append(E(902, 396, 6, 2, '#8a7a3a'))
    # framed photograph of mountains above the bed: the Flatirons, somewhere you've never been
    s.append(R(270, 170, 190, 130, '#2a2a2e', r=3))
    s.append(R(282, 182, 166, 106, '#dce4e8'))
    s.append(P('M282 288 L320 220 L340 236 L372 196 L396 230 L420 208 L448 250 L448 288 Z', '#8a7a6a', noEdge=True))
    s.append(P('M282 288 q80 -30 166 -10 L448 288 Z', '#6a8a5a', noEdge=True))
    s.append(P('M282 182 h166 l-166 60 Z', '#ffffff', opacity=0.12, noEdge=True))
    # bookshelf in the corner with a trailing pothos
    s.append(R(20, 150, 170, 12, '#6a5a50'))
    s.append(R(20, 260, 170, 12, '#6a5a50'))
    for i, (w, h, col) in enumerate([(16, 70, '#8a4a3a'), (12, 64, '#3e5a7a'), (18, 76, '#6a7a5a'), (14, 58, '#a8986a'), (20, 72, '#5a4a6a'), (12, 66, '#7a3a3a')]):
        x = 28 + sum(ww for ww, _, _ in [(16, 0, 0), (12, 0, 0), (18, 0, 0), (14, 0, 0), (20, 0, 0), (12, 0, 0)][:i]) + i * 3
        s.append(R(x, 260 - h, w, h, col, r=2))
    s.append(P('M140 260 l-12 -30 l18 -16 Z', '#7a6a5a'))
    s.append(P('M150 150 l4 -34 h30 l4 34 Z', '#c8c4bc'))
    s.append(P('M168 118 q-30 60 -14 120 q10 40 -6 90', stroke='#4a6a3a', width=2.5))
    for t, (lx, ly) in enumerate([(160, 140), (150, 180), (156, 220), (150, 268), (156, 310), (148, 344)]):
        s.append(P(f'M{lx} {ly} q-12 -4 -14 8 q10 4 14 -8 Z', '#5a8a4a' if t % 2 else '#6a9a5a'))
    # stopped wall clock and a paper calendar with days crossed off
    s.append(C(1010, 190, 34, '#e8e4e0', stroke='#4a4448', width=4))
    s.append(L(1010, 190, 1010, 166, '#2a2a2e', 3))
    s.append(L(1010, 190, 1026, 198, '#2a2a2e', 4))
    s.append(C(1010, 190, 3, '#a8281a'))
    s.append(R(1100, 190, 150, 190, '#f4f0e8', r=2))
    s.append(R(1100, 190, 150, 70, '#8aa0b8', r=2, noEdge=True))
    s.append(P('M1100 260 L1140 226 L1170 240 L1200 214 L1250 250 L1250 260 Z', '#6a7a8a', noEdge=True))
    for row in range(4):
        for col in range(7):
            x, y = 1108 + col * 20, 272 + row * 24
            s.append(R(x, y, 16, 18, 'none', stroke='#c8c0b0', width=1, r=0))
            if row * 7 + col < 17:
                s.append(L(x + 2, y + 2, x + 14, y + 16, '#a8281a', 1.5, opacity=0.7))
    s.append(C(1175, 184, 4, '#4a4448'))
    # bare bulb on a cord, dark
    s.append(L(380, 60, 380, 108, '#2a2a2e', 2))
    s.append(R(372, 104, 16, 12, '#5a5a5e', r=2))
    s.append(E(380, 126, 12, 15, '#d8d4c8', opacity=0.9))
    # microwave on the fridge, its clock dark
    s.append(R(1076, 428, 168, 72, '#d8d8d4', r=6))
    s.append(R(1088, 440, 110, 50, '#3a3a40', r=3))
    s.append(R(1206, 444, 28, 14, '#1a1a20', r=2))
    for i in range(3):
        s.append(R(1210, 466 + i * 8, 20, 4, '#a8a8a4', r=1))
    # fridge magnets and the bill under them
    s.append(C(1134, 528, 6, '#c8402a'))
    s.append(C(1200, 680, 6, '#3e6aa8'))
    # table: cold coffee, a stack of mail, a charger cable going nowhere
    s.append(R(780, 548, 26, 32, '#e8e4dc', r=4))
    s.append(P('M806 556 q12 0 12 10 q0 10 -12 10', stroke='#e8e4dc', width=4))
    s.append(E(793, 550, 11, 3, '#4a3020', noEdge=True))
    for i in range(3):
        s.append(R(684 + i * 3, 566 - i * 5, 24, 14, '#f4f0e8' if i % 2 else '#e8dcc8', r=1, opacity=0.95))
    s.append(P('M640 572 q20 30 -6 60 q-26 40 10 90', stroke='#2a2a2e', width=2.5))
    # bed: rumpled blanket, a second pillow, yesterday's clothes on the floor
    s.append(P('M200 560 q60 -16 110 6 q60 18 120 -4 q40 -10 70 4', stroke='#5a6a8a', width=4, opacity=0.7))
    s.append(P('M240 620 q50 -10 100 10 q50 16 120 -8', stroke='#5a6a8a', width=3, opacity=0.5))
    s.append(P('M380 540 q50 40 40 120 q-6 30 30 40 L500 700 L500 540 Z', '#7a88a8', opacity=0.8, noEdge=True))
    s.append(R(96, 512, 90, 36, '#d8d4d0', r=16, opacity=0.9))
    s.append(P('M80 720 q30 -16 70 -6 q30 8 50 -4 q20 14 -10 26 q-60 14 -110 -16 Z', '#8a4a3a', opacity=0.85))
    s.append(P('M300 760 q30 -12 70 -2 q10 14 -20 18 q-40 4 -50 -16 Z', '#3a4a6a', opacity=0.85))
    # rug, shoes and a backpack by the door, nobody's packed it yet
    s.append(E(760, 880, 300, 56, '#5a6478', opacity=0.6))
    s.append(E(760, 880, 270, 46, 'none', stroke='#a89a90', width=4, opacity=0.6))
    s.append(P('M1186 760 q-6 -60 20 -96 q30 -24 56 0 q26 36 20 96 Z', '#4a5a6a'))
    s.append(R(1206, 700, 50, 34, '#3a4a5a', r=8))
    s.append(P('M1214 666 q20 -16 40 0', stroke='#2a3a4a', width=5))
    s.append(P('M1300 780 q4 -16 30 -14 q24 2 30 14 Z', '#2a2a2e'))
    s.append(P('M1336 792 q4 -16 30 -14 q24 2 30 14 Z', '#2a2a2e'))
    # door: casing, peephole, deadbolt and chain
    s.append(R(1310, 292, 160, 10, '#4a3a32', r=1))
    s.append(R(1310, 292, 10, 470, '#4a3a32', r=1))
    s.append(R(1460, 292, 10, 470, '#4a3a32', r=1))
    s.append(C(1390, 420, 5, '#2a2a2e', stroke='#c8a040', width=2))
    s.append(R(1430, 500, 16, 16, '#c8a040', r=3))
    s.append(P('M1360 470 q20 24 64 30', stroke='#a8a8a8', width=2.5))
    s.append(R(1352, 464, 14, 8, '#a8a8a8', r=2))
    s.append(R(1340, 640, 100, 10, '#3a2a22', r=2, opacity=0.6))
    # power strip with dead lights under the table
    s.append(R(640, 744, 90, 14, '#e8e4e0', r=3))
    s.append(C(650, 751, 2.5, '#7a2a2a'))
    # quiet morning shadows
    s.append({'brush': 'shadow', 'ellipse': [710, 762, 170, 10], 'o': 0.18})
    s.append({'brush': 'shadow', 'ellipse': [1160, 764, 120, 10], 'o': 0.2})
    s.append({'brush': 'cobweb', 'x': 0, 'y': 60, 'r': 50})
    return s


PLAN = {'craft': craft, 'calendar': calendar, 'icebox': icebox, 'apartment': apartment}
HOTSPOT_ART = {('icebox', 'doordrawing'): icebox_drawing}


def main():
    for rid, fn in PLAN.items():
        path = os.path.join(ROOT, rid + '.json')
        with open(path, encoding='utf-8') as f:
            room = json.load(f)
        room['art'] = strip(room['art']) + tag(fn())
        for h in room.get('hotspots', []):
            key = (rid, h.get('id'))
            if 'art' in h:
                h['art'] = strip(h['art'])
            if key in HOTSPOT_ART:
                h['art'] = h.get('art', []) + tag(HOTSPOT_ART[key]())
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(room, f, indent=2, ensure_ascii=False)
            f.write('\n')
        print(rid, 'art', len(room['art']))


if __name__ == '__main__':
    main()
