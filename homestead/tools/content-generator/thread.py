"""The Thread: what to do next, as a trail the family left for whoever came next.

Each lesson you finish turns up a short note, in one of the family's hands, that points at
the next place. Never an instruction list: a clue, and a little eerie, as if they knew what
you'd need and in what order. The land's paths open in the same order (with the season as
a fallback, so nothing can stall the year). The Quest screen leads with the thread.
Story, not claims; drafts awaiting the family's own words. Safe to re-run; run after locks.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'thread'
HAND = {"Y": "Yoshua's tall, slanting hand", "A": "Aja's small, quick hand", "AM": "Amiya's careful crayon capitals"}
# id, room, when it turns up, where you find it, who wrote it, the note, short clue for the Quest screen
NOTES = [
  ("th1", "barn", {"marked": "milkedAt"}, "In the bottom of the empty feed tray, weighted with a stone, a scrap of paper", "Y",
   "WARM MILK TURNS IN AN HOUR. COLD KEEPS. THE SPRING NEVER STOPS RUNNING.", "Warm milk turns. The spring never stops running."),
  ("th2", "dairy", {"flag": "milkChilling"}, "On the cooler's stone ledge, folded into a jar lid, a note", "A",
   "WHAT THE GOATS DON'T EAT, THE PILE DOES. FEED THE LAND FIRST. THE YARD IS UPHILL OF THE GARDEN.", "What the goats don't eat, the pile does. Feed the land first."),
  ("th3", "compost", {"skill": "compost_ratio"}, "Tucked into the split handle of the old fork, a note", "Y",
   "GOOD. LET IT COOK, AND TURN IT WHEN IT'S HOT. AND DIG IN THE OLD FINISHED HEAP. SOMETHING OF OURS IS WAITING IN THERE.", "Dig in the old finished heap. Something of theirs is waiting."),
  ("th4", "cellar", {"flag": "cellarKey"}, "Pinned to the underside of the trapdoor, where only someone coming down would see it, a note", "A",
   "THE CELLAR IS A PROMISE. FILL IT. BUT THE BEDS COME FIRST. THEY'RE HUNGRY, AND THE SEEDLINGS HAVE BEEN WAITING ALL SPRING.", "The beds come first. They're hungry."),
  ("th5", "garden", {"flag": "bedsAmended"}, "Pinned over the seed shelf in the potting shed, a sheet of drawing paper with a fish on it", "AM",
   "WHEN THE BEDS ARE FED FOLLOW THE WATER DOWN. SOMEONE AT THE RIVER HAS BEEN WAITING ALL SUMMER TO MEET YOU.", "Follow the water down. Someone at the river has been waiting."),
  ("th6", "river", {"flag": "tracksRead"}, "Under a flat stone at the water's edge, in a jar with a tight lid, a note", "A",
   "FRUIT IS COMING ON THE OLD TREES. PICK WHAT YOU'LL KEEP. THE REST ISN'T ONLY YOURS.", "Fruit is coming on the old trees. The rest isn't only yours."),
  ("th7", "orchard", {"any": [{"flag": "berriesDrying"}, {"flag": "gotBerries"}, {"flag": "gotApples"}]}, "Under a corner of the cheesecloth on the drying screen, a note", "Y",
   "BEFORE THE DEER COME DOWN FOR THE APPLES, LEARN THE BOW. READ THE BOARD FIRST. KNOW WHAT'S BEHIND IT.", "Learn the bow. Read the board first."),
  ("th8", "range", {"flag": "readRules"}, "Carved small at the bottom of the rules board, newer than the rest", "Y",
   "THE COLD COMES WHETHER YOU'RE READY OR NOT. WALLS. A ROOF. DRY WOOD. THE BUILD SITE IS BEHIND THE HOUSE.", "The cold comes whether you're ready or not. Walls, a roof, dry wood."),
  ("th9", "build", {"flag": "jarTested"}, "Scratched into the inside of the jar's lid with a nail", "A",
   "YOU'RE LEARNING THE YEAR. WHEN YOU'RE READY, LIGHT A CANDLE AND GO TO THE BACK OF THE CELLAR. NOT BEFORE.", "When you're ready, light a candle and go to the back of the cellar."),
]
sk = load('skills.json')
sk = {k: v for k, v in sk.items() if v.get('tag') != TAG}
for i, (nid, rid, cond, where, who, note, short) in enumerate(NOTES):
    sk[nid] = {"tag": TAG, "part": "The Thread", "source": "story", "title": f"{i + 1}. {short}",
               "hand": f"In {HAND[who]}. A draft awaiting the family's own words.", "text": [f"{where}.", f"\"{note}\""]}
save('skills.json', sk)

cfg = load('config.json')
E = []
for i, (nid, rid, cond, where, who, note, short) in enumerate(NOTES):
    prev = [{"flag": NOTES[i - 1][0]}] if i else []
    E.append({"id": nid, "tag": TAG, "room": rid, "if": {"all": prev + [cond, {"notFlag": nid}]},
              "text": f"<span class=\"found\">✦</span> {where}, in {HAND[who]}: <b>{note}</b>", "do": [{"set": nid}, {"skill": nid}]})
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
# the Quest screen leads with the thread: each note is a step; the newest one is where you are
q = {"title": "The Thread", "tag": TAG, "text": "The family left a trail for whoever came next. Each note points to the next thing.",
     "show": {"flag": "th1"}, "done": {"flag": NOTES[-1][0]},
     "doneText": "You've followed their trail all the way through the year. The rest is yours to find.",
     "steps": [{"t": f"\"{n[6]}\"", "show": {"flag": n[0]}, "done": {"flag": NOTES[i + 1][0]} if i + 1 < len(NOTES) else {"flag": "deepOpen"}} for i, n in enumerate(NOTES)]}
cfg['quests'] = [x for x in cfg['quests'] if x.get('tag') != TAG]
cfg['quests'].insert(0, q)
save('config.json', cfg)

# the land's paths open in the thread's order, with the season as a fallback
SHOW = {
  'compost': {"any": [{"flag": "th2"}, {"phase": "Early Summer"}]},
  'garden': {"any": [{"flag": "th4"}, {"flag": "cellarKey"}, {"phase": "Early Summer"}]},
  'river': {"any": [{"flag": "th5"}, {"phase": "High Summer"}]},
  'orchard': {"any": [{"flag": "th6"}, {"phase": "Early Summer"}]},
  'range': {"any": [{"flag": "th7"}, {"phase": "High Summer"}]},
  'build': {"any": [{"flag": "th8"}, {"seen": "river"}, {"phase": "Early Summer"}]},
}
l = load('rooms/land.json')
for e in l['exits']:
    if e['to'] in SHOW: e['show'] = SHOW[e['to']]
save('rooms/land.json', l)
print('thread:', len(NOTES), 'notes; land paths follow it')
