"""One year holds the whole story, and the year moves with your work.

The five Acts used to wait on big milestones plus a lot of learning, so most first-time
players never left Act 1. Now each Act also arrives with the season, so the deeper story
unfolds within the one year: Act 2 by Early Summer, Act 3 by High Summer, Act 4 by Late
Summer, Act 5 in Early Fall. Doing an Act's lesson still brings it sooner.
The year itself is a little shorter (10 steps a season, 3 days a step: about 150 days).
Seasons don't run on a clock. Each one turns when its work is done (`seasonGates`), and
that opens the next season's work:
  Late Spring -> Early Summer: fire in the stove, the barn awake, the beds fed with compost.
  Early Summer -> High Summer: the tomatoes planted (after the last frost).
  High Summer -> Late Summer: the hail weathered, and you've met the river.
  Late Summer -> Early Fall: the tomatoes picked.
  Early Fall -> First Frost: the apples picked or the garlic in, the winter fire laid and the stores in.
First Frost is the end of the year: the light on the hill, and the circle.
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
cfg['win']['friend'] = False
cfg['phaseText'][5] = "Everything you needed is in."
cfg['seasonGates'] = [
  {"all": [{"flag": "stoveLit"}, {"flag": "barnAwake"}, {"flag": "bedsAmended"}]},
  {"flag": "tomatoesPlanted"},
  {"all": [{"flag": "hailDone"}, {"flag": "tracksRead"}]},
  {"flag": "tomatoesPicked"},
  {"all": [{"flag": "winterFireLaid"}, {"meter": ["food", ">=", 6]}, {"meter": ["water", ">=", 4]}, {"meter": ["warmth", ">=", 4]},
           {"any": [{"flag": "gotApples"}, {"flag": "garlicPlanted"}]}, {"elapsed": ["season4", 2]}]},
]
# what each season is waiting for, as a clue (Quest panel, and your friend when nothing else is pressing)
cfg['seasonAsks'] = [
  "Fire in the house, the goats tended, and the land fed before you ask anything of it.",
  "Late spring nights still freeze. When they're done, the seedlings want the ground.",
  "Summer storms come over the peaks. And someone has been waiting by the river: go and sit with the tracks.",
  "Everything ripening is racing to finish. The garden's harvest is the one that turns the year.",
  "The apples are ripe and the soil is cooling. Winter is coming whether the house is ready or not: a fire laid, walls that hold the heat, the stores in.",
  "The light on the hill. The circle.",
]
# the frost is the finale: the light on the hill, the circle open
E = [{"id": "frostFinale", "tag": "pacing", "if": {"phase": "First Frost"},
      "text": "Silver on everything: the fence rails, the woodpile, the bare beds. The house is warm and the cellar is full. And up on the hill, at dusk, a light like noon. {Friend} is already pulling on their coat. \"It's time,\" they say. \"The circle.\"",
      "do": [{"act": 5}, {"set": "frostCame"}]}]
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != 'pacing' and e['id'] not in ids] + E
save('config.json', cfg)
print('pacing: acts follow the seasons; 10 steps a season')

# the circle opens at the first frost, not before (the final choice is the year's last moment)
la = json.load(open(os.path.join(C, 'rooms', 'land.json')))
for e in la['exits']:
    if e['to'] == 'circle': e['show'] = {"flag": "frostCame"}
json.dump(la, open(os.path.join(C, 'rooms', 'land.json'), 'w'), indent=2, ensure_ascii=False); open(os.path.join(C, 'rooms', 'land.json'), 'a').write('\n')
cfg = load('config.json')
ch = next(q for q in cfg['quests'] if q['title'] == 'The Cold House')
for st in ch['steps']:
    if st.get('t') == 'Find out why there are no matches': st['done'] = {"any": [{"flag": "readMatches"}, {"flag": "stoveLit"}]}
save('config.json', cfg)

# ---------------------------------------------------------------- the end: white light, and no answers
ci = json.load(open(os.path.join(C, 'rooms', 'circle.json')))
light = next(h for h in ci['hotspots'] if h['id'] == 'light')
light['name'] = "The Fold"
light['actions']['look'] = {"text": "Not light, exactly. A place where the air is folded, shimmering like heat, like the inside of a soap bubble. Deep in it, every place you tended, small and bright, each inside the next. And shapes that might be a tall man, a woman, a small girl. Or might only be the shimmer.", "do": [{"skill": ["page_door", "page_everywhere"]}]}
PROMPT = "Everything you learned this year was the code. The door has been here the whole time. What do you do?"
for verb in ('stay', 'open'):
    rules = light['actions'][verb]
    for rule in (rules if isinstance(rules, list) else [rules]):
        if not isinstance(rule, dict): continue
        for d in rule.get('do', []):
            ch = d.get('choice')
            if not ch: continue
            ch['prompt'] = PROMPT
            for o in ch['options']:
                if o['text'].startswith(('Step', 'Let go')): o['text'] = 'Let go, and go in.'
json.dump(ci, open(os.path.join(C, 'rooms', 'circle.json'), 'w'), indent=2, ensure_ascii=False); open(os.path.join(C, 'rooms', 'circle.json'), 'a').write('\n')
cfg = load('config.json')
th = next(e for e in cfg['endingList'] if e.get('id') == 'through')
th['title'] = ''
th['white'] = True
th['holo'] = True
th['text'] = ["The circle turns inside out.",
              "Every place you tended is here at once, each one inside the others: the pile inside the oven inside the goat's warm side inside the stars, all humming the same chord.",
              "You can see the whole year from the inside, the way a drawing would see itself if it were the paper.",
              "Every hand that ever helped, or the memory of them.",
              "And then nothing you have words for."]
th.pop('final', None)
save('config.json', cfg)
print('pacing: the white-light ending')
