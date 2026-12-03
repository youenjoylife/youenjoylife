"""Close every loop the playtesters hit (round 6), and small truth fixes. Runs last, after house.

What it does, in plain terms:
  - the hunt ends in the work that honors it (field dress, carry, hang); the pale stag too
  - apples and berries dry on the screen and keep in the cellar; the shelves take dried fruit too
  - Eat works on what's food (berries, windfalls, cattail shoots, nettles cooked, milk, eggs in the kitchen)
  - the goats want milking every day; skipped days show in the doe and the yield, never cruelty
  - the starter sinks and wants feeding again; the lantern and hail cloth use up what they use
  - the chinook-smothered ring is really dead until you light it again
  - the Thread's steps finish when you've done the thing (the bow means shooting it)
  - facts the testers caught (swifts, squash, cattails, stripping, the pasture gate)
  - Wendall's forty years once; the white-veined stone says where it belongs
  - two ids that collided are renamed at the very end (plough -> handdrill, compost pail -> scrappail);
    unloops.py (first in the chain) puts them back so the earlier scripts still find them.
Story, not claims. Safe to re-run: Kit strips what this tag wrote, text swaps are one-way, and
in-place additions check before adding."""
import json, os
from chainlib import *
K = Kit('loops')
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')

# ---------------------------------------------------------------- text swaps (one-way, idempotent)
from loops_swaps import SWAP
def swap_all(o):
    if isinstance(o, dict): return {k: swap_all(v) for k, v in o.items()}
    if isinstance(o, list): return [swap_all(v) for v in o]
    if isinstance(o, str):
        for a, b in SWAP:
            if a in o: o = o.replace(a, b)
    return o
for rid in list(K.rooms): K.rooms[rid] = swap_all(K.rooms[rid])
K.cfg = swap_all(K.cfg); K.items = swap_all(K.items)

# ---------------------------------------------------------------- the hunt: the work that honors it
DOWN = ALL(F('deer_set'), NF('deerDown'))
K.rules('hills', 'deer', 'use', R("You breathe out, and release. A clean shot. The buck runs a short way and lies down in the grass. You and {friend} stand there a long moment in thanks before you go to him. Then the work that honors him, right there and quick, so the meat cools: field dress him, prop the cavity open, and carry him down between you on a pole. In the butchery, he goes up on the gambrel to hang.",
  sset('deerDown', 'carcassDeer'), clock(1), skill('hunt'), w='bow', i=ALL(DOWN, {"phase": "Early Fall"}, F('archeryReady'), {"friend": True})))
K.rules('hills', 'deer', 'look', R("Where he lay, the grass is pressed flat and dark. The trail is quiet tonight.", i=F('deerDown')))
# the pale stag, taken, comes down to the butchery the same way
for e in K.cfg['events']:
    if e['id'] != 'stag': continue
    s = json.dumps(e)
    if '"stagTaken"' in s and 'carcassDeer' not in s:
        s = s.replace('{"set": "stagTaken"}', '{"set": ["stagTaken", "carcassDeer"]}')
        s = s.replace('You and {friend} carry him down. Meat for the cold months.', 'You and {friend} carry him down on a pole to hang in the butchery. Meat for the cold months, when the work is done.')
        e.clear(); e.update(json.loads(s))

# ---------------------------------------------------------------- drying: apples (and berries) on the screen
K.item('dried_apples', {"name": "Dried Apple Rings", "look": "Leathery, sweet rings on a string. Summer for the winter.", "glyph": {"shape": "potato", "color": "#c8a050", "color2": "#8a5a20"},
  "actions": {"eat": [{"text": "A ring of dried apple. Chewy, sweet, a little tart."}]}})
K.rules('orchard', 'screen', 'use', R("Sliced thin, cores out, one layer deep on the screen, cheesecloth against the wasps. In this dry air, three or four days.",
  take('apples'), sset('applesDrying'), mark('applesAt'), skill('drying'), w='apples', i=NF('applesDrying')),
  R("There's a batch drying already. One layer, or they mold.", w='apples', i=F('applesDrying')),
  R("There's fruit on it already. One layer, or it molds.", w='berries', i=F('applesDrying')))
