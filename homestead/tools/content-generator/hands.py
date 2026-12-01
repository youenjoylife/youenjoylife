"""Signature skills, hands-on: the fire, the milking, the compost mix and the dough.

Marks the choice where each skill is learned with `hands: <kind>`. In play, the
engine opens js/minigame.js instead: you pick how to do it, a poor way plays out
and teaches you why, and you try again. The book's way (option `good`, default
the first) then carries on exactly as the choice would. Tests and players who
turn hands-on skills off in the Menu get the plain choice.
Safe to re-run. Run after handdrill.py and milking.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in o.values(): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)
MARK = {'fire': ("How do you work it?", 'handdrill'),
        'barn': ("How do you milk", 'milking'),
        'compost-yard': ("How much of each?", 'compost')}
n = 0
for f, (needle, kind) in MARK.items():
    r = load(f'rooms/{f}.json')
    def fn(o):
        global n
        c = o.get('choice')
        if isinstance(c, dict) and needle in c.get('prompt', ''): c['hands'] = kind; c['good'] = 0; n += 1
    walk(r, fn); save(f'rooms/{f}.json', r)
# the dough: fold it by hand before it rises
k = load('rooms/kitchen.json')
tb = next(h for h in k['hotspots'] if h['id'] == 'table')
for rule in tb['actions']['make']:
    if isinstance(rule, dict) and any(isinstance(d, dict) and d.get('give') == 'dough' for d in rule.get('do', [])):
        rule['do'] = [d for d in rule['do'] if not (isinstance(d, dict) and 'hands' in d)] + [{"hands": "sourdough"}]; n += 1
save('rooms/kitchen.json', k)
print('hands: marked', n)
