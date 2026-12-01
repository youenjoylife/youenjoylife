"""Second graphics pass: the foraging hills, the fire circle, and the circle's doorway.

- Hills: the mid-ground filled in: red-rock outcrops with lichen, a web of game
  trails, ponderosa saplings, mountain mahogany and rabbitbrush, seasonal wildflower
  drifts, cloud shadows drifting over the slopes, a distant hogback, and a hawk.
- Fire circle: trodden earth and ash around the ring, charcoal, bark and end grain on
  the log benches, a kettle tripod over the fire, a second split-wood stack, stones,
  the clearing's edge (scrub oak, a cottonwood trunk), tall foreground grass, and a
  warm firelight pool that still reads under the first evening's night.
- The circle: the doorway of light becomes a real threshold: a receding arch that
  opens onto another sky, warm to cool, with three small figures and a cat walking
  away inside it; concentric light; and the ring of tended places as floating
  dioramas with shadows, glowing rims and threads of light to the door.

Every shape carries "detail4": 1 and is stripped and re-added on each run. Only these
rooms' art (and the circle's `light` hotspot art) are touched. Safe to re-run.
"""
import json, os, random, math
R = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
TAG = {"detail4": 1}

def load(rid): return json.load(open(os.path.join(R, rid + '.json')))
def save(r):
    p = os.path.join(R, r['id'] + '.json')
    with open(p, 'w') as f: json.dump(r, f, indent=2, ensure_ascii=False); f.write('\n')
def t(shape): return dict(shape, **TAG)
def strip(lst): return [a for a in lst if not a.get('detail4')]
def f(n): return f'{n:.1f}'