K.rules('orchard', 'screen', 'look', R("Apple rings curled and leathery, sweet-smelling. Dry.", i=ALL(F('applesDrying'), {"elapsed": ["applesAt", 3]})),
  R("Apple rings drying in the sun. Not yet: they still bend wet.", i=F('applesDrying')))
K.rules('orchard', 'screen', 'take', R("You string the dried apple rings.", unset('applesDrying'), give('dried_apples'), i=ALL(F('applesDrying'), {"elapsed": ["applesAt", 3]})),
  R("Not dry yet. They still bend wet.", i=ALL(F('applesDrying'), NF('berriesDrying'))))
K.rules('cellar', 'limeshelf', 'use', R("Dried apple rings in a crock with a cloth tied over. Summer, saved.", take('dried_apples'), sset('st_dryapples'), meter(food=1), w='dried_apples'))
K.rules('cellar', 'shelves', 'use', R("Dried berries, jarred and shelved. Summer, saved.", take('dried_berries'), sset('st_berries'), meter(food=1), w='dried_berries'),
  R("Dried apple rings in a crock with a cloth tied over. Summer, saved.", take('dried_apples'), sset('st_dryapples'), meter(food=1), w='dried_apples'))

# ---------------------------------------------------------------- Eat: what's food is food
K.rules('orchard', 'berries', 'eat', R("A handful off the bush, warm from the sun. Purple fingers.", i=ALL({"phaseIs": ["Early Summer", "High Summer"]}, NF('gotBerries'))),
  R("Nothing ripe on them now."))
K.rules('orchard', 'windfalls', 'eat', R("You find the sound side of a windfall and eat around the bruise. Sweet, a little fizzy.", i={"not": {"before": "Late Summer"}}),
  R("Green and hard. Not yet."))
K.rules('hills', 'cattails', 'eat', R("You pull a young shoot at the water's edge and peel it. Crisp, a little like cucumber. The roots are food too, dug and cooked.", i={"phaseIs": ["Late Spring", "Early Summer"]}),
  R("The heads are fluff now, not food. The roots in the wet ground are, dug and cooked, but that's a muddy afternoon."))
K.item_rules('cattail', 'eat', R("Fluff isn't food. The shoots and roots are, back at the creek."))
K.item_rules('cold_milk', 'eat', R("A long drink of cold milk. Sweet, and gone.", take('cold_milk')))
K.item_rules('dried_berries', 'eat', R("A few dried berries. Chewy and sweet. Summer, in your pocket."))
K.item_rules('cheese', 'eat', R("A thin slice. Good now; better aged, down in the cellar."))
K.item_rules('nettles', 'eat', R("A handful wilted in the pan with a little salt. Like spinach, only wilder. Cooked, every leaf is food.", take('nettles'), i=ALL({"room": "kitchen"}, F('stoveLit'))),
  R("Not raw: they sting. Wilted in a hot pan, every leaf is food."))
K.item_rules('eggs', 'eat', R("{Friend} cracks two into the hot pan. Breakfast, the first in a long while that tastes like anything.", take('eggs'), i=ALL({"room": "kitchen"}, F('stoveLit'))),
  R("The pan's on the cookstove, back in the kitchen.", i=F('stoveLit')))

# ---------------------------------------------------------------- milking every day
MILK_DUE = ALL({"marked": "milkedAt"}, {"elapsed": ["milkedAt", 1]})
LATE = ALL({"marked": "milkedAt"}, {"elapsed": ["milkedAt", 3]})
K.hint('land', "From the barn, the does are calling. Milking time.", ALL(MILK_DUE, {"notElapsed": ["milkedAt", 3]}, NF('goatsOut')))
K.hint('barn', "Juniper and Bramble call the moment you step in. Tight udders: milking time.", ALL(MILK_DUE, {"notElapsed": ["milkedAt", 3]}), urgent=True)
K.hint('barn', "The does don't bother calling now. Their udders are hard and they shift, uncomfortable. Days without milking tell a doe to make less.", LATE, urgent=True)
# a late milking gives less, and says why (inserted just before the ordinary milking rules)
st = K.hs('barn', 'stanchion'); mk = st['actions']['make']
LATE_MILK = {"tag": "loops", "if": ALL(LATE, {"has": "pail"}, {"not": {"act": 4}}, NF('goatsOut'), {"not": ALL({"act": 2}, NF('goatAsked'), {"friend": True})}),
  "text": "Juniper hops up for her grain, but the milk comes slow and there's less of it than there was. Skipped days tell a doe to make less. Steady milking, morning and evening, and it comes back. You strain what there is.",
  "do": [{"swap": ["pail", "milk"]}, {"unset": "dirtyMilk"}, {"clock": 0.5}, {"mark": "milkedAt"}, {"skill": "milking"}]}
