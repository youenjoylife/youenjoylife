"""Mind, not upkeep. The user's direction: a mind game in a magical homestead, not a farm to keep.
Each skill is one observation puzzle you solve once; nothing nags; the frost comes with the year.

1. No chores, no stores. First Frost no longer waits on food, water or warmth counts; the
   household's store counting at dusk is gone; "Before the Frost" is just the winter fire.
   (loops.py no longer makes the goats or the starter ask again.)
2. Recipes become observation puzzles, solved once:
   - The hand drill glazes: the spindle skates and the dust goes cold. Look at the drill: the tip
     has polished hard; the book's thumbnail test says it should dent. Scuff it raw on the
     carved stone, and the coal comes. (Doing It: "if you can dent both with a thumbnail,
     you're in the right range.")
   - Milking: you pull, and nothing comes but a squirt up your sleeve. Watch the buckling nurse:
     he bumps, clamps at the top, swallows. He never pulls. Close the top, squeeze down.
   - The starter puzzle ends for good once you've found the warm place.
3. Echoes: later in the year an old lesson turns out to have no one way. Each is found once by
   looking: Aja's cold starter, the book's line about the land's own plants, the cold heap
   nobody turned, the volunteer tomato, the clabber that became cheese, Amiya's other side.
4. Urgency fades: the later Thread lines drop the survival framing.
Draft text awaiting the family's own words. Safe to re-run. Runs last.
"""
import json
from chainlib import *

K = Kit('mind')
cfg = K.cfg

# ------------------------------------------------------------ 1. no chores, no stores
gates = cfg.get('seasonGates', [])
if gates:
    last = gates[-1]
    if isinstance(last, dict) and 'all' in last:
        last['all'] = [c for c in last['all'] if 'meter' not in c]
cfg.setdefault('win', {})['meters'] = {}
cfg['events'] = [e for e in cfg['events'] if e.get('id') not in ('storesWarn', 'storesWarn2')]
for q in cfg.get('quests', []):
    if q.get('title', '').startswith('IX. Before the Frost'):
        q['text'] = "The cold comes the way it always does. One thing left to ready: a fire laid in the cookstove for the first frost night."
        q['done'] = {"flag": "winterFireLaid"}
        q['steps'] = [{"t": "A winter fire laid", "done": {"flag": "winterFireLaid"}}]

# ------------------------------------------------------------ 2a. the hand drill glazes
READY = ALL({"has": "fire_plough"}, NF('fireMade'), NF('ringKilled'),
            ANY({"has": "tinder_bundle"}, ALL({"has": "dry_grass"}, {"has": "cattail"})))
GLAZE1 = R("You spin until your palms burn. Smoke curls up, thin, but the spindle starts to skate in the socket with a high squeak, and the dust that spills is pale and goes cold in the dirt. No coal.",
           sset('drillGlazed'), clock(0.25), i=ALL(READY, NF('drillGlazed'), NF('drillRough')))
GLAZE2 = R("The spindle skates again, squeaking, polishing instead of biting. Something about the wood has changed since your first try. Look at the drill.",
           i=ALL(READY, F('drillGlazed'), NF('drillRough')))
K.rules('fire', 'ring', 'make', GLAZE1, GLAZE2)
K.rules('fire', 'ring', 'use', dict(GLAZE1, **{"with": "fire_plough"}), dict(GLAZE2, **{"with": "fire_plough"}))
K.item_rules('fire_plough', 'look',
             R("The spindle's tip has gone shiny and hard, like glass, where it rubbed. So has the socket. Yoshua's scrap, tucked in the oilcloth: IF YOU CAN DENT BOTH WITH A THUMBNAIL, YOU'RE IN THE RIGHT RANGE. Your thumbnail slides right off the tip.",
               sset('drillSeen'), i=ALL(F('drillGlazed'), NF('drillRough'))))
ROUGH = R("You scuff the glazed tip and the socket on the rough stone until it's soft, raw wood again. Your thumbnail dents it now.",
          sset('drillRough'), w='fire_plough', i=ALL(F('drillGlazed'), NF('drillRough')))
K.rules('fire', 'stone', 'use', ROUGH)
K.combo('fire_plough', 'stone', "You scuff the glazed tip on a rough stone until it's raw wood again.", [sset('drillRough')], ALL(F('drillGlazed'), NF('drillRough')))

# ------------------------------------------------------------ 2b. milking: watch the buckling
barn = K.room('barn')
if 'buckling' not in barn.get('early', ['buckling']): barn['early'].append('buckling')
st = K.hs('barn', 'stanchion')
FIRST = ALL({"has": "pail"}, {"not": {"marked": "milkedAt"}}, NF('goatsOut'), NF("milkLearned"), {"not": {"pz": "bramble"}}, {"not": {"act": 4}})
M1 = {"tag": K.tag, "if": ALL(FIRST, NF("milkTried"), NF("milkWatched")),
      "text": "Juniper hops up for her grain. You take hold and pull, gently, the way it looks in pictures. Nothing. Then a thin squirt straight up your sleeve. She stamps, and the pail rocks. In the straw beside her, Bramble's buckling is nursing like it's nothing.",
      "do": [sset('milkTried')]}
M2 = {"tag": K.tag, "if": ALL(FIRST, F('milkTried'), NF('milkWatched')),
      "text": "Pull, and nothing. Juniper looks back at you, patient for now. Somebody in this barn knows how this is done, and it isn't you. The buckling, for one.",
      "do": []}
