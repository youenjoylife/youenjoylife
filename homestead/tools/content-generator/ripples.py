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
def save_room(r): save(f"rooms/{'compost-yard' if r['id'] == 'compost' else r['id']}.json", r)
TAG = 'ripples'

def opt(text, then, cond=None):
    o = {"text": text, "then": then}
    if cond: o["if"] = cond
    return o

E = []  # events

# ---------------------------------------------------------------- 1. hail, in July
E.append({"id": "hail", "room": "garden", "if": {"all": [{"phase": "High Summer"}, {"notFlag": "hailDone"}]},
  "text": "<span class=\"down\">A green-black sky over the peaks, a cold gust, then hail: white marbles hammering the beds for ten long minutes, then gone, as if it never happened. The sun comes back out on a ruin.</span> Chard and kale hang in ribbons. The squash leaves are shot through like old lace. The beans are stripped to stems.",
  "do": [{"set": "hailDone"}, {"mark": "hailDay"},
    {"if": {"flag": "hailCover"}, "text": "Under the hail cloth, the tomatoes stand untouched, the only green thing that looks like itself."},
    {"if": {"notFlag": "hailCover"}, "text": "The tomatoes are shredded to the stalks.", "do": [{"set": "tomatoesHailed"}]},
    {"choice": {"prompt": "You stand in the wreck. What do you do?", "options": [
      opt("Pull the ruined beds and sow again, right now, while there's summer left.", [{"text": "You and {friend} pull the shredded plants into the barrow and sow quick crops in the warm soil: bush beans, turnips, lettuce, radishes. There's maybe ten weeks to frost. It might be enough.", "do": [{"set": "hailPull"}, {"clock": 1}, {"skill": "hail_recovery"}, {"ripple": "After the hail, you pulled the beds and sowed again."}]}]),
      opt("Cut away only what's truly dead. Keep anything with a growing point, and sow in the gaps.", [{"text": "Slow work, plant by plant. You leave every chard crown and squash vine that still has a living tip, and drop bean seeds into the bare patches between them.", "do": [{"set": "hailTrim"}, {"clock": 1.5}, {"skill": "hail_recovery"}, {"ripple": "After the hail, you cut back the dead and kept the living."}]}]),
      opt("Leave it. Do nothing yet. Wait and see what the garden does.", [{"text": "It's hard not to touch it. You sit on the bench by the beds a long time instead, and then you go do something else.", "do": [{"set": "hailSit"}, {"evo": 2}, {"skill": "hail_recovery"}, {"ripple": "After the hail, you left the garden alone and waited."}]}]),
    ]}}]})
E.append({"id": "hailSitBack", "room": "garden", "if": {"all": [{"flag": "hailSit"}, {"elapsed": ["hailDay", 6]}]},
  "text": "Twelve days after the hail, the garden is talking back. The chard and kale have pushed out new leaves from the crown, thicker and darker than before. The squash has sent a fresh runner off the old vine. Under the soil the potatoes never noticed a thing. The beans are gone for good.",
  "do": [{"meter": {"food": 1, "spirit": 1}}, {"ripple": "The chard, kale, squash and potatoes came back on their own. The beans didn't."},
    {"if": {"roll": ["hailVolunteers", 55]}, "text": "And something you never planted: dill and cilantro sprouting everywhere, from seed heads the hail threshed and scattered.", "do": [{"meter": {"spirit": 1}}, {"ripple": "The hail sowed dill and cilantro all through the beds."}]}]})
E.append({"id": "hailPullBack", "room": "garden", "if": {"all": [{"flag": "hailPull"}, {"elapsed": ["hailDay", 6]}]},
  "text": "Your second sowing is up in neat rows: beans unfolding, radishes nearly ready. Then, at the compost pile, you stop. The chard you pulled after the hail has rooted in the heap and is growing out of it, fat and green.",
  "do": [{"meter": {"food": 1}}, {"ripple": "The chard you pulled up grew back anyway, in the compost pile."}]})
