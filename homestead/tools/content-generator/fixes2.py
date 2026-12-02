"""Round 4 fixes: doing instead of quizzes, the milk clue, book accuracy, text mismatches.

1. The hand drill, the milking stand and the compost mix were the last multiple-choice
   quizzes when hands-on skills are off. Now they work like the dry pile: the first try
   goes the naive way on its own and shows you why (warm dust, a hoof in the pail, a
   sharp wet pile), and then there is one way left to do it. Same flags, same skills.
   With hands-on skills on, that one way opens the minigame as before.
2. Milk: the clue points at the dairy trough, milk at the hills spring box gets a
   pointer instead of a loss, and milk that sits too long clabbers (fixes.py).
3. Book accuracy: the strip cup, starter timing (the book's 4-8 hours), the compost
   ratio by volume (the book gives no carbon-to-nitrogen number, so none is added).
4. Text that disagreed with the world: the fire circle after the fire, the deer line,
   the frost vision, the cellar key, the gate, the day counter, refusals that ignored
   what you carry.
Safe to re-run. Runs after chains_f.
"""
import copy, json
from chainlib import Kit, R, F, NF, ALL, sset, unset, take, give, swap, clock

K = Kit('fixes2')
TAG = K.tag

# ---------------------------------------------------------------- 1. quizzes become doing
NOT_SKILL = lambda s: {"not": {"skill": s}}
WAYS = {
  'handdrill': dict(
    prompt="The hearth board under your foot, the spindle's tip in a socket by the notch. This time, weight on it.",
    option="Spin the spindle between flat palms, pressing down hard, hands working down the shaft, then quick back to the top. Keep going until the dust in the notch smokes on its own. Tip the coal into the tinder nest and breathe on it gently.",
    tried='drillTried', skill='fire_plough',
  ),
  'milking': dict(
    prompt="Juniper hops up onto the stand for her grain. {Friend} closes the stanchion.",
    option="Settle her with grain. Strip the first squirts into the cup, then squeeze, don't pull.",
    tried='milkTried', skill='milking',
  ),
  'compost': dict(
    prompt="Browns and greens, side by side, and the fork in your hands.",
    option="Two to three parts browns to one part greens, by volume: a thick layer of leaves and straw, a thinner one of scraps and manure.",
    tried='mixTried', skill='compost_ratio',
  ),
}
NAIVE = {
  'handdrill': [
    ({"friend": True}, "You try it fast and light, to save your hands. Warm dust in the notch, no coal. Speed isn't enough: the spindle has to bite. {Friend} kneels across from you: \"I'll take the top, you take over halfway down. Press, all the way down.\""),
    (None, "You try it fast and light, to save your hands. Warm dust in the notch, no coal. Speed isn't enough. The spindle has to bite: press down, all the way down, hands working down the shaft."),
  ],
  'milking': [
    (None, "You reach under and pull down on the teats, the way it looks in cartoons. Juniper's whole body says no. She sets a hoof squarely in the empty pail and looks at you. Pulling hurts. You squeeze milk out: thumb and forefinger close off the top of the teat, then the other fingers squeeze in turn. And the first squirts go in the strip cup, to check for clots. Try again, gently."),
  ],
  'compost': [
    (None, "You start forking in mostly scraps and manure. The greens make the heat, right? It packs down wet and heavy and already smells sharp. You fork it back apart. Greens feed the heat; browns hold the air. The book says roughly two to three parts brown to one part green, by volume."),
  ],
}
MILK_DONE = ("Juniper eats. A few first squirts go into the dark strip cup: clean milk, no clots. Then close, squeeze, release. The milk rings on the pail, then softens as it froths. "
             "(The family stopped stripping later: some say you want that wild bacteria for kraut and cheese.) Bramble next. You strain it through cloth. "
             "Warm milk turns. Get it to the cold trough in the dairy.")

def convert(ch):
    """Leave one way: the book's (the old good option), plus the Act IV ceremony, which is a story, not a quiz."""
    kind = ch['hands']; w = WAYS[kind]
    good = copy.deepcopy(ch['options'][ch.get('good', 0)])
    good['text'] = w['option']
    if kind == 'milking':
        good['then'][-1]['text'] = MILK_DONE
    extra = [o for o in ch['options'] if kind == 'milking' and 'ceremony' in o.get('text', '')]
    ch['prompt'] = w['prompt']
    ch['options'] = [good] + extra
    ch['good'] = 0

def has_hands(rule):
    for d in rule.get('do', []) if isinstance(rule, dict) else []:
        c = d.get('choice') if isinstance(d, dict) else None
        if isinstance(c, dict) and c.get('hands') in WAYS: return c
    return None