# ======================================================================== HILLS
def hills():
    rnd = random.Random(41)
    r = load('hills'); r['art'] = strip(r['art'])
    back, mid = [], []
    # distant hogback, low and hazy behind the near ridge
    back.append(t({"raw": '<path d="M820 452 L880 430 L960 424 L1030 418 L1090 426 L1150 438 L1150 452 Z" fill="#b8806a" opacity=".45"/>'
                          '<path d="M880 430 L900 446 M960 424 L978 446 M1030 418 L1046 444" stroke="#8a5a4a" stroke-width="2" opacity=".35"/>'}))
    # cloud shadows drifting over the slopes
    back.append(t({"raw": '<defs><filter id="d4hcs" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="24"/></filter></defs>'
                          '<g filter="url(#d4hcs)" fill="#3a4a2a"><ellipse cx="300" cy="540" rx="230" ry="44" opacity=".16"/>'
                          '<ellipse cx="1010" cy="600" rx="200" ry="38" opacity=".13"/><ellipse cx="640" cy="470" rx="160" ry="26" opacity=".12"/></g>'}))
    # a web of game trails through the grass, leading toward the spring
    trails = ['M40 640 C160 600 260 560 380 548 S600 520 740 520 S960 548 1060 580 S1200 610 1230 640',
              'M600 524 C640 560 660 600 700 640 S780 700 800 760',
              'M1060 580 C1100 540 1140 500 1210 470',
              'M260 568 C230 610 200 660 160 690']
    s = ''.join(f'<path d="{d}" stroke="#c8b07a" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>'
                f'<path d="{d}" stroke="#8a7448" stroke-width="1.2" fill="none" opacity=".35" stroke-dasharray="3 7"/>' for d in trails)
    back.append(t({"raw": s}))
    # red-rock outcrops with lichen, sitting in the empty mid-ground
    def outcrop(x, y, k, seed):
        q = random.Random(seed); o = f'<ellipse cx="{f(x + 10*k)}" cy="{f(y + 6*k)}" rx="{f(78*k)}" ry="{f(11*k)}" fill="#2a1c10" opacity=".22"/>'
        slabs = [(-58, 2, 60, 34, -8), (-10, -2, 64, 52, -10), (44, 4, 46, 26, -4)]
        for dx, dy, w, h, lean in slabs:
            X, Y = x + dx*k, y + dy*k; W, H = w*k, h*k
            top = f'M{f(X)} {f(Y)} Q{f(X - 4*k + lean*k*0.4)} {f(Y - H*0.9)} {f(X + W*0.3 + lean*k*0.5)} {f(Y - H)} Q{f(X + W*0.8 + lean*k*0.3)} {f(Y - H*1.06)} {f(X + W*1.02)} {f(Y - H*0.35)} L{f(X + W)} {f(Y)} Z'
            o += f'<path d="{top}" fill="#b0705a"/><path d="M{f(X + W*0.55)} {f(Y)} Q{f(X + W*0.9)} {f(Y - H*0.7)} {f(X + W*1.02)} {f(Y - H*0.35)} L{f(X + W)} {f(Y)} Z" fill="#7a4a38" opacity=".55"/>'
            o += f'<path d="M{f(X + W*0.12)} {f(Y - H*0.78)} Q{f(X + W*0.4)} {f(Y - H*1.0)} {f(X + W*0.75)} {f(Y - H*0.92)}" stroke="#e8b898" stroke-width="{f(2*k)}" fill="none" opacity=".6"/>'
            for _ in range(5):  # strata lines
                yy = Y - q.random() * H * 0.9
                o += f'<path d="M{f(X + 4)} {f(yy)} l{f(W*0.5)} {f(-2*k)}" stroke="#7a4632" stroke-width=".9" opacity=".4"/>'
            for _ in range(7):  # lichen
                lx, ly = X + q.random()*W*0.8 + lean*k*0.5, Y - q.random()*H*0.85
                o += f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f((1.5 + q.random()*2.8)*k)}" fill="{q.choice(["#c8c060", "#a8b878", "#e0d890", "#8a9a6a"])}" opacity=".85"/>'
        return o
    mid.append(t({"raw": outcrop(880, 620, 1.0, 3) + outcrop(250, 600, 0.75, 5) + outcrop(1000, 470, 0.45, 7)}))
    # ponderosa saplings and shrubs in the open ground
    for x, y, k in [(720, 500, 0.32), (180, 540, 0.28), (1110, 470, 0.26), (560, 470, 0.22)]:
        mid.append(t({"brush": "pine", "x": x, "y": y, "s": k, "seed": int(x)}))
    for x, y, rr, kind in [(980, 700, 30, 'rabbitbrush'), (300, 960, 34, 'rabbitbrush'), (1040, 520, 26, 'sage'),
                           (640, 560, 24, 'rabbitbrush'), (1460, 760, 32, 'sage')]:
        mid.append(t({"brush": "bush", "x": x, "y": y, "r": rr, "kind": kind}))
    # mountain mahogany: small gray-green trees with feathery seed tails late in summer
    mm = ''
    for x, y in [(130, 580), (760, 600), (1240, 520)]:
        mm += f'<ellipse cx="{x + 4}" cy="{y + 4}" rx="34" ry="6" fill="#2a1c10" opacity=".2"/>'
        mm += f'<path d="M{x} {y} q-2 -24 -10 -38 M{x} {y} q4 -26 14 -40 M{x} {y - 14} q-12 -10 -20 -12" stroke="#5a4a3a" stroke-width="3" fill="none"/>'
        for i in range(9):
            a = rnd.uniform(0, math.tau); d = rnd.uniform(4, 22)
            mm += f'<circle cx="{f(x + math.cos(a)*d)}" cy="{f(y - 42 + math.sin(a)*d*0.7)}" r="{f(rnd.uniform(7, 12))}" fill="{rnd.choice(["#6a7a5a", "#7a8a68", "#5a6a4a"])}" opacity=".92"/>'
    mid.append(t({"raw": mm}))
    mid.append(t({"if": {"phase": "Late Summer"}, "raw": ''.join(
        f'<path d="M{x + dx} {y - 44 + dy} q6 -8 14 -6" stroke="#f0ece0" stroke-width="1.4" fill="none" opacity=".85"/>'
        for x, y in [(130, 580), (760, 600), (1240, 520)] for dx, dy in [(-10, -6), (4, -12), (12, 2), (-2, 8)])}))
    # wildflower drifts by season
    mid.append(t({"brush": "flowers", "area": [560, 500, 300, 60], "n": 40}))
    mid.append(t({"brush": "flowers", "area": [1080, 820, 300, 120], "n": 46}))
    mid.append(t({"brush": "flowers", "area": [60, 600, 220, 70], "n": 30}))
    # a red-tailed hawk riding the thermals
    hawk = ('<g transform="translate(1010 170) rotate(-6)"><path d="M0 0 q-26 -10 -58 -4 q24 4 40 12 q-20 6 -30 18 q20 -6 40 -10 L0 8 L8 18 L12 8 '
            'q20 4 40 10 q-10 -12 -30 -18 q16 -8 40 -12 q-32 -6 -58 4 Z" fill="#4a3424"/><path d="M4 8 l4 14 l6 -2 z" fill="#b8542a"/></g>')
    back.append(t({"raw": hawk}))
    # insert behind the existing hotspot objects: right after the big ground grass
    i = next(n for n, a in enumerate(r['art']) if a.get('brush') == 'grass') + 1
    r['art'] = r['art'][:6] + back + r['art'][6:i] + mid + r['art'][i:]
    save(r); return r

