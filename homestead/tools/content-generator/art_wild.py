"""Richer paintings for the wild rooms: river, orchard, hills, trailhead.

Adds Front Range detail in the gaps between hotspots: ponderosa on the far slopes, scrub oak,
mullein, blue grama and bluestem seed heads, seasonal wildflowers (pasqueflower and penstemon
in spring, blanketflower and bee balm in summer, rabbitbrush and asters in fall), cobbles and
riffles in the creek, red sandstone outcrops on the hogback, waterbars on the trail.

Every added shape carries "detail2": 1. Re-running strips those first, then adds them again,
so the script is safe to re-run. Only the `art` arrays are touched; other keys are kept."""
import json, os, random, math

C = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
MARK = 'detail2'
PH = ['Late Spring', 'Early Summer', 'High Summer', 'Late Summer', 'Early Fall', 'First Frost']
def when(*names): return {"phaseIs": list(names)}
def f(v): return f'{v:.1f}'.rstrip('0').rstrip('.')


# ---------------- raw SVG pieces ----------------
def mullein(x, y, s=1.0, seed=1):
    """Common mullein: a felted gray-green rosette, then a tall spike with yellow flowers in summer
    and a dark dead stalk standing through fall and winter."""
    R = random.Random(seed); k = s; o = []
    ros = f'<ellipse cx="{f(x + 4)}" cy="{f(y + 3)}" rx="{f(34 * k)}" ry="{f(6 * k)}" fill="#2a1c10" opacity=".2"/>'
    for i in range(9):
        a = math.pi + (i / 8) * math.pi + R.uniform(-.15, .15); L = R.uniform(20, 32) * k
        cx, cy = x + math.cos(a) * L * .6, y + math.sin(a) * L * .32
        ros += f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(L * .55)}" ry="{f(L * .22)}" fill="{R.choice(["#9aaa88", "#a8b494", "#8e9e7e"])}" transform="rotate({f(math.degrees(a))} {f(cx)} {f(cy)})"/>'
    ros += f'<ellipse cx="{f(x - 6 * k)}" cy="{f(y - 6 * k)}" rx="{f(10 * k)}" ry="{f(4 * k)}" fill="#e8ecd8" opacity=".35"/>'
    o.append({"raw": ros})
    H = R.uniform(110, 150) * k
    stalk = f'<path d="M{f(x)} {f(y - 4)} q{f(3 * k)} {f(-H * .5)} {f(1 * k)} {f(-H)}" stroke="#8a9a6a" stroke-width="{f(5 * k)}" fill="none" stroke-linecap="round"/>'
    for i in range(8):
        sy = y - 20 * k - i * 9 * k
        stalk += f'<ellipse cx="{f(x + (6 if i % 2 else -6) * k)}" cy="{f(sy)}" rx="{f(9 * k)}" ry="{f(3.5 * k)}" fill="#9aaa88" transform="rotate({-30 if i % 2 else 30} {f(x)} {f(sy)})"/>'
    fl = ''
    for i in range(16):
        fy = y - H * .55 - i * H * .028
        fl += f'<circle cx="{f(x + 1 + R.uniform(-5, 5) * k)}" cy="{f(fy)}" r="{f(R.uniform(2.6, 3.8) * k)}" fill="{R.choice(["#f2d848", "#e8c830", "#f8e070"])}"/>'
    dead = f'<path d="M{f(x)} {f(y - 4)} q{f(3 * k)} {f(-H * .5)} {f(1 * k)} {f(-H)}" stroke="#4a3a28" stroke-width="{f(5 * k)}" fill="none" stroke-linecap="round"/>'
    for i in range(14):
        dead += f'<circle cx="{f(x + 1 + R.uniform(-4, 4) * k)}" cy="{f(y - H * .5 - i * H * .034)}" r="{f(3 * k)}" fill="#3a2c1e"/>'
    o.append({"raw": stalk, "if": when(*PH[1:4])})
    o.append({"raw": fl, "if": when('High Summer', 'Late Summer')})
    o.append({"raw": dead, "if": when('Early Fall', 'First Frost')})
    return o


