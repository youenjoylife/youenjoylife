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
HAND = {"Y": "Yoshua's quick, slanting hand", "A": "Aja's round, looping hand", "AM": "Amiya's careful crayon capitals"}
# id, room, when it turns up, where you find it, who wrote it, the note, short clue for the Quest screen
NOTES = [
  ("th1", "barn", {"marked": "milkedAt"}, "Under a stone in the empty feed tray, a scrap of paper", "Y",
   "WARM MILK THICKENS BY TOMORROW. COLD KEEPS IT SWEET. THE TROUGH IN THE DAIRY RUNS COLD ALL YEAR.", "Warm milk thickens by tomorrow. The dairy trough runs cold all year."),
  ("th2", "dairy", {"flag": "milkChilling"}, "Folded into a jar lid on the cooler's ledge, a note", "A",
   "WHAT THE GOATS DON'T EAT, THE PILE DOES. START WITH THE COMPOST. THE YARD IS UPHILL OF THE GARDEN.", "What the goats don't eat, the pile does. Start with the compost."),
  ("th3", "compost", {"skill": "compost_ratio"}, "In the split handle of the old fork, a note", "Y",
   "GOOD. LET IT COOK. TURN IT WHEN IT'S HOT. DIG IN THE OLD FINISHED HEAP: SOMETHING OF OURS IS WAITING.", "Dig in the old finished heap. Something of theirs is waiting."),
  ("th4", "cellar", {"flag": "cellarKey"}, "On the underside of the trapdoor, where only someone coming down would see it, a note", "A",
   "THE CELLAR IS A PROMISE. FILL IT. BUT THE BEDS COME FIRST. THE SEEDLINGS HAVE WAITED ALL SPRING.", "The beds come first. They're hungry."),
  ("th5", "garden", {"flag": "bedsAmended"}, "Over the seed shelf, a drawing of a fish", "AM",
   "WHEN THE BEDS ARE FED FOLLOW THE WATER DOWN. SOMEONE AT THE RIVER IS WAITING TO MEET YOU.", "Follow the water down. Someone at the river has been waiting."),
  ("th6", "river", {"flag": "tracksRead"}, "Under a flat stone at the water's edge, a jar with a note", "A",
   "FRUIT IS COMING ON THE OLD TREES. PICK WHAT YOU'LL KEEP. THE REST ISN'T ONLY YOURS.", "Fruit is coming on the old trees. The rest isn't only yours."),
  ("th7", "orchard", {"any": [{"flag": "berriesDrying"}, {"flag": "gotBerries"}, {"flag": "gotApples"}]}, "Under the cheesecloth on the drying screen, a note", "Y",
   "BEFORE THE DEER COME FOR THE APPLES, LEARN THE BOW. READ THE BOARD FIRST. KNOW WHAT'S BEHIND IT.", "Learn the bow. Read the board first."),
  ("th8", "range", {"flag": "readRules"}, "Carved small at the bottom of the rules board, newer than the rest", "Y",
   "THE COLD COMES, READY OR NOT. WALLS. A ROOF. DRY WOOD. THE BUILD SITE IS BEHIND THE HOUSE.", "The cold comes whether you're ready or not. Walls, a roof, dry wood."),
  ("th9", "build", {"flag": "jarTested"}, "Scratched inside the jar's lid with a nail", "A",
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
# the Quest screen leads with the thread, from the first step at the gate: one line of what's next, and why
WHY = {
  "th2": "The garden feeds the cellar, and the compost feeds the garden. Everything in the year starts there.",
  "th3": "Finished compost for the beds, and something of theirs buried in it.",
  "th4": "What goes in the ground now is what fills the cellar by First Frost.",
  "th5": "Water for the whole year runs through the river.",
  "th6": "Fruit dried now is sweetness all winter.",
  "th7": "The deer want the apples too. And winter wants meat.",
  "th8": "First Frost is coming. Shelter and dry wood before it.",
  "th9": "The year is nearly learned. The last door is under the house.",
}
OPENING = [
  ("Open the gate.", None, {"flag": "unlocked"}, "The family's letter said the land would feed you, if you fed it first."),
  ("The house is cold. Find out why.", {"flag": "unlocked"}, {"any": [{"flag": "readMatches"}, {"flag": "fireMade"}]}, "The nights still freeze up here."),
  ("Make fire the old way, at the fire circle.", {"any": [{"flag": "readMatches"}, {"flag": "fireMade"}]}, {"flag": "fireMade"}, "No matches. Fire is warmth, cooking and light, and the whole year needs it."),
  ("Carry the fire home to the cookstove.", {"flag": "fireMade"}, {"flag": "stoveLit"}, "A warm house first. Everything else can wait a night."),
  ("The goats are calling. Milk them in the barn.", {"flag": "stoveLit"}, {"marked": "milkedAt"}, "Their udders are full and aching. Milk is food, every single day."),
  ("Keep the milk cold, in the dairy.", {"marked": "milkedAt"}, {"any": [{"flag": "milkChilling"}, {"flag": "th2"}]}, "Warm milk thickens to clabber by tomorrow. Cold keeps it sweet."),
]
PLACE = {"compost": "compost yard", "cellar": "cellar", "garden": "garden", "river": "river", "orchard": "orchard", "range": "archery range", "build": "build site"}
def note_steps(i, n):
    """The note's step is done when you've done what it asked (not when you find the next note);
    then, until you find it, the line says where their next note is waiting."""
    if i + 1 >= len(NOTES):
        return [{"t": f"\"{n[6]}\"", "show": {"flag": n[0]}, "done": {"flag": "deepOpen"}, "why": WHY.get(n[0], "")}]
    nxt = NOTES[i + 1]; did = {"any": [nxt[2], {"flag": nxt[0]}]}
    return [{"t": f"\"{n[6]}\"", "show": {"flag": n[0]}, "done": did, "why": WHY.get(n[0], "")},
            {"t": f"Something of theirs is waiting in the {PLACE.get(nxt[1], nxt[1])}.", "show": {"all": [{"flag": n[0]}, nxt[2]]}, "done": {"flag": nxt[0]},
             "why": "You did what the note asked. They always left the next one where you'd need it."}]
q = {"title": "The Thread", "tag": TAG,
     "text": "The family left a trail for whoever came next. It runs through one year: be warm, watered and fed by First Frost.",
     "done": {"flag": NOTES[-1][0]},
     "doneText": "You've followed their trail through the year. The rest is yours to find.",
     "steps": [{k: v for k, v in {"t": t, "show": sh, "done": dn, "why": w}.items() if v is not None} for t, sh, dn, w in OPENING] +
              [st for i, n in enumerate(NOTES) if n[0] != "th1" for st in note_steps(i, n)]}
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