# ======================================================================== FIRE
def fire():
    rnd = random.Random(17)
    r = load('fire'); r['art'] = strip(r['art'])
    under, over = [], []
    # the clearing's edge: scrub oak along the back, a cottonwood trunk at the left
    for x, y, rr in [(110, 560, 52), (420, 548, 40), (1190, 556, 46), (1480, 566, 56)]:
        under.append(t({"brush": "bush", "x": x, "y": y, "r": rr}))
    ct = ('<path d="M0 120 C30 300 40 520 34 770 L96 770 C90 560 92 360 120 140 Z" fill="#7a6a58"/>'
          '<path d="M14 200 C34 380 40 560 40 760" stroke="#5a4a3a" stroke-width="3" fill="none" opacity=".6"/>'
          '<path d="M64 180 C72 380 70 560 72 760" stroke="#5a4a3a" stroke-width="3" fill="none" opacity=".5"/>'
          '<path d="M96 300 q40 -40 110 -60 M90 230 q30 -50 90 -80" stroke="#6a5a48" stroke-width="12" fill="none" stroke-linecap="round"/>'
          + ''.join(f'<path d="M{f(20 + rnd.random()*70)} {f(220 + i*48)} q6 10 0 22" stroke="#4a3a2a" stroke-width="2" fill="none" opacity=".5"/>' for i in range(11)))
    crown = ''.join(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rr)}" fill="{c}" opacity=".95"/>'
                    for x, y, rr, c in [(40, 90, 80, '#5a7a3a'), (150, 70, 70, '#6a8a44'), (230, 120, 56, '#5a7a3a'), (90, 160, 66, '#6a8a44'),
                                        (180, 170, 50, '#7a9a4e'), (20, 200, 50, '#5a7a3a'), (120, 30, 54, '#7a9a4e'), (260, 60, 40, '#6a8a44')])
    crown += ''.join(f'<circle cx="{f(rnd.uniform(0, 280))}" cy="{f(rnd.uniform(20, 220))}" r="{f(rnd.uniform(8, 16))}" fill="#9ab860" opacity=".6"/>' for _ in range(24))
    ct += crown
    under.append(t({"raw": ct}))
    under.append(t({"raw": '<ellipse cx="62" cy="772" rx="70" ry="10" fill="#2a1c10" opacity=".25"/>'}))
    # trodden earth and ash scatter around the ring
    earth = ('<ellipse cx="770" cy="735" rx="470" ry="150" fill="#8a7454" opacity=".42"/>'
             '<ellipse cx="770" cy="730" rx="360" ry="112" fill="#7a6448" opacity=".35"/>')
    for _ in range(140):
        a = rnd.uniform(0, math.tau); d = rnd.uniform(0.75, 1.25)
        x = 770 + math.cos(a)*250*d; y = 722 + math.sin(a)*92*d
        earth += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(1, 3.4))}" fill="{rnd.choice(["#b8b0a4", "#d8d0c4", "#9a9088", "#5a5048"])}" opacity=".7"/>'
    under.append(t({"raw": earth}))
    # charcoal and ash at the ring's edge, footprints in the dust
    char = ''
    for _ in range(26):
        a = rnd.uniform(0, math.tau); x = 770 + math.cos(a)*rnd.uniform(200, 240); y = 722 + math.sin(a)*rnd.uniform(70, 88)
        char += f'<rect x="{f(x)}" y="{f(y)}" width="{f(rnd.uniform(4, 12))}" height="{f(rnd.uniform(3, 6))}" rx="1.5" fill="#1e1814" transform="rotate({rnd.randint(-40, 40)} {f(x)} {f(y)})"/>'
    for x, y in [(520, 840), (548, 862), (980, 850), (1010, 872), (1120, 870)]:
        char += f'<ellipse cx="{x}" cy="{y}" rx="7" ry="13" fill="#6a5640" opacity=".35" transform="rotate(-18 {x} {y})"/>'
    over.append(t({"raw": char}))
    # bark texture and end grain on the log benches
    bark = ''
    for x0, x1, y0, y1 in [(372, 584, 766, 806), (946, 1160, 766, 808)]:
        for i in range(16):
            x = x0 + 14 + (x1 - x0 - 28) * i / 15
            bark += f'<path d="M{f(x)} {y0 + 4} q{rnd.uniform(-3, 3):.1f} {(y1 - y0)/2:.1f} 0 {y1 - y0 - 8}" stroke="#3a2a1a" stroke-width="1.6" fill="none" opacity=".45"/>'
        bark += f'<path d="M{x0 + 10} {y0 + 6} H{x1 - 10}" stroke="#c8a070" stroke-width="2" opacity=".45"/>'
        for xe in (x0 + 4, x1 - 4):
            cy = (y0 + y1) / 2
            bark += ''.join(f'<ellipse cx="{xe}" cy="{f(cy)}" rx="{f(8 - k*2.4)}" ry="{f((y1 - y0)/2 - 2 - k*5)}" fill="none" stroke="#8a6a44" stroke-width="1" opacity=".7"/>' for k in range(3))
    over.append(t({"raw": bark}))
    # a second split-wood stack by the chopping block
    ws = '<ellipse cx="1085" cy="946" rx="90" ry="10" fill="#2a1c10" opacity=".25"/>'
    for row in range(3):
        for i in range(5 - row):
            x = 1010 + i*30 + row*15; y = 930 - row*22
            ws += f'<polygon points="{x},{y} {x + 26},{y} {x + 22},{y - 22} {x + 4},{y - 22}" fill="{rnd.choice(["#c89a62", "#b8885a", "#d8a870"])}" stroke="#6a4a2a" stroke-width="1.2"/>'
            ws += f'<path d="M{x + 13} {y - 4} a6 6 0 1 0 0.1 0" stroke="#8a6040" fill="none" opacity=".6"/>'
    over.append(t({"raw": ws}))
    # a kettle tripod over the fire
    tri = ('<path d="M690 790 L768 560 M846 790 L768 560 M772 800 L768 560" stroke="#4a3424" stroke-width="7" stroke-linecap="round"/>'
           '<path d="M760 566 l16 0" stroke="#2a2018" stroke-width="5"/>'
           '<path d="M768 566 V612" stroke="#3a3430" stroke-width="2.4" stroke-dasharray="4 2"/>'
           '<path d="M768 612 q-6 6 0 10" stroke="#3a3430" stroke-width="2.4" fill="none"/>'
           '<path d="M740 628 h56 l-6 34 q-22 10 -44 0 z" fill="#2e2a28"/><path d="M748 632 h40" stroke="#6a6460" stroke-width="2"/>'
           '<path d="M742 628 q26 -18 52 0" stroke="#3a3430" stroke-width="2" fill="none"/>')
    over.append(t({"raw": tri}))
    # stones scattered about the clearing
    over.append(t({"brush": "rocks", "area": [180, 820, 300, 120], "n": 5}))
    over.append(t({"brush": "rocks", "area": [1180, 860, 280, 100], "n": 4}))
    # firelight: a warm pool that still reads at night
    over.append(t({"if": {"flag": "fireMade"}, "brush": "glow", "x": 770, "y": 690, "r": 430, "color": "#ffb45a", "o": 0.42, "id": "d4fglow"}))
    over.append(t({"if": {"all": [{"flag": "fireMade"}, {"notFlag": "dawnDone"}]}, "brush": "glow", "x": 770, "y": 680, "r": 300, "color": "#ffd080", "o": 0.55, "id": "d4fnight"}))
    over.append(t({"if": {"flag": "fireMade"}, "raw": '<path d="M380 768 H580" stroke="#ffc070" stroke-width="3" opacity=".45"/><path d="M952 768 H1150" stroke="#ffc070" stroke-width="3" opacity=".45"/>'}))
    # tall foreground grass
    fg = ''
    for i in range(70):
        x = rnd.uniform(0, 1536); h = rnd.uniform(40, 110); lean = rnd.uniform(-18, 18)
        fg += f'<path d="M{f(x)} 1024 q{f(lean*0.3)} {f(-h*0.6)} {f(lean)} {f(-h)}" stroke="{rnd.choice(["#8a7a40", "#a89a58", "#6a6a38", "#b8a868"])}" stroke-width="{f(rnd.uniform(1.5, 3))}" fill="none" opacity=".85"/>'
    over.append(t({"raw": fg}))
    # insert the edge and the earth behind everything at ground level, the rest on top
    i = next(n for n, a in enumerate(r['art']) if a.get('brush') == 'grass') + 1
    r['art'] = r['art'][:i] + under + r['art'][i:] + over
    save(r); return r