E.append({"id": "hailTrimBack", "room": "garden", "if": {"all": [{"flag": "hailTrim"}, {"elapsed": ["hailDay", 6]}]},
  "text": "Half the garden came back on its own and the other half you planted. It took twice the work of either, and it looks like a patchwork quilt. It's going to feed you.",
  "do": [{"meter": {"food": 2}}, {"ripple": "The garden came back half wild, half replanted."}]})
E.append({"id": "frostBeans", "room": "garden", "if": {"all": [{"any": [{"flag": "hailPull"}, {"flag": "hailTrim"}]}, {"phase": "Early Fall"}]},
  "do": [
    {"if": {"roll": ["earlyFrost", 35]}, "text": "<span class=\"down\">An early frost, the first night of October, a week before the beans you sowed after the hail were ready.</span> You pick what you can in the cold morning: a few handfuls.", "do": [{"ripple": "An early frost took the beans you sowed after the hail, a week too soon."}]},
    {"text": "The beans you sowed after the hail come in thick, just ahead of the frost. You pick for two days.", "do": [{"meter": {"food": 1}}, {"ripple": "The beans sown after the hail beat the frost."}]}]})

# ---------------------------------------------------------------- 2. the night-digger
E.append({"id": "digger", "room": "garden", "if": {"all": [{"phase": "Early Summer"}, {"notFlag": "diggerDone"}]},
  "text": "Something has been in the beds overnight: dozens of small cone-shaped holes, each the size of a fist, the soil flicked neatly aside. In the gray before sunrise you see it. Low and round, the size of a cat, its back furred with something like moss, a stripe down it white as frost. Its eyes hold a little light of their own. It's nose-deep in the garlic bed and it hasn't noticed you.",
  "do": [{"set": ["diggerDone", "diggerHere"]}, {"mark": "diggerDay"}, {"choice": {"prompt": "The creature digs. What do you do?", "options": [
    opt("Grab the shovel and run at it. Get it out of the beds for good.", [{"text": "It doesn't run. It turns its back to you, stamps twice, and lifts that frost-white plume of a tail. You know what's coming a half-second too late. You smell like it for three days, and so does the shovel. It leaves, in its own time, and doesn't come back.", "do": [{"unset": "diggerHere"}, {"set": "diggerGone"}, {"meter": {"spirit": -1}}, {"ripple": "You chased the night-digger out of the garden."}]}]),
    opt("You have the bow. Shoot it.", [{"text": "It drops without a sound. Up close it's smaller than it looked, and the moss on its back is just fur, already dull. You bury it under the plum tree. When you lift it, its belly is round and heavy, and you understand why: it's full of cutworms, fat and gray, dozens of them.", "do": [{"unset": "diggerHere"}, {"set": "diggerGone"}, {"meter": {"spirit": -1}}, {"evo": 1}, {"skill": "night_digger"}, {"ripple": "You shot the night-digger. Its belly was full of cutworms."}]}], {"has": "bow"}),
    opt("Stay still. Watch what it's actually doing.", [{"text": "You hold still so long your knees ache. It noses into a hole and comes up with a cutworm, fat and gray and curled like a letter C. Crunches it. Another hole, another one. Every one of those holes is a cutworm that won't chew through a seedling at the soil line tonight. When the sun clears the ridge it waddles off toward the compost yard, not hurrying, and looks back at you once.", "do": [{"unset": "diggerHere"}, {"set": "diggerWatched"}, {"evo": 3}, {"meter": {"spirit": 1}}, {"skill": "night_digger"}, {"ripple": "You watched the night-digger instead of chasing it."}]}]),
  ]}}]})
E.append({"id": "cutworms", "room": "garden", "if": {"all": [{"flag": "diggerGone"}, {"elapsed": ["diggerDay", 10]}]},
  "do": [
    {"if": {"roll": ["cutwormWave", 70]}, "text": "<span class=\"down\">Cutworms.</span> One morning, a row of young cabbages lies flat, each stem clipped clean at the soil line as if with scissors. The next morning, more. Nothing is digging them out of the beds at night anymore.", "do": [{"meter": {"food": -1}}, {"skill": "night_digger"}, {"ripple": "Without the night-digger, cutworms took a row of young cabbages."}]},
    {"text": "A few seedlings clipped off at the soil line, here and there. Cutworms. Nothing digs them out at night anymore. You start checking the beds with a flashlight.", "do": [{"skill": "night_digger"}, {"ripple": "Without the night-digger, you hunt cutworms by flashlight."}]}]})
