"""Milking the way the family does it: settle her with grain and just start milking.

The book gives the commonly recommended routine (warm damp cloth, strip cup, teat dip)
and then says plainly: "I used to do this and now I don't... some say you want that
initial bacteria in your milk for fermentation." So both ways are fine here. The one real
mistake, also from the book, is pulling down on the teats: squeeze, don't pull.
Safe to re-run.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
p = os.path.join(C, 'rooms', 'barn.json'); b = json.load(open(p))
st = next(h for h in b['hotspots'] if h['id'] == 'stanchion')
GOOD = [{"swap": ["pail", "milk"]}, {"mark": "milkedAt"}, {"unset": "dirtyMilk"}, {"clock": 0.5}, {"skill": "milking"}]
for r in st['actions']['make']:
    for d in r.get('do', []):
        ch = d.get('choice') if isinstance(d, dict) else None
        if not ch or not any('udder' in o['text'] or 'Just' in o['text'] or 'Settle her' in o['text'] for o in ch['options']): continue
        ceremony = next((o for o in ch['options'] if 'ceremony' in o['text']), None)
        later = next((o for o in ch['options'] if o['text'].startswith('Not right now')), None)
        ch['options'] = [
          {"text": "Settle her on the stand with grain and just start milking: thumb and forefinger close off the top of the teat, then the other fingers squeeze in turn. Squeeze, don't pull.",
           "then": [{"text": "Juniper eats; you milk. Close, squeeze, release; close, squeeze, release. The first squirts ring on the bottom of the pail, then the sound softens as it fills and froths. (Some people strip those first squirts away. The family stopped: some say you want that bit of wild bacteria for kraut and cheese later.) Bramble next. You strain it through cloth. Warm milk turns fast. It needs to cool, now.",
                     "do": GOOD + [{"meter": {"spirit": 1}}]}]},
          {"text": "The careful way most books give: a warm damp cloth on the udder, a few squirts into a strip cup to check for clots, then milk.",
           "then": [{"text": "The warm cloth brings her milk down. The strip cup shows clean, white milk, no clots. Then you milk her out until the udder is soft and the last squirts are foamy. Bramble next. (It's the routine most books recommend; the family did it for years before they stopped.) You strain it through cloth. Now it needs to cool, fast.",
                     "do": GOOD + [{"meter": {"spirit": 1}}]}]},
        ] + ([ceremony] if ceremony else []) + [
          {"text": "Grab the teats and pull down, hard, the way it looks in cartoons.",
           "then": [{"text": "Juniper's whole body says no. She shifts, sets a hoof down squarely in the pail, and looks at you. Pulling hurts the teat. You squeeze milk out; you don't pull it. Start again, gently.", "do": [{"meter": {"spirit": -1}}]}]},
        ] + ([later] if later else [])
json.dump(b, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
# leaving the barn with warm milk: say where it goes
b = json.load(open(p))
b['hint'] = [h for h in b.get('hint', []) if not (isinstance(h, dict) and h.get('tag') == 'milking')]
b['hint'].insert(0, {"tag": "milking", "urgent": 1, "if": {"has": "milk"}, "text": "Warm milk in the pail, and warm milk turns fast. Behind the milking stand, a door to a cool stone room: the dairy, where spring water runs through a trough."})
json.dump(b, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
print('milking: just start milking, or the careful way; squeeze, don\'t pull')