i = next((k for k, r in enumerate(mk) if isinstance(r, dict) and r.get('tag') == 'fixes3'), len(mk))
mk.insert(i, LATE_MILK)
# asking Juniper ends in milk, not only in her stepping up
for r in mk:
    if isinstance(r, dict) and 'Juniper won' in json.dumps(r) and 'loops_asked_milk' not in json.dumps(r):
        for op in r['do'][0]['choice']['options']:
            if op['text'].startswith('Stand beside her'):
                op['then'][0]['do'].append({"rules": [{"if": {"has": "pail"}, "text": "You milk her slowly. She lets it all down, warm and steady, and Bramble steps up after without being asked.",
                    "do": [{"swap": ["pail", "milk"]}, {"unset": "dirtyMilk"}, {"clock": 0.5}, {"mark": "milkedAt"}, {"set": "loops_asked_milk"}]}]})
# the pasture gate turns the goats out to pasture; they come back to the grain can
K.room('barn')['onLeave'] = [{"if": {"flag": "barnGateOpen"}, "text": "You leave the gate open behind you. The does spread out along the pasture fence, browsing. At milking time, rattle the grain can.", "do": [{"unset": "barnGateOpen"}]}]
for e in K.cfg['events']:
    if e['id'] == 'rk_gate':
        e['if'] = {"all": [x for x in e['if']['all'] if 'roll' not in x] + [{"any": [{"flag": "goatsOut"}, {"roll": ["gateOpen", 25]}]}]}

# ---------------------------------------------------------------- the starter wants feeding again
HUNGRY = ALL(F('starterFed'), {"elapsed": ["fedAt", 3]})
K.rules('kitchen', 'starter', 'look', R("Sunk back down, a gray layer of liquid on top. Hungry again: pour off half and feed it.", i=HUNGRY))
K.rules('kitchen', 'starter', 'use', R("You pour off the gray liquid and half the starter, then stir in fresh flour and water. By evening it's domed again.", mark('fedAt'), w='flour', i=HUNGRY))
K.hint('kitchen', "On the shelf, the starter has sunk and gone gray. It wants feeding.", HUNGRY)

# ---------------------------------------------------------------- things get used up
K.rules('cellar', 'lantern', 'use', R("A live coal from the pot, nested in its own dry ash, in the lantern's cup. A smoky, sullen light, but light. The cellar shows itself. The pot's empty now.",
  sset('lanternLit'), take('ember_pot'), w='ember_pot', i=NF('lanternLit')))
K.rules('garden', 'table', 'use', R("You stretch the hail cloth over its hoops above the table. Dappled shade, for the first days out. It stays up there until they're hardened.",
  sset('cc_shade', 'cloth_on_table'), take('hailcloth'), w='hailcloth', i=NF('cc_shade')))
K.rules('garden', 'table', 'take', R("You gather the hardened tomatoes and fold the hail cloth down off its hoops.", unset('hardening', 'cloth_on_table'), sset('hardened_done'), give('hardened'), give('hailcloth'),
  i=ALL(F('hardening'), {"elapsed": ["hardenStart", 2]}, F('cloth_on_table'))),
  R("You fold the hail cloth down off its hoops.", unset('cloth_on_table', 'cc_shade'), give('hailcloth'), i=ALL(F('cloth_on_table'), NF('hardening'))))