for verb in ('make', 'use'):
    rules = st['actions'].get(verb, [])
    if isinstance(rules, dict): rules = [rules]
    i = next((k for k, r in enumerate(rules) if isinstance(r, dict) and r.get('tag') == 'fixes3'), len(rules))
    add = [dict(M1), dict(M2)]
    if verb == 'use':
        add = [dict(x, **{"with": "pail"}) for x in add]
    st['actions'][verb] = rules[:i] + add + rules[i:]
K.rules('barn', 'buckling', 'look',
        R("Bramble's buckling noses in under her and nurses. Watch: he bumps the udder, closes his mouth around the top of the teat, and swallows. He never pulls. The milk just comes.",
          sset('milkWatched'), i=ALL(F('milkTried'), NF('milkWatched'))))
K.rules('barn', 'goats', 'look',
        R("Bramble's buckling is under her, nursing. He bumps, closes his mouth around the top of the teat, and swallows. He never pulls.",
          sset('milkWatched'), i=ALL(F('milkTried'), NF('milkWatched'))))
# the real milking says what you learned, once
K.rules('barn', 'stanchion', 'look',
        R("The stand where Juniper taught you to stop pulling.", i=F('milkWatched')))
milk_line = {"tag": K.tag, "if": ALL(F('milkWatched'), NF('milkLearned')), "text": "Like the buckling: close the top between thumb and finger, then squeeze down with the rest. Juniper lets her milk down, and for a second you'd swear she was waiting for you to breathe out.", "do": [sset('milkLearned')]}
for verb in ('make', 'use'):
    rules = st['actions'].get(verb, [])
    for k, r in enumerate(rules):
        if isinstance(r, dict) and r.get('tag') == 'fixes3':
            r['do'] = [d for d in r.get('do', []) if not (isinstance(d, dict) and d.get('rules') and d['rules'][0].get('tag') == K.tag)]
            r.setdefault('do', []).insert(0, {"rules": [dict(milk_line)]})
            break

# ------------------------------------------------------------ 2c. the starter, once
for p in cfg['puzzles']:
    if p['id'] == 'starter':
        p['doneText'] = "Warm, not hot. That's the whole secret, and now you know it. The crock goes back on the shelf, and you don't have to think about it again."
        for c in p.get('cues', []):
            if 'It rose while' not in c['text']:
                c['text'] = c['text'].replace('Flour, and the kitchen table.', 'It rose while nobody was watching it. Flour, and the kitchen table.')

# ------------------------------------------------------------ 3. echoes: no one way
LATE = {"phase": "Late Summer"}
def echo(rid, hid, flag, cond, text, verbs=('look', 'stay')):
    for v in verbs:
        K.rules(rid, hid, v, R(text, sset(flag), evo(1), i=ALL(LATE, cond, NF(flag))))

echo('cellar', 'shelves', 'echo_starter', ANY(F('starter_risen'), {"skill": "sourdough"}),
     "Behind the crocks on the bottom shelf, a second starter jar, against the coldest wall. It rose anyway: slow, sour, alive. Taped to the lid, in Aja's round hand: THERE'S NO ONE WAY. WATCH IT.")
echo('fire', 'ring', 'echo_fire', F('fireMade'),
     "In the ashes, a nest you didn't make: dry grass with thistle down at its heart, not cattail. Yoshua's scrap, weighted with a stone: \"The plants available on your specific land, in that specific moment, are often the real teachers.\"")
echo('compost', 'agebay', 'echo_heap', {"skill": "compost_turn"},
     "At the back of the aging bay, a heap nobody ever turned. It took two years instead of two months, and it's just as dark. Aja's chalk on the boards: HOT OR COLD, IT ALL GOES BACK TO DIRT.")
echo('compost', 'hotbay', 'echo_tomato', F('tomatoesPlanted'),
     "Out of the side of the old pile, a tomato vine nobody planted and nobody hardened off, sprawling and loaded with fruit. Nobody told it the rules.")
echo('dairy', 'crocks', 'echo_clabber', {"marked": "milkedAt"},
     "At the back of the shelf, a crock of clabber somebody forgot has set into a soft, tangy curd on its own. Chalk on the lid: WARM OR COLD, MILK BECOMES SOMETHING. WATCH WHAT.")
echo('barn', 'stanchion', 'echo_side', {"marked": "milkedAt"},
     "Taped to the stand, one of Amiya's drawings: a girl milking Bramble from the wrong side, both of them smiling. Under it: SHE LIKES THE OTHER SIDE. You try it. Bramble leans into you like you finally got the joke.")

# ------------------------------------------------------------ 4. urgency fades from the middle of the year
CALM = {
    "th5": "The water knows the way down. Follow it and see who's there.",
    "th6": "The old trees are giving. Take what you'll keep. Leave what isn't yours.",
    "th7": "Read the board first. Then let the arrow go.",
    "th8": "The cold comes the way it always has. Walls, a roof, dry wood. No hurry in it.",
}
for q in cfg.get('quests', []):
    if q.get('tag') == 'thread':
        for stp in q.get('steps', []):
            for nid, line in CALM.items():
                if stp.get('show') == {"flag": nid} and stp.get('t', '').startswith('"'):
                    stp['why'] = line

K.save()

# the milking page is what you learned, not a schedule
import os
SKP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content', 'skills.json')
sk = json.load(open(SKP))
if 'milking' in sk:
    sk['milking']['title'] = "Milking: squeeze, don't pull"
    with open(SKP, 'w') as f: json.dump(sk, f, indent=2, ensure_ascii=False); f.write('\n')
print('mind: chores gone, drill + milking puzzles, 6 echoes, calmer thread')