E.append({"id": "diggerGift", "room": "garden", "if": {"all": [{"flag": "diggerWatched"}, {"elapsed": ["diggerDay", 10]}]},
  "text": "The cone-shaped holes still appear some mornings, fewer now. Your fall starts stand untouched, not one clipped stem in the whole garden. In the compost yard, the pile has been dug into and loosened all along one side, the way you'd turn it yourself if you had the time.",
  "do": [{"meter": {"food": 1}}, {"ripple": "The night-digger kept the cutworms down, and turned your compost besides."}]})

# ---------------------------------------------------------------- 3. the crows and the one with the white feather
E.append({"id": "crows", "room": "land", "if": {"all": [{"phase": "Early Summer"}, {"notFlag": "crowsDone"}]},
  "text": "Crows, a dozen of them, walking the north field in their careful way and pulling up the sprouted seed. One of them sits apart on the fence post, a single white feather in its wing, and watches you with its head tilted. It makes a sound like a question.",
  "do": [{"set": ["crowsDone", "crowsHere"]}, {"mark": "crowDay"}, {"choice": {"prompt": "The crows are taking your seed. What do you do?", "options": [
    opt("Shoot one and hang it on the fence, the old farmers' way.", [{"text": "The flock explodes off the field, shouting. You hang the dead one on the wire. By evening there isn't a crow on the place. From the cottonwoods past the pond, the white-feathered one watches you hang it.", "do": [{"unset": "crowsHere"}, {"set": "crowsShot"}, {"meter": {"spirit": -1}}, {"skill": "crows"}, {"ripple": "You shot a crow and hung it on the fence."}]}], {"has": "bow"}),
    opt("Build a scarecrow from your old city clothes.", [{"text": "Your old jacket, a broom handle and a sack of straw for a head. The crows keep off the field for nine days. On the tenth, the white-feathered one is sitting on its shoulder, and the others are back to work underneath.", "do": [{"unset": "crowsHere"}, {"set": "crowsScared"}, {"ripple": "You put up a scarecrow. The crows learned it in nine days."}]}]),
    opt("Leave a sunflower head on the far post for them. Share.", [{"text": "You set an old sunflower head on the far fence post, away from the field, and step back. The white-feathered one drops onto it first, then the rest. They're louder about it than they need to be.", "do": [{"unset": "crowsHere"}, {"set": "crowsFed"}, {"meter": {"spirit": 1}}, {"skill": "crows"}, {"ripple": "You shared with the crows."}]}]),
  ]}}]})
E.append({"id": "hoppers", "room": "garden", "if": {"all": [{"flag": "crowsDone"}, {"phase": "Late Summer"}]},
  "do": [
    {"if": {"flag": "crowsShot"}, "text": "<span class=\"down\">Grasshoppers.</span> Late summer, and the dry grass hums with them. They come into the beds in waves and lace the bean leaves and the lettuce. No crows work the field anymore. And whenever you walk out, a crow somewhere starts scolding, and the others take it up. They remember your face.", "do": [{"meter": {"food": -1, "spirit": -1}}, {"ripple": "With the crows gone, grasshoppers chewed the garden. The crows remember your face."}]},
    {"if": {"flag": "crowsFed"}, "text": "Grasshoppers rise out of the dry grass in late summer, and the crows walk the edges of the garden snapping them up, a dozen black shapes working like hired hands. On the far post one morning, the white-feathered crow has left something: a small blue glass bead, smooth as a seed.", "do": [{"meter": {"spirit": 1}}, {"ripple": "The crows ate the grasshoppers, and the white-feathered one left you a blue bead."},
      {"if": {"roll": ["crowsBold", 30]}, "text": "They're bold now, though. One afternoon they strip a whole row of ripening corn before you can wave them off.", "do": [{"meter": {"food": -1}}, {"ripple": "Fed crows got bold and took a row of corn."}]}]},
    {"text": "Grasshoppers in late summer, and the crows come and go with them, eating some, ignoring the scarecrow entirely. It's about even.", "do": [{"ripple": "The crows and the grasshoppers came out about even."}]}]})

