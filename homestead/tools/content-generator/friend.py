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
NUDGE = {
  'The Thread': [
    "\"That note about the milk. Where's somewhere cold? The spring runs through the dairy, just off the barn.\"",
    "\"'Feed the land first.' The compost yard's off the land, uphill of the garden. Browns and greens, I bet.\"",
    "\"The old finished heap in the compost yard. Bring a bucket. Something of theirs is in there.\"",
    "\"The garden beds look starved. That finished compost would wake them up.\"",
    "\"The ditch water's going somewhere. Follow it down past the headgate. Someone's been waiting, the note says.\"",
    "\"The orchard's coming on. 'The rest isn't only yours.' Birds? Something bigger? Pick it as it ripens.\"",
    "\"The range is past the north field. Read the board before anything else. I mean it.\"",
    "\"Walls, a roof, dry wood. There's a build site down by the ditch. And the woodpile won't fill itself.\"",
    "\"A candle, and the back of the cellar. I'll hold the trapdoor.\""],
  'The Cold House': [
    "\"The stove's cold. Is there anything in this kitchen to light it with?\"",
    "\"Across the pond there's a fire circle. If they were careful, the drill's under a rock.\"",
    "\"Tinder: dry grass and cattail fluff, up in the hills. Bone-dry, or it won't take a coal.\"",
    "\"Kindling before wood. There's a box of it out on the land.\"",
    "\"At the ring, press down hard and work your hands down the spindle. Don't stop when it smokes.\"",
    "\"Carry the coals in the clay pot, and grab dry wood from the woodpile. The cookstove's waiting.\""],
  'The Goats Are Calling': [
    "\"Hear that? Someone's coming up the road.\"",
    "\"The goats. The barn's just off the land.\"",
    "\"The pail's on its hook in the barn.\"",
    "\"Up on the stand with a little grain, and just start. I'll keep her company.\""],
  'II. Feed the Land First': [
    "\"A pile wants two or three parts brown to one green. Leaves and straw, scraps and manure. Three feet each way.\"",
    "\"Once it's hot, turn it every five to seven days. Outside to the middle.\"",
    "\"That finished compost belongs on the garden beds.\""],
  'III. Fire and Bread': [
    "\"Fire first. Then bread.\"",
    "\"The starter's hungry. There's flour in the pantry bin.\"",
    "\"The cob oven's out back. Fire it, then bake.\"",
    "\"Before the cold: a fire laid in the cookstove, ready to light.\""],
  'IV. Raw and Wild': [
    "\"Milk, then chill it fast in the dairy.\"",
    "\"Skim the cream off the chilled milk and churn it.\"",
    "\"Cheese next. The dairy has a press.\"",
    "\"Cabbage and salt, nothing else. That's kraut.\"",
    "\"Scraps and water in a crock make vinegar, given time.\"",
    "\"Chiles in brine. Fierce, by winter.\""],
}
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
     "{Friend} comes back from the barn with a flake of straw under each arm and drops one at your feet. \"It smelled like that from the road. Browns. Tuck it between the layers.\"",
     [{"give": "straw"}], 'compost'),
  ev('fr_lowday', [{"meter": ["spirit", "<=", 3]}, {"marked": "milkedAt"}],
     "{Friend} doesn't say anything. They just put a hot cup in your hands, sit down beside you on the step, and stay until it's empty. Some days are like that. Tomorrow will be a different one.",
     [{"meter": {"spirit": 2}}]),
  # the quiet clues
  ev('gh_names', [{"marked": "milkedAt"}],
     "On the way out, {friend} rubs each doe behind the ears. \"Good girl, Juniper. Don't be like that, Bramble.\" It's only later, carrying the pail, that you wonder who told them the names.",
     [G()], 'barn'),
  ev('gh_bowl', [{"flag": "stoveLit"}, {"marked": "milkedAt"}],
     "You set out two bowls. {Friend} says they ate on the road, maybe later, and talks with you the whole meal. In the morning the second bowl is still full. Even Moth hasn't touched it.",
     [G()], 'kitchen'),
  ev('gh_prints', [{"phase": "Early Summer"}, {"flag": "gh_bowlSeen"}],
     "Dew on the grass this morning. You look back at the way the two of you came from the barn, side by side. One line of footprints. Yours. \"I walk light,\" says {friend}, when you point. They laugh, so you do too.",
     [G(), {"ripple": {"text": "You noticed only one set of footprints in the dew, and laughed it off.", "thread": "friend"}}], 'land'),
  ev('gh_moth', [{"phase": "High Summer"}],
     "Moth has taken to following {friend} from room to room, stopping a little way off, staring at the air just beside their shoulder. When {friend} gets up from a chair, Moth climbs straight into it, as if it's warm. You check. It isn't.",
     [G()], 'kitchen'),
  ev('gh_delia', [{"phase": "Late Summer"}, {"flag": "barnAwake"}],
     "A postcard in the mailbox, the Flatirons again. <i>\"Saw you from the road this week, working the garden on your own. Looks good up there. Wave sometime. — D.\"</i> {Friend} was in the garden with you all that week. You read it twice.",
     [G()], 'gate'),
  ev('gh_breath', [{"phase": "Early Fall"}],
     "The first truly cold morning. Your breath smokes in the air. You talk the whole way to the barn, and only at the door do you notice that {friend}'s doesn't. The light's strange this early, you decide.",
     [G()], 'land'),
  ev('gh_drawing', [{"flag": "sawYourself"}],
     "Under Amiya's drawing of you, there's one more figure you missed: standing beside you, holding your hand, drawn in plain pencil. Everything else on the wall is colored in. That one never was.",
     [G()], 'underhill'),
  {"id": "gh_ask", "tag": TAG, "if": {"all": [F, {"count": ["ghost", ">=", 4]}, {"phase": "Early Fall"}]},
   "text": "That evening, {friend} is laughing at something Moth did, and you catch yourself watching them the way you'd watch a deer at the edge of a field: very still, so it won't go.",
   "do": [{"choice": {"prompt": "Who is {friend}, really?", "options": [
     {"text": "My best friend. That's all, and that's everything.", "then": [{"text": "", "do": [{"believe": {"who": "{Friend}", "held": "One set of footprints. Breath that didn't fog. A figure Amiya never colored in.", "stance": "trust", "you": "My best friend. That's all, and that's everything."}}]}]},
     {"text": "Someone who was here before me. Maybe someone they left behind.", "then": [{"text": "", "do": [{"believe": {"who": "{Friend}", "held": "One set of footprints. Breath that didn't fog. A figure Amiya never colored in.", "stance": "open", "you": "Someone who was here before me. Maybe someone they left behind."}}]}]},
     {"text": "I don't want to know. I want them to stay.", "then": [{"text": "", "do": [{"believe": {"who": "{Friend}", "held": "One set of footprints. Breath that didn't fog. A figure Amiya never colored in.", "stance": "doubt", "you": "I don't want to know. I want them to stay."}}]}]}]}}]},
  # light stakes, from the book's pages
  {"id": "rk_chinook", "tag": TAG, "room": "fire", "if": {"all": [{"flag": "fireMade"}, {"any": [{"phase": "Late Summer"}, {"phase": "Early Fall"}]}]},
   "text": "A chinook comes down off the mountains all at once, warm and roaring. Sparks lift out of the ring and skitter into the dry grass, and a line of little flames starts toward the woodpile.",
   "do": [{"choice": {"prompt": "The grass is catching. What do you do?", "options": [
     {"text": "Smother it: water if you have it, dirt and a wet sack if you don't, and kill the ring.", "then": [{"text": "You beat it out with the sack while {friend} throws dirt on the ring. In a minute it's black stubble and smoke. You both stand there breathing hard. On wind days, the fire stays cold.", "do": [{"skill": "winter_fire"}, {"ripple": {"text": "When the chinook took the sparks, you put the fire out before it reached the woodpile.", "thread": "fire"}}]}]},
     {"text": "Run for the bucket at the house.", "then": [{"text": "By the time you're back, the flames have reached the end of the woodpile. You save most of it. Not all. Wind-proof everything before the chinooks, the calendar said.", "do": [{"meter": {"warmth": -1}}, {"ripple": {"text": "A chinook carried sparks into the woodpile while you ran for water.", "thread": "fire"}}]}]}]}}]},
  {"id": "rk_gate", "tag": TAG, "room": "garden", "if": {"all": [{"flag": "barnAwake"}, {"flag": "bedsAmended"}, {"phase": "High Summer"}, {"roll": ["gateOpen", 70]}]},
   "text": "Bramble is in the garden. Somebody left the gate on the latch, not closed. She's standing in the beans with a mouthful of leaves, looking very pleased.",
   "do": [{"choice": {"prompt": "Bramble's in the beans.", "options": [
     {"text": "Rattle the grain can at the barn and let her come to you. Then close the gate behind you.", "then": [{"text": "One rattle and she's gone, trotting off to the barn as if it were her idea. Only one bean plant is lost. You close the gate, and check it twice. Close every gate behind you.", "do": [{"skill": "goats"}]}]},
     {"text": "Chase her out.", "then": [{"text": "She goes everywhere except out: through the beans, over the squash, around the beds twice. By the time {friend} heads her off, a whole row is trampled.", "do": [{"meter": {"food": -1}}, {"ripple": {"text": "A gate left on the latch, and a goat in the beans.", "thread": "goats"}}]}]}]}}]},
  {"id": "rk_bear", "tag": TAG, "room": "orchard", "if": {"all": [{"phase": "Late Summer"}, {"notFlag": "berriesDrying"}]},
   "text": "Overnight, something big came through the orchard. A limb is torn half off the oldest tree, the windfalls are gone, and there are claw marks in the bark higher than your head. A black bear, after the ripe fruit.",
   "do": [{"meter": {"food": -1}}, {"skill": "bears_fruit"}, {"ripple": {"text": "The fruit stayed on the trees too long, and a bear broke the old limb.", "thread": "orchard"}}]},
  {"id": "rk_winter", "tag": TAG, "if": {"all": [{"flag": "barnAwake"}, {"phase": "Early Fall"}, {"elapsed": ["fallBegan", 2]}]},
   "text": "The nights are cold now, and the garden's mostly done. You eat from the cellar more than from the beds. You can see it on the shelves: winter has started drawing on what you put by.",
   "do": [{"meter": {"food": -1}}]},
  {"id": "rk_fall", "tag": TAG, "if": {"phase": "Early Fall"}, "text": "", "do": [{"mark": "fallBegan"}]},
]
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
# the prints clue waits for the bowl clue
for e in cfg['events']:
    if e['id'] == 'gh_bowl': e['do'] = [d for d in e['do'] if d != {"set": "gh_bowlSeen"}] + [{"set": "gh_bowlSeen"}]
save('config.json', cfg)
print('friend: nudges for', sum(len(v) for v in NUDGE.values()), 'steps;', len(E), 'events')
