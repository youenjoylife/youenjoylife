"""Things you take once leave the picture, everywhere (generic pass).

For every hotspot that can be taken once (it has an `if` that hides it afterwards, and its
Take gives an item), any room art drawn entirely inside its area, with no condition of its
own, gets the hotspot's condition. Plus: the milk pail stays off its hook while you carry
it full; the goats are in one place at a time (barn, or pasture once turned out).
Safe to re-run.
"""
import json, os, re, glob
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
TAG = 'pickups2'

def bbox(a):
    if 'rect' in a: x, y, w, h = a['rect']; return x, y, x + w, y + h
    if 'ellipse' in a: cx, cy, rx, ry = a['ellipse']; return cx - rx, cy - ry, cx + rx, cy + ry
    if 'circle' in a: cx, cy, r = a['circle']; return cx - r, cy - r, cx + r, cy + r
    if 'line' in a: x1, y1, x2, y2 = a['line']; return min(x1, x2), min(y1, y2), max(x1, x2), max(y1, y2)
    s = a.get('poly') or a.get('path') or a.get('raw')
    if isinstance(s, str):
        nums = [float(n) for n in re.findall(r'(?<![#\w.])-?\d+(?:\.\d+)?', re.sub(r'(opacity|stroke-width|font-size|r|rx|ry)="[^"]*"', '', s))]
        if 'raw' in a:  # absolute coordinates from attributes and absolute path commands only
            xs = [float(v) for v in re.findall(r'\b(?:x|cx|x1|x2)="(-?\d+(?:\.\d+)?)"', s)] + [float(v) for v in re.findall(r'M\s*(-?\d+(?:\.\d+)?)', s)]
            ys = [float(v) for v in re.findall(r'\b(?:y|cy|y1|y2)="(-?\d+(?:\.\d+)?)"', s)] + [float(v) for v in re.findall(r'M\s*-?\d+(?:\.\d+)?[ ,](-?\d+(?:\.\d+)?)', s)]
            if xs and ys: return min(xs), min(ys), max(xs), max(ys)
            return None
        if len(nums) >= 4:
            xs, ys = nums[0::2], nums[1::2]; return min(xs), min(ys), max(xs), max(ys)
    if 'x' in a and 'y' in a: return a['x'] - 10, a['y'] - 10, a['x'] + 10, a['y'] + 10
    return None

report = []
for f in sorted(glob.glob(os.path.join(C, 'rooms', '*.json'))):
    r = json.load(open(f)); changed = False
    for h in r['hotspots']:
        cond = h.get('if')
        take = json.dumps(h['actions'].get('take', ''))
        if not cond or '"give"' not in take: continue
        if any(k in json.dumps(cond) for k in ('phase', 'act', 'friend', 'carcass', 'hung')): continue
        x, y, w, hh = h['rect']; pad = 12
        for a in r['art']:
            if a.get('if') and a.get('tag') != TAG: continue
            b = bbox(a)
            if not b: continue
            if b[0] >= x - pad and b[1] >= y - pad and b[2] <= x + w + pad and b[3] <= y + hh + pad and (b[2] - b[0]) * (b[3] - b[1]) < w * hh * 1.2:
                if a.get('if') != cond: a['if'] = cond; a['tag'] = TAG; changed = True; report.append(f"{r['id']}:{h['id']}")
    if changed:
        json.dump(r, open(f, 'w'), indent=2, ensure_ascii=False); open(f, 'a').write('\n')

# the milk pail: off its hook while you carry it, empty or full
p = os.path.join(C, 'rooms', 'barn.json'); b = json.load(open(p))
for h in b['hotspots']:
    if h['id'] == 'pailhook': h['if'] = {"notHas": ["pail", "milk"]}
# the goats: in the barn, or out on pasture, never both
for a in b['art']:
    if a.get('brush') == 'goat' and a.get('x') in (300, 1150):
        a['if'] = {"notFlag": "goatsOut"} if a['x'] == 300 else {"all": [{"notFlag": "goatsOut"}, {"notFlag": "brambleGone"}]}
for h in b['hotspots']:
    if h['id'] in ('goats', 'juniper'):
        look = h['actions'].get('look')
        rules = look if isinstance(look, list) else [look]
        rules = [x for x in rules if not (isinstance(x, dict) and x.get('tag') == TAG)]
        h['actions']['look'] = [{"tag": TAG, "if": {"flag": "goatsOut"}, "text": "The pen is empty. The does are out on pasture. When it's milking time, rattle the grain can at the gate and they'll come."}] + rules
    if h['id'] == 'stanchion':
        mk = [x for x in h['actions']['make'] if not (isinstance(x, dict) and x.get('tag') == TAG)]
        h['actions']['make'] = [{"tag": TAG, "if": {"flag": "goatsOut"}, "text": "You rattle the grain can at the pasture gate. Juniper and Bramble come at a run, shouldering each other through the gap, and Juniper hops up onto the stand like it was her idea. Now you can milk.", "do": [{"unset": ["goatsOut", "barnGateOpen"]}]}] + mk
json.dump(b, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
print('pickups2:', len(report), 'shapes now leave with their thing:', sorted(set(report)))