# ---------------------------------------------------------------- 4. the pale stag, at the archery range
E.append({"id": "stag", "room": "range", "if": {"all": [{"phase": "Late Summer"}, {"any": [{"flag": "archeryReady"}, {"has": "bow"}]}, {"notFlag": "stagDone"}]},
  "text": "The air at the range goes still. The insects stop. At the far end, beyond the bales, in a mist that wasn't there a moment ago, stands a stag the color of bone. Too big. Antlers like a winter tree. When it breathes out, the grass bows down the whole length of the lane. It looks straight at you, and it isn't afraid.",
  "do": [{"set": ["stagDone", "stagHere"]}, {"mark": "stagDay"}, {"choice": {"prompt": "The pale stag waits. What do you do?", "options": [
    opt("Nock an arrow and draw.", [
      {"if": {"roll": ["stagArrow", 50]}, "text": "You loose. The stag simply isn't there. The arrow flies on through the mist, past the backstop, and thunks into the old hollow cottonwood beyond it. A deep hum. Then the bees come out of the trunk like smoke. You run, swatting, all the way to the pond. The board at the range was right: KNOW WHAT'S BEHIND IT.", "do": [{"unset": "stagHere"}, {"set": ["stagMissed", "wildHive"]}, {"meter": {"spirit": -1}}, {"ripple": "You shot at the pale stag. Your arrow hit a wild hive behind it."}]},
      {"text": "The arrow strikes. The stag kneels, and as it kneels it changes: an old mule deer buck, gray in the muzzle, his teeth worn almost to the gums. He wouldn't have seen another winter. You sit with him a while. Then you and {friend} carry him down to the butchery, and there will be meat through the cold months.", "do": [{"unset": "stagHere"}, {"set": "stagTaken"}, {"meter": {"food": 3}}, {"ripple": "You took the pale stag. He was an old buck, and he fed you through the winter."}]}], {"has": "bow"}),
    opt("Lower the bow. Just look at it.", [{"text": "You lower the bow and look. It looks back. Then it turns and walks up the draw toward the hills, unhurried, and at the top of the rise it stops and waits, the way a person waits for you to catch up. When you get there it's gone. Where it stood: a white salt lick, licked smooth, and a trail you've never seen running north along the ridge.", "do": [{"unset": "stagHere"}, {"set": "stagFollowed"}, {"evo": 3}, {"meter": {"spirit": 2}}, {"ripple": "You lowered the bow and followed the pale stag up the draw."}]}]),
    opt("Shout and wave your arms. Drive it off the range.", [{"text": "You shout. It doesn't flinch. It finishes looking at you, then leaves in its own time, walking straight through the backstop as if the earth were fog.", "do": [{"unset": "stagHere"}, {"set": "stagShooed"}, {"ripple": "You drove the pale stag off. It left when it was ready."}]}]),
  ]}}]})
