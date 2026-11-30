"""How things move when you open, close or take them.

Each tagged hotspot gets `anim: {type, hinge, inside}`:
  type   door (swings on a side hinge), lid (flips up from the top), flap (drops from
         the bottom), drawer (slides out toward you), curtain (draws aside)
  hinge  left or right, for doors
  inside dark, cold (refrigerator light), warm (fire or lamplight), sky (daylight)
The UI cuts the thing out of the painting and moves it. A locked door rattles instead.
Safe to re-run.
"""
import json, os
R = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
A = {
  ('gate', 'gate'): {"type": "door", "hinge": "left", "inside": "sky"},
  ('gate', 'mailbox'): {"type": "flap", "inside": "dark"},
  ('apartment', 'door'): {"type": "door", "hinge": "right", "inside": "sky"},
  ('apartment', 'fridge'): {"type": "door", "hinge": "left", "inside": "dark"},
  ('apartment', 'window'): {"type": "door", "hinge": "left", "inside": "sky"},
  ('kitchen', 'fridge'): {"type": "door", "hinge": "left", "inside": "dark"},
  ('kitchen', 'carveddoor'): {"type": "door", "hinge": "left", "inside": "warm"},
  ('kitchen', 'pantrydoor'): {"type": "curtain", "inside": "dark"},
  ('kitchen', 'woodbox'): {"type": "lid", "inside": "dark"},
  ('kitchen', 'recipebox'): {"type": "lid", "inside": "dark"},
  ('kitchen', 'matches'): {"type": "lid", "inside": "dark"},
  ('barn', 'gate'): {"type": "door", "hinge": "right", "inside": "sky"},
  ('barn', 'coop'): {"type": "door", "hinge": "left", "inside": "dark"},
  ('barn', 'loft'): {"type": "flap", "inside": "dark"},
  ('butchery', 'teach'): {"type": "door", "hinge": "left", "inside": "sky"},
  ('cellar', 'deepdoor'): {"type": "door", "hinge": "left", "inside": "warm"},
  ('calendar', 'compartment'): {"type": "lid", "inside": "warm"},
  ('garden', 'coldframe'): {"type": "lid", "inside": "dark"},
  ('garden', 'barrel'): {"type": "lid", "inside": "dark"},
  ('herbs', 'loupe'): {"type": "drawer", "inside": "dark"},
  ('icebox', 'crisper'): {"type": "drawer", "inside": "dark"},
  ('icebox', 'freezer'): {"type": "flap", "inside": "cold"},
  ('land', 'cistern'): {"type": "lid", "inside": "dark"},
  ('compost', 'pail'): {"type": "lid", "inside": "dark"},
  ('street', 'car'): {"type": "door", "hinge": "left", "inside": "dark"},
}
files = {}
for f in os.listdir(R):
    r = json.load(open(os.path.join(R, f))); files[r['id']] = (f, r)
for (rid, hid), a in A.items():
    f, r = files[rid]
    h = next(x for x in r['hotspots'] if x['id'] == hid)
    h['anim'] = a
for rid, (f, r) in files.items():
    json.dump(r, open(os.path.join(R, f), 'w'), indent=2, ensure_ascii=False); open(os.path.join(R, f), 'a').write('\n')
print('anims', len(A))
