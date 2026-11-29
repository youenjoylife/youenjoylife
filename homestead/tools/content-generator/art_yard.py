#!/usr/bin/env python3
"""Richer paintings for the work yards: fire circle, butchery, building site, archery range.

Safe to re-run: every shape this script adds carries "detail2": 1 and is stripped first.
Each room file is read fresh right before writing, and only its "art" array changes, so
other keys (hints, hotspots) added by other scripts are kept.
"""
import json, os, math

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
MARK = 'detail2'


def raw(svg, **kw):
    s = {'raw': svg, MARK: 1}
    s.update(kw)
    return s


def m(shape):
    shape = dict(shape)
    shape[MARK] = 1
    return shape


def find(art, pred):
    for i, a in enumerate(art):
        if pred(a):
            return i
    raise SystemExit('anchor not found')


def apply(room, under, over, drop=None):
    """under: list of (predicate, [shapes]) inserted before the first shape that matches."""
    path = os.path.join(ROOT, room + '.json')
    with open(path) as f:
        r = json.load(f)
    art = [a for a in r['art'] if not a.get(MARK)]
    if drop:
        art = [a for a in art if not drop(a)]
    for pred, shapes in under:
        i = find(art, pred)
        art[i:i] = [m(s) if MARK not in s else s for s in shapes]
    art += [m(s) if MARK not in s else s for s in over]
    r['art'] = art
    with open(path, 'w') as f:
        json.dump(r, f, indent=2, ensure_ascii=False)
        f.write('\n')
    print(room, 'art', len(art))


f1 = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')


def log_end(cx, cy, rx, ry, bark='#5a3a22', wood='#c8a070'):
    o = f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{bark}"/>'
    o += f'<ellipse cx="{cx}" cy="{cy}" rx="{f1(rx*0.78)}" ry="{f1(ry*0.82)}" fill="{wood}"/>'
    for k in (0.55, 0.32):
        o += f'<ellipse cx="{cx}" cy="{cy}" rx="{f1(rx*k)}" ry="{f1(ry*k)}" fill="none" stroke="#8a6a44" stroke-width="1.2" opacity=".7"/>'
    o += f'<line x1="{cx}" y1="{cy}" x2="{f1(cx+rx*0.6)}" y2="{f1(cy-ry*0.3)}" stroke="#7a5434" stroke-width="1" opacity=".6"/>'
    return o


def split_wood(cx, cy, s, seed):
    """A split log end: a wedge with bark on the round side."""
    a = (seed * 1.7) % (2 * math.pi)
    pts = []
    for k in range(7):
        t = a + k / 6 * 2.2
        pts.append((cx + math.cos(t) * s, cy + math.sin(t) * s * 0.9))
    pts.append((cx, cy))
    p = ' '.join(f'{f1(x)},{f1(y)}' for x, y in pts)
    arc = ' '.join(f'{f1(x)},{f1(y)}' for x, y in pts[:-1])
    return (f'<polygon points="{p}" fill="#d0aa76" stroke="#7a5434" stroke-width="1"/>'
            f'<polyline points="{arc}" fill="none" stroke="#5a3a22" stroke-width="3.5" stroke-linejoin="round"/>')