E.append({"id": "stagAfter", "room": "land", "if": {"all": [{"flag": "stagDone"}, {"elapsed": ["stagDay", 12]}]},
  "do": [
    {"if": {"flag": "stagTaken"}, "text": "The deer don't come down the draw anymore. Not one, all fall. The grass in the draw stands tall and unbrowsed. Your garden is untouched, and the evenings feel emptier.", "do": [{"meter": {"food": 1}}, {"ripple": "After the stag, the deer stayed away. The garden was safe and the evenings were quiet."}]},
    {"if": {"flag": "stagFollowed"}, "do": [
      {"if": {"roll": ["herdComes", 50]}, "text": "The herd comes down the draw at dusk now, more of them than before, and one night they find the garden. By morning the late cabbages are chewed to the stems. Behind them on the ridge, for a moment, something pale.", "do": [{"meter": {"food": -1}}, {"ripple": "The deer came back in numbers, and found the garden."}]},
      {"text": "The deer come down the draw at dusk now, and keep to it, grazing along the trail the stag showed you. You find you look for them every evening.", "do": [{"meter": {"spirit": 1}}, {"ripple": "The deer came back and kept to the draw."}]}]},
    {"if": {"flag": "stagMissed"}, "do": [
      {"if": {"roll": ["hiveLives", 60]}, "text": "You go back to the hollow cottonwood with a smoker and slow hands. The colony survived your arrow. Honeycomb is showing at the crack, and you take one small piece of it, leaving the rest for their winter.", "do": [{"meter": {"food": 1, "spirit": 1}}, {"ripple": "The wild hive you hit survived, and shared a little honey."}]},
      {"text": "You go back to the hollow cottonwood. It's silent. Robber wasps got into the hive through the split your arrow made. It's empty.", "do": [{"ripple": "The wild hive you hit didn't survive the split your arrow made."}]}]},
    {"text": "Some evenings at dusk, you think you see something pale in the draw. It's always gone when you look straight at it.", "do": [{"ripple": "Something pale still walks the draw at dusk."}]}]})

# ---------------------------------------------------------------- 5. the old one, in the deep pool
E.append({"id": "oldOne", "room": "river", "if": {"all": [{"phase": "Late Summer"}, {"count": ["fish", "<=", 2]}, {"notFlag": "oldOneDone"}]},
  "text": "Something moves in the deep pool, under the cut bank: a trout as long as your arm, old and hook-jawed, spotted like a night sky with red stars in it. She holds in the current without moving a fin. She's been here a long time. Your line is in your hand.",
  "do": [{"set": ["oldOneDone", "oldOneHere"]}, {"mark": "oldOneDay"}, {"choice": {"prompt": "The old one holds in the pool. What do you do?", "options": [
    opt("Take her. That's a week of meals.", [{"text": "It takes a long time. When she's finally in the grass she's heavier than you imagined, and her belly is full of orange eggs. That evening there's fish for everyone, and some to smoke.", "do": [{"unset": "oldOneHere"}, {"set": "oldOneTaken"}, {"meter": {"food": 2}}, {"skill": "old_fish"}, {"ripple": "You took the old trout from the deep pool. She was full of eggs."}]}]),
    opt("Let her be. Watch her hold there.", [{"text": "You wind in your line and sit on the bank. She holds in the current, then drifts down to the tail of the pool where the gravel is clean, and turns, and turns again, sweeping it with her tail.", "do": [{"unset": "oldOneHere"}, {"set": "oldOneFree"}, {"evo": 2}, {"meter": {"spirit": 1}}, {"skill": "old_fish"}, {"ripple": "You let the old trout be."}]}]),
  ]}}]})
E.append({"id": "redds", "room": "river", "if": {"all": [{"flag": "oldOneDone"}, {"phase": "Early Fall"}]},
  "do": [
    {"if": {"flag": "oldOneFree"}, "text": "At the tail of the deep pool, the gravel has pale scrubbed patches in it: redds, trout nests. The old one is on one of them, with a smaller male shadowing her. Next spring this water will be thick with fry.", "do": [{"meter": {"spirit": 2}}, {"ripple": "The old trout spawned in the gravel. The river will be fuller next year."}]},
    {"text": "The gravel at the tail of the deep pool is clean and empty. No redds this fall. The small trout are still there, but the pool feels younger.", "do": [{"ripple": "No trout spawned in the deep pool this fall."}]}]})

