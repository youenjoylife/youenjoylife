"""One year holds the whole story.

The five Acts used to wait on big milestones plus a lot of learning, so most first-time
players never left Act 1. Now each Act also arrives with the season, so the deeper story
unfolds within the one year: Act 2 by Early Summer, Act 3 by High Summer, Act 4 by Late
Summer, Act 5 in Early Fall. Doing an Act's lesson still brings it sooner.
The year itself is a little shorter (10 steps a season, 3 days a step: about 150 days).
Safe to re-run. Run last.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
cfg = load('config.json')
SEASON = {'act2': 'Early Summer', 'act3': 'High Summer', 'act4': 'Late Summer', 'act5': 'Early Fall'}
for e in cfg['events']:
    if e['id'] in SEASON:
        core = e.setdefault('ifCore', e['if'])
        parts = core['all']
        gate = [x for x in parts if 'actIs' in x]
        rest = [x for x in parts if 'actIs' not in x]
        e['if'] = {"all": gate + [{"any": [{"all": rest}, {"all": [{"flag": "barnAwake"}, {"not": {"before": SEASON[e['id']]}}]}]}]}
# winter targets scaled to the shorter year
cfg['win']['meters'] = {"food": 6, "water": 4, "warmth": 4}
q = next(x for x in cfg['quests'] if x['title'] == 'IX. Before the Frost')
for st in q['steps']:
    for m, n in cfg['win']['meters'].items():
        if st.get('done', {}).get('meter', [None])[0] == m:
            st['done']['meter'][2] = n; st['t'] = f"{m.capitalize() if m != 'food' else 'Food Stores'}: {n} ({{{m}}} now)"
cfg['ticksPerPhase'] = 10
cfg['daysPerTick'] = 3
save('config.json', cfg)
print('pacing: acts follow the seasons; 10 steps a season')