converted = []
for rid, r in K.rooms.items():
    for h in r['hotspots']:
        for verb, rules in h.get('actions', {}).items():
            if not isinstance(rules, list): continue
            out = []
            for rule in rules:
                ch = has_hands(rule)
                if ch:
                    kind = ch['hands']; w = WAYS[kind]
                    convert(ch); converted.append(f"{rid}.{h['id']}.{verb}")
                    for cond, text in NAIVE[kind]:
                        cs = ([rule['if']] if rule.get('if') else []) + [NF(w['tried']), NOT_SKILL(w['skill'])] + ([cond] if cond else [])
                        n = {"tag": TAG}
                        if rule.get('with'): n['with'] = rule['with']
                        n.update({"if": {"all": cs}, "text": text, "do": [sset(w['tried']), clock(0.25)]})
                        out.append(n)
                out.append(rule)
            h['actions'][verb] = out

# ---------------------------------------------------------------- 2. the milk
K.item('clabber', {"name": "Crock of Clabber",
                   "look": "Raw milk soured thick by its own bacteria. The start of cultured butter and wild cheese.",
                   "glyph": {"shape": "pots", "color": "#eee6d2"},
                   "actions": {"eat": "Thick and sour, like a loose yogurt."}})
K.rules('hills', 'spring', 'use',
        R("The spring box is the source, but it's a long walk from the barn, and the milk warms in the pail while you stand here. "
          "The same spring runs down to the dairy, behind the milking stand: a stone trough, cold all year.", w='milk'))
K.rules('barn', 'pigs', 'use',
        R("You tip the clabber into the trough. Turnip and Fig think it's the best thing that ever happened.", take('clabber'), sset('pigsFed'), w='clabber'))

# ---------------------------------------------------------------- 3. book accuracy: the starter
k = K.room('kitchen')
def starter_fix(o, tag=None):
    # a tick is three days; 0.1 is about 7 hours. The chain puzzles keep their own timing.
    if isinstance(o, dict):
        tag = o.get('tag', tag)
        if o.get('text') == "Fresh flour and water. By afternoon it's bubbling and doubled.":
            o['text'] = "Fresh flour and water. Within 4 to 8 hours it's bubbling and doubled."
        for key, v in list(o.items()):
            if key in ('elapsed', 'notElapsed') and v == ["fedAt", 0.5] and not str(tag).startswith('chains'): o[key] = ["fedAt", 0.1]
            else: starter_fix(v, tag)
    elif isinstance(o, list):
        for v in o: starter_fix(v, tag)
starter_fix(k)
def outside_fix(o):
    if isinstance(o, dict):
        if o.get('id') == 'o_sourdough':
            o['text'] = ("Stir 50 g of whole-grain flour and 50 g of water together in a clean jar, cover it loosely, and leave it on the counter. "
                         "Each day, keep 50 g and feed it another 50 g of flour and 50 g of water. Bubbles show up around day 3-4. "
                         "By day 5-7 it should double within 4-8 hours of a feeding. Watch it the way you'd watch a seedling.")
        for v in o.values(): outside_fix(v)
    elif isinstance(o, list):
        for v in o: outside_fix(v)
outside_fix(K.cfg)

# ---------------------------------------------------------------- 4. text that disagreed with the world
# the fire circle, once there's a fire
# (the fire circle's "No matches" hint now waits on fireMade: hints.py)

# the stag: no deer "all fall" while it's still summer
def deer(o):
    if isinstance(o, dict):
        for kk, v in o.items():
            if isinstance(v, str) and v.startswith("No deer all fall."): o[kk] = v.replace("No deer all fall.", "No deer since the stag.")
            else: deer(v)
    elif isinstance(o, list):
        for v in o: deer(v)
deer(K.cfg)

# the frost vision names only what every year has
fv = K.cfg['visions']['frost']['steps']
for i, s in enumerate(fv):
    if s.startswith("You see the year all at once"):
        fv[i] = "You see the year all at once, not in order: the bucket and the key, the first coal, every hand that helped. All of it here, laid in frost like a map."

# the cellar key is something you hold, until it's in the padlock
K.item('cellar_key', {"name": "Cellar Key", "look": "A brass key on a tag in Yoshua's hand: CELLAR.",
                      "glyph": {"shape": "key", "color": "#c8a048"}, "keep": True})
fh = K.hs('compost', 'finished')
for u in fh['actions']['use']:
    if isinstance(u, dict) and {"set": "cellarKey"} in u.get('do', []) and {"give": "cellar_key"} not in u['do']:
        u['do'].insert(u['do'].index({"set": "cellarKey"}) + 1, {"give": "cellar_key"})