# ---------------------------------------------------------------- 6. winter hay and the goats
E.append({"id": "hayMath", "room": "barn", "if": {"all": [{"phase": "Early Fall"}, {"notFlag": "hayDone"}]},
  "text": "You climb to the loft and count bales, then do the winter math on the back of your hand. A milking doe eats a lot of hay through a long foothills winter, and the loft isn't full. Juniper and Bramble watch you climb back down. Bramble is the older of the two, and her milk is already tapering.",
  "do": [{"set": "hayDone"}, {"choice": {"prompt": "There isn't hay enough for everything. What do you do?", "options": [
    opt("Keep them both in milk. Trade food stores for hay.", [{"text": "You trade two sacks of beans and a crock of kraut down the valley for a wagonload of hay. Both does stay in milk, and every morning all winter there'll be a warm pail.", "do": [{"set": "keepBoth"}, {"meter": {"food": -1, "spirit": 1}}, {"skill": "hay_math"}, {"ripple": "You kept both goats in milk and traded stores for hay."}]}]),
    opt("Dry Bramble off early, so she eats less. Milk only Juniper.", [{"text": "You stop milking Bramble, a little less each day, until her udder goes soft and slack. A dry doe needs less hay than one in milk. She'll rest, and come back into milk with the spring kids.", "do": [{"set": "brambleDry"}, {"skill": "hay_math"}, {"ripple": "You dried Bramble off early to stretch the hay."}]}]),
    opt("Butcher Bramble for winter meat. Ask Farmer John to show you.", [{"text": "John comes up the road with his knives rolled in canvas. \"Clean and quick and grateful,\" he says, \"that's the whole of it.\" It is clean, and quick. Afterward you hang the meat in the cool shed and stand a long time at the barn door. Juniper calls for her for three days.", "do": [{"set": "brambleGone"}, {"meter": {"food": 3, "spirit": -2}}, {"skill": "hay_math"}, {"ripple": "You butchered Bramble for winter meat. Juniper called for her for three days."}]}]),
  ]}}]})
E.append({"id": "hayAfter", "room": "barn", "if": {"all": [{"flag": "hayDone"}, {"phase": "First Frost"}]},
  "do": [
    {"if": {"flag": "keepBoth"}, "do": [
      {"if": {"roll": ["longWinter", 40]}, "text": "The first hard frost comes early and the cold settles in for good. You go through the hay faster than your math said. By midwinter you'll be rationing it, but the pails keep coming.", "do": [{"ripple": "The cold came early, and the hay ran thin."}]},
      {"text": "Two pails every morning now, steaming in the frost. Cheese on the cellar shelf, butter in the crock. The hay is holding.", "do": [{"meter": {"food": 1}}, {"ripple": "Both goats milked into the winter, and the hay held."}]}]},
    {"if": {"flag": "brambleDry"}, "text": "Bramble is fat and sassy, dry and resting, testing the gate latch with her lips. One pail a morning is enough. The hay is holding.", "do": [{"ripple": "Dried off, Bramble rested, and the hay held."}]},
    {"if": {"flag": "brambleGone"}, "text": "Juniper has stopped calling. She eats more slowly than she did, and she leans on you longer when you milk. The hay will easily last.", "do": [{"ripple": "Juniper is alone in the barn now. The hay will easily last."}]}]})

# ---------------------------------------------------------------- 7. the apples, and who else wants them
E.append({"id": "applesRest", "room": "orchard", "if": {"all": [{"flag": "gotApples"}, {"notFlag": "applesDone"}]},
  "text": "Your baskets are full and the trees are still heavy. High up, the reddest apples. In the grass, windfalls, buzzing with wasps. Deer tracks under every tree. And in the soft dirt by the old tree's trunk, a track you don't know: broad, five toes, longer than your hand.",
  "do": [{"set": "applesDone"}, {"mark": "applesDay"}, {"choice": {"prompt": "What about the rest of the fruit?", "options": [
    opt("Pick every last apple and clean up every windfall.", [{"text": "Two more days on the ladder. Every apple, every windfall, the bruised ones to the goats and the cider crock. The orchard looks scrubbed. Nothing for anyone but you.", "do": [{"set": "applesStripped"}, {"meter": {"food": 2}}, {"clock": 1}, {"skill": "bears_fruit"}, {"ripple": "You stripped the orchard bare."}]}]),
    opt("Leave the high fruit on the trees for the birds.", [{"text": "You leave the top of every tree hung with red. The birds will have a feast.", "do": [{"set": "applesLeft"}, {"meter": {"food": 1}}, {"skill": "bears_fruit"}, {"ripple": "You left the high apples on the trees."}]}]),
    opt("Haul the bruised seconds up to the far draw for the deer.", [{"text": "You pile the seconds in a heap up the draw, well away from the house. That evening the deer find it, and you watch them from the porch until dark.", "do": [{"set": "applesFed"}, {"meter": {"food": 1, "spirit": 1}}, {"skill": "bears_fruit"}, {"ripple": "You fed the deer the bruised apples."}]}]),
  ]}}]})
