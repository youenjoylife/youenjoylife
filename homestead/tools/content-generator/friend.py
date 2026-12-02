"""Your friend: a partner who helps, and maybe something more.

1. Speak to your friend and, every other time, they think out loud about what's
   next: a `nudge` on the current Thread note or the first open quest step. It's
   the game's hint system, in their voice.
2. A few unprompted helping hands (straw for a too-green pile, a hard day).
3. Quiet clues, never confirmed: one set of footprints, breath that doesn't fog,
   knowing the goats' names, Delia only ever seeing one of you, an uncolored
   figure in Amiya's drawing. Late in the year you're asked what you think.
4. Light stakes, from the book's own pages: a chinook at the fire ring, a gate
   left open, a bear and the ripe fruit, winter drawing on the stores. Each has
   a right answer, and none can end the year.
Story, not claims. Safe to re-run. Run after thread.py and fixes.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'friend'
cfg = load('config.json')
Q = {q['title']: q for q in cfg['quests']}

# ---------------------------------------------------------------- nudges
NUDGE = {  # [a clue, then plainer if you ask again]
  'The Thread': [
    ["\"Warm milk, cold water. Where is the water always cold here?\"", "\"Behind the milking stand, a door to the dairy. Spring water runs through its stone trough.\""],
    ["\"Feed the land first. What does land eat?\"", "\"The compost yard. Uphill of the garden.\""],
    ["\"Something of theirs, waiting inside something finished.\"", "\"The old heap in the compost yard. Bring a bucket.\""],
    ["\"Hungry beds. You've got something dark and crumbly.\"", "\"Finished compost, on the garden beds.\""],
    ["\"All that ditch water is going somewhere.\"", "\"Follow it down past the headgate.\""],
    ["\"Who else is watching that fruit ripen?\"", "\"Pick the orchard as it ripens.\""],
    ["\"Before you pick up a bow, read what they carved.\"", "\"The range, past the north field. The board first.\""],
    ["\"Cold is coming. What keeps it out?\"", "\"Walls at the build site, and dry wood in.\""],
    ["\"Where the light doesn't go.\"", "\"A candle, and the back of the cellar.\""]],
  'The Cold House': [
    ["\"A cold stove. What would they have lit it with?\"", "\"The matchbox on the shelf.\""],
    ["\"People without matches keep fire where they gather.\"", "\"The fire circle, across the pond.\""],
    ["\"A coal needs something soft and dry to catch in.\"", "\"Dry grass and cattail fluff, up in the hills.\""],
    ["\"A new flame is small. It eats small things first.\"", "\"The kindling box, out on the land.\""],
    ["\"Wood on wood, down and down, until it smokes on its own.\"", "\"Palms flat, press hard, work down the spindle.\""],
    ["\"Fire you can carry. The house is still cold.\"", "\"Coals in the clay pot, dry wood, the cookstove.\""]],
  'The Goats Are Calling': [
    "\"Someone's on the road.\"",
    ["\"Hear that?\"", "\"The goats. The barn.\""],
    ["\"You'll want something to carry it in.\"", "\"The pail, on its hook.\""],
    ["\"She's done this a thousand times. You haven't.\"", "\"Up on the stand with a little grain, and just start.\""]],
  'II. Feed the Land First': [
    ["\"Brown and green. Dry and wet. More of one.\"", "\"Two or three browns to one green. Three feet each way.\""],
    ["\"A working pile breathes. Give it air.\"", "\"Turn it every five to seven days while it's hot.\""],
    ["\"All that dark stuff wants somewhere hungry.\"", "\"Finished compost, on the beds.\""]],
  'III. Fire and Bread': [
    "\"Fire first.\"",
    ["\"The crock on the counter is hungry.\"", "\"Flour for the starter. The pantry bin.\""],
    ["\"The round thing out back isn't for looks.\"", "\"Fire the cob oven, then bake.\""],
    ["\"Winter nights. What would you want ready?\"", "\"A fire laid in the cookstove.\""]],
  'IV. Raw and Wild': [
    "\"Milk wants cold, fast.\"",
    "\"Cream rises. Then it wants work.\"",
    "\"The dairy has a press.\"",
    "\"Cabbage and salt. Nothing else.\"",
    "\"Scraps, water, a crock, time.\"",
    "\"Chiles in brine.\""],
}
WHERE = ['dairy', 'compost', 'compost', 'garden', 'river', 'orchard', 'range', 'build', 'cellar']
for st, w in zip(Q['The Thread']['steps'], WHERE): st['where'] = w
for title, lines in NUDGE.items():
    q = Q[title]
    for st, n in zip(q['steps'], lines): st['nudge'] = n
cfg['nudgeOrder'] = ['The Cold House', 'The Goats Are Calling', 'The Thread', 'II. Feed the Land First', 'III. Fire and Bread', 'IV. Raw and Wild']

# ---------------------------------------------------------------- events
F = {"friend": True}
def ev(i, cond, text, do=None, room=None):
    e = {"id": i, "tag": TAG, "if": {"all": [F, {"notFlag": "friendAway"}] + cond}, "text": text, "do": do or []}
    if room: e['room'] = room
    return e
G = lambda: {"inc": "ghost"}
E = [
  # helping hands
  ev('fr_straw', [{"flag": "tooGreen"}, {"notHas": "straw"}],
     "{Friend} drops a flake of straw at your feet. \"Smelled it from the road. Browns.\"",
     [{"give": "straw"}], 'compost'),
  ev('fr_lowday', [{"meter": ["spirit", "<=", 3]}, {"marked": "milkedAt"}],
     "{Friend} puts a hot cup in your hands and sits with you on the step until it's empty. Some days are like that.",
     [{"meter": {"spirit": 2}}]),
  # the quiet clues
  # light stakes, from the book's pages
  {"id": "rk_chinook", "tag": TAG, "room": "fire", "if": {"all": [{"flag": "fireMade"}, {"any": [{"phase": "Late Summer"}, {"phase": "Early Fall"}]}]},
   "text": "A chinook comes roaring off the mountains. Sparks skitter from the ring into the dry grass, toward the woodpile.",
   "do": [{"choice": {"prompt": "The grass is catching. What do you do?", "options": [
     {"text": "Smother it: water if you have it, dirt and a wet sack if you don't, and kill the ring.", "then": [{"text": "You beat it out with the sack while {friend} throws dirt on the ring. Black stubble and smoke. On wind days, the fire stays cold.", "do": [{"skill": "winter_fire"}, {"ripple": {"text": "When the chinook took the sparks, you put the fire out before it reached the woodpile.", "thread": "fire"}}]}]},
     {"text": "Run for the bucket at the house.", "then": [{"text": "By the time you're back, the woodpile's burning. You save most of it. Wind-proof everything before the chinooks, the calendar said.", "do": [{"meter": {"warmth": -1}}, {"ripple": {"text": "A chinook carried sparks into the woodpile while you ran for water.", "thread": "fire"}}]}]}]}}]},
  {"id": "rk_gate", "tag": TAG, "room": "garden", "if": {"all": [{"flag": "barnAwake"}, {"flag": "bedsAmended"}, {"phase": "High Summer"}, {"roll": ["gateOpen", 70]}]},
   "text": "The gate was left on the latch. Bramble is in the beans, very pleased with herself.",
   "do": [{"choice": {"prompt": "Bramble's in the beans.", "options": [
     {"text": "Rattle the grain can at the barn and let her come to you. Then close the gate behind you.", "then": [{"text": "One rattle and she trots off to the barn as if it were her idea. You close the gate behind you, and check it twice.", "do": [{"skill": "goats"}]}]},
     {"text": "Chase her out.", "then": [{"text": "She goes everywhere except out. By the time {friend} heads her off, a row is trampled.", "do": [{"meter": {"food": -1}}, {"ripple": {"text": "A gate left on the latch, and a goat in the beans.", "thread": "goats"}}]}]}]}}]},
  {"id": "rk_bearsign", "tag": TAG, "room": "orchard", "if": {"phase": "Late Summer"},
   "text": "Claw marks on the oldest apple tree, higher than your head, and the grass flattened underneath. Something big has been checking on the fruit. The apples aren't ripe yet. When they are, pick them quickly.",
   "do": [{"skill": "bears_fruit"}, {"set": "bearSign"}]},
  {"id": "rk_bear", "tag": TAG, "room": "orchard", "if": {"all": [{"flag": "bearSign"}, {"phase": "Early Fall"}, {"notFlag": "gotApples"}, {"elapsed": ["season4", 2]}]},
   "text": "Something big came through the orchard overnight. A limb torn from the oldest tree, the windfalls gone. The bear got to the ripe fruit first.",
   "do": [{"meter": {"food": -1}}, {"ripple": {"text": "The apples stayed on the trees too long, and a bear broke the old limb.", "thread": "orchard"}}]},
  {"id": "rk_winter", "tag": TAG, "if": {"all": [{"flag": "barnAwake"}, {"phase": "Early Fall"}, {"elapsed": ["fallBegan", 2]}]},
   "text": "Cold nights. The garden's mostly done, and you eat from the cellar now. Winter has started drawing on what you put by.",
   "do": [{"meter": {"food": -1}}]},
  {"id": "rk_fall", "tag": TAG, "if": {"phase": "Early Fall"}, "text": "", "do": [{"mark": "fallBegan"}]},
]
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
# the prints clue waits for the bowl clue
save('config.json', cfg)
print('friend: nudges for', sum(len(v) for v in NUDGE.values()), 'steps;', len(E), 'events')
