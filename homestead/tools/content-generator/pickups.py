"""Things you pick up leave the picture while you carry them.

The fire plough (board and stick) and the clay ember pot were painted into the fire circle
with no condition, so they stayed in the scene after you took them. Safe to re-run.
"""
import json, os
p = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms', 'fire.json')
r = json.load(open(p))
n = 0
for a in r['art']:
    s = json.dumps(a)
    if a.get('rect') == [300, 600, 200, 40] or a.get('line') == [320, 590, 480, 580] or (a.get('raw', '').startswith('<path d="M312 619')):
        a['if'] = {"notHas": "fire_plough"}; n += 1
    if (a.get('rect') == [1100, 600, 120, 80] and a.get('fill') == '#b4683a') or 'cx="1162" cy="690"' in a.get('raw', ''):
        a['if'] = {"notHas": "ember_pot"}; n += 1
json.dump(r, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
print('pickups: conditioned', n, 'shapes')