E.append({"id": "bearNight", "room": "orchard", "if": {"all": [{"flag": "applesDone"}, {"elapsed": ["applesDay", 6]}]},
  "do": [
    {"if": {"all": [{"flag": "applesLeft"}, {"roll": ["bear", 55]}]}, "text": "<span class=\"down\">A black bear came in the night.</span> It climbed the old tree for the high apples, and two big limbs split under it and hang to the ground, white wood showing. There's scat full of apple seeds by the fence. That tree will bear less for years. Apples on the tree near a house are an invitation, in bear country.", "do": [{"set": "bearCame"}, {"meter": {"food": -1}}, {"ripple": "The high apples called a bear down. It broke two limbs on the old tree."}]},
    {"if": {"flag": "applesLeft"}, "text": "A cloud of cedar waxwings finds the high apples, sleek and masked and whistling thinly, and strips the tops of the trees in an afternoon. You watch the whole time.", "do": [{"meter": {"spirit": 2}}, {"ripple": "Waxwings came for the high apples."}]},
    {"if": {"flag": "applesFed"}, "text": "The deer come every evening now, more each week, more than the draw can feed. They stand in the open, crowded together. And one frosty morning, beside the apple pile, a line of big round tracks with no claw marks: a mountain lion. Feeding brings them all together, the deer and what hunts them. (It's why Colorado doesn't allow people to feed deer.)", "do": [{"set": "lionTracks"}, {"ripple": "Feeding the deer drew them in crowds, and a mountain lion followed."}]},
    {"if": {"all": [{"flag": "applesStripped"}, {"roll": ["barkDeer", 50]}]}, "text": "With not one apple left in the orchard, the deer turn to what's left: they strip bark from the young trees along the fence. You wrap the trunks in hardware cloth, too late for two of them.", "do": [{"ripple": "With no apples left, the deer stripped bark from the young trees."}]},
    {"text": "The orchard is clean and quiet. Whatever came by in the night found nothing and moved on.", "do": [{"ripple": "The bare orchard gave nothing away. Whatever came by moved on."}]}]})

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
  "actions": {"look": "Moss-backed, frost-striped, nose-deep in the bed, with eyes that hold a little light.", "stay": "You hold still and watch it work."}})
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
  "actions": {"look": [{"if": {"flag": "crowsFed"}, "text": "The white-feathered crow, on its post, watching you with interest. It clicks its beak at you, which you decide is hello."}, "A crow with one white feather in its wing, watching you with its head tilted, the way someone watches to see what you'll do."],
    "speak": [{"if": {"flag": "crowsFed"}, "text": "You say good morning. It says something back, low and gurgling, then something that sounds almost exactly like the barn door creaking.", "do": [{"meter": {"spirit": 1}}]}, "It tilts its head the other way. Not yet."],
    "listen": "Crows have dozens of calls. This one is making a soft clicking, mostly to itself."}})
save_room(l)