def scruboak(x, y, w=140, h=70, seed=1):
    """Gambel oak: a dense low thicket of small dark leaves; rust and copper in fall, gray twigs at frost."""
    R = random.Random(seed); out = []
    sh = f'<ellipse cx="{f(x + 8)}" cy="{f(y + 4)}" rx="{f(w * .55)}" ry="{f(h * .14)}" fill="#2a1c10" opacity=".22"/>'
    twigs = ''
    for i in range(int(w / 9)):
        tx = x + R.uniform(-w / 2, w / 2); th = R.uniform(.5, 1) * h
        twigs += f'<path d="M{f(tx)} {f(y)} q{f(R.uniform(-8, 8))} {f(-th * .5)} {f(R.uniform(-14, 14))} {f(-th)}" stroke="#5a4a3a" stroke-width="{f(R.uniform(1.4, 2.6))}" fill="none"/>'
    out.append({"raw": sh + twigs})
    for cols, cond in ((['#4e6a34', '#5c7a3c', '#3e5a2c', '#6a8a44'], when(*PH[:4])),
                       (['#a8562a', '#c06a2a', '#8a4422', '#c8882e', '#6a6a30'], when('Early Fall')),
                       (['#8a6a4a', '#7a5a3e'], when('First Frost'))):
        R2 = random.Random(seed * 7); lv = ''
        n = int(w * h / 55) if cond["phaseIs"] != ['First Frost'] else int(w * h / 400)
        for i in range(n):
            a = R2.uniform(0, math.pi); d = math.sqrt(R2.random())
            lx = x + math.cos(a + math.pi) * d * w / 2; ly = y - math.sin(a) * d * h
            c = R2.choice(cols)
            lv += f'<ellipse cx="{f(lx)}" cy="{f(ly)}" rx="{f(R2.uniform(4, 7))}" ry="{f(R2.uniform(3, 5))}" fill="{c}" opacity=".93" transform="rotate({R2.randint(0, 180)} {f(lx)} {f(ly)})"/>'
        lv += f'<ellipse cx="{f(x - w * .15)}" cy="{f(y - h * .7)}" rx="{f(w * .25)}" ry="{f(h * .2)}" fill="#fff6d0" opacity=".12"/>'
        out.append({"raw": lv, "if": cond})
    return out


def grama(area, n=60, seed=1):
    """Blue grama: fine stems, each tipped with a curved 'eyelash' seed head."""
    x0, y0, w, h = area; R = random.Random(seed); o = ''
    for i in range(n):
        x = x0 + R.random() * w; y = y0 + R.random() * h; d = (y - y0) / max(h, 1)
        L = (16 + R.random() * 16) * (.6 + d * .7); lean = R.uniform(-5, 5)
        tx, ty = x + lean, y - L
        o += f'<path d="M{f(x)} {f(y)} q{f(lean * .3)} {f(-L * .6)} {f(lean)} {f(-L)}" stroke="#a89a68" stroke-width=".9" fill="none" opacity=".6"/>'
        o += f'<path d="M{f(tx)} {f(ty)} q{f(5 + d * 3)} {f(-1)} {f(8 + d * 5)} {f(4)}" stroke="#7a6a4a" stroke-width="{f(1.4 + d * .6)}" fill="none" stroke-linecap="round" opacity=".6"/>'
    return o


def B(area, n, seed):
    """Bluestem through the year: blue-green leafy stems until midsummer, then tall coppery
    stems with turkey-foot seed heads into fall and winter."""
    return [{"raw": bluestem(area, n, seed, '#6a8a78', heads=False), "if": when(*PH[:2])},
            {"raw": bluestem(area, n, seed, '#7a8a6a'), "if": when('High Summer')},
            {"raw": bluestem(area, n, seed, '#a8704e'), "if": when(*PH[3:5])},
            {"raw": bluestem(area, n, seed, '#9a7a62'), "if": when('First Frost')}]


def Gr(area, n, seed):
    """Blue grama sets its eyelash seed heads from midsummer on."""
    return [{"raw": grama(area, n, seed), "if": when(*PH[2:])}]


def bluestem(area, n=40, seed=1, col='#8a5a4a', heads=True):
    """Big bluestem and little bluestem: tall stems, turkey-foot seed heads, coppery in fall."""
    x0, y0, w, h = area; R = random.Random(seed); o = ''
    for i in range(n):
        x = x0 + R.random() * w; y = y0 + R.random() * h; d = (y - y0) / max(h, 1)
        L = (36 + R.random() * 36) * (.6 + d * .7); lean = R.uniform(-9, 9)
        tx, ty = x + lean, y - L
        o += f'<path d="M{f(x)} {f(y)} q{f(lean * .2)} {f(-L * .6)} {f(lean)} {f(-L)}" stroke="{col}" stroke-width="{f(1.1 + d)}" fill="none" opacity=".75"/>'
        for j in ((-1, 0, 1) if heads else ()):
            o += f'<path d="M{f(tx)} {f(ty)} l{f(j * 4)} {f(-8 - d * 4)}" stroke="{col}" stroke-width="{f(1.2 + d * .6)}" fill="none" opacity=".8"/>'
    return o


