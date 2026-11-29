"""True-to-form animals: pigs (Turnip, pink; Fig, black), Moth the cat curled on the woodbox,
and mule deer in the foothills. Swaps the old placeholder shapes for the pig, cat and muledeer
brushes. Safe to re-run."""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
def load(n): return json.load(open(os.path.join(C, n)))
def save(n, d): json.dump(d, open(os.path.join(C, n), 'w'), indent=2, ensure_ascii=False)
def hs(room, hid): return [h for h in room['hotspots'] if h['id'] == hid][0]

barn = load('barn.json'); pigs = hs(barn, 'pigs')
pigs['art'] = [a for a in pigs['art'] if not (a.get('ellipse') or a.get('brush') == 'pig')]
pigs['art'] += [{"brush": "straw", "area": [1195, 900, 310, 75], "n": 90, "seed": 3},
                {"brush": "pig", "x": 1300, "y": 918, "s": 0.85, "color": "#e8b0a4", "seed": 5},
                {"brush": "pig", "x": 1428, "y": 935, "s": 0.8, "color": "#3a3030", "belt": "#e8e0d8", "flip": True, "seed": 6}]
save('barn.json', barn)

kit = load('kitchen.json'); cat = hs(kit, 'cat')
cat['art'] = [{"brush": "cat", "x": 492, "y": 640, "s": 1.0, "color": "#8a8a90"}]
save('kitchen.json', kit)

hills = load('hills.json'); deer = hs(hills, 'deer')
deer['art'] = [{"if": {"all": [{"phaseIs": "Early Fall"}, {"notFlag": "deerDown"}]}, "brush": "muledeer", "x": 1440, "y": 560, "s": 1.15, "antlers": True, "flip": True},
               {"if": {"phaseIs": ["Late Spring", "Early Summer", "High Summer", "Late Summer"]}, "brush": "muledeer", "x": 1450, "y": 575, "s": 0.95, "color": "#9a8468", "flip": True}]
save('hills.json', hills)
print('animals_art ok')
