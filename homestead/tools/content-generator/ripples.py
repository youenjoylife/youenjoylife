"""Ripples: choices that move other things, and creatures you don't understand yet.

Seven turning points across the year. Every option is a real choice with costs and
gifts. Many outcomes also depend on the year's own fate (a `roll`, fixed per
playthrough), so the same choice plays out differently from one year to the next.
Each consequence leaves a `ripple` line, and the year's ending lists them all.

Story, not judgment: nothing here is scored as right or wrong.
Safe to re-run: every event, hotspot, page and art shape it adds is replaced by id.
"""
import json, os

HERE = os.path.dirname(__file__)
C = os.path.join(HERE, '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def room(rid): return load(f'rooms/{rid}.json')
def save_room(r):
    # put this script's art and hotspots back where they were, so re-runs don't reshuffle layers
    pos = r.pop('_pos', None)
    if pos:
        for key, at in zip(('art', 'hotspots'), pos):
            if at is None: continue
            mine = [x for x in r[key] if x.get('tag') == TAG]; rest = [x for x in r[key] if x.get('tag') != TAG]
            r[key] = rest[:at] + mine + rest[at:]
    _save_room(r)
def _save_room(r): save(f"rooms/{'compost-yard' if r['id'] == 'compost' else r['id']}.json", r)
TAG = 'ripples'

def opt(text, then, cond=None):
    o = {"text": text, "then": then}
    if cond: o["if"] = cond
    return o

E = []  # events

# ---------------------------------------------------------------- 1. hail, in July
E.append({"id": "hail", "room": "garden", "if": {"all": [{"phase": "High Summer"}, {"notFlag": "hailDone"}, {"any": [{"notFlag": "tomatoesPlanted"}, {"elapsed": ["plantedAt", 1]}]}]},
  "text": "<span class=\"down\">A green-black sky, then hail: ten minutes of white marbles. Then sun, on a ruin.</span> Chard in ribbons, squash leaves like lace, beans stripped.",
  "do": [{"set": "hailDone"}, {"mark": "hailDay"},
    {"if": {"flag": "hailCover"}, "text": "Under the hail cloth, the tomatoes stand untouched."},
    {"if": {"notFlag": "hailCover"}, "text": "The tomatoes are shredded to the stalks.", "do": [{"set": "tomatoesHailed"}]},
    {"choice": {"prompt": "You stand in the wreck. What do you do?", "options": [
      opt("Pull the ruined beds and sow again, right now, while there's summer left.", [{"text": "You and {friend} clear the wreck and sow bush beans, turnips, lettuce, radishes. Maybe ten weeks to frost. Maybe enough.", "do": [{"set": "hailPull"}, {"clock": 1}, {"skill": "hail_recovery"}, {"ripple": "After the hail, you sowed again."}]}]),
      opt("Cut away only what's truly dead. Keep anything with a growing point, and sow in the gaps.", [{"text": "Slow work. You keep every crown with a living tip and sow beans in the gaps.", "do": [{"set": "hailTrim"}, {"clock": 1.5}, {"skill": "hail_recovery"}, {"ripple": "After the hail, you kept the living."}]}]),
      opt("Leave it. Do nothing yet. Wait and see what the garden does.", [{"text": "It's hard not to touch it. You sit by the beds a long time.", "do": [{"set": "hailSit"}, {"evo": 2}, {"skill": "hail_recovery"}, {"ripple": "After the hail, you waited."}]}]),
    ]}}]})
E.append({"id": "hailSitBack", "room": "garden", "if": {"all": [{"flag": "hailSit"}, {"elapsed": ["hailDay", 6]}]},
  "text": "Twelve days on, the garden talks back: new chard and kale from the crown, a fresh squash runner. The potatoes never noticed. The beans are gone.",
  "do": [{"meter": {"food": 1, "spirit": 1}}, {"ripple": "The garden came back on its own, all but the beans."},
    {"if": {"roll": ["hailVolunteers", 55]}, "text": "And dill and cilantro everywhere, from seed heads the hail threshed.", "do": [{"meter": {"spirit": 1}}, {"ripple": "The hail sowed dill and cilantro."}]}]})
E.append({"id": "hailPullBack", "room": "garden", "if": {"all": [{"flag": "hailPull"}, {"elapsed": ["hailDay", 6]}]},
  "text": "Your second sowing is up. And on the compost pile, the chard you pulled has rooted, fat and green.",
  "do": [{"meter": {"food": 1}}, {"ripple": "The pulled chard grew back in the compost."}]})
E.append({"id": "hailTrimBack", "room": "garden", "if": {"all": [{"flag": "hailTrim"}, {"elapsed": ["hailDay", 6]}]},
  "text": "Half wild, half replanted: a patchwork quilt. It will feed you.",
  "do": [{"meter": {"food": 2}}, {"ripple": "The garden came back half wild."}]})
E.append({"id": "frostBeans", "room": "garden", "if": {"all": [{"any": [{"flag": "hailPull"}, {"flag": "hailTrim"}]}, {"phase": "Early Fall"}]},
  "do": [
    {"if": {"roll": ["earlyFrost", 35]}, "text": "<span class=\"down\">Frost, the first night of October, a week before the late beans were ready.</span> A few cold handfuls.", "do": [{"ripple": "An early frost took the late beans."}]},
    {"text": "The late beans beat the frost. You pick for two days.", "do": [{"meter": {"food": 1}}, {"ripple": "The late beans beat the frost."}]}]})

# ---------------------------------------------------------------- 2. the night-digger
E.append({"id": "digger", "room": "garden", "if": {"all": [{"phase": "Early Summer"}, {"notFlag": "diggerDone"}]},
  "text": "Cone-shaped holes all through the beds. At gray dawn you see it: cat-sized, moss-backed, striped white as frost, eyes holding a little light. Nose-deep in the garlic.",
  "do": [{"set": ["diggerDone", "diggerHere"]}, {"mark": "diggerDay"}, {"choice": {"prompt": "The creature digs. What do you do?", "options": [
    opt("Grab the shovel and run at it. Get it out of the beds for good.", [{"text": "It stamps twice and lifts that frost-white tail. You understand a half-second late. You smell of it for three days. It doesn't come back.", "do": [{"unset": "diggerHere"}, {"set": "diggerGone"}, {"meter": {"spirit": -1}}, {"ripple": "You chased off the night-digger."}]}]),
    opt("You have the bow. Shoot it.", [{"text": "It drops without a sound. Up close, the moss is dull fur. Its belly is heavy with cutworms, dozens of them.", "do": [{"unset": "diggerHere"}, {"set": "diggerGone"}, {"meter": {"spirit": -1}}, {"evo": 1}, {"skill": "night_digger"}, {"ripple": "You shot the night-digger. It was full of cutworms."}]}], {"has": "bow"}),
    opt("Stay still. Watch what it's actually doing.", [{"text": "You hold still. It noses up a fat gray cutworm, curled like a C. Crunch. Another. Every hole is a seedling saved. At sunrise it waddles off and looks back at you once.", "do": [{"unset": "diggerHere"}, {"set": "diggerWatched"}, {"evo": 3}, {"meter": {"spirit": 1}}, {"skill": "night_digger"}, {"ripple": "You watched the night-digger."}]}]),
  ]}}]})
E.append({"id": "cutworms", "room": "garden", "if": {"all": [{"flag": "diggerGone"}, {"elapsed": ["diggerDay", 10]}]},
  "do": [
    {"if": {"roll": ["cutwormWave", 70]}, "text": "<span class=\"down\">Cutworms.</span> A row of young cabbages lies flat, clipped at the soil line. The next morning, more.", "do": [{"meter": {"food": -1}}, {"skill": "night_digger"}, {"ripple": "Cutworms took a row of cabbages."}]},
    {"text": "A few seedlings clipped at the soil line. You hunt cutworms by flashlight.", "do": [{"skill": "night_digger"}, {"ripple": "You hunted cutworms by flashlight."}]}]})
E.append({"id": "diggerGift", "room": "garden", "if": {"all": [{"flag": "diggerWatched"}, {"elapsed": ["diggerDay", 10]}]},
  "text": "Fresh cone-shaped holes some mornings, and not one clipped stem. The compost pile has been loosened along one side.",
  "do": [{"meter": {"food": 1}}, {"ripple": "The night-digger kept the cutworms down."}]})

# ---------------------------------------------------------------- 3. the crows and the one with the white feather
E.append({"id": "crows", "room": "land", "if": {"all": [{"phase": "Early Summer"}, {"notFlag": "crowsDone"}]},
  "text": "Crows pull up the sprouted seed in the north field. One sits apart, a white feather in its wing, and makes a sound like a question.",
  "do": [{"set": ["crowsDone", "crowsHere"]}, {"mark": "crowDay"}, {"choice": {"prompt": "The crows are taking your seed. What do you do?", "options": [
    opt("Shoot one and hang it on the fence, the old farmers' way.", [{"text": "The flock explodes, shouting. You hang the dead one on the wire. The white-feathered one watches.", "do": [{"unset": "crowsHere"}, {"set": "crowsShot"}, {"meter": {"spirit": -1}}, {"skill": "crows"}, {"ripple": "You hung a crow on the fence."}]}], {"has": "bow"}),
    opt("Build a scarecrow from your old city clothes.", [{"text": "Your old jacket on a broom handle. Nine days it works. On the tenth, the white-feathered one sits on its shoulder.", "do": [{"unset": "crowsHere"}, {"set": "crowsScared"}, {"ripple": "The crows learned the scarecrow in nine days."}]}]),
    opt("Leave a sunflower head on the far post for them. Share.", [{"text": "A sunflower head on the far post. The white-feathered one comes first, then the rest, loudly.", "do": [{"unset": "crowsHere"}, {"set": "crowsFed"}, {"meter": {"spirit": 1}}, {"skill": "crows"}, {"ripple": "You shared with the crows."}]}]),
  ]}}]})
E.append({"id": "hoppers", "room": "garden", "if": {"all": [{"flag": "crowsDone"}, {"phase": "Late Summer"}]},
  "do": [
    {"if": {"flag": "crowsShot"}, "text": "<span class=\"down\">Grasshoppers</span> lace the beans and lettuce. No crows work the field. When you walk out, a crow starts scolding. They remember your face.", "do": [{"meter": {"food": -1, "spirit": -1}}, {"ripple": "Grasshoppers chewed the garden. The crows remember your face."}]},
    {"if": {"flag": "crowsFed"}, "text": "The crows work the garden edges like hired hands, eating grasshoppers. On the far post one morning: a small blue glass bead.", "do": [{"meter": {"spirit": 1}}, {"ripple": "The crows ate the grasshoppers and left you a blue bead."},
      {"if": {"roll": ["crowsBold", 30]}, "text": "Bold, though. One afternoon they strip a row of corn.", "do": [{"meter": {"food": -1}}, {"ripple": "Fed crows took a row of corn."}]}]},
    {"text": "Grasshoppers, and crows ignoring the scarecrow. About even.", "do": [{"ripple": "Crows and grasshoppers, about even."}]}]})

# ---------------------------------------------------------------- 4. the pale stag, at the archery range
E.append({"id": "stag", "room": "range", "if": {"all": [{"phase": "Late Summer"}, {"any": [{"flag": "archeryReady"}, {"has": "bow"}]}, {"notFlag": "stagDone"}]},
  "text": "The range goes still. In a mist that wasn't there stands a stag the color of bone. Too big. Antlers like a winter tree. When it breathes, the grass bows.",
  "do": [{"set": ["stagDone", "stagHere"]}, {"mark": "stagDay"}, {"choice": {"prompt": "The pale stag waits. What do you do?", "options": [
    opt("Nock an arrow and draw.", [
      {"if": {"roll": ["stagArrow", 50]}, "text": "The stag isn't there. The arrow flies into the hollow cottonwood. A hum, then bees like smoke. You run. The board was right: KNOW WHAT'S BEHIND IT.", "do": [{"unset": "stagHere"}, {"set": ["stagMissed", "wildHive"]}, {"meter": {"spirit": -1}}, {"ripple": "Your arrow missed the stag and hit a wild hive."}]},
      {"text": "The stag kneels, and changes: an old mule deer buck, teeth worn to the gums. He wouldn't have seen another winter. You and {friend} carry him down. Meat for the cold months.", "do": [{"unset": "stagHere"}, {"set": "stagTaken"}, {"meter": {"food": 3}}, {"ripple": "The pale stag was an old buck. He fed you all winter."}]}], {"has": "bow"}),
    opt("Lower the bow. Just look at it.", [{"text": "You lower the bow. It walks up the draw and waits for you, the way a person would. Then it's gone. Where it stood: a salt lick, and a trail running north.", "do": [{"unset": "stagHere"}, {"set": "stagFollowed"}, {"evo": 3}, {"meter": {"spirit": 2}}, {"ripple": "You followed the pale stag up the draw."}]}]),
    opt("Shout and wave your arms. Drive it off the range.", [{"text": "It finishes looking at you, then walks through the backstop as if the earth were fog.", "do": [{"unset": "stagHere"}, {"set": "stagShooed"}, {"ripple": "The pale stag left when it was ready."}]}]),
  ]}}]})
E.append({"id": "stagAfter", "room": "land", "if": {"all": [{"flag": "stagDone"}, {"elapsed": ["stagDay", 12]}]},
  "do": [
    {"if": {"flag": "stagTaken"}, "text": "No deer all fall. The garden is safe; the evenings feel empty.", "do": [{"meter": {"food": 1}}, {"ripple": "After the stag, the deer stayed away."}]},
    {"if": {"flag": "stagFollowed"}, "do": [
      {"if": {"roll": ["herdComes", 50]}, "text": "The herd finds the garden one night. The late cabbages are chewed to stems. On the ridge, for a moment, something pale.", "do": [{"meter": {"food": -1}}, {"ripple": "The deer came back, and found the garden."}]},
      {"text": "The deer come at dusk and keep to the stag's trail. You watch for them.", "do": [{"meter": {"spirit": 1}}, {"ripple": "The deer kept to the draw."}]}]},
    {"if": {"flag": "stagMissed"}, "do": [
      {"if": {"roll": ["hiveLives", 60]}, "text": "With a smoker and slow hands, you find the colony survived. You take one piece of comb and leave the rest.", "do": [{"meter": {"food": 1, "spirit": 1}}, {"ripple": "The wild hive survived, and shared a little honey."}]},
      {"text": "The cottonwood is silent. Robber wasps got in through your arrow's split.", "do": [{"ripple": "The wild hive didn't survive your arrow."}]}]},
    {"text": "Some evenings, something pale in the draw. Gone when you look.", "do": [{"ripple": "Something pale still walks the draw at dusk."}]}]})

# ---------------------------------------------------------------- 5. the old one, in the deep pool
E.append({"id": "oldOne", "room": "river", "if": {"all": [{"phase": "Late Summer"}, {"count": ["fish", "<=", 2]}, {"notFlag": "oldOneDone"}]},
  "text": "Under the cut bank, a trout as long as your arm, old and hook-jawed, spotted like a night sky with red stars. Your line is in your hand.",
  "do": [{"set": ["oldOneDone", "oldOneHere"]}, {"mark": "oldOneDay"}, {"choice": {"prompt": "The old one holds in the pool. What do you do?", "options": [
    opt("Take her. That's a week of meals.", [{"text": "It takes a long time. She's heavy, her belly full of orange eggs. Fish for everyone, and some to smoke.", "do": [{"unset": "oldOneHere"}, {"set": "oldOneTaken"}, {"meter": {"food": 2}}, {"skill": "old_fish"}, {"ripple": "You took the old trout. She was full of eggs."}]}]),
    opt("Let her be. Watch her hold there.", [{"text": "You wind in. She drifts to the clean gravel and turns, and turns, sweeping it with her tail.", "do": [{"unset": "oldOneHere"}, {"set": "oldOneFree"}, {"evo": 2}, {"meter": {"spirit": 1}}, {"skill": "old_fish"}, {"ripple": "You let the old trout be."}]}]),
  ]}}]})
E.append({"id": "redds", "room": "river", "if": {"all": [{"flag": "oldOneDone"}, {"phase": "Early Fall"}]},
  "do": [
    {"if": {"flag": "oldOneFree"}, "text": "Redds, trout nests, in the gravel. The old one is on one, a male shadowing her. Next spring, fry.", "do": [{"meter": {"spirit": 2}}, {"ripple": "The old trout spawned. The river will be fuller."}]},
    {"text": "No redds this fall. The pool feels younger.", "do": [{"ripple": "No trout spawned in the deep pool."}]}]})

# ---------------------------------------------------------------- 6. winter hay and the goats
E.append({"id": "hayMath", "room": "barn", "if": {"all": [{"phase": "Early Fall"}, {"notFlag": "hayDone"}]},
  "text": "You count bales. A milking doe eats a lot of hay, and the loft isn't full. Bramble, the older, is already tapering off.",
  "do": [{"set": "hayDone"}, {"choice": {"prompt": "There isn't hay enough for everything. What do you do?", "options": [
    opt("Keep them both in milk. Trade food stores for hay.", [{"text": "Two sacks of beans and a crock of kraut buy a wagonload of hay. Warm pails all winter.", "do": [{"set": "keepBoth"}, {"meter": {"food": -1, "spirit": 1}}, {"skill": "hay_math"}, {"ripple": "You traded stores for hay."}]}]),
    opt("Dry Bramble off early, so she eats less. Milk only Juniper.", [{"text": "You milk Bramble a little less each day until she's dry. A dry doe needs less hay. She'll milk again with the spring kids.", "do": [{"set": "brambleDry"}, {"skill": "hay_math"}, {"ripple": "You dried Bramble off early."}]}]),
    opt("Butcher Bramble for winter meat. Ask Farmer John to show you.", [{"text": "John comes with his knives. \"Clean and quick and grateful,\" he says. \"That's the whole of it.\" It is. Juniper calls for her for three days.", "do": [{"set": "brambleGone"}, {"meter": {"food": 3, "spirit": -2}}, {"skill": "hay_math"}, {"ripple": "You butchered Bramble. Juniper called for her three days."}]}]),
  ]}}]})
E.append({"id": "hayAfter", "room": "barn", "if": {"all": [{"flag": "hayDone"}, {"phase": "First Frost"}]},
  "do": [
    {"if": {"flag": "keepBoth"}, "do": [
      {"if": {"roll": ["longWinter", 40]}, "text": "The cold comes early. The hay goes faster than your math, but the pails keep coming.", "do": [{"ripple": "The hay ran thin."}]},
      {"text": "Two pails steaming every morning. The hay holds.", "do": [{"meter": {"food": 1}}, {"ripple": "Both goats milked into winter."}]}]},
    {"if": {"flag": "brambleDry"}, "text": "Bramble, dry and sassy, tests the gate latch with her lips. The hay holds.", "do": [{"ripple": "Bramble rested, and the hay held."}]},
    {"if": {"flag": "brambleGone"}, "text": "Juniper has stopped calling. She leans on you longer at milking.", "do": [{"ripple": "Juniper is alone in the barn now."}]}]})

# ---------------------------------------------------------------- 7. the apples, and who else wants them
E.append({"id": "applesRest", "room": "orchard", "if": {"all": [{"flag": "gotApples"}, {"notFlag": "applesDone"}]},
  "text": "Baskets full, trees still heavy, windfalls buzzing. By the old tree, a track you don't know: broad, five toes, longer than your hand.",
  "do": [{"set": "applesDone"}, {"mark": "applesDay"}, {"choice": {"prompt": "What about the rest of the fruit?", "options": [
    opt("Pick every last apple and clean up every windfall.", [{"text": "Two more days on the ladder. The orchard looks scrubbed.", "do": [{"set": "applesStripped"}, {"meter": {"food": 2}}, {"clock": 1}, {"skill": "bears_fruit"}, {"ripple": "You stripped the orchard bare."}]}]),
    opt("Leave the high fruit on the trees for the birds.", [{"text": "You leave the treetops red, for the birds.", "do": [{"set": "applesLeft"}, {"meter": {"food": 1}}, {"skill": "bears_fruit"}, {"ripple": "You left the high apples on the trees."}]}]),
    opt("Haul the bruised seconds up to the far draw for the deer.", [{"text": "You heap the seconds up the draw. The deer find them at dusk.", "do": [{"set": "applesFed"}, {"meter": {"food": 1, "spirit": 1}}, {"skill": "bears_fruit"}, {"ripple": "You fed the deer the bruised apples."}]}]),
  ]}}]})
E.append({"id": "bearNight", "room": "orchard", "if": {"all": [{"flag": "applesDone"}, {"elapsed": ["applesDay", 6]}]},
  "do": [
    {"if": {"all": [{"flag": "applesLeft"}, {"roll": ["bear", 55]}]}, "text": "<span class=\"down\">A black bear came in the night.</span> Two limbs of the old tree split under it. In bear country, apples left near a house are an invitation.", "do": [{"set": "bearCame"}, {"meter": {"food": -1}}, {"ripple": "A bear broke two limbs on the old tree."}]},
    {"if": {"flag": "applesLeft"}, "text": "Cedar waxwings, sleek and masked, strip the high apples in an afternoon.", "do": [{"meter": {"spirit": 2}}, {"ripple": "Waxwings came for the high apples."}]},
    {"if": {"flag": "applesFed"}, "text": "More deer every evening, crowded. One morning, by the apple pile: big round tracks, no claws. A mountain lion. Feeding draws the deer and what hunts them. (It's why Colorado doesn't allow people to feed deer.)", "do": [{"set": "lionTracks"}, {"ripple": "Fed deer drew a mountain lion."}]},
    {"if": {"all": [{"flag": "applesStripped"}, {"roll": ["barkDeer", 50]}]}, "text": "With no apples left, the deer strip bark from the young trees. Hardware cloth saves all but two.", "do": [{"ripple": "The deer stripped bark from the young trees."}]},
    {"text": "The clean orchard gives nothing away.", "do": [{"ripple": "The bare orchard gave nothing away."}]}]})

# ================================================================ write config
cfg = load('config.json')
ids = {e['id'] for e in E}
# normalise: a nested rule list inside "do" uses the rule DSL ({if,text,do}); the engine
# runs effects, so nested conditionals must become choices of "fire"-able rules. We
# express them with a tiny effect: {"rules": [...]}.
def fix(effects):
    out = []
    for e in effects:
        if isinstance(e, dict) and ('if' in e or 'text' in e) and not any(k in e for k in ('choice',)):
            out.append({"rules": [{**e, "do": fix(e.get('do', []))}]})
        elif isinstance(e, dict) and 'choice' in e:
            for o in e['choice']['options']:
                o['then'] = [{**r, "do": fix(r.get('do', []))} for r in o['then']]
            out.append(e)
        else:
            out.append(e)
    # merge consecutive single-rule groups into one "first that matches" list
    merged = []
    for e in out:
        if isinstance(e, dict) and 'rules' in e and merged and isinstance(merged[-1], dict) and 'rules' in merged[-1] and merged[-1].get('_chain'):
            merged[-1]['rules'] += e['rules']
        else:
            if isinstance(e, dict) and 'rules' in e: e['_chain'] = True
            merged.append(e)
    for e in merged:
        if isinstance(e, dict): e.pop('_chain', None)
    return merged
THREAD = {'hail': 'hail', 'hailSitBack': 'hail', 'hailPullBack': 'hail', 'hailTrimBack': 'hail', 'frostBeans': 'hail',
          'digger': 'digger', 'cutworms': 'digger', 'diggerGift': 'digger', 'crows': 'crows', 'hoppers': 'crows',
          'stag': 'stag', 'stagAfter': 'stag', 'oldOne': 'river', 'redds': 'river', 'hayMath': 'goats', 'hayAfter': 'goats',
          'applesRest': 'apples', 'bearNight': 'apples'}
def thread(x, t):
    """Tag every ripple with the turning point it belongs to, for the web in the Notebook."""
    if isinstance(x, list): return [thread(i, t) for i in x]
    if isinstance(x, dict):
        return {k: ({"text": v, "thread": t} if k == 'ripple' and isinstance(v, str) else thread(v, t)) for k, v in x.items()}
    return x
for e in E:
    e['do'] = thread(fix(e.get('do', [])), THREAD.get(e['id'], 'year'))
    e['tag'] = TAG
cfg['events'] = [e for e in cfg['events'] if e['id'] not in ids and e['id'] != 'hailSaved'] + E
save('config.json', cfg)

# ================================================================ notebook pages (general practice, accurate)
sk = load('skills.json')
sk.update({
 "hail_recovery": {"part": "The Garden", "title": "After the hail", "source": "general", "text": [
   "Wait a few days before deciding what's dead. Plants with a living growing point often come back: chard, kale and beets from the crown, squash from the vine tip, potatoes and onions from below ground. Tomatoes and beans take it hardest.",
   "Cut away only what's clearly finished, once you can see new growth. Shredded leaves left on a plant still feed it while it recovers.",
   "In the foothills, a hail in mid-July still leaves time for a second sowing of quick crops before frost: bush beans (around 50 to 60 days), lettuce, spinach, radishes, turnips.",
   "The real defense is hail cloth over hoops, set up before the storm. This is hail country."]},
 "night_digger": {"part": "The Animals", "title": "Cone-shaped holes", "source": "general", "text": [
   "Small cone-shaped holes in beds and lawns overnight are usually a skunk's work, digging for grubs and cutworms. Skunks eat large numbers of garden pests and beetle larvae.",
   "Cutworms are fat gray caterpillars that curl into a C when disturbed. They chew young transplants off at the soil line at night. A collar of cardboard around each stem stops them, and so does hunting them with a flashlight after dark.",
   "A skunk stamps its front feet and raises its tail before it sprays. Back away slowly. Never corner one."]},
 "crows": {"part": "The Animals", "title": "Crows remember", "source": "general", "text": [
   "Crows pull up sprouting seed, but they also eat enormous numbers of grasshoppers, grubs and cutworms.",
   "Researchers have shown crows recognize individual human faces, remember people who threatened them for years, and teach other crows to scold those people.",
   "Crows are a regulated species. Check the law before you ever shoot one. Netting or covering seed rows until the sprouts are a few inches tall works better than any scarecrow."]},
 "old_fish": {"part": "Trapping, Archery and Hunting", "title": "The old fish", "source": "general", "text": [
   "Big old female fish produce far more eggs, and bigger, healthier ones, than small fish do. Taking the largest fish out of a small stream can thin it for years.",
   "Brown trout spawn in fall, scrubbing nests called redds into clean gravel at the tail of a pool. Don't wade across redds.",
   "Fishing takes a license in Colorado, and many waters have size limits or catch-and-release rules for exactly this reason. Take what you'll eat from a pool, and stop before it goes quiet."]},
 "hay_math": {"part": "The Animals", "title": "Winter hay math", "source": "general", "text": [
   "A goat eats roughly 2 to 4 percent of her body weight in feed every day, and a doe in milk is at the top of that range. Through a long foothills winter, one milking doe can go through around half a ton of hay.",
   "Drying a doe off (milking her less and less until she stops) lowers what she needs. Most does are dried off for a couple of months before they kid again anyway.",
   "Count your hay before the snow, not after. Deciding which animal you can feed through the winter, and which you can't, is one of the oldest and hardest parts of keeping animals."]},
 "bears_fruit": {"part": "Fruit", "title": "Fruit, bears and deer", "source": "general", "text": [
   "In bear country, ripe fruit and windfalls near the house draw black bears, and a bear climbing a fruit tree breaks its limbs. Pick fruit as it ripens and clean up windfalls.",
   "Colorado law prohibits feeding deer, elk and other big game. Feeding crowds animals together, spreads disease such as chronic wasting disease, and draws predators to the crowd.",
   "Leaving nothing at all has its own cost: hungry deer turn to bark on young trees. Wrap young trunks in hardware cloth before winter."]},
})
save('skills.json', sk)

# ================================================================ rooms: creatures to see, Bramble's absence, the deep pool
def strip(r):
    first = lambda lst: next((i - sum(1 for y in lst[:i] if y.get('tag') == TAG) for i, x in enumerate(lst) if x.get('tag') == TAG), None)
    r['_pos'] = [first(r['art']), first(r['hotspots'])]
    r['art'] = [a for a in r['art'] if a.get('tag') != TAG]
    r['hotspots'] = [h for h in r['hotspots'] if h.get('tag') != TAG]

g = room('garden'); strip(g)
g = json.loads(json.dumps(g).replace('{"flag": "hailHit"}', '{"flag": "tomatoesHailed"}'))
g['art'] += [
  {"tag": TAG, "if": {"flag": "diggerHere"}, "group": [
    {"brush": "glow", "x": 470, "y": 930, "r": 120, "color": "#e8f4e0", "o": 0.35, "id": "diggerglow"},
    {"ellipse": [400, 960, 18, 6], "fill": "#3a2818"}, {"ellipse": [560, 950, 16, 5], "fill": "#3a2818"}, {"ellipse": [600, 980, 14, 5], "fill": "#3a2818"},
    {"brush": "digger", "x": 470, "y": 925, "s": 1.45}]},
  {"tag": TAG, "if": {"flag": "diggerWatched"}, "group": [
    {"ellipse": [420, 965, 14, 5], "fill": "#3a2818", "opacity": 0.7}, {"ellipse": [585, 975, 12, 4], "fill": "#3a2818", "opacity": 0.7}]},
]
g['hotspots'].append({"tag": TAG, "id": "digger", "name": "The Night-Digger", "rect": [390, 880, 180, 100], "if": {"flag": "diggerHere"},
  "actions": {"look": "Moss-backed, frost-striped, eyes holding a little light.", "stay": "You hold still and watch it work."}})
save_room(g)

l = room('land'); strip(l)
l['art'] += [{"tag": TAG, "if": {"flag": "crowsHere"}, "group": [
    {"brush": "crow", "x": 1090, "y": 830, "s": 1.3}, {"brush": "crow", "x": 1200, "y": 862, "s": 1.2, "flip": True}, {"brush": "crow", "x": 1320, "y": 826, "s": 1.25}, {"brush": "crow", "x": 1250, "y": 900, "s": 1.35},
    {"rect": [1028, 520, 8, 70], "fill": "#6a5238"}, {"brush": "crow", "x": 1034, "y": 506, "s": 1.3, "white": True}]},
  {"tag": TAG, "if": {"flag": "crowsFed"}, "group": [{"rect": [1028, 520, 8, 70], "fill": "#6a5238"}, {"brush": "crow", "x": 1034, "y": 506, "s": 1.1, "white": True}]},
  {"tag": TAG, "if": {"flag": "crowsShot"}, "group": [{"rect": [1028, 520, 8, 70], "fill": "#6a5238"}, {"line": [1032, 528, 1032, 548], "stroke": "#3a3028", "width": 2}, {"raw": "<g transform=\"translate(1032 572) rotate(180)\"><path d=\"M-12 0 C-10 -14 8 -16 12 -6 C14 4 6 14 -4 14 Z\" fill=\"#1a1c24\"/><path d=\"M-12 4 L-26 12 L-22 4 Z\" fill=\"#14161c\"/></g>"}]},
  {"tag": TAG, "if": {"flag": "crowsScared"}, "group": [{"rect": [1250, 470, 8, 130], "fill": "#6a5238"}, {"rect": [1222, 500, 64, 6], "fill": "#6a5238"},
    {"raw": "<path d=\"M1228 500 L1280 500 L1274 560 L1234 560 Z\" fill=\"#4a5a7a\"/><circle cx=\"1254\" cy=\"486\" r=\"14\" fill=\"#d8b870\"/><path d=\"M1238 478 L1270 478 L1262 466 L1246 466 Z\" fill=\"#5a4030\"/>"},
    {"brush": "crow", "x": 1262, "y": 490, "s": 0.9, "white": True}]}]
l['hotspots'].append({"tag": TAG, "id": "crowpost", "name": "The White-Feathered Crow", "rect": [990, 470, 100, 120], "if": {"any": [{"flag": "crowsHere"}, {"flag": "crowsFed"}]},
  "actions": {"look": [{"if": {"flag": "crowsFed"}, "text": "The white-feathered crow clicks its beak at you, which you decide is hello."}, "One white feather, head tilted, waiting to see what you'll do."],
    "speak": [{"if": {"flag": "crowsFed"}, "text": "You say good morning. It answers with a perfect barn-door creak.", "do": [{"meter": {"spirit": 1}}]}, "It tilts its head the other way. Not yet."],
    "listen": "A soft clicking, mostly to itself."}})
save_room(l)

ra = room('range'); strip(ra)
ra['art'] += [{"tag": TAG, "if": {"flag": "stagHere"}, "group": [
  {"brush": "glow", "x": 880, "y": 420, "r": 380, "color": "#ffffff", "o": 0.9, "id": "stagmist"},
  {"ellipse": [880, 500, 300, 30], "fill": "#ffffff", "opacity": 0.55}, {"ellipse": [820, 470, 220, 18], "fill": "#ffffff", "opacity": 0.4}, {"ellipse": [960, 530, 260, 22], "fill": "#f8f6ff", "opacity": 0.45},
  {"brush": "muledeer", "x": 880, "y": 400, "s": 1.7, "color": "#efeae0", "antlers": True, "flip": True},
  {"brush": "glow", "x": 880, "y": 330, "r": 170, "color": "#fffbe8", "o": 0.6, "id": "staghalo"},
  {"ellipse": [860, 520, 340, 26], "fill": "#ffffff", "opacity": 0.5}]}]
ra['hotspots'].append({"tag": TAG, "id": "stag", "name": "The Pale Stag", "rect": [760, 280, 260, 230], "if": {"flag": "stagHere"},
  "actions": {"look": "A stag the color of bone, in a mist that wasn't there. It looks straight at you."}})
save_room(ra)

rv = room('river'); strip(rv)
rv['art'] += [
  {"tag": TAG, "ellipse": [720, 680, 110, 26], "fill": "#2e5a6a", "opacity": 0.45},
  {"tag": TAG, "if": {"flag": "oldOneHere"}, "group": [{"brush": "trout", "x": 720, "y": 682, "s": 1.25, "o": 0.7}]},
  {"tag": TAG, "if": {"all": [{"flag": "oldOneFree"}, {"phase": "Early Fall"}]}, "group": [
    {"ellipse": [840, 700, 36, 9], "fill": "#d8ccb0", "opacity": 0.7}, {"brush": "trout", "x": 840, "y": 696, "s": 0.9, "o": 0.6}]},
]
rv['hotspots'].append({"tag": TAG, "id": "pool", "name": "The Deep Pool", "rect": [610, 640, 230, 80],
  "actions": {
    "look": [{"if": {"flag": "oldOneHere"}, "text": "The old one, holding under the cut bank."},
             {"if": {"all": [{"flag": "oldOneFree"}, {"phase": "Early Fall"}]}, "text": "Pale scrubbed patches in the gravel: redds. The old one is on one."},
             {"if": {"flag": "poolQuiet"}, "text": "The deep pool, green and still. Nothing rises. Nothing moves."},
             "Deep green water under a cut bank. Trout hold here, facing upstream."],
    "take": [{"if": {"flag": "poolQuiet"}, "text": "An hour. Nothing. You've taken what it had this year."},
             {"if": {"before": "Early Summer"}, "text": "The river's still high and brown with snowmelt. Wait for it to clear."},
             {"if": {"count": ["fish", ">=", 3]}, "text": "One more small trout. Then the pool goes quiet.", "do": [{"inc": "fish"}, {"set": "poolQuiet"}, {"clock": 0.5}, {"ripple": {"text": "You fished the deep pool until it went quiet.", "thread": "river"}}]},
             {"if": {"count": ["fish", ">=", 1]}, "text": "A grasshopper drifted along the cut bank. A brown trout, a foot long, gold-bellied. You thank it.", "do": [{"inc": "fish"}, {"meter": {"food": 1}}, {"clock": 0.5}]},
             {"text": "A willow pole, a small hook from the craft room, a grasshopper drifted along the cut bank. A flash, a tug: a brown trout, a foot long. Supper.", "do": [{"inc": "fish"}, {"meter": {"spirit": 1}}, {"clock": 0.5}, {"skill": "old_fish"}]}],
    "use": [{"with": "*", "text": "Just your hands and a willow pole will do. Try Take."}],
    "stay": [{"if": {"flag": "oldOneFree"}, "text": "The old one holds, and the river runs through her the way time runs through you.", "do": [{"meter": {"spirit": 1}}, {"evo": 1}]}, {"text": "A rise, rings spreading. Trout eat what the river brings; they don't chase.", "do": [{"evo": 1}]}],
    "listen": "Under the riffle's hiss, the deep pool is almost silent."}})
save_room(rv)

o = room('orchard'); strip(o)
o['art'] += [{"tag": TAG, "if": {"flag": "bearCame"}, "group": [
  {"raw": "<path d=\"M470 330 L520 470 L560 520\" stroke=\"#5a4028\" stroke-width=\"14\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M472 334 l8 -10 l8 12\" stroke=\"#f0e4c8\" stroke-width=\"6\" fill=\"none\"/><path d=\"M540 500 q20 -10 30 6 M520 480 q-18 -6 -24 10\" stroke=\"#6a7a3a\" stroke-width=\"8\" fill=\"none\"/>"},
  {"ellipse": [620, 760, 16, 8], "fill": "#3a2a1a"}]},
  {"tag": TAG, "if": {"flag": "lionTracks"}, "group": [{"raw": "".join(f'<g transform="translate({1000 + i * 40} {800 - i * 6})"><ellipse cx="0" cy="4" rx="7" ry="6" fill="#4a3a2a" opacity=".6"/><circle cx="-6" cy="-5" r="2.4" fill="#4a3a2a" opacity=".6"/><circle cx="-1" cy="-8" r="2.4" fill="#4a3a2a" opacity=".6"/><circle cx="5" cy="-7" r="2.4" fill="#4a3a2a" opacity=".6"/><circle cx="8" cy="-2" r="2.4" fill="#4a3a2a" opacity=".6"/></g>' for i in range(5))}]}]
save_room(o)

# Bramble: if she's gone, the barn shows Juniper alone
b = room('barn'); strip(b)
for a in b['art']:
    if a.get('brush') == 'goat' and a.get('color') == '#c8a880': a['if'] = {"notFlag": "brambleGone"}
goats = next(h for h in b['hotspots'] if h['id'] == 'goats')
goats['if'] = {"notFlag": "brambleGone"}
juniper = {"tag": TAG, "id": "juniper", "name": "Juniper", "rect": goats['rect'], "if": {"flag": "brambleGone"},
  "actions": {"look": "Juniper, white and dignified, alone now. She watches the gate.",
    "speak": "Juniper leans into your scratching, longer than she used to.",
    "listen": "One goat chewing. The barn is too quiet.",
    "stay": {"text": "You sit with Juniper. She leans her whole weight on your leg.", "do": [{"meter": {"spirit": 1}}, {"evo": 1}]},
    "take": "Juniper decides to stay right here."}}
b['hotspots'].insert(b['hotspots'].index(goats) + 1, juniper)
save_room(b)
print('events', len(E), 'pages 6, rooms: garden land range river orchard barn')