def blooms(area, n, cols, seed, kind='daisy'):
    """Small clumps of wildflowers. kind: daisy (blanketflower, aster), spike (penstemon), puff (bee balm)."""
    x0, y0, w, h = area; R = random.Random(seed); o = ''
    for i in range(n):
        cx = x0 + R.random() * w; cy = y0 + R.random() * h; d = (cy - y0) / max(h, 1); sc = .7 + d * .7
        for j in range(R.randint(2, 4)):
            x = cx + R.uniform(-12, 12) * sc; L = R.uniform(10, 22) * sc; y = cy + R.uniform(-3, 3)
            tx = x + R.uniform(-3, 3); ty = y - L; c = R.choice(cols)
            o += f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(tx)}" y2="{f(ty)}" stroke="#5a7a3a" stroke-width="{f(1.2 * sc)}"/>'
            if kind == 'spike':
                for q in range(5): o += f'<ellipse cx="{f(tx + (1.6 if q % 2 else -1.6) * sc)}" cy="{f(ty + q * 3 * sc)}" rx="{f(1.8 * sc)}" ry="{f(2.6 * sc)}" fill="{c}"/>'
            elif kind == 'puff':
                for q in range(7): a = q / 7 * 6.283; o += f'<line x1="{f(tx)}" y1="{f(ty)}" x2="{f(tx + math.cos(a) * 4.5 * sc)}" y2="{f(ty + math.sin(a) * 4.5 * sc)}" stroke="{c}" stroke-width="{f(1.6 * sc)}" stroke-linecap="round"/>'
            elif kind == 'cup':
                o += f'<path d="M{f(tx - 4 * sc)} {f(ty - 4 * sc)} q{f(4 * sc)} {f(9 * sc)} {f(8 * sc)} 0 z" fill="{c}"/><circle cx="{f(tx)}" cy="{f(ty - 1 * sc)}" r="{f(1.3 * sc)}" fill="#f2d040"/>'
            else:
                r = R.uniform(2.6, 4) * sc
                o += f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(r)}" fill="{c}"/>'
                if c in ('#c8402a', '#d0502e'): o += f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(r * .9)}" fill="none" stroke="#f0c040" stroke-width="{f(r * .45)}"/>'
                o += f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(r * .38)}" fill="#7a4a1a"/>'
    return o


def leaves_litter(area, n, cols, seed):
    x0, y0, w, h = area; R = random.Random(seed); o = ''
    for i in range(n):
        x = x0 + R.random() * w; y = y0 + R.random() * h
        o += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(R.uniform(2.5, 5))}" ry="{f(R.uniform(1.5, 2.5))}" fill="{R.choice(cols)}" opacity=".8" transform="rotate({R.randint(0, 180)} {f(x)} {f(y)})"/>'
    return o


def outcrop(x, y, w, h, seed=1):
    """A hogback of red Fountain sandstone: slabs tilted up toward the mountains, a steep face on
    the plains side and a long dip slope behind, the rock of the Flatirons."""
    R = random.Random(seed); o = f'<ellipse cx="{f(x + w * .5)}" cy="{f(y + 3)}" rx="{f(w * .58)}" ry="{f(h * .1)}" fill="#2a1c10" opacity=".18"/>'
    n = 6
    for i in range(n):
        sw = w / n * R.uniform(1.2, 1.6); sx = x + i * w / n * .95; sh = h * R.uniform(.5, 1)
        top = (sx + sw * .78, y - sh)
        pts = f'{f(sx)},{f(y)} {f(top[0])},{f(top[1])} {f(top[0] + sw * .08)},{f(top[1] + sh * .08)} {f(sx + sw)},{f(y)}'
        c = R.choice(['#b06a50', '#a86248', '#b87458', '#9e5c44'])
        o += f'<polygon points="{pts}" fill="{c}"/>'
        o += f'<polygon points="{f(top[0])},{f(top[1])} {f(top[0] + sw * .08)},{f(top[1] + sh * .08)} {f(sx + sw)},{f(y)} {f(sx + sw * .86)},{f(y)}" fill="#4a2018" opacity=".32"/>'
        for b in range(1, 4):
            t = b / 4
            o += f'<line x1="{f(sx + sw * .1 * t + (top[0] - sx) * t)}" y1="{f(y - sh * t)}" x2="{f(sx + sw * (.86 + .06 * t) - sw * .05)}" y2="{f(y - sh * t * .25)}" stroke="#7a3828" stroke-width="1" opacity=".3"/>'
        o += f'<path d="M{f(sx + sw * .15)} {f(y - sh * .15)} L{f(top[0])} {f(top[1])}" stroke="#f0c8a8" stroke-width="1.6" opacity=".35"/>'
    o += f'<rect x="{f(x - 20)}" y="{f(y - h - 4)}" width="{f(w * 1.3)}" height="{f(h + 8)}" fill="#c8d0c8" opacity=".14"/>'
    return o


def far_pines(x0, x1, y0, y1, n, seed, col='#3a5236', op=.7):
    """Ponderosa dotted across a far slope: small dark cones with a lighter sunlit side."""
    R = random.Random(seed); o = ''
    pts = sorted([(R.uniform(y0, y1), R.uniform(x0, x1)) for _ in range(n)])
    for y, x in pts:
        k = .35 + (y - y0) / max(y1 - y0, 1) * .45; h = 46 * k * R.uniform(.8, 1.2); w = 13 * k
        o += f'<polygon points="{f(x)},{f(y - h)} {f(x - w)},{f(y)} {f(x + w)},{f(y)}" fill="{col}" opacity="{op}"/>'
        o += f'<polygon points="{f(x)},{f(y - h)} {f(x - w)},{f(y)} {f(x - w * .2)},{f(y)}" fill="#7a9a5a" opacity=".25"/>'
        o += f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x)}" y2="{f(y + 5 * k)}" stroke="#4a3020" stroke-width="{f(2.5 * k)}"/>'
    return o