# bucket loads let go of go back where they came from, and the bucket stays
for iid, txt in [('clay_soil', "You tip the subsoil back out. The clay bank in the hills has plenty more when the wall wants it."),
                 ('water_bucket', "You pour the water out. The bucket's empty again."), ('spring_water', "You pour the spring water out. The bucket's empty again."),
                 ('compost_bucket', "You scatter the compost along a bed. The bucket's empty again."), ('manure_bucket', "You tip the manure out by the pile. The bucket's empty again."),
                 ('pig_manure', "You tip the pig bedding out by the bays. The bucket's empty again.")]:
    if iid in K.items['items']: K.item_rules(iid, 'release', R(txt, swap(iid, 'bucket')))

# ---------------------------------------------------------------- wrong answers to reasonable tries
K.rules('kitchen', 'stove', 'use', R("Water on a cold stove does nothing. On a hot one it would crack the iron.", w='water_bucket'),
  R("Water on a cold stove does nothing. On a hot one it would crack the iron.", w='spring_water'),
  R("You're not burning that.", w='letter'))
K.rules('hills', 'spring', 'use', R("Your bucket's already full of pond water. Tip it out first (Open it) if you want spring water.", w='water_bucket'))

# ---------------------------------------------------------------- the chinook-killed ring is dead until relit
DEAD = F('ringKilled')
K.rules('fire', 'ring', 'look', R("Dirt over cold ashes since the chinook. A new fire wants a coal and a tinder bundle, the same as the first.", i=DEAD), last=False)
K.rules('fire', 'ring', 'make', R("You scrape the dirt off the old ashes, set the hearth board, and spin. A coal; the nest; your breath. Fire again, in a ring that knows the wind now.", unset('ringKilled'), take('tinder_bundle'), clock(0.25),
  i=ALL(DEAD, {"has": ["fire_plough", "tinder_bundle"]})),
  R("The ring is dead under the dirt. A new fire wants the hand drill and a tinder bundle, the same as the first.", i=DEAD))
K.rules('fire', 'ring', 'use', R("There's no fire: dirt over the ashes since the chinook. (And clay has to be bone dry before it meets fire anyway.)", w='claypot_wet', i=DEAD),
  R("No coals: dirt over the ashes since the chinook. Make a fire first.", w='claypot_dry', i=DEAD),
  R("No fire to cook on: dirt over the ashes since the chinook.", w='trout', i=DEAD))
K.rules('fire', 'pot', 'take', R("No coals to carry: the ring's been dead since the chinook.", i=DEAD))

# ---------------------------------------------------------------- the orchard stripped bare is bare
BARE = F('applesStripped')
K.rules('orchard', 'windfalls', 'look', R("Not a windfall left. The wasps have gone looking elsewhere.", i=BARE))
K.rules('orchard', 'windfalls', 'take', R("Nothing left. You cleaned it all up.", i=BARE))
K.rules('orchard', 'windfalls', 'eat', R("Nothing left on the ground.", i=BARE))
K.rules('orchard', 'apples', 'look', R("Stripped to the high twigs. Even the birds' apples are gone.", i=BARE))

# ---------------------------------------------------------------- garlic: a warning before a braid is lost; never the last one
K.rules('garden', 'garlicbed', 'use', R("{Friend} catches your wrist. \"Feel the ground. That's summer. Garlic planted warm sprouts, sulks and withers.\" The compost thermometer would tell you when.",
  sset('garlicWarned'), w='garlic', i=ALL({"before": "Early Fall"}, NF('garlicWarned'), NF('soilWarmSeen'))),
  R("Not this braid. It's the last of the seed garlic. Wait for cold ground.", w='garlic', i=ALL({"before": "Early Fall"}, F('gotGarlic2'))))

# ---------------------------------------------------------------- squash at 5,000 feet
K.rules('garden', 'squash', 'look', R("Young plants with big rough leaves, the first runners just reaching. No flowers yet.", i={"phaseIs": ["Late Spring", "Early Summer"]}),
  R("Big leaves, sprawling vines, yellow flowers, and the first little squash forming.", i={"phase": "High Summer"}))

# ---------------------------------------------------------------- Wendall: the forty years once
K.rules('land', 'wendall', 'speak',
  R("\"Built houses for forty years,\" Wendall says. \"Took me thirty-nine to learn a house is mostly the people in it.\"", sset('w_forty'), i=ALL(NF('w_forty'), {"before": "High Summer"})),
  R("\"Square, level, plumb,\" Wendall says. \"In that order. Get the first one wrong and the other two lie to you.\"", sset('w_square'), i=ALL(F('w_forty'), NF('w_square'), {"before": "High Summer"})),
  R("Wendall squints at the light on the slope. \"Morning sun on the east wall. Whoever sited this place knew what they were doing.\"", i=ALL(F('w_square'), {"before": "High Summer"})))