K.event({"id": "cellarKeyHangs", "room": "cellar", "if": {"has": "cellar_key"},
         "text": "You leave the brass key in the padlock, hanging open. The cellar is open now.", "do": [take('cellar_key')]})

# the gate: close it behind you without locking yourself out
gt = K.room('gate')
for e in gt['exits']:
    if e.get('to') == 'land':
        e['if'] = F('unlocked')
        e['blocked'] = "The padlock holds the gate shut."
g = K.hs('gate', 'gate')
for r_ in g['actions']['close']:
    if r_.get('if') == F('gateOpen'):
        r_['text'] = "You shut it behind you. A good habit, with goats about. It's unlocked now: it swings open when you go through."
g['actions']['look'] = [x for x in g['actions']['look'] if x.get('if') != F('unlocked')]
g['actions']['look'].insert(1, {"if": F('unlocked'), "text": "Unlocked, but shut. Weathered pine, five bars, an old sag. It swings open when you go through."})

# the day counter keeps counting: the first dawn no longer sets it back to day one
for e in K.cfg['events']:
    if e.get('id') == 'dawn': e['do'] = [d for d in e['do'] if d != {"dayOne": True}]

# refusals that ignored what you carry: do the thing with what you hold
def carry(rid, hid, verb, refusal_start, items, text_only=None):
    h = K.hs(rid, hid)
    rules = h['actions'][verb]
    if isinstance(rules, str): rules = h['actions'][verb] = [{"text": rules}]
    i = next(j for j, x in enumerate(rules) if isinstance(x, dict) and not x.get('tag') and (x.get('text') or '').startswith(refusal_start))
    if text_only:
        new = [{"tag": TAG, "if": {"hasAny": items}, "text": text_only}]
    else:
        new = []
        for u in h['actions'].get('use', []):
            if isinstance(u, dict) and u.get('with') in items:
                n = {"tag": TAG, "if": {"all": [{"has": u['with']}] + ([u['if']] if u.get('if') else [])}}
                for kk in ('text', 'do'):
                    if kk in u: n[kk] = copy.deepcopy(u[kk])
                new.append(n)
    h['actions'][verb] = rules[:i] + new + rules[i:]
carry('compost', 'finished', 'take', "Bare-handed?", ['bucket', 'compost_bucket'])
carry('compost', 'barrow', 'take', "With your hands?", ['bucket'])
carry('pantry', 'vinegarcrock', 'take', "Empty. Bring apple scraps.", ['scraps', 'apples'])
carry('pantry', 'mice_gap', 'make', "Patch it with what?", ['clay_soil'])
carry('garden', 'garlicbed', 'make', "Bring seed garlic", ['garlic'],
      text_only="You've got the seed garlic. It goes in mid-October, once the soil is below 60°F. Check it with the thermometer, then use the garlic on the bed.")

# the gate from the land side: a post in the foreground, so you can shut it behind you
K.hotspot('land', {"id": "landgate", "name": "The gate behind you", "rect": [830, 900, 110, 110], "art": [],
  "actions": {
    "look": [R("Behind you, down the track, the gate hangs open.", i=F('gateOpen')),
             R("Behind you, down the track, the gate is shut. Five bars, an old sag.")],
    "close": [R("You walk back and swing it shut. A good habit, with goats about.", unset('gateOpen'), i=F('gateOpen')),
              R("It's already shut.")],
    "open": [R("You walk back and swing it open.", sset('gateOpen'), i=ALL(F('unlocked'), NF('gateOpen'))),
             R("It's already open.", i=F('gateOpen')),
             R("Locked. The key lives on its chain at the gate.")],
    "use": [R("You walk back and swing it shut.", unset('gateOpen'), i=F('gateOpen')),
            R("You walk back and swing it open.", sset('gateOpen'), i=F('unlocked'))],
    "take": "It's a gate. It belongs where it is."}})
K.art('land',
  {"rect": [840, 905, 16, 100], "fill": "#6b4a2e"},
  {"rect": [856, 925, 84, 10], "fill": "#7a5a3a", "if": NF('gateOpen')},
  {"rect": [856, 955, 84, 10], "fill": "#7a5a3a", "if": NF('gateOpen')},
  {"rect": [856, 985, 84, 10], "fill": "#7a5a3a", "if": NF('gateOpen')})

K.save()
print('fixes2:', len(converted), 'quizzes made into doing;', ', '.join(sorted(set(converted))))