def riffles(pts, seed):
    """Glints and V-shaped riffles where the creek runs over cobbles."""
    R = random.Random(seed); o = ''
    for (x, y) in pts:
        for j in range(3):
            dx = R.uniform(-20, 20); dy = R.uniform(-6, 6); L = R.uniform(14, 28)
            o += f'<path d="M{f(x + dx - L)} {f(y + dy)} q{f(L)} {f(-5)} {f(L * 2)} 0" stroke="#f4f8fa" stroke-width="{f(R.uniform(1.4, 2.4))}" fill="none" opacity="{f(R.uniform(.45, .8))}" stroke-linecap="round"/>'
        o += f'<path d="M{f(x - 26)} {f(y - 8)} L{f(x)} {f(y + 2)} L{f(x + 26)} {f(y - 8)}" stroke="#dfeef4" stroke-width="1.4" fill="none" opacity=".5"/>'
    return o


def wet_cobbles(area, n, seed):
    x0, y0, w, h = area; R = random.Random(seed); o = ''
    for i in range(n):
        x = x0 + R.random() * w; y = y0 + R.random() * h; r = R.uniform(4, 10)
        c = R.choice(['#8a8078', '#a09488', '#7a7068', '#b0a090', '#8a7060'])
        o += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r * 1.4)}" ry="{f(r * .8)}" fill="{c}"/><ellipse cx="{f(x - r * .4)}" cy="{f(y - r * .3)}" rx="{f(r * .5)}" ry="{f(r * .25)}" fill="#fff" opacity=".4"/>'
    return o


def driftwood(x, y, L, ang, seed):
    R = random.Random(seed); a = math.radians(ang); dx, dy = math.cos(a) * L, math.sin(a) * L
    o = f'<ellipse cx="{f(x + dx / 2 + 6)}" cy="{f(y + dy / 2 + 8)}" rx="{f(L * .55)}" ry="7" fill="#2a1c10" opacity=".22"/>'
    o += f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x + dx)}" y2="{f(y + dy)}" stroke="#a89c8a" stroke-width="16" stroke-linecap="round"/>'
    o += f'<line x1="{f(x)}" y1="{f(y - 4)}" x2="{f(x + dx)}" y2="{f(y + dy - 4)}" stroke="#d8d0c0" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
    for i in range(5):
        t = R.uniform(.1, .9); o += f'<line x1="{f(x + dx * t)}" y1="{f(y + dy * t)}" x2="{f(x + dx * t + R.uniform(-10, 18))}" y2="{f(y + dy * t - R.uniform(14, 26))}" stroke="#9a8e7c" stroke-width="4" stroke-linecap="round"/>'
    for i in range(6):
        t = R.uniform(0, 1); o += f'<line x1="{f(x + dx * t)}" y1="{f(y + dy * t + 3)}" x2="{f(x + dx * t + 14)}" y2="{f(y + dy * t + 3)}" stroke="#6a5e50" stroke-width="1" opacity=".6"/>'
    return o


def sedges(area, n, seed, col='#5a7a3a'):
    x0, y0, w, h = area; R = random.Random(seed); o = ''
    for i in range(n):
        x = x0 + R.random() * w; y = y0 + R.random() * h; L = R.uniform(18, 40); lean = R.uniform(-10, 10)
        o += f'<path d="M{f(x)} {f(y)} q{f(lean * .2)} {f(-L * .6)} {f(lean)} {f(-L)}" stroke="{col}" stroke-width="{f(R.uniform(1.6, 2.8))}" fill="none" stroke-linecap="round" opacity=".85"/>'
    return o


def waterbar(x, y, w, ang=-6):
    a = math.radians(ang); dx, dy = math.cos(a) * w, math.sin(a) * w
    o = f'<line x1="{f(x)}" y1="{f(y + 5)}" x2="{f(x + dx)}" y2="{f(y + dy + 5)}" stroke="#2a1c10" stroke-width="10" opacity=".22" stroke-linecap="round"/>'
    o += f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x + dx)}" y2="{f(y + dy)}" stroke="#6a4a30" stroke-width="11" stroke-linecap="round"/>'
    o += f'<line x1="{f(x)}" y1="{f(y - 3)}" x2="{f(x + dx)}" y2="{f(y + dy - 3)}" stroke="#a88a62" stroke-width="3" opacity=".6" stroke-linecap="round"/>'
    o += f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="4" ry="5" fill="#c8a878"/><ellipse cx="{f(x + dx)}" cy="{f(y + dy)}" rx="4" ry="5" fill="#c8a878"/>'
    return o


