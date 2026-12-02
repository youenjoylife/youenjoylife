"""The people who come, the baby on the way, and Bigu.

You arrive alone. As you learn, people find their way up Gate Road and stay, and take over
the work you've learned, so the homestead starts to run itself while you go on learning.
At most six of you on the land (you, your friend, Wendall, Jeda, Oli, Berry):
  Wendall, about 7 land skills in: an old van, a builder; keeps the woodpile and the walls.
  Jeda and her son Oli, about 12 in (the strangers at the gate): Jeda takes the kitchen,
    Oli the hens and the water. Turn them away and they may come back once.
  Berry, about 17 in: walks in along the ditch with a seed bag; keeps the garden and the seeds.
Each season turn, what they've done is told and counted (config `community`).
Aja, you slowly learn, was expecting a second child: three small clues across the year.
Bigu, the family's gray cat, the enlightened one, turns up where she's needed, and is
already in the circle at the end.
Story, not claims. Safe to re-run. Run after fixes.py and friend.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def room(rid): return load(f"rooms/{'compost-yard' if rid == 'compost' else rid}.json")
def put(r): save(f"rooms/{'compost-yard' if r['id'] == 'compost' else r['id']}.json", r)
TAG = 'community'
cfg = load('config.json')

# ---------------------------------------------------------------- arrivals
def choose(prompt, opts): return {"choice": {"prompt": prompt, "options": [{"text": t, "then": [{"text": r, "do": d}]} for t, r, d in opts]}}
E = [
  {"id": "wendallArrives", "tag": TAG, "if": {"all": [{"landSkills": 7}, {"flag": "stoveLit"}, {"flag": "barnAwake"}, {"notFlag": "wendallHere"}]},
   "text": "An old van comes grinding up Gate Road and stops at the gate, steaming. A man climbs out with white in his beard and sawdust in the white. \"Wendall,\" he says. \"Saw your smoke from the county road. I can build anything with a roof. I'll sleep in the van. Mind if I stay a while?\"",
   "do": [choose("Wendall waits, cap in his hands.", [
     ("\"Stay as long as you like.\"", "He parks by the woodpile. By evening there's a stack of split kindling that wasn't there this morning.", [{"set": "wendallHere"}, {"companion": "Wendall"}, {"meter": {"spirit": 1}}]),
     ("\"One night. Then we'll see.\"", "One night becomes a week. By the end of it, nobody remembers there was a question.", [{"set": "wendallHere"}, {"companion": "Wendall"}])])]},
  {"id": "jedaReturns", "tag": TAG, "if": {"all": [{"any": [{"flag": "riverasHelped"}, {"flag": "riverasTurned"}]}, {"notFlag": "riverasStay"}, {"landSkills": 18}]},
   "text": "Jeda and Oli are at the gate again, thinner than before. \"The valley farms had no room,\" Jeda says. \"We came back the long way. I don't know why. It felt like the place was still asking.\"",
   "do": [choose("Jeda doesn't ask. Oli is already looking for the goats.", [
     ("\"Stay. There's room now.\"", "Oli is in the barn before the sentence ends. Jeda stands at the gate a long moment, then comes in and closes it behind her.", [{"set": ["riverasStay", "helpers"]}, {"companion": "Jeda"}, {"meter": {"spirit": 2}}]),
     ("\"I'm sorry. Not this year either.\"", "Jeda nods. This time she doesn't look back.", [{"meter": {"spirit": -2}}])])]},
  {"id": "berryArrives", "tag": TAG, "if": {"all": [{"landSkills": 17}, {"flag": "tomatoesPlanted"}, {"notFlag": "berryHere"}]},
   "text": "Someone is walking up the ditch from the county road, a seed bag on one hip, humming something you almost know. \"Berry,\" they say, and look past you at the beds. \"I trade seeds. And work. Mostly I just like gardens somebody loves.\" They stay for supper, and then for the season, and then nobody talks about leaving.",
   "do": [{"set": "berryHere"}, {"companion": "Berry"}, {"meter": {"spirit": 1}}]},
]
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
# the strangers at the gate come when you've learned enough to need them, not on a date
for e in cfg['events']:
    if e['id'] == 'riveras':
        e['if'] = {"all": [{"landSkills": 12}, {"flag": "barnAwake"}, {"notFlag": "riverasDone"}]}
        for o in e['do'][1]['choice']['options']:
            for t in o['then']:
                if {"set": ["riverasStay", "riverasDone", "helpers"]} in t.get('do', []) and {"companion": "Jeda"} not in t['do']: t['do'].append({"companion": "Jeda"})
cfg['community'] = [
  {"if": {"flag": "wendallHere"}, "meters": {"warmth": 1}, "text": "Wendall kept the woodpile growing and patched the walls."},
  {"if": {"flag": "riverasStay"}, "meters": {"food": 1}, "text": "Jeda kept the kitchen going: bread, beans, something in a crock."},
  {"if": {"flag": "riverasStay"}, "meters": {"water": 1}, "text": "Oli hauled water every morning without being asked."},
  {"if": {"flag": "berryHere"}, "meters": {"food": 1}, "text": "Berry's beds are heavy with things you didn't plant."},
]

# ---------------------------------------------------------------- Aja, slowly
E2 = [
  {"id": "aja1", "tag": TAG, "room": "kitchen", "if": {"all": [{"act": 2}, {"flag": "stoveLit"}]},
   "text": "In the window-seat drawer, folded flannel squares and a knitted cap no bigger than your fist, washed and stacked. Amiya is six. These are for someone smaller.",
   "do": [{"set": "ajaClue1"}]},
  {"id": "aja2", "tag": TAG, "room": "garden", "if": {"all": [{"flag": "ajaClue1"}, {"phase": "High Summer"}]},
   "text": "Tucked in the seed shelf, a note in Aja's round, looping hand: <i>\"Squash by the gate next year, where the baby can watch them climb.\"</i>",
   "do": [{"set": "ajaClue2"}]},
  {"id": "aja3", "tag": TAG, "room": "fire", "if": {"all": [{"flag": "ajaClue2"}, {"phase": "Late Summer"}]},
   "text": "Scratched into a log bench in Amiya's capitals: <b>PAPA MAMA ME AND BABY</b>. Four stick figures holding hands. The smallest is drawn inside Mama's circle.",
   "do": [{"set": "ajaClue3"}]},
]
ids = {e['id'] for e in E2}
cfg['events'] = [e for e in cfg['events'] if e['id'] not in ids] + E2
save('config.json', cfg)

# ---------------------------------------------------------------- on the land: the people, and Bigu
PEOPLE = {
  'wendall': ("Wendall", {"flag": "wendallHere"}, 1330, 985, 0.95, {"coat": "#6a5a44", "hat": "cap", "beard": True, "hair": "#d8d0c0", "seed": 11},
    "Wendall, white in his beard, sawdust in the white. His van sits by the woodpile, and beside it a little cabin of scrap boards and cob is growing a wall a week.",
    [({"before": "High Summer"}, "\"Built houses for forty years,\" Wendall says. \"Took me thirty-nine to learn a house is mostly the people in it.\""),
     ({"before": "Early Fall"}, "\"Your walls are good. Cob remembers the hands that made it.\" He knocks on yours, gently. \"So do you, if you let it.\""),
     (None, "\"Every house I ever built, I thought I was keeping the weather out,\" Wendall says. \"Turns out I was making a place to sit still in it.\"")]),
  'jeda': ("Jeda", {"flag": "riverasStay"}, 1010, 990, 0.92, {"coat": "#8a4a3a", "hairStyle": "long", "hair": "#3a2418", "seed": 21},
    "Jeda, sleeves rolled, flour to the elbows. She runs the kitchen now as if she always has, and the long table is full every night.",
    [({"before": "High Summer"}, "\"Oli hasn't laughed like that since the lights went out,\" Jeda says, watching him chase a hen. \"Maybe since before.\""),
     ({"before": "Early Fall"}, "\"I used to be afraid of running out. Of everything,\" Jeda says. \"Now I make bread, and it's gone by supper, and I make more.\""),
     (None, "\"Strange thing,\" Jeda says. \"The end of the world was the first time I stopped waiting for my life to start.\"")]),
  'oli': ("Oli", {"flag": "riverasStay"}, 1110, 995, 0.62, {"coat": "#3a6a8a", "hair": "#2a1a10", "seed": 33},
    "Oli, nine, all knees and questions, with a hen tucked under one arm like a football.",
    [({"before": "High Summer"}, "\"Juniper likes me better than you,\" Oli says. He's right."),
     ({"before": "Early Fall"}, "\"Bigu talks to me,\" Oli says. \"Not with words. She mostly says sit down.\""),
     (None, "\"Do you think the family can see us?\" Oli doesn't wait for an answer. \"I think they're right here. Just sideways.\"")]),
  'berry': ("Berry", {"flag": "berryHere"}, 760, 985, 0.9, {"coat": "#7a8a4a", "hat": "brim", "hairStyle": "long", "hair": "#8a5a2a", "seed": 44},
    "Berry, a seed bag on one hip, dirt in the lines of both hands, humming something you almost know.",
    [({"before": "Late Summer"}, "\"Every seed is a whole plant, folded up and waiting,\" Berry says. \"So is everybody.\""),
     ({"before": "Early Fall"}, "Berry bumps your shoulder with theirs. \"You don't have to hold it all. That's the whole trick.\""),
     (None, "Berry presses a paper packet into your hand: seed from your own tomatoes. \"For whoever comes next,\" they say. \"Maybe that's us.\"")]),
}
l = room('land')
l['hotspots'] = [h for h in l['hotspots'] if h.get('tag') != TAG]
l['art'] = [a for a in l['art'] if a.get('tag') != TAG]
for pid, (name, cond, x, y, s, look, lk, lines) in PEOPLE.items():
    seed = look.pop('seed', 7)
    l['art'].append({"tag": TAG, "if": cond, "group": [dict({"brush": "person", "x": x, "y": y, "s": s, "seed": seed}, **look)]})
    look['seed'] = seed
    w = int(130 * s)
    l['hotspots'].append({"tag": TAG, "id": pid, "name": name, "rect": [x - w // 2, max(770, int(y - 330 * s)), w, min(220, int(330 * s))], "if": cond,
      "actions": {"look": lk, "speak": [dict({"text": t}, **({"if": c} if c else {})) for c, t in lines],
                  "take": f"{name} laughs. \"I'm not something you carry.\""}})
# Bigu, the enlightened one: in the sun on the path in early summer, on the woodpile in high summer
BIGU = [
  ("bigu_sun", {"phaseIs": ["Early Summer"]}, 620, 965, "Bigu, the family's gray cat, sitting in a patch of sun in the middle of the path, as if the sun had been put there for her."),
  ("bigu_wood", {"phaseIs": ["High Summer", "Late Summer"]}, 215, 470, "Bigu on top of the woodpile, eyes half closed, watching everything and holding none of it."),
]
for bid, cond, x, y, lk in BIGU:
    l['art'].append({"tag": TAG, "if": cond, "brush": "cat", "x": x, "y": y, "s": 0.8, "color": "#8a8a90"})
    l['hotspots'].append({"tag": TAG, "id": bid, "name": "Bigu", "rect": [x - 60, y - 40, 120, 70], "if": cond,
      "actions": {"look": lk,
                  "speak": [{"if": {"notFlag": "biguAsked"}, "text": "\"What do you know, Bigu?\" She closes her eyes, slowly. It feels like an answer.", "do": [{"set": "biguAsked"}, {"meter": {"spirit": 1}}]},
                            {"text": "Bigu looks at you as if you've said something obvious, and goes back to the sun."}],
                  "stay": {"text": "You sit down beside Bigu. Neither of you does anything at all. It's the best ten minutes of the week.", "do": [{"meter": {"spirit": 1}}, {"evo": 1}]},
                  "take": "Bigu becomes liquid and pours out of your arms. Some things aren't for holding."}})
put(l)
# Bigu in the circle at the end: she never needed to go anywhere
ci = room('circle')
ci['hotspots'] = [h for h in ci['hotspots'] if h.get('tag') != TAG]
ci['art'] = [a for a in ci['art'] if a.get('tag') != TAG]
ci['art'].append({"tag": TAG, "brush": "cat", "x": 770, "y": 905, "s": 0.75, "color": "#8a8a90"})
ci['hotspots'].append({"tag": TAG, "id": "bigu", "name": "Bigu", "rect": [710, 870, 120, 70],
  "actions": {"look": "Bigu is already here, sitting at the edge of the fold, washing a paw. Of course she is. She never needed to go anywhere.",
              "speak": "Bigu blinks at you, once, slowly. In cat, that's everything.",
              "stay": {"text": "You sit with Bigu at the edge of everything. She purrs. It sounds like the chord.", "do": [{"evo": 1}]}}})
put(ci)
# the kitchen cat is Bigu too: a little more of who she is
k = room('kitchen')
cat = next(h for h in k['hotspots'] if h['id'] == 'cat')
cat['name'] = 'Bigu'
look = cat['actions']['look']
if isinstance(look, list):
    for r in look:
        if isinstance(r, dict) and r.get('text', '').startswith('A gray tabby, one ear tracking you.'):
            r['text'] = "A gray tabby, one ear tracking you. Her collar says Bigu. She sits the way only cats and monks sit, and she seems to have been expecting you."
put(k)
print('community: arrivals, help each season, Aja, Bigu')

# ---------------------------------------------------------------- the help, the milking quest: no best friend, seasons by progress
cfg = load('config.json')
REPL = {
  "<b>Use one thing on another:</b>": "<b>Use one thing on another:</b> Use, an item in your pack, then the target. Use an item on someone to share it.",
  "<b>Your pack holds": "<b>Your pack holds 20 slots.</b> Heavy things take two. To set something down, choose Take and tap it in your pack twice. It waits in that room.",
  "<b>The Season Clock</b>": "<b>The seasons</b> turn when the work of each one is done, not on a clock. The Thread says, as a clue, what the season asks. The year ends at the first frost.",
  "<b>The Quest</b>": "<b>The Thread</b> shows what the season asks and the notes the family left. What you decide changes what happens.",
  "<b>The Thread</b>": "<b>The Thread</b> shows what the season asks and the notes the family left. What you decide changes what happens.",
  "<b>Speak to your best friend</b>": "<b>People come</b> as you learn: they take on the work you've learned, and some jobs wait for more hands. Speak to whoever's working beside you; they notice things.",
}
cfg['help'] = [next((v for k, v in REPL.items() if h.startswith(k)), h) for h in cfg['help']]
g = next(q for q in cfg['quests'] if q['title'] == 'The Goats Are Calling')
g['doneText'] = "Warm milk in the pail, Juniper's flank warm against your cheek, and the barn came into color."
for st in g['steps']:
    if st.get('t', '').startswith('Milk at the stand'): st['t'] = 'Milk at the stand'
save('config.json', cfg)
