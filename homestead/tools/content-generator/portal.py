"""You can't lose the game: setbacks, and the death portal.

Everyday mistakes are setbacks: something is lost, or a day or two, and the land's lesson
is told. Things that would truly kill you open the death portal instead: out of your body,
a passage of light and faces you've loved, your own year reviewed from the inside, and then
the choice to come back. You wake a moment before, with the lesson. (deaths.json `setback`,
config `portal`; the review is built from your ripples and beliefs.)
Story, not claims. Safe to re-run.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
d = load('deaths.json')
SET = {
  'frost_tomatoes': ("Overnight it drops into the low 20s. By morning the tomato leaves are black and limp. You cut them back and wait; a few will come again, slowly, once the nights are warm.", [{"meter": {"spirit": -1}}, {"clock": 1}]),
  'potato_mush': ("A week later the bin smells wrong. Under the top layer, brown mush. You save what you can and cure it properly in the shed this time.", [{"meter": {"spirit": -1}}]),
  'wet_wood': ("The stove fills the house with acrid smoke. You stumble outside coughing, eyes streaming, and it's an hour before you can go back in.", [{"meter": {"spirit": -1}}, {"clock": 0.5}]),
  'goats_in_garden': ("The goats are in the garden. By the time you've chased them out, the beans are stubble and the goats look very pleased.", [{"meter": {"food": -1}}]),
  'lye_eyes': ("It splashes. You're at the water barrel in a second, flushing your eyes for a long, long time. A day of stinging and squinting. Lucky.", [{"clock": 1}, {"meter": {"spirit": -1}}]),
  'old_milk': ("Two days in bed, miserable, with Bigu sitting on your feet as if that helps. It does, a little.", [{"clock": 2}, {"meter": {"spirit": -1}}]),
  'living_roof': ("The roof comes down in a wet green slump across the room. Nobody's under it, by pure luck. It takes days to clear it and build it right.", [{"clock": 2}, {"meter": {"warmth": -1}}]),
}
for k, (t, do) in SET.items():
    if k in d: d[k]['setback'] = {"text": t, "do": do}
for k in ('wrong_mushroom', 'downrange', 'bulging_jar'):
    d[k].pop('setback', None)
save('deaths.json', d)
cfg = load('config.json')
cfg['portal'] = [
  "Everything goes quiet. Then you're above it all, light as smoke, looking down at someone lying very still. It takes a long moment to understand it's you. Nothing feels wrong.",
  "A long, soft passage of light, like walking into the sun with your eyes closed. No fear at all. Faces come close and pass: people you've loved, some you'd forgotten, some you haven't met yet. They don't say much. They don't need to. Bigu is there, of course, washing a paw.",
  "Your year, all at once, from the inside:",
  "Somewhere behind you the homestead is still humming: the pile, the goats, the bread. It isn't your time. Or it is, and you can still choose.",
  "You stay. Nothing asks anything of you. It's the most rested you have ever been. Then, gently, the homestead says your name.",
]
save('config.json', cfg)
print('portal: setbacks', len(SET), '; portal deaths 3')