def edge_stones(pts, seed):
    R = random.Random(seed); o = ''
    for (x, y) in pts:
        r = R.uniform(6, 11) * (.6 + (y - 560) / 900)
        o += f'<ellipse cx="{f(x + 3)}" cy="{f(y + 3)}" rx="{f(r * 1.5)}" ry="{f(r * .5)}" fill="#2a1c10" opacity=".2"/><ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r * 1.4)}" ry="{f(r * .85)}" fill="{R.choice(["#9a948a", "#aaa498", "#8a847a"])}"/><ellipse cx="{f(x - r * .4)}" cy="{f(y - r * .35)}" rx="{f(r * .5)}" ry="{f(r * .25)}" fill="#fff" opacity=".3"/>'
    return o


def along(d_pts, n, off, seed, jitter=6):
    """Points along a polyline, offset sideways."""
    R = random.Random(seed); out = []
    for i in range(n):
        t = i / max(n - 1, 1) * (len(d_pts) - 1); j = min(int(t), len(d_pts) - 2); u = t - j
        (x0, y0), (x1, y1) = d_pts[j], d_pts[j + 1]
        out.append((x0 + (x1 - x0) * u + off * (.5 + (y0 + (y1 - y0) * u - 560) / 600) + R.uniform(-jitter, jitter), y0 + (y1 - y0) * u + R.uniform(-3, 3)))
    return out


def sunlight(x, y, rx, ry, op=.16):
    gid = f'sunw{x}_{y}'
    return {"raw": f'<defs><radialGradient id="{gid}"><stop offset="0" stop-color="#fff2c8" stop-opacity="{op * 1.6:.2f}"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></radialGradient></defs><ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="url(#{gid})"/>'}


def far_cottonwoods(trees, seed):
    """A gallery of cottonwoods far down the creek: soft crowns on short trunks, gold in fall."""
    out = []
    for cols, cond in ((['#7a9a58', '#8aa860', '#6a8a4a'], when(*PH[:4])), (['#e0b030', '#d8a030', '#e8c050'], when('Early Fall')), (None, when('First Frost'))):
        R = random.Random(seed); o = ''
        for x, y, k in trees:
            o += f'<path d="M{f(x - 3 * k)} {f(y)} L{f(x - 2 * k)} {f(y - 34 * k)} L{f(x + 2 * k)} {f(y - 34 * k)} L{f(x + 3 * k)} {f(y)} Z" fill="#6a5a48"/>'
            if cols is None:
                for b in range(5): o += f'<line x1="{f(x)}" y1="{f(y - 30 * k)}" x2="{f(x + R.uniform(-30, 30) * k)}" y2="{f(y - R.uniform(60, 80) * k)}" stroke="#7a6a58" stroke-width="{f(1.6 * k)}"/>'
                continue
            for i in range(26):
                a = R.uniform(0, 6.283); d = math.sqrt(R.random()) * 38 * k
                cx, cy = x + math.cos(a) * d * 1.2, y - 62 * k + math.sin(a) * d * .8
                o += f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(R.uniform(8, 13) * k)}" ry="{f(R.uniform(6, 10) * k)}" fill="{R.choice(cols)}" opacity=".85"/>'
            o += f'<ellipse cx="{f(x - 12 * k)}" cy="{f(y - 76 * k)}" rx="{f(16 * k)}" ry="{f(10 * k)}" fill="#fff6d0" opacity=".18"/>'
        out.append({"raw": f'<g opacity=".8">{o}</g>', "if": cond})
    return out


# ---------------- per-room additions: (anchor predicate, shapes) ----------------
def raw(s, cond=None):
    d = {"raw": s}
    if cond: d["if"] = cond
    return d


FALL = when('Early Fall', 'First Frost')
SUMMER = when('Early Summer', 'High Summer', 'Late Summer')
SPRING = when('Late Spring', 'Early Summer')

ROOMS = {}