# ---------------------------------------------------------------- the Thread: steps finish when you've done the thing
q = next(x for x in K.cfg['quests'] if x.get('tag') == 'thread')
for stp in q['steps']:
    if stp['t'].startswith('"Learn the bow'):
        stp['done'] = {"any": [{"flag": "archeryReady"}, {"flag": "th9"}]}
    if stp['t'].startswith('Something of theirs is waiting at the archery range'):
        stp['show'] = {"all": [{"flag": "th7"}, {"flag": "archeryReady"}]}
    if stp['t'].startswith('"Fruit is coming'):
        stp['why'] = "Serviceberries ripen in early summer, apples in early fall. Pick what's ripe; dry some on the screen. In late summer nothing's ripe: look for their note on the screen anyway."
        stp['done'] = {"any": [stp['done'], {"phase": "Late Summer"}, {"phase": "Early Fall"}]}
for e in K.cfg['events']:
    if e['id'] == 'th7':  # nothing ripe in late summer: the note on the screen turns up anyway
        cond = e['if']['all'][1]
        if {"phase": "Late Summer"} not in cond.get('any', []): cond['any'] += [{"phase": "Late Summer"}, {"phase": "Early Fall"}]
# the smoke puzzle waits on the swifts (not open, not done) when you chose to let them be
for p in K.cfg['puzzles']:
    if p['id'] == 'smoke': p['waiting'] = {"all": [{"flag": "smoke_wait"}, {"notFlag": "smoke_fixed"}]}
    if p['id'] == 'drypile': p.setdefault('doneText', p.get('doneText', ''))
for e in K.cfg['events']:
    if e['id'] == 'smoke_clear':
        for c in e['if']['all']:
            if 'elapsed' in c: c['elapsed'] = ["smoke_waitAt", 14]
    if e['id'] == 'act5':  # the map folds at the frost, not in the middle of planting garlic
        e['if'] = {"all": [{"actIs": [4]}, {"any": [{"flag": "frostCame"}, {"phase": "First Frost"}]}]}

# ---------------------------------------------------------------- Before the Frost, in words not numbers
for x in K.cfg['quests']:
    if x['title'].startswith('IX'):
        x['text'] = "A full cellar, water put by, wood and walls, a laid fire, and each other."
        for stp in x['steps']:
            stp['t'] = {"Food Stores": "The cellar: {foodword}", "Water: 4": "Water put by: {waterword}", "Warmth: 4": "Wood and walls: {warmthword}"}.get(
                next((k for k in ["Food Stores", "Water: 4", "Warmth: 4"] if stp['t'].startswith(k)), ''), stp['t'])
# the range's path is labeled where it goes
for ex in K.room('land')['exits']:
    if ex['to'] == 'range': ex['label'] = 'The archery range, in the north field'

K.save()

# ---------------------------------------------------------------- renames, last of all (unloops.py undoes them first next run)
REN = {'rooms/fire.json': [('handdrill', 'plough')], 'rooms/compost-yard.json': [('scrappail', 'pail')]}
undo = {}
for f, pairs in REN.items():
    fp = os.path.join(C, f); s = open(fp).read()
    for new, old in pairs:
        if f'"id": "{old}"' in s: s = s.replace(f'"id": "{old}"', f'"id": "{new}"', 1); undo.setdefault(f, []).append([new, old])
    r = json.loads(s)  # the room's own id lists (the early-noticing order) follow the rename
    for k, v in r.items():
        if isinstance(v, list) and all(isinstance(x, str) for x in v): r[k] = [{o: n for n, o in pairs}.get(x, x) for x in v]
    open(fp, 'w').write(json.dumps(r, indent=2, ensure_ascii=False) + '\n')
with open(os.path.join(C, 'loops_undo.json'), 'w') as fh: json.dump(undo, fh, indent=1); fh.write('\n')
print('loops ok')
