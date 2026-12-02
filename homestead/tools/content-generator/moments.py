"""Life and death, woven into the work.

Practical first; the deeper moment arrives inside the work, never as a lecture.
- A pause before you take a life: before the first slaughter (the buckling) or the first
  shot (the pale stag), whichever comes first, the game stops for a slow breath (`pause`).
- Things go wrong: a coyote takes a hen if the coop is left open; a goat goes off her feed.
  What you do changes what you see: sit and watch, and you meet who took the hen.
- The deer by the road: leave it for the crows, bury it, or, if you've learned the
  butchery, take what can be used.
- The coyote at the field edge: listen and stay at dusk and something passes between you.
Story, not claims; no remedies. Safe to re-run. Run after community.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def room(rid): return load(f"rooms/{'compost-yard' if rid == 'compost' else rid}.json")
def put(r): save(f"rooms/{'compost-yard' if r['id'] == 'compost' else r['id']}.json", r)
def hs(r, hid): return next(h for h in r['hotspots'] if h['id'] == hid)
TAG = 'moments'
cfg = load('config.json')
cfg['pauses'] = {
  "life": {"title": "Before you begin",
           "text": "Close your eyes. Breathe in slowly, and out. Three times. Think about what it means to take a life, and to be fed by one. When you're ready, open them."},
}

# the pause, before the first life taken
b = room('barn'); bk = hs(b, 'buckling')
for r in bk['actions']['take']:
    do = r.get('do', [])
    if any('choice' in d and d['choice'].get('prompt') == 'Is it time?' for d in do if isinstance(d, dict)) and {"pause": "life"} not in do:
        r['do'] = [{"pause": "life"}] + do
# the coop can be shut for the night
cp = hs(b, 'coop')
cp['actions']['close'] = [{"tag": TAG, "if": {"flag": "coopHabit"}, "text": "You latch the coop for the night. The hens mutter and settle."},
                          {"tag": TAG, "text": "You latch the coop door. Something about the tracks by the river made you think of it.", "do": [{"set": "coopHabit"}]}]
put(b)
for e in cfg['events']:
    if e['id'] == 'stag':
        e['do'] = [d for d in e['do'] if d != {"pause": "life"}]
        i = next(i for i, d in enumerate(e['do']) if isinstance(d, dict) and 'choice' in d)
        e['do'].insert(i, {"pause": "life"})

def ch(prompt, opts): return {"choice": {"prompt": prompt, "options": opts}}
def opt(t, text, do=None, cond=None):
    o = {"text": t, "then": [{"text": text, "do": do or []}]}
    if cond: o['if'] = cond
    return o
E = [
  # a coyote takes a hen, unless the coop was shut
  {"id": "henTaken", "tag": TAG, "room": "barn", "if": {"all": [{"flag": "barnAwake"}, {"phase": "High Summer"}, {"notFlag": "coopHabit"}]},
   "text": "Feathers at the coop door at dawn, and a trail of them into the grass. One of the red hens is gone. In the dust: four toes, a neat oval, claws showing. Coyote.",
   "do": [{"meter": {"spirit": -1}}, ch("One hen gone. What do you do?", [
     opt("Set a trap by the coop.", "Two nights, then three. The trap stays empty. Whatever she is, she's smarter than the trap.", [{"set": "coyoteTrap"}, {"ripple": {"text": "You set a trap for the coyote. It stayed empty.", "thread": "coyote"}}]),
     opt("Latch the coop at dusk, every night, from now on.", "A habit, then. No more feathers at the door.", [{"set": "coopHabit"}, {"ripple": {"text": "After the coyote, you shut the coop every night.", "thread": "coyote"}}]),
     opt("Sit by the coop at dusk, and watch.", "Near dark she comes along the fence line, thin through the ribs, and behind her in the tall grass, three pups. She stops and looks at you for a long moment. You look back. Everybody has to eat. You latch the coop, and she goes on.",
         [{"set": ["coopHabit", "coyoteSeen"]}, {"evo": 2}, {"ripple": {"text": "You sat at dusk and saw the coyote and her pups. Everybody has to eat.", "thread": "coyote"}}])])]},
  {"id": "henSafe", "tag": TAG, "room": "barn", "if": {"all": [{"flag": "barnAwake"}, {"phase": "High Summer"}, {"flag": "coopHabit"}, {"notFlag": "coyoteMet"}]},
   "text": "In the dust around the coop, a ring of coyote tracks. Around and around the latched door, and away. The hens are fine, and loud about it.",
   "do": [{"set": "coyoteMet"}]},
  # a goat off her feed
  {"id": "goatSick", "tag": TAG, "room": "barn", "if": {"all": [{"flag": "barnAwake"}, {"phase": "Late Summer"}, {"notFlag": "brambleGone"}]},
   "text": "Bramble won't come to the stand. She's in the corner with her head low, ignoring the grain, which is not like Bramble at all.",
   "do": [ch("Bramble's off her feed.", [
     opt("Sit with her. Keep her water fresh. Watch.", "Two days of sitting in the straw. You can't fix this. You can only be there. On the third morning she shoves you off the milking stool like nothing happened.", [{"meter": {"food": -1, "spirit": 1}}, {"evo": 1}]),
     opt("Coax her. A handful of grain, again and again.", "She turns her head from every handful. Some things won't be hurried. On the third day she eats on her own, and looks at you as if it was her idea.", [{"meter": {"food": -1}}]),
     opt("Ask Wendall.", "Wendall rubs her jaw with his thumb. \"Seen it before,\" he says. \"Sometimes they just need a few days and somebody nearby.\" He's right. On the third day she's herself again.", [{"meter": {"food": -1}}], {"flag": "wendallHere"})])]},
  # the deer by the road
  {"id": "roadsideDeer", "tag": TAG, "room": "gate", "if": {"all": [{"flag": "barnAwake"}, {"phase": "Early Fall"}]},
   "text": "On Gate Road, just below the mailbox, a young deer lies where something struck it in the night. Still fresh. The crows are already waiting in the cottonwoods.",
   "do": [ch("The deer by the road.", [
     opt("Take what can be used.", "You work quickly in the cool of the morning: backstrap, hindquarters, the hide rolled for later. Nothing wasted. It's a strange thing, to be grateful to a road.", [{"meter": {"food": 2}}, {"set": "roadDeerUsed"}, {"ripple": {"text": "You took what the deer by the road could give.", "thread": "road"}}], {"flag": "butcheryTaught"}),
     opt("Leave it for the crows and the coyotes.", "By noon the crows have come, then the magpies, and at dusk, the coyote. In a week there's almost nothing left. The land doesn't waste anything either.", [{"meter": {"spirit": 1}}, {"ripple": {"text": "You left the deer by the road to the crows and the coyotes.", "thread": "road"}}]),
     opt("Bury it at the edge of the field.", "It takes all afternoon to dig. When it's done you stand there a while, not sure who the grave was for.", [{"evo": 1}, {"ripple": {"text": "You buried the deer by the road.", "thread": "road"}}])])]},
]
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
save('config.json', cfg)

# the coyote at the field edge, at dusk: tracks, and what happens if you stay
l = room('land')
l['hotspots'] = [h for h in l['hotspots'] if h.get('tag') != TAG]
l['art'] = [a for a in l['art'] if a.get('tag') != TAG]
cond = {"all": [{"any": [{"flag": "coyoteSeen"}, {"flag": "coyoteMet"}, {"flag": "coyoteTrap"}]}, {"before": "First Frost"}]}
l["art"].append({"tag": TAG, "if": cond, "brush": "tracks", "area": [1400, 590, 136, 60]})
l['hotspots'].append({"tag": TAG, "id": "coyote", "name": "Tracks at the Field Edge", "rect": [1400, 590, 136, 70], "if": cond,
  "actions": {"look": "Four toes and a neat oval, claws showing, coming out of the north field and going back into it. Every night.",
              "listen": [{"if": {"act": 3}, "text": "At dusk, from the far side of the field: yips, then a long falling howl, then the pups trying it. You find you're smiling.", "do": [{"set": "coyoteHeard"}]},
                         {"text": "Wind in the grass. Something is out there, being quiet."}],
              "stay": [{"if": {"all": [{"flag": "coyoteHeard"}, {"notFlag": "coyoteKin"}]}, "text": "You sit at the field edge as it gets dark, very still. She comes out of the grass and sits too, a stone's throw off. Neither of you moves for a long time. Then she's gone, and something between you is settled.", "do": [{"set": "coyoteKin"}, {"evo": 2}, {"ripple": {"text": "You sat with the coyote at dusk.", "thread": "coyote"}}]},
                       {"if": {"flag": "coyoteKin"}, "text": "She doesn't come every night. You sit anyway."},
                       {"text": "You sit at the field edge until dark. Nothing comes. Maybe it's listening for something you haven't learned yet."}]}})
put(l)
print('moments: pause, coyote, sick goat, the deer by the road')