# ---------------------------------------------------------------- fire circle
def fire():
    # far Flatirons, tucked behind the forest band
    flat = {'group': [{'brush': 'flatirons', 'x': 900, 'y': 372, 's': 0.6}], 'opacity': 0.8}
    bushes = [{'brush': 'bush', 'x': 640, 'y': 560, 'r': 38, 'seed': 41},
              {'brush': 'bush', 'x': 930, 'y': 556, 'r': 44, 'seed': 43},
              {'brush': 'bush', 'x': 40, 'y': 610, 'r': 50, 'seed': 47, 'kind': 'sage'}]
    trodden = [{'ellipse': [768, 735, 340, 112], 'fill': '#9a8458', 'opacity': 0.32, 'noEdge': True},
               {'brush': 'speckle', 'area': [470, 650, 600, 170], 'n': 160, 'colors': ['#8a7448', '#b8a070', '#6a5a3a'], 'size': 2, 'seed': 77}]
    # oilcloth peeking out under the plough board
    oil = [{'poly': '292,628 512,622 520,648 296,652', 'fill': '#4a5a3a', 'opacity': 0.9},
           {'path': 'M300 640 q40 6 80 0 t80 2 t60 -2', 'stroke': '#2a3420', 'width': 1.5, 'fill': 'none', 'opacity': 0.6}]
    # charred sticks in the ashes
    char = raw(
        '<g stroke-linecap="round">'
        '<line x1="700" y1="716" x2="806" y2="724" stroke="#1a1412" stroke-width="9"/>'
        '<line x1="726" y1="733" x2="826" y2="706" stroke="#221a16" stroke-width="8"/>'
        '<line x1="748" y1="702" x2="790" y2="738" stroke="#2a201a" stroke-width="7"/>'
        '<line x1="702" y1="714" x2="740" y2="717" stroke="#5a5450" stroke-width="2" opacity=".6"/>'
        '<line x1="790" y1="711" x2="822" y2="704" stroke="#8a8480" stroke-width="2" opacity=".5"/>'
        '</g>')

    plough = raw(
        # groove down the board, with the hot dust at its end
        '<path d="M312 619 L486 616" stroke="#7a5434" stroke-width="5" stroke-linecap="round"/>'
        '<path d="M312 618 L486 615" stroke="#5a3a22" stroke-width="2" stroke-linecap="round"/>'
        '<ellipse cx="490" cy="619" rx="9" ry="5" fill="#3a2418"/>'
        + ''.join(f'<path d="M{306+i*24} {606+(i%2)*22} q30 3 60 0" stroke="#a88050" stroke-width="1.2" fill="none" opacity=".6"/>' for i in range(7))
        # the hard stick gets a highlight and a scorched tip
        + '<line x1="322" y1="588" x2="478" y2="578" stroke="#c89a68" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>'
        '<circle cx="480" cy="580" r="6" fill="#3a2418"/>'
        # the flat rock that kept it, tipped back on its edge
        '<ellipse cx="548" cy="650" rx="48" ry="9" fill="#2a1c10" opacity=".22"/>'
        '<polygon points="506,646 520,602 568,592 592,618 584,648" fill="#8a8478"/>'
        '<polygon points="520,602 568,592 592,618 552,616" fill="#a8a296"/>'
        '<path d="M526 612 q18 -6 40 -4" stroke="#fff" stroke-width="2" fill="none" opacity=".3"/>'
        '<circle cx="540" cy="630" r="4" fill="#c8c060" opacity=".55"/><circle cx="574" cy="632" r="3" fill="#8a9a6a" opacity=".6"/>')

    pot = raw(
        '<ellipse cx="1162" cy="690" rx="70" ry="12" fill="#2a1c10" opacity=".25"/>'
        '<path d="M1098 640 C1096 600 1226 600 1224 640 C1222 690 1194 694 1161 694 C1128 694 1100 690 1098 640 Z" fill="#b4683a"/>'
        '<path d="M1186 612 C1222 626 1222 672 1196 690 C1214 664 1212 632 1186 612 Z" fill="#7a3a1a" opacity=".45"/>'
        '<ellipse cx="1132" cy="636" rx="14" ry="22" fill="#f0b080" opacity=".35"/>'
        '<path d="M1104 652 q57 14 114 0" stroke="#8a4424" stroke-width="3" fill="none" opacity=".6"/>'
        '<path d="M1106 662 q55 12 110 0" stroke="#e8a070" stroke-width="1.5" fill="none" opacity=".5"/>'
        '<ellipse cx="1161" cy="608" rx="48" ry="12" fill="#9a5430"/>'
        '<ellipse cx="1161" cy="608" rx="40" ry="8" fill="#3a2a22"/>'
        '<ellipse cx="1158" cy="608" rx="30" ry="5" fill="#8a8480"/>'
        '<path d="M1114 608 C1110 552 1212 552 1208 608" stroke="#4a4a50" stroke-width="3" fill="none"/>'
        '<path d="M1116 604 C1114 560 1206 560 1204 604" stroke="#9a9aa0" stroke-width="1" fill="none" opacity=".5"/>'
        '<circle cx="1114" cy="610" r="4" fill="#4a4a50"/><circle cx="1208" cy="610" r="4" fill="#4a4a50"/>')

    stone = raw(
        '<ellipse cx="462" cy="738" rx="80" ry="12" fill="#2a1c10" opacity=".25"/>'
        '<path d="M392 726 C396 704 432 694 470 696 C510 698 536 708 532 726 C528 742 490 748 456 746 C420 746 390 740 392 726 Z" fill="#8a8478"/>'
        '<path d="M398 720 C406 704 440 698 470 700 C504 702 526 710 526 720 C500 728 430 730 398 720 Z" fill="#a8a296"/>'
        '<g stroke="#5a5650" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85">'
        '<path d="M418 712 h10 M432 712 h6 M442 712 h12 M458 712 h8 M470 712 h14 M488 712 h8 M500 712 h10"/>'
        '<path d="M424 720 h14 M442 720 h8 M454 720 h16 M474 720 h6 M484 720 h14"/>'
        '<path d="M470 730 m-8 0 a8 5 0 1 0 8 -5 a5 3 0 1 0 -5 3"/></g>')

    def bench(x0, x1):
        o = f'<path d="M{x0+10} 764 L{x1-10} 764" stroke="#4a2e1a" stroke-width="5" opacity=".55"/>'
        o += ''.join(f'<path d="M{x0+20+i*30} 790 q8 -4 16 0" stroke="#4a2e1a" stroke-width="2" fill="none" opacity=".4"/>' for i in range((x1-x0-40)//30))
        o += log_end(x0 + 4, 785, 14, 26) + log_end(x1 - 4, 785, 14, 26)
        return o
    benches = raw(bench(380, 580) + bench(960, 1160))

    # woodpile: split rounds stacked in three rows against two stakes
    wp = '<ellipse cx="170" cy="738" rx="110" ry="12" fill="#2a1c10" opacity=".25"/>'
    wp += '<line x1="70" y1="740" x2="66" y2="636" stroke="#5a3a22" stroke-width="7" stroke-linecap="round"/>'
    wp += '<line x1="270" y1="740" x2="274" y2="636" stroke="#5a3a22" stroke-width="7" stroke-linecap="round"/>'
    wp += '<rect x="74" y="640" width="194" height="98" fill="#3a2a1c"/>'
    k = 0
    for row, (y, n) in enumerate([(722, 7), (696, 7), (670, 7), (646, 6)]):
        for i in range(n):
            x = 90 + i * 27 + (row % 2) * 12
            wp += split_wood(x, y, 16, k * 2.3)
            k += 1
    woodpile = raw(wp)

    block = raw(
        '<ellipse cx="1300" cy="772" rx="48" ry="9" fill="#2a1c10" opacity=".25"/>'
        '<path d="M1262 732 L1264 770 Q1300 780 1338 770 L1340 732 Z" fill="#6a4a30"/>'
        + ''.join(f'<line x1="{1270+i*10}" y1="740" x2="{1271+i*10}" y2="772" stroke="#4a2e1a" stroke-width="1.5" opacity=".5"/>' for i in range(7))
        + log_end(1301, 732, 39, 10, '#5a3a22', '#c8a070')
        # hatchet bitten into the block
        + '<polygon points="1290,728 1312,722 1318,736 1296,740" fill="#7a7a82"/>'
        '<line x1="1292" y1="728" x2="1312" y2="723" stroke="#d8d8e0" stroke-width="1.5"/>'
        '<line x1="1306" y1="728" x2="1348" y2="684" stroke="#a87a48" stroke-width="6" stroke-linecap="round"/>'
        # kindling and a few chips
        '<g stroke="#b8905a" stroke-width="3" stroke-linecap="round"><line x1="1230" y1="770" x2="1256" y2="752"/><line x1="1236" y1="774" x2="1262" y2="760"/><line x1="1352" y1="776" x2="1374" y2="760"/></g>'
        '<g fill="#d8b888"><ellipse cx="1250" cy="782" rx="5" ry="2"/><ellipse cx="1340" cy="786" rx="4" ry="2"/><ellipse cx="1368" cy="780" rx="5" ry="2"/></g>')

    flame = {'if': {'flag': 'fireMade'}, 'brush': 'flame', 'x': 706, 'y': 604, 'w': 124, 'h': 116, 'seed': 5}

    apply('fire',
          under=[(lambda a: a.get('brush') == 'forest', [flat]),
                 (lambda a: a.get('brush') == 'pine', bushes),
                 (lambda a: a.get('ellipse') == [768, 720, 220, 80], trodden),
                 (lambda a: a.get('rect') == [300, 600, 200, 40], oil),
                 (lambda a: a.get('brush') == 'speckle' and a.get('area') == [640, 690, 260, 50], [char])],
          over=[plough, pot, stone, benches, woodpile, block, flame])


# ---------------------------------------------------------------- butchery
def butchery():
    window = raw(
        '<rect x="972" y="196" width="160" height="140" fill="#4a3020"/>'
        '<rect x="982" y="206" width="140" height="120" fill="#b8ccd0"/>'
        '<rect x="982" y="276" width="140" height="50" fill="#8a9a6a"/>'
        '<path d="M982 276 q30 -14 60 -6 t80 -4 v10 h-140 Z" fill="#6a7a5a"/>'
        + ''.join(f'<line x1="{982+i*7}" y1="206" x2="{982+i*7}" y2="326" stroke="#3a3a3a" stroke-width=".6" opacity=".35"/>' for i in range(21))
        + ''.join(f'<line x1="982" y1="{206+i*7}" x2="1122" y2="{206+i*7}" stroke="#3a3a3a" stroke-width=".6" opacity=".35"/>' for i in range(18))
        + '<line x1="1052" y1="206" x2="1052" y2="326" stroke="#4a3020" stroke-width="6"/>'
        '<rect x="966" y="334" width="172" height="10" fill="#5a3a24"/>')
    rays = {'brush': 'rays', 'x': 990, 'y': 330, 'w': 120, 'dx': -0.45, 'len': 520, 'o': 0.2}
    door = raw(
        '<rect x="0" y="150" width="56" height="592" fill="#7a5a3c"/>'
        + ''.join(f'<line x1="{i*14}" y1="150" x2="{i*14}" y2="742" stroke="#4a3020" stroke-width="1.5" opacity=".6"/>' for i in range(1, 4))
        + '<rect x="0" y="250" width="56" height="12" fill="#5a3a24"/><rect x="0" y="600" width="56" height="12" fill="#5a3a24"/>'
        # burned letters
        + ''.join(f'<path d="M6 {300+i*14} h{18+(i*7)%22} m4 0 h{10+(i*5)%14}" stroke="#2a1a10" stroke-width="2" opacity=".7"/>' for i in range(14))
        # the apron on its peg
        + '<circle cx="36" cy="420" r="4" fill="#3a2414"/>'
        '<path d="M36 420 L22 452 M36 420 L50 452" stroke="#d8d0c0" stroke-width="2"/>'
        '<path d="M18 450 h38 l4 24 l-8 110 h-30 l-8 -110 Z" fill="#e4dccc"/>'
        '<path d="M16 476 h46" stroke="#c8beac" stroke-width="3"/>'
        '<rect x="24" y="520" width="28" height="22" fill="none" stroke="#c0b6a2" stroke-width="2"/>'
        '<path d="M30 560 q6 10 2 22" stroke="#b07a5a" stroke-width="3" fill="none" opacity=".35"/>')
    shelf = raw(
        '<rect x="74" y="402" width="172" height="10" fill="#6a4a30"/>'
        '<path d="M92 412 v22 l18 -22 M228 412 v22 l-18 -22" stroke="#4a3020" stroke-width="5" fill="none"/>'
        # cast-iron rendering pot over the old pale box
        '<path d="M98 306 h124 v6 C226 372 210 400 160 401 C110 400 94 372 98 312 Z" fill="#3a3634"/>'
        '<ellipse cx="160" cy="306" rx="64" ry="12" fill="#2a2624"/>'
        '<ellipse cx="160" cy="306" rx="54" ry="8" fill="#1a1614"/>'
        '<path d="M96 322 q-14 4 -12 16 M224 322 q14 4 12 16" stroke="#3a3634" stroke-width="6" fill="none"/>'
        '<path d="M112 330 q4 40 30 58" stroke="#8a8480" stroke-width="3" fill="none" opacity=".35"/>')
    fat = {'if': {'flag': 'fatReady'}, 'raw': '<g fill="#f4efe2"><ellipse cx="140" cy="302" rx="16" ry="9"/><ellipse cx="166" cy="298" rx="18" ry="11"/><ellipse cx="186" cy="304" rx="12" ry="7"/></g><path d="M136 300 q8 -4 16 0" stroke="#e0b8a8" stroke-width="2" fill="none"/>'}
    frame = raw(
        # a hide-stretching frame of peeled poles, laced with cord
        '<g stroke="#c8a878" stroke-width="10" stroke-linecap="round"><line x1="104" y1="456" x2="104" y2="728"/><line x1="376" y1="456" x2="376" y2="728"/><line x1="96" y1="462" x2="384" y2="462"/><line x1="96" y1="720" x2="384" y2="720"/></g>'
        '<g stroke="#8a6a44" stroke-width="2" opacity=".6"><line x1="100" y1="470" x2="100" y2="720"/><line x1="372" y1="470" x2="372" y2="720"/></g>'
        + ''.join(f'<line x1="104" y1="{480+i*30}" x2="134" y2="{488+i*30}" stroke="#e8dcc0" stroke-width="1.5"/><line x1="376" y1="{480+i*30}" x2="346" y2="{488+i*30}" stroke="#e8dcc0" stroke-width="1.5"/>' for i in range(8))
        # a fleshing beam leaning in the corner, and the two-handled knife on a nail
        + '<line x1="420" y1="742" x2="388" y2="430" stroke="#9a7a52" stroke-width="12" stroke-linecap="round"/>'
        '<circle cx="250" cy="440" r="3" fill="#3a2414"/>'
        '<path d="M206 446 q44 -10 88 0" stroke="#b8b8c0" stroke-width="5" fill="none"/>'
        '<rect x="196" y="440" width="12" height="18" rx="3" fill="#5a3a22"/><rect x="292" y="440" width="12" height="18" rx="3" fill="#5a3a22"/>')
    hide = {'if': {'flag': 'hideReady'}, 'raw':
            '<ellipse cx="240" cy="742" rx="130" ry="10" fill="#1e1208" opacity=".3"/>'
            '<rect x="124" y="690" width="232" height="50" rx="24" fill="#d8c8a8"/>'
            '<ellipse cx="128" cy="715" rx="18" ry="25" fill="#e8dcc4"/>'
            '<path d="M128 694 a18 24 0 0 1 0 42 M128 702 a9 13 0 0 1 0 26" stroke="#b8a888" stroke-width="2" fill="none"/>'
            '<path d="M150 694 q100 -6 200 0" stroke="#8a6a48" stroke-width="5" fill="none" opacity=".8"/>'
            '<path d="M150 694 q100 -6 200 0" stroke="#a88a62" stroke-width="2" fill="none" stroke-dasharray="3 3"/>'
            '<line x1="200" y1="690" x2="200" y2="740" stroke="#7a5a3a" stroke-width="3"/><line x1="300" y1="690" x2="300" y2="740" stroke="#7a5a3a" stroke-width="3"/>'}
    knives = '<rect x="596" y="410" width="308" height="20" rx="3" fill="#6a4a30"/>'
    knives += '<line x1="600" y1="414" x2="900" y2="414" stroke="#9a7a52" stroke-width="2" opacity=".6"/>'
    for i, (L, w) in enumerate([(58, 8), (46, 10), (70, 7), (40, 14), (52, 6)]):
        x = 630 + i * 46
        knives += f'<rect x="{x-4}" y="396" width="8" height="26" rx="3" fill="#3a2414"/>'
        knives += f'<path d="M{x-w/2} 430 h{w} l-{w*0.3:.1f} {L} l-{w*0.5:.1f} -6 Z" fill="#c8c8d0"/>'
        knives += f'<line x1="{x+w/2-1}" y1="432" x2="{x+w*0.15:.1f}" y2="{428+L}" stroke="#f4f4f8" stroke-width="1" opacity=".7"/>'
    # bone saw on its own nail
    knives += '<circle cx="870" cy="440" r="3" fill="#3a2414"/>'
    knives += '<path d="M846 446 q24 -14 48 0 v8 h-48 Z" fill="none" stroke="#6a6a70" stroke-width="4"/><line x1="848" y1="454" x2="892" y2="454" stroke="#b8b8c0" stroke-width="3"/>'
    knives += '<rect x="836" y="442" width="14" height="30" rx="4" fill="#5a3a22"/>'
    rack = raw(knives)
    table = raw(
        '<rect x="526" y="601" width="448" height="6" fill="#b08860" opacity=".7"/>'
        + ''.join(f'<line x1="{540+i*30}" y1="612" x2="{560+i*30}" y2="612" stroke="#6a4a30" stroke-width="1.2" opacity=".5"/>' for i in range(14))
        # end-grain block, whetstone, steel, a folded cloth
        + '<rect x="560" y="578" width="120" height="24" rx="3" fill="#c09868"/>'
        '<rect x="560" y="578" width="120" height="6" rx="3" fill="#d8b888"/>'
        + ''.join(f'<line x1="{570+i*20}" y1="584" x2="{570+i*20}" y2="602" stroke="#8a6a44" stroke-width="1" opacity=".5"/>' for i in range(6))
        + '<rect x="700" y="588" width="64" height="14" rx="2" fill="#6a6a6a"/><rect x="700" y="588" width="64" height="5" rx="2" fill="#a8a29a"/>'
        '<line x1="780" y1="596" x2="860" y2="590" stroke="#9a9aa2" stroke-width="5" stroke-linecap="round"/><rect x="852" y="584" width="30" height="12" rx="4" fill="#3a2414"/>'
        '<path d="M900 600 l10 -16 h48 l6 16 Z" fill="#e8e0d0"/><path d="M908 590 h50" stroke="#c84a3a" stroke-width="2" opacity=".6"/>')
    floor = raw(
        '<ellipse cx="760" cy="890" rx="34" ry="9" fill="#3a3028"/>'
        + ''.join(f'<line x1="{738+i*8}" y1="884" x2="{738+i*8}" y2="896" stroke="#8a8480" stroke-width="2"/>' for i in range(6))
        + '<path d="M600 880 q160 -20 320 6" stroke="#4a3a2a" stroke-width="18" fill="none" opacity=".12"/>'
        # a scrub bucket and brush
        '<ellipse cx="460" cy="868" rx="44" ry="8" fill="#2a1c10" opacity=".25"/>'
        '<path d="M424 808 L432 864 Q460 872 488 864 L496 808 Z" fill="#9a9aa2"/>'
        '<ellipse cx="460" cy="808" rx="36" ry="8" fill="#6a6a72"/><ellipse cx="460" cy="808" rx="30" ry="5" fill="#a8c0c8"/>'
        '<path d="M426 810 q34 -50 68 0" stroke="#4a4a50" stroke-width="2.5" fill="none"/>'
        '<line x1="430" y1="830" x2="490" y2="830" stroke="#c8c8d0" stroke-width="2" opacity=".5"/>'
        '<rect x="510" y="854" width="44" height="12" rx="3" fill="#a87a48"/>'
        + ''.join(f'<line x1="{514+i*5}" y1="866" x2="{514+i*5}" y2="872" stroke="#d8c088" stroke-width="2"/>' for i in range(8)))
    lantern = raw(
        '<line x1="470" y1="60" x2="470" y2="94" stroke="#3a3a3a" stroke-width="2"/>'
        '<path d="M460 96 q10 -10 20 0" stroke="#3a3a3a" stroke-width="2" fill="none"/>'
        '<rect x="456" y="98" width="28" height="6" fill="#3a3a3a"/>'
        '<rect x="458" y="104" width="24" height="26" rx="5" fill="#f0e0a8" opacity=".8"/>'
        '<ellipse cx="470" cy="118" rx="4" ry="7" fill="#ffb040"/>'
        '<rect x="454" y="128" width="32" height="5" fill="#3a3a3a"/>')
    cob = {'brush': 'cobweb', 'x': 1534, 'y': 62, 'r': 80, 'dir': -1}
    cob2 = {'brush': 'cobweb', 'x': 242, 'y': 172, 'r': 50, 'dir': 1}
    salt = raw('<path d="M856 700 l26 -18" stroke="#9a7a52" stroke-width="4" stroke-linecap="round"/><path d="M874 676 l16 -6 6 12 -16 6 Z" fill="#b8b8c0"/>'
               '<g fill="#f4f2ec"><circle cx="812" cy="688" r="2"/><circle cx="824" cy="686" r="2.4"/><circle cx="832" cy="690" r="1.8"/></g>')
    # pulley and gambrel
    pulley = raw(
        '<circle cx="750" cy="196" r="16" fill="#5a5a62"/><circle cx="750" cy="196" r="10" fill="#8a8a92"/><circle cx="750" cy="196" r="3" fill="#3a3a3a"/>'
        '<rect x="744" y="170" width="12" height="16" fill="#4a4a52"/>'
        '<line x1="734" y1="198" x2="734" y2="300" stroke="#c8b088" stroke-width="3"/>'
        '<line x1="1180" y1="186" x2="1180" y2="330" stroke="#c8b088" stroke-width="3" opacity=".9"/>'
        '<path d="M766 196 Q960 178 1180 186" stroke="#c8b088" stroke-width="3" fill="none"/>'
        '<path d="M1172 330 h16 v10 h-16 Z" fill="#8a6a44"/>'
        # S-hooks along the rail
        + ''.join(f'<path d="M{x} 182 q8 4 0 10 q-8 6 0 14 q8 6 0 12" stroke="#6a6a70" stroke-width="3" fill="none"/>' for x in (340, 400, 460, 1040, 1100)))
    gambrel_up = {'if': {'notFlag': 'hung'}, 'raw':
                  '<path d="M734 300 L690 314 M734 300 L778 314" stroke="#8a8a92" stroke-width="3"/>'
                  '<path d="M670 312 Q734 300 798 312" stroke="#6a6a72" stroke-width="7" fill="none" stroke-linecap="round"/>'
                  '<path d="M670 312 q-8 10 2 18 M798 312 q8 10 -2 18" stroke="#6a6a72" stroke-width="5" fill="none" stroke-linecap="round"/>'
                  '<path d="M676 308 Q734 298 792 308" stroke="#c8c8d0" stroke-width="1.5" fill="none"/>'}
    gambrel_hung = {'if': {'flag': 'hung'}, 'raw':
                    '<path d="M686 262 Q750 248 814 262" stroke="#6a6a72" stroke-width="7" fill="none" stroke-linecap="round"/>'
                    '<line x1="734" y1="212" x2="750" y2="254" stroke="#c8b088" stroke-width="3"/>'}
    chamber = raw(
        ''.join(f'<rect x="1170" y="{324+i*28}" width="290" height="14" fill="#9a8a72"/><line x1="1170" y1="{324+i*28}" x2="1460" y2="{324+i*28}" stroke="#c0b098" stroke-width="1.5" opacity=".6"/>' for i in range(15))
        + '<rect x="1300" y="320" width="14" height="420" fill="#6a5a48"/>'
        '<rect x="1154" y="340" width="20" height="10" rx="2" fill="#3a3a3a"/><rect x="1154" y="690" width="20" height="10" rx="2" fill="#3a3a3a"/>'
        '<rect x="1440" y="520" width="12" height="34" rx="3" fill="#3a3a3a"/>'
        # dial thermometer and hygrometer on the frame
        '<circle cx="1220" cy="290" r="0" fill="none"/>'
        '<circle cx="1414" cy="278" r="16" fill="#efe8d8" stroke="#5a5a5a" stroke-width="3"/><line x1="1414" y1="278" x2="1422" y2="270" stroke="#a83a2a" stroke-width="2"/>'
        '<circle cx="1454" cy="278" r="12" fill="#efe8d8" stroke="#5a5a5a" stroke-width="3"/><line x1="1454" y1="278" x2="1448" y2="271" stroke="#2a2a2a" stroke-width="2"/>')
    apply('butchery',
          under=[(lambda a: a.get('rect') == [0, 140, 1536, 30], [window, rays]),
                 (lambda a: a.get('if') and 'any' in a['if'], [door, shelf, fat, frame, hide, rack, table, floor, lantern, cob, cob2, salt])],
          over=[pulley, gambrel_up, gambrel_hung, chamber])


# ---------------------------------------------------------------- building site
def build():
    flat = {'group': [{'brush': 'flatirons', 'x': 712, 'y': 364, 's': 0.6}], 'opacity': 0.8}
    work = [{'ellipse': [640, 830, 560, 140], 'fill': '#9a8458', 'opacity': 0.3, 'noEdge': True},
            {'brush': 'speckle', 'area': [200, 720, 1000, 200], 'n': 220, 'colors': ['#8a7448', '#b8a070', '#a8603a'], 'size': 2, 'seed': 91}]

    def lift(y):
        return (f'<path d="M184 {y} q30 -4 58 0 t58 0 t56 1" stroke="#8a5038" stroke-width="2.5" fill="none" opacity=".45"/>'
                f'<path d="M424 {y} q34 -4 68 0 t68 0 t68 1 t50 -1" stroke="#8a5038" stroke-width="2.5" fill="none" opacity=".45"/>'
                f'<path d="M184 {y+3} q30 -4 58 0 t58 0 t56 1" stroke="#d8a888" stroke-width="1.2" fill="none" opacity=".4"/>'
                f'<path d="M424 {y+3} q34 -4 68 0 t68 0 t68 1 t50 -1" stroke="#d8a888" stroke-width="1.2" fill="none" opacity=".4"/>')
    wall = raw(''.join(lift(y) for y in (440, 500, 560, 620))
               # stone foundation
               + '<rect x="176" y="660" width="528" height="30" fill="#8a847a"/>'
               + ''.join(f'<ellipse cx="{196+i*36}" cy="{676+(i%2)*3}" rx="17" ry="11" fill="{["#9a948a","#a8a298","#8a8478"][i%3]}" stroke="#5a5650" stroke-width="1.2"/>' for i in range(15) if not 296 < 196 + i * 36 < 424)
               + '<rect x="296" y="660" width="128" height="30" fill="#3a2a1c"/>')
    straw = [{'brush': 'straw', 'area': [186, 390, 108, 268], 'n': 40, 'seed': 31},
             {'brush': 'straw', 'area': [428, 390, 266, 268], 'n': 90, 'seed': 37},
             {'brush': 'straw', 'area': [304, 390, 110, 74], 'n': 16, 'seed': 39}]
    rough_top = {'if': {'notFlag': 'cobDone'}, 'raw':
                 '<path d="M180 384 q20 -10 40 -2 q24 -12 46 0 q30 -8 52 -2 q28 -12 54 0 q26 -8 50 -2 q28 -10 54 0 q30 -10 56 -2 q26 -8 52 0 q24 -10 46 -2 l0 8 h-520 Z" fill="#c89070"/>'
                 '<path d="M184 384 q20 -10 40 -2 q24 -12 46 0 q30 -8 52 -2 q28 -12 54 0 q26 -8 50 -2 q28 -10 54 0 q30 -10 56 -2 q26 -8 52 0 q24 -10 46 -2" stroke="#e0b090" stroke-width="2" fill="none"/>'
                 # a fresh lift drying under a sheet of burlap at one end
                 '<path d="M560 376 q60 -14 136 -6 l4 30 q-70 -8 -140 4 Z" fill="#b8a478"/>'
                 '<path d="M566 384 q60 -12 128 -4 M570 394 q60 -12 124 -4" stroke="#8a7a58" stroke-width="1" fill="none" opacity=".6"/>'}
    rafters = {'if': {'notFlag': 'roofDone'}, 'raw':
               '<polygon points="884,424 1090,334 1296,424" fill="#c8d4d8" opacity=".55"/>'
               '<polyline points="878,428 1090,332 1302,428" fill="none" stroke="#7a5a3c" stroke-width="10" stroke-linejoin="round"/>'
               '<line x1="1090" y1="334" x2="1090" y2="424" stroke="#7a5a3c" stroke-width="7"/>'
               '<line x1="972" y1="384" x2="1208" y2="384" stroke="#7a5a3c" stroke-width="7"/>'
               '<line x1="1090" y1="384" x2="1030" y2="424" stroke="#6a4a30" stroke-width="5"/><line x1="1090" y1="384" x2="1150" y2="424" stroke="#6a4a30" stroke-width="5"/>'
               + ''.join(f'<rect x="{x-6:.0f}" y="{y-6:.0f}" width="12" height="12" fill="#5a3a24"/>' for x, y in [(934, 400), (990, 375), (1044, 351), (1136, 351), (1190, 375), (1246, 400)])
               + '<circle cx="1090" cy="330" r="7" fill="#5a3a24"/>'
               '<line x1="880" y1="424" x2="1300" y2="424" stroke="#6a4a30" stroke-width="9"/>'}
    sketch = raw(
        '<ellipse cx="856" cy="692" rx="40" ry="6" fill="#2a1c10" opacity=".25"/>'
        '<polygon points="818,690 834,560 898,566 892,694" fill="#e8dcc0"/>'
        '<polygon points="818,690 834,560 840,561 824,690" fill="#c8b890"/>'
        '<g stroke="#5a5a5a" stroke-width="1.3" fill="none" opacity=".85">'
        '<path d="M842 640 l2 -30 l20 -16 l20 18 l-2 30 Z"/><path d="M842 612 l22 -18 l22 18"/>'
        '<path d="M846 604 l4 -6 m4 2 l3 -6 m5 2 l2 -6 m6 4 l2 -6 m4 6 l3 -5" stroke="#4a7a3a"/>'
        '<path d="M858 640 v-14 h8 v14"/></g>'
        '<text x="0" y="0" transform="translate(840 664) rotate(4)" font-family="Georgia,serif" font-size="7" fill="#4a4a4a">LIVING ROOF?</text>'
        '<path d="M846 672 q20 4 38 0" stroke="#5a5a5a" stroke-width="1" fill="none" opacity=".6"/>')
    tarp = raw(
        '<polygon points="345,804 850,792 870,915 330,930" fill="#5a7a9a"/>'
        '<polygon points="345,804 850,792 856,820 350,834" fill="#7a9ab8" opacity=".5"/>'
        + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="#c8c8d0" stroke="#4a4a50" stroke-width="1"/>' for x, y in [(350, 810), (846, 798), (864, 908), (336, 922), (600, 800)])
        # a mound of cob mix: clay, sand and straw, trodden
        + '<ellipse cx="600" cy="868" rx="150" ry="36" fill="#a8683e"/>'
        '<ellipse cx="584" cy="856" rx="110" ry="20" fill="#c08050"/>'
        + ''.join(f'<ellipse cx="{500+i*34}" cy="{866+(i%3)*6}" rx="9" ry="5" fill="#8a5030" opacity=".7"/>' for i in range(6)))
    tarp_straw = {'brush': 'straw', 'area': [460, 840, 280, 56], 'n': 90, 'seed': 53}
    fork = raw('<line x1="740" y1="900" x2="830" y2="830" stroke="#a88050" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M820 838 l26 -22 M826 844 l26 -22 M832 850 l26 -22" stroke="#6a6a70" stroke-width="3" stroke-linecap="round"/>'
               '<path d="M814 832 l14 16" stroke="#6a6a70" stroke-width="4"/>')
    shovel = raw('<ellipse cx="1330" cy="826" rx="30" ry="6" fill="#2a1c10" opacity=".2"/>'
                 '<path d="M1312 816 l26 0 l-4 22 q-9 8 -18 0 Z" fill="#7a7a82"/>'
                 '<line x1="1326" y1="816" x2="1364" y2="716" stroke="#a88050" stroke-width="6" stroke-linecap="round"/>'
                 '<path d="M1356 716 h18" stroke="#6a4a30" stroke-width="6" stroke-linecap="round"/>')
    barrow = raw(
        '<ellipse cx="790" cy="774" rx="80" ry="9" fill="#2a1c10" opacity=".25"/>'
        '<line x1="836" y1="722" x2="880" y2="704" stroke="#8a6a44" stroke-width="6" stroke-linecap="round"/>'
        '<path d="M728 714 L846 714 L830 752 L748 752 Z" fill="#4a6a5a"/>'
        '<path d="M728 714 L846 714 L842 724 L732 724 Z" fill="#6a8a7a"/>'
        '<path d="M744 714 q40 -16 88 -2 Z" fill="#c8b080"/>'
        '<line x1="830" y1="752" x2="836" y2="772" stroke="#3a3a3a" stroke-width="4"/>'
        '<circle cx="740" cy="760" r="16" fill="#2a2a2a"/><circle cx="740" cy="760" r="6" fill="#8a8a8a"/>')
    jar = raw('<path d="M92 776 q-4 50 0 104" stroke="#ffffff" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>'
              '<path d="M104 782 q-2 20 0 40" stroke="#ffffff" stroke-width="2" fill="none" opacity=".5"/>'
              '<rect x="86" y="756" width="88" height="14" rx="4" fill="#a8a8a8"/><rect x="86" y="756" width="88" height="4" rx="2" fill="#d8d8d8"/>')
    clay = raw('<ellipse cx="272" cy="782" rx="56" ry="10" fill="#2a1c10" opacity=".22"/>'
               '<path d="M218 782 q14 -34 54 -36 q40 2 56 36 Z" fill="#a85e38"/>'
               '<path d="M232 770 q20 -18 40 -20" stroke="#d08a60" stroke-width="3" fill="none" opacity=".6"/>')
    apply('build',
          under=[(lambda a: a.get('brush') == 'forest', [flat]),
                 (lambda a: a.get('rect') == [180, 380, 520, 300], work)],
          over=[wall] + straw + [{'if': {'flag': 'cobDone'}, 'raw': lift(320) + lift(360)},
                {'if': {'flag': 'roofDone'}, 'raw': ''.join(f'<path d="M{900+i*19} {424-min(i, 21-i)*8.6:.0f} q3 -12 {(i%3)-1} -18" stroke="{["#4a7a3a","#7aa84a","#5a8a3a"][i%3]}" stroke-width="3" fill="none" stroke-linecap="round"/>' for i in range(22)) + ''.join(f'<circle cx="{960+i*40}" cy="{404-min(i, 8-i)*14}" r="4" fill="{["#e8c030","#f4f0e0","#b89ad8"][i%3]}"/>' for i in range(9))},
                rough_top, rafters, sketch, tarp, tarp_straw, fork, shovel, barrow, jar, clay])


# ---------------------------------------------------------------- archery range
def rng():
    tri = '1060,700 1340,700 1440,420 1500,700'
    lane = raw(
        '<polygon points="300,1024 1150,1024 1300,706 1060,706" fill="#f4f0c8" opacity=".16"/>'
        + ''.join(f'<polygon points="{f1(300+(1060-300)*t0)},{f1(1024-318*t0)} {f1(1150+(1300-1150)*t0)},{f1(1024-318*t0)} {f1(1150+(1300-1150)*t1)},{f1(1024-318*t1)} {f1(300+(1060-300)*t1)},{f1(1024-318*t1)}" fill="#ffffff" opacity=".07"/>'
                  for t0, t1 in [(0, 0.12), (0.24, 0.36), (0.48, 0.58), (0.7, 0.79), (0.88, 0.95)]))
    berm = [
        {'path': 'M930 712 C980 560 1040 452 1170 424 C1300 400 1430 420 1536 446 L1536 724 Z', 'fill': '#9a7a52'},
        {'path': 'M1020 560 C1060 470 1120 440 1200 430', 'stroke': '#c0a070', 'width': 6, 'fill': 'none', 'opacity': 0.5},
        {'raw': ''.join(f'<path d="M{1000+i*48} {700-(i%4)*30} q10 -30 4 -60" stroke="#6a5234" stroke-width="2" fill="none" opacity=".4"/>' for i in range(11))},
        {'brush': 'grass', 'area': [1010, 410, 526, 60], 'n': 160, 'seed': 61},
        {'brush': 'rocks', 'area': [1360, 600, 160, 60], 'n': 3, 'size': 18, 'seed': 63},
    ]
    stakes = ''
    for t, lab in [(0.32, '10'), (0.62, '20'), (0.86, '30')]:
        x, y = 300 + (1060 - 300) * t - 30, 1024 - 318 * t
        k = 1 - t * 0.55
        stakes += f'<line x1="{f1(x)}" y1="{f1(y)}" x2="{f1(x)}" y2="{f1(y-46*k)}" stroke="#6a4a30" stroke-width="{f1(5*k)}"/>'
        stakes += f'<rect x="{f1(x-16*k)}" y="{f1(y-62*k)}" width="{f1(32*k)}" height="{f1(20*k)}" rx="2" fill="#efe8d4" stroke="#6a4a30" stroke-width="1"/>'
        stakes += f'<text x="{f1(x)}" y="{f1(y-47*k)}" font-family="Georgia,serif" font-size="{f1(14*k)}" fill="#3a2414" text-anchor="middle">{lab}</text>'
    line = ('<line x1="320" y1="964" x2="1140" y2="964" stroke="#efe8c8" stroke-width="5" opacity=".75"/>'
            '<line x1="320" y1="966" x2="1140" y2="966" stroke="#8a7a4a" stroke-width="1.5" opacity=".5"/>'
            '<line x1="320" y1="964" x2="318" y2="932" stroke="#6a4a30" stroke-width="6"/><line x1="1140" y1="964" x2="1142" y2="932" stroke="#6a4a30" stroke-width="6"/>')
    marks = raw(stakes + line)
    arrows = ''
    for (hx, hy), col in zip([(1192, 552), (1214, 574), (1180, 584), (1226, 546)], ['#c83a2a', '#efe6d0', '#3a6aa8', '#e8a020']):
        ex, ey = hx - 30, hy + 38
        arrows += f'<circle cx="{hx}" cy="{hy}" r="2.5" fill="#3a2414"/>'
        arrows += f'<line x1="{hx}" y1="{hy}" x2="{ex}" y2="{ey}" stroke="#c8a070" stroke-width="3" stroke-linecap="round"/>'
        arrows += f'<path d="M{ex+7} {ey-9} l-12 4 l2 8 Z M{ex+7} {ey-9} l4 -1 l-7 13 Z" fill="{col}"/>'
        arrows += f'<line x1="{ex}" y1="{ey}" x2="{ex-3}" y2="{ey+4}" stroke="#2a2a2a" stroke-width="3"/>'
    arrow_s = raw(arrows)
    rules = raw(
        '<ellipse cx="550" cy="562" rx="150" ry="10" fill="#2a1c10" opacity=".2"/>'
        '<rect x="424" y="420" width="14" height="142" fill="#6a4a30"/><rect x="662" y="420" width="14" height="142" fill="#6a4a30"/>'
        '<rect x="404" y="366" width="292" height="128" rx="4" fill="#a8845a"/>'
        + ''.join(f'<line x1="406" y1="{366+i*32}" x2="694" y2="{366+i*32}" stroke="#7a5a3a" stroke-width="2"/>' for i in range(1, 4))
        + '<rect x="404" y="366" width="292" height="128" rx="4" fill="none" stroke="#6a4a30" stroke-width="4"/>'
        '<g font-family="Georgia,serif" fill="#3a2414" font-weight="bold">'
        '<text x="550" y="392" font-size="12" text-anchor="middle">KNOW WHAT\'S BEHIND IT.</text>'
        '<text x="416" y="420" font-size="11" textLength="268" lengthAdjust="spacingAndGlyphs">NEVER DOWNRANGE TILL ALL BOWS ARE DOWN.</text>'
        '<text x="550" y="450" font-size="12" text-anchor="middle">PRACTICE UNTIL IT\'S BORING.</text>'
        '<text x="550" y="478" font-size="12" text-anchor="middle">THEN PRACTICE MORE.</text></g>'
        '<path d="M420 398 q130 3 260 0" stroke="#d8b888" stroke-width="1" fill="none" opacity=".5"/>')
    rack = raw(
        # a little shingled roof on the rack
        '<polygon points="102,426 200,388 298,426" fill="#5a3a24"/>'
        + ''.join(f'<line x1="{120+i*20}" y1="{426-(i if i < 5 else 9-i)*7}" x2="{120+i*20}" y2="426" stroke="#3a2414" stroke-width="1.5" opacity=".6"/>' for i in range(9))
        # pegs, two recurve bows and a quiver
        + '<rect x="132" y="452" width="136" height="8" rx="3" fill="#8a6a44"/><rect x="132" y="700" width="136" height="8" rx="3" fill="#8a6a44"/>'
        '<path d="M188 462 q-8 -10 -2 -16 M188 462 C166 520 166 640 188 698 q-6 6 -2 16" stroke="#c88a48" stroke-width="7" fill="none" stroke-linecap="round"/>'
        '<line x1="186" y1="450" x2="186" y2="710" stroke="#efe8d4" stroke-width="1.2"/>'
        '<rect x="168" y="566" width="10" height="34" rx="3" fill="#3a2414"/>'
        '<path d="M222 470 C206 530 206 630 222 690" stroke="#8a5a30" stroke-width="6" fill="none" stroke-linecap="round"/>'
        '<line x1="222" y1="470" x2="222" y2="690" stroke="#efe8d4" stroke-width="1"/>'
        '<path d="M240 520 l26 -4 l10 170 l-26 4 Z" fill="#7a4a2a"/><path d="M240 520 l26 -4 l2 20 l-26 4 Z" fill="#5a3a22"/>'
        + ''.join(f'<path d="M{244+i*6} 518 l{-2+i} -26" stroke="#c8a070" stroke-width="2"/><path d="M{241+i*6} {500-i*2} l4 -14 l4 14 Z" fill="{["#c83a2a","#efe6d0","#3a6aa8","#c83a2a"][i]}"/>' for i in range(4))
        + '<rect x="150" y="730" width="40" height="18" rx="6" fill="#6a4a2a"/><line x1="156" y1="739" x2="184" y2="739" stroke="#3a2414" stroke-width="1.5"/>')
    flag = raw('<line x1="1490" y1="600" x2="1488" y2="430" stroke="#6a4a30" stroke-width="5"/>'
               '<path d="M1488 434 q-30 6 -58 18 q30 4 58 14 Z" fill="#e8b830"/>'
               '<path d="M1488 434 q-30 6 -58 18" stroke="#b88a20" stroke-width="1.5" fill="none"/>')
    bale = [{'brush': 'hay', 'area': [970, 650, 110, 56], 'color': '#d0b060', 'seed': 71},
            {'raw': '<line x1="972" y1="668" x2="1078" y2="668" stroke="#8a6a30" stroke-width="2"/><line x1="972" y1="690" x2="1078" y2="690" stroke="#8a6a30" stroke-width="2"/>'}]
    sage = [{'brush': 'bush', 'x': 1460, 'y': 880, 'r': 46, 'kind': 'sage', 'seed': 73},
            {'brush': 'yucca', 'x': 760, 'y': 990, 's': 0.9, 'seed': 75}]
    apply('range',
          drop=lambda a: a.get('poly') == tri,
          under=[(lambda a: a.get('rect') == [1100, 480, 200, 200], [lane] + berm + bale)],
          over=[marks, arrow_s, rules, rack, flag] + sage)


if __name__ == '__main__':
    fire()
    butchery()
    build()
    rng()