ra = room('range'); strip(ra)
ra['art'] += [{"tag": TAG, "if": {"flag": "stagHere"}, "group": [
  {"brush": "glow", "x": 880, "y": 420, "r": 380, "color": "#ffffff", "o": 0.9, "id": "stagmist"},
  {"ellipse": [880, 500, 300, 30], "fill": "#ffffff", "opacity": 0.55}, {"ellipse": [820, 470, 220, 18], "fill": "#ffffff", "opacity": 0.4}, {"ellipse": [960, 530, 260, 22], "fill": "#f8f6ff", "opacity": 0.45},
  {"brush": "muledeer", "x": 880, "y": 400, "s": 1.7, "color": "#efeae0", "antlers": True, "flip": True},
  {"brush": "glow", "x": 880, "y": 330, "r": 170, "color": "#fffbe8", "o": 0.6, "id": "staghalo"},
  {"ellipse": [860, 520, 340, 26], "fill": "#ffffff", "opacity": 0.5}]}]
ra['hotspots'].append({"tag": TAG, "id": "stag", "name": "The Pale Stag", "rect": [760, 280, 260, 230], "if": {"flag": "stagHere"},
  "actions": {"look": "A stag the color of bone, in a mist that wasn't there a moment ago. It looks straight at you."}})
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
    "look": [{"if": {"flag": "oldOneHere"}, "text": "The old one, holding in the current under the cut bank. She hasn't moved a fin."},
             {"if": {"all": [{"flag": "oldOneFree"}, {"phase": "Early Fall"}]}, "text": "Pale scrubbed patches in the gravel at the tail of the pool: redds. The old one is on one of them."},
             {"if": {"flag": "poolQuiet"}, "text": "The deep pool, green and still. Nothing rises. Nothing moves."},
             "Deep green water under a cut bank, where the current slows. Trout hold here in the cool, facing upstream, waiting for whatever the river brings them."],
    "take": [{"if": {"flag": "poolQuiet"}, "text": "You fish the pool for an hour. Nothing. You've taken what it had to give this year."},
             {"if": {"before": "Early Summer"}, "text": "The river's still high and brown with snowmelt. Wait for it to clear."},
             {"if": {"count": ["fish", ">=", 3]}, "text": "One more trout, small, after a long time. Then nothing, all afternoon. The pool has gone quiet.", "do": [{"inc": "fish"}, {"set": "poolQuiet"}, {"clock": 0.5}, {"ripple": {"text": "You fished the deep pool until it went quiet.", "thread": "river"}}]},
             {"if": {"count": ["fish", ">=", 1]}, "text": "A grasshopper on the hook, drifted along the cut bank. A brown trout, a foot long, gold-bellied. You knock it on the head and thank it.", "do": [{"inc": "fish"}, {"meter": {"food": 1}}, {"clock": 0.5}]},
             {"text": "You cut a willow pole, tie on a line and a small hook from the craft room, and catch a grasshopper for bait. You drift it along the cut bank. A flash, a tug, and a brown trout, a foot long, gold-bellied and spotted, is flapping in the grass. Supper.", "do": [{"inc": "fish"}, {"meter": {"spirit": 1}}, {"clock": 0.5}, {"skill": "old_fish"}]}],
    "use": [{"with": "*", "text": "Just your hands and a willow pole will do. Try Take."}],
    "stay": [{"if": {"flag": "oldOneFree"}, "text": "You sit by the pool. Somewhere under the cut bank the old one is holding, and the river runs through her gills the way time runs through you.", "do": [{"meter": {"spirit": 1}}, {"evo": 1}]}, {"text": "You watch the pool. A rise, then rings spreading. A caddis fly coming off the water. Trout eat what the river brings; they don't chase.", "do": [{"evo": 1}]}],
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
  "actions": {"look": "Juniper, white and dignified, alone in the barn now. She watches the gate more than she used to.",
    "speak": "Juniper leans into your scratching, longer than she used to.",
    "listen": "Just one goat chewing now. The barn is quieter than it should be.",
    "stay": {"text": "You sit with Juniper a long time. She leans her whole weight on your leg and doesn't move.", "do": [{"meter": {"spirit": 1}}, {"evo": 1}]},
    "take": "Goats go where goats decide. Juniper decides to stay right here."}}
b['hotspots'].insert(b['hotspots'].index(goats) + 1, juniper)
save_room(b)
print('events', len(E), 'pages 6, rooms: garden land range river orchard barn')
