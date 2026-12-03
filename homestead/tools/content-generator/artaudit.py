"""Lists hotspots that have little or nothing drawn where they are.

A thing you can notice should be something you can see. This samples each hotspot's rect
on an 8x8 grid and counts how much of it falls inside a drawn shape (room art plus the
hotspot's own art). Background washes (plaster, planks, sky, grass, light) don't count.
Usage: python3 artaudit.py [MIN]   (default MIN 0.25 = a quarter of the rect covered)
Read-only. Prints one line per thinly drawn hotspot, then a count.
"""
import json, re, sys, os
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')
MIN = float(sys.argv[1]) if len(sys.argv) > 1 else 0.25
BG = {'plaster', 'planks', 'sky', 'range', 'forest', 'flatirons', 'vignette', 'rays', 'motes', 'glow', 'shadow', 'bg'}
WIDE = {'grass', 'speckle', 'soil', 'hay', 'straw', 'flowers', 'stones', 'path'}  # a wash when it spans the scene


def nums(s): return [float(x) for x in re.findall(r'-?\d+\.?\d*', s)]


def bbox(a):
    if not isinstance(a, dict): return []
    if a.get('group'):
        dx, dy = a.get('dx', 0), a.get('dy', 0)
        return [(b[0] + dx, b[1] + dy, b[2], b[3]) for g in a['group'] for b in bbox(g)]
    br = a.get('brush')
    if br in BG: return []
    if br in WIDE and a.get('area') and a['area'][2] * a['area'][3] > 1536 * 1024 * 0.2: return []
    if 'rect' in a:
        x, y, w, h = a['rect']
        if w * h > 1536 * 1024 * 0.25 or a.get('opacity', 1) < 0.3 or a.get('fill') == 'none' and not a.get('stroke'): return []
        return [(x, y, w, h)]
    if 'ellipse' in a: cx, cy, rx, ry = a['ellipse']; return [(cx - rx, cy - ry, 2 * rx, 2 * ry)]
    if 'circle' in a: cx, cy, r = a['circle']; return [(cx - r, cy - r, 2 * r, 2 * r)]
    if 'line' in a: x1, y1, x2, y2 = a['line']; return [(min(x1, x2) - 4, min(y1, y2) - 4, abs(x2 - x1) + 8, abs(y2 - y1) + 8)]
    if 'poly' in a:
        n = nums(str(a['poly'])); xs, ys = n[0::2], n[1::2]
        return [(min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys))] if xs else []
    if 'path' in a:
        p = a['path']; n = nums(p)
        if len(n) < 2: return []
        if re.search(r'[a-df-z]', p):  # relative commands: walk them roughly
            x, y = n[0], n[1]; xs, ys = [x], [y]
            for cmd, args in re.findall(r'([a-zA-Z])([^a-zA-Z]*)', p)[1:]:
                v = nums(args)
                if cmd in 'lmt' and len(v) >= 2: x += v[-2]; y += v[-1]
                elif cmd in 'qcs' and len(v) >= 2: x += v[-2]; y += v[-1]
                elif cmd in 'LMTQCS' and len(v) >= 2: x, y = v[-2], v[-1]
                elif cmd == 'h' and v: x += v[-1]
                elif cmd == 'v' and v: y += v[-1]
                elif cmd == 'H' and v: x = v[-1]
                elif cmd == 'V' and v: y = v[-1]
                xs.append(x); ys.append(y)
            return [(min(xs) - 6, min(ys) - 6, max(xs) - min(xs) + 12, max(ys) - min(ys) + 12)]
        xs, ys = n[0::2], n[1::2]
        return [(min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys))]
    if br:
        if 'area' in a: return [tuple(a['area'])]
        if 'x' in a and 'y' in a:
            s = a.get('s', 1) * 90; w = a.get('w', s); h = a.get('h', s)
            return [(a['x'] - w / 2, a['y'] - h, w, h * 1.4)]
    return []


def cover(rect, boxes):
    x, y, w, h = rect; n = 0
    for i in range(8):
        for j in range(8):
            px, py = x + w * (i + .5) / 8, y + h * (j + .5) / 8
            if any(bx <= px <= bx + bw and by <= py <= by + bh for bx, by, bw, bh in boxes): n += 1
    return n / 64


if __name__ == '__main__':
    bad = 0
    for f in json.load(open(os.path.join(C, 'index.json')))['rooms']:
        r = json.load(open(os.path.join(C, 'rooms', f)))
        if r.get('micro'): continue
        roomboxes = [b for a in r.get('art', []) for b in bbox(a)]
        for h in r['hotspots']:
            c = cover(h['rect'], roomboxes + [b for a in h.get('art', []) for b in bbox(a)])
            if c < MIN:
                bad += 1
                print(f"{r['id']:14} {h['id']:18} {c:.2f} {h['rect']} {h.get('name')}{' (if)' if h.get('if') else ''}")
    print('thinly drawn:', bad)
    # things stacked on each other: one hotspot mostly inside a bigger one, with no art of its own
    for f in json.load(open(os.path.join(C, 'index.json')))['rooms']:
        r = json.load(open(os.path.join(C, 'rooms', f)))
        hs = [h for h in r['hotspots'] if not h.get('if')]
        for a in hs:
            for b in hs:
                if a['id'] == b['id'] or a['rect'][2] * a['rect'][3] > b['rect'][2] * b['rect'][3]: continue
                own = [x for s2 in a.get('art', []) for x in bbox(s2)]
                if cover(a['rect'], [tuple(b['rect'])]) >= 0.6 and cover(a['rect'], own) < 0.2:
                    print(f"  stacked: {r['id']}: {a['id']} sits inside {b['id']}")
