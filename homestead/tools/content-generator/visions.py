"""Visions: short full-screen interludes at the turning points of the year.

At a few moments the world briefly shows what it really is: holographic, every part
holding the whole. Each vision is 3-5 steps of text over a moving, colored field, then
one button back to the world. Felt, not explained. (config `visions`, effect `vision`.)

  fire     the first fire catches              (fireMade, at the fire circle)
  asking   Juniper is asked, not taken         (goatAsked, in the barn)
  kingdom  the first time you shrink into the pile
  hail     after the hail                      (hailDone, in the garden)
  taking   after the first life taken          (the buckling or the pale stag)
  coyote   the night you sit with the coyote   (coyoteKin, on the land)
  frost    the first frost, before the circle  (frostCame)

Story, not claims. Safe to re-run. Run after portal.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'visions'

V = {
  'fire': ("ember", [
    "Smoke thickens in the notch and curls toward you. Down in the black dust a coal is breathing, small as a seed and as old as the sun.",
    "You breathe on it. It breathes back. The grass catches, and the whole world goes orange: your hands, the trunks, the underside of the sky.",
    "Every fire that ever burned is inside this one. Every hand that ever spun a stick is turning in yours.",
    "And something is watching. Not from the trees. From everywhere at once, the way warmth watches. It is kind. It has been waiting for you to notice.",
    "Fire burns. Illusion burns. What is left is warm.",
  ], "Tend the fire"),
  'asking': ("milk", [
    "You let go of the collar. Your palm rests on her flank, and the flank is warm, and it rises.",
    "She breathes in. You breathe in. For a moment you can't tell whose breath it is, only that it is shared, the way the air is shared.",
    "Behind her eyes, a whole meadow. Behind yours, the same meadow, seen from the other side.",
    "Nothing is taken. Something is given, as it always was going to be. Two animals, breathing together in the straw-light.",
  ], "Sit down to milk"),
  'kingdom': ("loam", [
    "Straw stands up around you like the ribs of a cathedral. Every grain of dark is moving: billions of lives, busy, hungry, glad.",
    "The pile breathes. Heat rolls through it in a long slow tide, in and out, like something asleep that is also wide awake.",
    "You look down at your own hand and it is the same: a city of small lives, eating and building and passing on, calling itself you.",
    "Inside every crumb, a whole pile. Inside the pile, the whole hill. Nothing is too small to hold everything.",
    "No out there. Only an in here, humming.",
  ], "Look around"),
  'hail': ("storm", [
    "The hail is still falling, but slower now. Slower. The white marbles hang in the air, each one turning, each one holding a tiny sky.",
    "In every stone you see the garden, whole: the chard, the beans, and you, standing in the middle of it.",
    "Nothing was lost. Every leaf was held for exactly as long as it was here, then let go, gently, like a hand opening.",
    "The stones touch down and melt into the beds. The garden drinks its own wreck. Under it all, the roots are already deciding what comes next.",
  ], "Stand in the garden"),
  'taking': ("blood", [
    "Afterward, the quiet. He lies in the grass, still warm, heavier than he looked, and the air around him has gone very clear.",
    "You lay your hand on the ribs where the breath was. Thank you, you say, or something says it through you.",
    "You see the whole circle at once: the grass becoming him, him becoming you, everything you are going back to the grass. Nothing at the start of it. Nothing at the end. Only eating, and being eaten, and the singing in between.",
    "How good it is to feel anything at all. Even this. Especially this.",
  ], "Carry him home"),
  'coyote': ("dusk", [
    "Two pairs of eyes across the dark field, hers and yours, holding each other like lanterns.",
    "The field between you fills with small lives: mice in the stubble, the owl above them, the hens asleep behind their latch. Everybody eats. Everybody is fed.",
    "The line between you thins to a thread, then to a thought. You are hungry with her hunger. She is still with your stillness.",
    "When she goes, the field keeps both of you in it.",
  ], "Walk back in the dark"),
  'frost': ("fold", [
    "Silver on every blade, every rail, every whisker. The whole homestead is holding its breath, and its breath is light.",
    "You see the year all at once, not in order: the bucket and the key, the first coal, the warm flank, the hail, the faces at the long table. All of it here, laid in frost like a map.",
    "Each frozen leaf holds the whole year. So do you.",
    "Up on the hill, at dusk, a light like noon. It isn't calling you. It's showing you where you already are.",
  ], "Come back to the silver"),
}

E = [
  {"id": "vision_fire", "room": "fire", "if": {"flag": "fireMade"}},
  {"id": "vision_asking", "room": "barn", "if": {"flag": "goatAsked"}},
  {"id": "vision_kingdom", "room": "micro_compost", "if": {"any": [{"seen": "micro_compost"}, {"flag": "microCompostDone"}]}},
  {"id": "vision_hail", "room": "garden", "if": {"flag": "hailDone"}},
  {"id": "vision_taking", "if": {"any": [{"flag": "carcassBuckling"}, {"flag": "bucklingTaken"}, {"flag": "stagTaken"}]}},
  {"id": "vision_coyote", "room": "land", "if": {"flag": "coyoteKin"}},
  {"id": "vision_frost", "if": {"flag": "frostCame"}},
]
for e in E:
    e['tag'] = TAG
    e['do'] = [{"vision": e['id'].split('_', 1)[1]}]

for k, (pal, steps, back) in V.items():
    words = sum(len(s.split()) for s in steps)
    assert 3 <= len(steps) <= 5 and words <= 115, (k, len(steps), words)
    assert not any('—' in s or '–' in s for s in steps + [back]), k

cfg = load('config.json')
cfg['visions'] = {k: {"palette": pal, "steps": steps, "back": back} for k, (pal, steps, back) in V.items()}
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
save('config.json', cfg)
print('visions:', len(V), 'visions,', len(E), 'events')