# ======================================================================== THE CIRCLE
def circle():
    rnd = random.Random(5)
    r = load('circle'); r['art'] = strip(r['art'])
    discs = [a['circle'][:2] for a in r['art'] if 'circle' in a and a['circle'][2] == 112]
    cx, cy = 768, 580
    # shadows under each floating place, so they hover above the light
    sh = ''.join(f'<ellipse cx="{x + 8}" cy="{y + 132}" rx="96" ry="16" fill="#4a3060" opacity=".22"/>' for x, y in discs)
    shadows = t({"raw": f'<defs><filter id="d4cs" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="8"/></filter></defs><g filter="url(#d4cs)">{sh}</g>'})
    # threads of light from each place to the door
    th = ''
    for x, y in discs:
        mx, my = (x + cx)/2 + (y - cy)*0.12, (y + cy)/2 - (x - cx)*0.12
        th += f'<path d="M{x} {y} Q{f(mx)} {f(my)} {cx} {cy}" stroke="#fff4c8" stroke-width="3" fill="none" opacity=".18"/>'
        th += f'<path d="M{x} {y} Q{f(mx)} {f(my)} {cx} {cy}" stroke="#ffe08a" stroke-width="1" fill="none" opacity=".55" stroke-dasharray="2 9"/>'
    threads = t({"raw": th})
    # glowing rims and highlights: each place a little world in a bubble
    rims = ''
    for x, y in discs:
        rims += f'<circle cx="{x}" cy="{y}" r="114" fill="none" stroke="#ffe9a8" stroke-width="3" opacity=".55"/>'
        rims += f'<circle cx="{x}" cy="{y}" r="122" fill="none" stroke="#fff6d8" stroke-width="8" opacity=".14"/>'
        rims += f'<path d="M{x - 78} {y - 62} A100 100 0 0 1 {x + 20} {y - 98}" stroke="#ffffff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>'
        rims += f'<ellipse cx="{x}" cy="{y + 70}" rx="80" ry="22" fill="#5a4070" opacity=".08"/>'
    first = next(n for n, a in enumerate(r['art']) if 'circle' in a and a['circle'][2] == 112)
    r['art'] = r['art'][:first] + [shadows, threads] + r['art'][first:] + [t({"raw": rims})]

    # the doorway, drawn above the light hotspot's own art
    light = next(h for h in r['hotspots'] if h['id'] == 'light')
    light['art'] = strip(light.get('art', []))
    W, H, top, bot = 132, 250, 450, 700   # the arch: x 702..834, y 450..700
    L, Rr = cx - W/2, cx + W/2
    arch = f'M{f(L)} {bot} V{top + W/2} A{W/2} {W/2} 0 0 1 {f(Rr)} {top + W/2} V{bot} Z'
    d = ['<defs>',
         '<radialGradient id="d4halo"><stop offset="0" stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#c8a0f0" stop-opacity="0"/></radialGradient>',
         '<linearGradient id="d4sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5aa8"/><stop offset=".45" stop-color="#8ab8e8"/><stop offset=".72" stop-color="#f8e6b0"/><stop offset="1" stop-color="#ffd68a"/></linearGradient>',
         '<linearGradient id="d4mead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ac878"/><stop offset="1" stop-color="#4a8a58"/></linearGradient>',
         f'<clipPath id="d4door"><path d="{arch}"/></clipPath>',
         '<filter id="d4soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>',
         '</defs>']
    # concentric light behind the door
    d.append(f'<circle cx="{cx}" cy="{cy}" r="230" fill="url(#d4halo)"/>')
    d.append(''.join(f'<circle cx="{cx}" cy="{cy}" r="{r0}" fill="none" stroke="#fff2c0" stroke-width="{w}" opacity="{o}"/>'
                     for r0, w, o in [(150, 2, .55), (178, 1.4, .4), (210, 1, .28), (246, .8, .18)]))
    # receding frames: the doorway as a tunnel into somewhere else
    for k, col, op in [(1.32, '#f4c860', .5), (1.16, '#ffd878', .7)]:
        w2, h2 = W*k, (bot - top)*k
        L2 = cx - w2/2; t2 = bot - h2
        d.append(f'<path d="M{f(L2)} {bot} V{f(t2 + w2/2)} A{f(w2/2)} {f(w2/2)} 0 0 1 {f(L2 + w2)} {f(t2 + w2/2)} V{bot}" fill="none" stroke="{col}" stroke-width="{f(6*k)}" opacity="{op}"/>')
    # the other place, seen through the door: a high cool sky, a warm horizon, far mountains, a meadow
    inside = [f'<rect x="{f(L)}" y="{top}" width="{W}" height="{bot - top}" fill="url(#d4sky)"/>',
              f'<circle cx="{cx + 22}" cy="{top + 150}" r="26" fill="#fff8e0" opacity=".95"/>',
              f'<circle cx="{cx + 22}" cy="{top + 150}" r="50" fill="#fff0c0" opacity=".35"/>']
    for i in range(14):  # stars fading into the high sky
        inside.append(f'<circle cx="{f(L + rnd.random()*W)}" cy="{f(top + rnd.random()*70)}" r="{f(rnd.uniform(.8, 1.8))}" fill="#fff" opacity="{rnd.uniform(.5, .95):.2f}"/>')
    inside.append(f'<path d="M{f(L)} {top + 186} L{f(L + 24)} {top + 160} L{f(L + 46)} {top + 176} L{f(L + 72)} {top + 150} L{f(L + 100)} {top + 172} L{f(Rr)} {top + 158} V{top + 200} H{f(L)} Z" fill="#8a7ab8" opacity=".75"/>')
    inside.append(f'<path d="M{f(L)} {top + 196} Q{cx} {top + 180} {f(Rr)} {top + 194} V{bot} H{f(L)} Z" fill="url(#d4mead)"/>')
    inside.append(f'<path d="M{cx} {bot} Q{cx - 6} {top + 230} {cx + 4} {top + 198}" stroke="#f4e0a8" stroke-width="10" fill="none" opacity=".75"/>')
    # three small figures walking away hand in hand, the child in the middle, and a cat behind
    fx, fy = cx + 2, top + 214
    for dx, hgt, col in [(-12, 16, '#2a2440'), (0, 10, '#3a2e4a'), (12, 17, '#2a2440')]:
        inside.append(f'<circle cx="{fx + dx}" cy="{f(fy - hgt - 2)}" r="{f(hgt*0.18 + 1.2)}" fill="{col}"/><rect x="{f(fx + dx - hgt*0.14)}" y="{f(fy - hgt)}" width="{f(hgt*0.28)}" height="{hgt}" rx="1.5" fill="{col}"/>')
    inside.append(f'<path d="M{fx - 9} {fy - 8} h18" stroke="#2a2440" stroke-width="1.2"/>')
    inside.append(f'<path d="M{fx - 22} {fy + 1} q2 -5 6 -4 l2 -2 l1 2 q2 0 2 3 z" fill="#3a3a44"/>')
    inside.append(f'<rect x="{f(L)}" y="{top}" width="{W}" height="{bot - top}" fill="#fff4d0" opacity=".14"/>')
    d.append(f'<g clip-path="url(#d4door)">{"".join(inside)}</g>')
    # the door's own frame: gold, glowing, warm at the base and cool at the top
    d.append(f'<path d="{arch}" fill="none" stroke="#ffe7a0" stroke-width="12" opacity=".35" filter="url(#d4soft)"/>')
    d.append(f'<path d="{arch}" fill="none" stroke="#e8b840" stroke-width="5"/>')
    d.append(f'<path d="M{f(L + 6)} {bot} V{top + W/2} A{W/2 - 6} {W/2 - 6} 0 0 1 {f(Rr - 6)} {top + W/2} V{bot}" fill="none" stroke="#fff6d0" stroke-width="2" opacity=".9"/>')
    # light spilling out across the floor of the circle, and drifting sparks
    d.append(f'<path d="M{f(L)} {bot} L{f(L - 70)} {bot + 70} L{f(Rr + 70)} {bot + 70} L{f(Rr)} {bot} Z" fill="#fff0b8" opacity=".35" filter="url(#d4soft)"/>')
    for _ in range(26):
        a = rnd.uniform(0, math.tau); dd = rnd.uniform(90, 220)
        d.append(f'<circle cx="{f(cx + math.cos(a)*dd)}" cy="{f(cy + math.sin(a)*dd*0.85)}" r="{f(rnd.uniform(1.2, 3.2))}" fill="#fffbe0" opacity="{rnd.uniform(.4, .9):.2f}"/>')
    light['art'].append(t({"raw": ''.join(d)}))
    save(r); return r

for fn in (hills, fire, circle):
    rr = fn()
    n = sum(1 for a in rr['art'] if a.get('detail4')) + sum(1 for h in rr['hotspots'] for a in (h.get('art') or []) if a.get('detail4'))
    kb = sum(len(json.dumps(a)) for a in rr['art'] if a.get('detail4')) + sum(len(json.dumps(a)) for h in rr['hotspots'] for a in (h.get('art') or []) if a.get('detail4'))
    print(rr['id'], '+', n, 'shapes', kb // 1024, 'KB')