# River: cottonwood gallery downstream, sedges and cobbles at the banks, riffles, a driftwood log,
# willow-shaded shallows, wildflowers on the near bank, cottonwood leaves on the water in fall.
ROOMS['river'] = [
    (lambda a: a.get('brush') == 'forest', [
        *far_cottonwoods([(640, 420, 1), (760, 428, .8), (880, 422, .9), (1010, 430, .75), (1120, 426, .7)], 141),
        raw(far_pines(420, 1100, 400, 440, 24, 145, op=.5)),
    ]),
    (lambda a: a.get('brush') == 'grass' and a.get('area', [0, 0])[1] == 450, [
        *B([660, 470, 160, 120], 22, 151),
        *Gr([1340, 470, 190, 120], 40, 152),
        raw(blooms([680, 520, 140, 70], 6, ['#c8402a', '#d0502e', '#e8b030'], 153), SUMMER),
        raw(blooms([1350, 500, 170, 90], 5, ['#9a7ad8', '#b48ae0'], 154, 'puff'), when('High Summer', 'Late Summer')),
        raw(blooms([1350, 500, 170, 90], 7, ['#8a6ac8', '#a08ad8'], 155), when('Early Fall')),
        {"brush": "bush", "x": 1420, "y": 560, "r": 38, "kind": "rabbitbrush", "seed": 156},
    ]),
    (lambda a: a.get('brush') == 'river', [
        raw(riffles([(160, 670), (420, 690), (720, 690), (1000, 676), (1300, 712), (1480, 728)], 161)),
        raw(wet_cobbles([0, 728, 300, 26], 26, 162) + wet_cobbles([700, 734, 260, 24], 22, 163) + wet_cobbles([1200, 752, 300, 24], 22, 164)),
        raw(wet_cobbles([60, 614, 340, 16], 18, 165) + wet_cobbles([700, 628, 300, 14], 14, 166)),
        raw(sedges([0, 600, 160, 30], 26, 167) + sedges([640, 610, 180, 30], 22, 168) + sedges([870, 760, 100, 30], 16, 169) + sedges([1180, 770, 110, 40], 18, 170)),
        raw('<path d="M0 600 Q300 640 620 664 T1240 664 L1536 700" stroke="#ffffff" stroke-width="3" fill="none" opacity=".18"/>'),
        raw(leaves_litter([40, 640, 1450, 80], 40, ['#e8b030', '#d8a030', '#c88a28'], 171), when('Early Fall')),
        raw('<path d="M0 600 Q200 630 400 650 L400 660 Q200 640 0 612 Z" fill="#f4f8fa" opacity=".55"/><path d="M1300 700 Q1420 712 1536 732 L1536 744 Q1420 724 1300 712 Z" fill="#f4f8fa" opacity=".55"/>', when('First Frost')),
    ]),
    (None, [
        raw(driftwood(30, 800, 150, -8, 181)),
        *Gr([0, 930, 600, 90], 50, 182), *B([880, 900, 300, 120], 26, 183),
        raw(blooms([20, 930, 140, 80], 6, ['#f4f0e8', '#e8e0f0'], 184), SPRING),
        raw(blooms([880, 930, 300, 80], 7, ['#7a6ad8', '#6a8ad8'], 185, 'spike'), SPRING),
        raw(blooms([880, 930, 300, 80], 7, ['#c8402a', '#d0502e', '#f0c040'], 186), when('High Summer', 'Late Summer')),
        raw(leaves_litter([0, 760, 1536, 260], 70, ['#e8b030', '#d8a030', '#b08028'], 187), FALL),
        sunlight(560, 790, 260, 40, .14),
    ]),
]

