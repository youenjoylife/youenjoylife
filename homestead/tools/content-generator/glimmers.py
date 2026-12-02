"""Glimmers: the slow loosening of the self.

You arrive as a person, sure you're an individual, alone after something grave.
As you learn, a quiet line slips in now and then (config `glimmers`, by Act; one every
few skills learned, never repeated), and reflections change (the pond, the trough,
the dark window): early, your tired face; later, your face and the sky, and you can't
tell which is in front; at the end, the sky is enough. Never announced; easy to miss.
Story, not claims. Safe to re-run. Run after yoshua.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def room(rid): return load(f"rooms/{'compost-yard' if rid == 'compost' else rid}.json")
def put(r): save(f"rooms/{'compost-yard' if r['id'] == 'compost' else r['id']}.json", r)
TAG = 'glimmers'
cfg = load('config.json')
cfg['glimmers'] = {
  "1": ["Your hands are learning faster than you are.",
        "For a moment the work does itself, and you just watch.",
        "You catch yourself humming something you don't know."],
  "2": ["For a second you forget whose hands these are.",
        "The goat breathes out as you breathe in. It feels arranged.",
        "You meant to think about the problem. Instead you just knew.",
        "Someone is doing this. You're less sure it's you."],
  "3": ["The pile breathes. So do you. For a moment it's the same breath.",
        "You look up from the work and the whole hill is paying attention.",
        "Where does the fork end and the arm begin? You check. Twice.",
        "Somewhere in the middle of the task, you went missing. Nobody minded."],
  "4": ["You look for the edge of yourself and can't quite find it.",
        "The thought 'I did that' arrives late, like a guest who missed dinner.",
        "Everything you touch is touching back.",
        "You're not alone up here. You're not sure you were ever only one."],
  "5": ["Nobody is doing this. It is being done.",
        "The hands, the bread, the hill, the one watching: the same thing, wearing different clothes.",
        "You were never the one carrying it."],
}
cfg['glimmerEvery'] = 3
save('config.json', cfg)
REFLECT = [
  ({"act": 5}, "The surface shows the sky. You look for your face in it. The sky is enough."),
  ({"act": 3}, "Your face, and behind it the sky, and for a moment you can't tell which one is in front."),
  (None, "Your own face looks back: sunburned, tired, a stranger you happen to know."),
]
# the dairy trough is indoors, under stone: no sky in it, and the milk comes first
TROUGH = [
  ({"act": 5}, "The water shows the low stone ceiling. You look for your face in it. The water is enough."),
  ({"act": 3}, "Your face in the running water, and the water running through it, and for a moment you can't tell which one is moving."),
  (None, "Your own face wavers in the running water: sunburned, tired, a stranger you happen to know."),
]
def reflect(rid, hid, verb='look', lines=REFLECT, unless=None):
    r = room(rid); h = next(x for x in r['hotspots'] if x['id'] == hid)
    a = h['actions'].get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    a = [x for x in a if not (isinstance(x, dict) and x.get('tag') == TAG)]
    # a quiet second look: the first look stays as it was; looking again shows you
    seen = f"looked_{rid}_{hid}"
    for x in a:
        if isinstance(x, dict) and not x.get('if'):
            x.setdefault('do', [])
            if {"set": seen} not in x['do']: x['do'].append({"set": seen})
    def cond(c):
        cs = [{"flag": seen}] + ([c] if c else []) + ([unless] if unless else [])
        return cs[0] if len(cs) == 1 else {"all": cs}
    new = [{"tag": TAG, "text": t, "if": cond(c)} for c, t in lines]
    h['actions'][verb] = new + a
    put(r)
reflect('land', 'pond')
reflect('dairy', 'cooler', lines=TROUGH, unless={"notFlag": "milkChilling"})
print('glimmers: 18 lines by act; reflections in the pond and the trough')