# Orchard: mulch rings and comfrey at each tree's drip line, a mown path, clover, ponderosa on
# the ridge, a bluebird box on a post, windfall leaves in fall, wildflowers along the fence.
ROOMS['orchard'] = [
    (lambda a: a.get('brush') == 'forest', [
        raw(far_pines(0, 1536, 420, 470, 40, 201, op=.55)),
    ]),
    (lambda a: a.get('brush') == 'flowers', [
        raw('<path d="M560 1024 Q620 820 700 700 Q730 650 760 620 L840 620 Q820 680 820 720 Q820 840 980 1024 Z" fill="#c8c08a" opacity=".28"/>'),
        raw(''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#7a5a3a" opacity=".45"/><ellipse cx="{x}" cy="{y}" rx="{rx * .75}" ry="{ry * .7}" fill="#9a7a50" opacity=".4"/>' for x, y, rx, ry in ((300, 620, 110, 22), (700, 600, 120, 24), (1100, 628, 110, 22)))),
        raw(leaves_litter([200, 600, 200, 40], 50, ['#c8a060', '#8a6a3a', '#a88048'], 202) + leaves_litter([590, 580, 220, 40], 50, ['#c8a060', '#8a6a3a', '#a88048'], 203) + leaves_litter([1000, 606, 200, 40], 50, ['#c8a060', '#8a6a3a', '#a88048'], 204)),
        raw(''.join(f'<g>' + ''.join(f'<ellipse cx="{x + dx}" cy="{y - dy}" rx="13" ry="6" fill="{c}" transform="rotate({rot} {x + dx} {y - dy})"/>' for dx, dy, rot, c in ((-14, 4, -40, '#4e7a34'), (12, 6, 40, '#5a8a3c'), (0, 12, -80, '#4a7030'), (-22, 0, -10, '#5a8a3c'), (22, 0, 10, '#4e7a34'))) + '</g>' for x, y in ((210, 628), (395, 622), (610, 610), (1010, 636), (1190, 630))), when(*PH[:5])),
        raw(''.join(f'<circle cx="{x}" cy="{y - 18}" r="3" fill="#8a6ac8"/><circle cx="{x + 5}" cy="{y - 15}" r="2.6" fill="#9a7ad8"/>' for x, y in ((210, 628), (610, 610), (1190, 630))), when('Early Summer', 'High Summer')),
        raw(''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#f4f0f0"/><circle cx="{x}" cy="{y}" r="2" fill="#f0d0d8"/>' for x, y in ((150, 700), (180, 712), (930, 860), (960, 874), (1160, 980), (1188, 970), (1220, 990), (520, 690), (540, 700))), when(*PH[:4])),
        *Gr([0, 540, 1536, 60], 80, 205),
        raw(blooms([0, 540, 1536, 50], 14, ['#c8402a', '#d0502e', '#f0c040'], 206), SUMMER),
        raw(blooms([0, 540, 1536, 50], 12, ['#7a6ad8', '#6a8ad8'], 207, 'spike'), SPRING),
        raw(blooms([0, 540, 1536, 50], 14, ['#8a6ac8', '#a08ad8', '#f4f0e8'], 208), when('Early Fall')),
    ]),
    (lambda a: a.get('brush') == 'fence', [
        raw('<rect x="1494" y="440" width="12" height="94" fill="#6a4a30" rx="2"/><rect x="1478" y="400" width="44" height="52" fill="#8a6a48" rx="2"/><polygon points="1472,404 1500,384 1528,404" fill="#5a3d28"/><circle cx="1500" cy="420" r="7" fill="#2a1a10"/><rect x="1478" y="400" width="44" height="52" fill="none" stroke="#4a3020" stroke-width="2" rx="2"/>'),
    ]),
    (None, [
        *B([500, 900, 380, 124], 30, 211), *Gr([1050, 880, 480, 140], 50, 212),
        raw(leaves_litter([0, 640, 1536, 380], 90, ['#e8b030', '#d8802a', '#b8402a', '#c8a040'], 213), FALL),
        raw(blooms([1000, 900, 500, 110], 9, ['#f4f0e8', '#f0e8a0'], 214), SPRING),
        sunlight(700, 760, 380, 60, .12),
    ]),
]

# Hills: a red sandstone hogback across the middle distance, ponderosa scattered up the slopes,
# scrub oak thickets, mullein, grama and bluestem, a faint deer trail, pasqueflowers in spring,
# blanketflower in summer, asters and gold rabbitbrush in fall.
ROOMS['hills'] = [
    (lambda a: a.get('poly', '').startswith('0,520'), [
        raw('<path d="M0 520 L400 380 L800 460 L1200 360 L1536 440 L1536 470 L1200 392 L800 492 L400 412 L0 552 Z" fill="#c4b070" opacity=".5"/>'),
        raw(''.join(f'<path d="M{x0} {y0} Q{(x0 + x1) / 2} {min(y0, y1) - 6} {x1} {y1}" stroke="#8a7a48" stroke-width="2" fill="none" opacity=".35"/>' for x0, y0, x1, y1 in ((60, 560, 380, 450), (420, 430, 760, 500), (840, 520, 1180, 420), (1230, 430, 1500, 500), (100, 640, 300, 610), (900, 600, 1100, 560)))),
        raw(outcrop(400, 456, 300, 46, 221)),
        raw(outcrop(860, 430, 200, 38, 222)),
        raw(far_pines(300, 520, 400, 440, 8, 223) + far_pines(760, 1180, 380, 440, 14, 224) + far_pines(30, 260, 470, 520, 6, 225)),
        {"brush": "pine", "x": 980, "y": 370, "s": .5, "seed": 226},
        {"brush": "pine", "x": 1060, "y": 352, "s": .42, "seed": 227},
        raw('<path d="M1180 1024 Q1180 900 1260 820 Q1330 760 1400 720" stroke="#c8b480" stroke-width="10" fill="none" opacity=".55" stroke-linecap="round"/><path d="M1180 1024 Q1180 900 1260 820 Q1330 760 1400 720" stroke="#8a7448" stroke-width="2" stroke-dasharray="3 14" fill="none" opacity=".6"/>'),
    ]),
    (lambda a: a.get('brush') == 'grass' and a.get('area', [0, 0])[1] == 560, [
        *Gr([0, 560, 1536, 460], 90, 231),
        *B([380, 700, 300, 120], 26, 232), *B([1000, 560, 300, 80], 20, 233),
        raw(blooms([380, 700, 300, 120], 8, ['#b8a0e0', '#c8b0f0'], 234, 'cup'), when('Late Spring')),
        raw(blooms([0, 900, 260, 100], 6, ['#b8a0e0', '#c8b0f0'], 235, 'cup'), when('Late Spring')),
        raw(blooms([380, 720, 300, 100], 9, ['#c8402a', '#d0502e', '#f0c040'], 236), SUMMER),
        raw(blooms([20, 900, 260, 100], 6, ['#7a6ad8', '#6a8ad8'], 237, 'spike'), SPRING),
        raw(blooms([380, 720, 300, 100], 9, ['#8a6ac8', '#a08ad8'], 238), when('Early Fall')),
        {"brush": "bush", "x": 640, "y": 920, "r": 44, "kind": "rabbitbrush", "seed": 239},
        {"brush": "bush", "x": 1060, "y": 690, "r": 36, "kind": "rabbitbrush", "seed": 240},
    ]),
    (None, [
        *scruboak(1010, 540, 140, 60, 241),
        *scruboak(130, 560, 120, 50, 242),
        *scruboak(1450, 860, 160, 80, 243),
        *mullein(420, 960, 1.1, 244),
        *mullein(980, 660, .8, 245),
        *mullein(330, 640, .7, 246),
        sunlight(560, 700, 340, 70, .12),
    ]),
]

# Trailhead: waterbars and edge stones on the path, scrub oak and ponderosa on the slopes,
# mullein by the path, grama and bluestem, a trail register box, seasonal flowers.
TRAIL_L = [(560, 1024), (680, 860), (720, 740), (760, 640), (820, 560)]
TRAIL_R = [(900, 1024), (800, 880), (820, 760), (840, 660), (880, 560)]
ROOMS['trailhead'] = [
    (lambda a: a.get('brush') == 'flatirons', [
        raw(far_pines(1060, 1500, 420, 470, 22, 261, op=.6) + far_pines(300, 900, 440, 480, 18, 262, op=.5)),
    ]),
    (lambda a: a.get('brush') == 'path', [
        raw(waterbar(690, 846, 150, -10) + waterbar(724, 706, 110, -8) + waterbar(770, 620, 80, -6)),
        raw(edge_stones(along(TRAIL_L, 12, -8, 271), 272) + edge_stones(along(TRAIL_R, 12, 8, 273), 274)),
        raw('<path d="M600 1024 Q700 860 740 740" stroke="#efe0b8" stroke-width="14" fill="none" opacity=".3" stroke-linecap="round"/>'),
    ]),
    (lambda a: a.get('brush') == 'grass' and a.get('area', [0, 0])[1] == 550, [
        *Gr([0, 560, 1536, 460], 80, 281),
        *B([0, 600, 480, 220], 30, 282), *B([1100, 620, 430, 200], 26, 283),
        raw(blooms([60, 640, 340, 200], 9, ['#c8402a', '#d0502e', '#f0c040'], 284), SUMMER),
        raw(blooms([1080, 700, 400, 160], 8, ['#7a6ad8', '#6a8ad8'], 285, 'spike'), SPRING),
        raw(blooms([60, 640, 340, 200], 8, ['#b8a0e0', '#c8b0f0'], 286, 'cup'), when('Late Spring')),
        raw(blooms([1080, 700, 400, 160], 9, ['#8a6ac8', '#a08ad8'], 287), when('Early Fall')),
    ]),
    (None, [
        *scruboak(330, 600, 160, 60, 291),
        *scruboak(1460, 640, 150, 70, 292),
        *scruboak(1320, 720, 110, 50, 293),
        {"brush": "pine", "x": 300, "y": 430, "s": .55, "seed": 294},
        {"brush": "pine", "x": 1500, "y": 440, "s": .6, "seed": 295},
        *mullein(890, 880, 1.0, 296),
        *mullein(560, 700, .75, 297),
        raw('<rect x="1144" y="660" width="10" height="70" fill="#5a3d28"/><rect x="1130" y="634" width="38" height="32" fill="#7a5a3a" rx="2"/><polygon points="1126,636 1149,622 1172,636" fill="#4a3020"/><rect x="1136" y="644" width="26" height="4" fill="#3a2414"/>'),
        *B([960, 900, 260, 120], 24, 298), *Gr([180, 900, 360, 120], 40, 299),
        sunlight(760, 820, 300, 70, .13),
    ]),
]


def strip(lst):
    return [a for a in lst if not a.get(MARK)]


def tag(shapes):
    out = []
    for s in shapes:
        if s.get('raw') == '': continue
        s = dict(s); s[MARK] = 1; out.append(s)
    return out


for rid, plan in ROOMS.items():
    p = os.path.join(C, rid + '.json')
    room = json.load(open(p, encoding='utf-8'))
    art = strip(room['art'])
    for pred, shapes in plan:
        add = tag(shapes)
        if pred is None:
            art += add; continue
        idx = [i for i, a in enumerate(art) if not a.get(MARK) and pred(a)]
        assert idx, f'{rid}: anchor not found'
        i = idx[0] + 1
        while i < len(art) and art[i].get(MARK): i += 1
        art[i:i] = add
    fresh = json.load(open(p, encoding='utf-8'))  # re-read: keep anything another tool wrote meanwhile
    fresh['art'] = art
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(fresh, fh, indent=2, ensure_ascii=False)
    print(rid, 'art', len(art), 'added', sum(1 for a in art if a.get(MARK)))
