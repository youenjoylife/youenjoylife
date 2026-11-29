"""Arrival hints: one short line shown on a card when you enter a place.

Each room gets a `hint` list. Entries with `clue: 1` point toward something still
hidden there (an unfound path or an untouched secret) and drop away once found.
Entries with `if` follow the season. The engine alternates clues with the plain lines.
Safe to re-run: it replaces the `hint` key and touches nothing else.
"""
import json, os

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')

def clue(text, **cond): return {"text": text, "clue": 1, "if": cond}
def when(phase, text): return {"text": text, "if": {"phaseIs": phase}}

H = {
 "apartment": [
  "The quiet has a shape to it. Even the walls seem to be listening.",
  "Gray light, a dead clock, and the feeling that today is a door.",
 ],
 "street": [
  clue("Past the last storefront, the foothills catch the light. Someone has been leaving a trail.", unfound="trailhead"),
  "A town holding its breath. Bread still on the racks.",
 ],
 "trailhead": [
  "Every cairn was stacked by a careful hand. Somebody wanted to be found.",
  "The pavement gives up here. The grass takes over, gold and whispering.",
 ],
 "gate": [
  "The roofs up the road are waiting for someone. Maybe you.",
  "A chained gate, an upturned bucket, a note. Things left on purpose.",
 ],
 "land": [
  clue("Water always knows the way down. Follow the ditch, and listen for running water.", unfound="river"),
  clue("Something on the slope above the barn looks lived-in: a gap in the grass, a worn line.", unfound="hills"),
  clue("Wherever the wood is stacked, someone was building something nearby.", unfound="compost"),
  clue("Past the pasture, the trees are older than the house.", unfound="orchard"),
  clue("Under the cottonwood by the pond, a ring of dark ground. Someone sat here at night.", unfound="fire"),
  clue("The ditch bank is busier than it looks. Something small is running a whole city there.", secretLeft="ditchbank"),
  when("Late Spring", "Everything is green and tender, and the frost hasn't quite let go."),
  when("High Summer", "The land hums. Grasshoppers, heat shimmer, a long gold afternoon."),
  when("First Frost", "Breath shows in the air now. The land is putting itself to bed."),
  "The whole homestead, laid open on the slope. Every path here leads somewhere.",
 ],
 "kitchen": [
  clue("Beside the window, one panel of the wall smells faintly of sage.", unfound="herbs"),
  clue("The cat watches a door that isn't quite shut.", unfound="craft"),
  clue("A painted door, and behind it, something that smells of cumin and old oats.", unfound="pantry"),
  clue("The rug has been swept clean along one edge, as if it's been lifted.", unfound="cellar"),
  clue("Something in the starter crock is wriggling with life, if you look closely enough.", secretLeft="starter"),
  "Warm earth walls. This room has fed a family for years.",
  "Every jar and peg in here is where someone's hand expected it to be.",
 ],
 "pantry": [
  "Cool and dim. Each label is a summer someone put away for winter.",
  "The chalk tally on the door counts more than food.",
 ],
 "herbs": [
  clue("Under the papery bundles, one jar sits a little apart from the rest.", secretLeft="jars"),
  "Calendula, mint, yarrow. The air in here is the color of tea.",
 ],
 "craft": [
  "Nothing in this room was ever thrown away. It was waiting to become something.",
  "Wax, wool and woodsmoke. Hands worked here through the long evenings.",
 ],
 "icebox": [
  "The old world, sealed in and gone sour. It still has something to teach.",
  "A dead machine. Someone drew on its door anyway.",
 ],
 "cellar": [
  clue("The far wall is colder than the rest, and it isn't quite stone.", unfound="underhill"),
  "Ten degrees cooler, and it smells like apples remembered.",
  "Empty bins are a promise. That's what the summer is for.",
 ],
 "underhill": [
  "Every inch of wall is somebody's voice. Take your time reading.",
  "Warm as bread, and lit by nothing you can find.",
 ],
 "calendar": [
  "The whole year on one wall. Where in it are you standing?",
  "This room was the reason for all the others.",
 ],
 "barn": [
  clue("Behind the milking stand, the air comes in cold and wet, like stone.", unfound="dairy"),
  clue("Beyond the pig pen, a swept path runs to a shed that keeps cool on purpose.", unfound="butchery"),
  clue("The old bell on the beam has something tucked behind it.", secretLeft="bell"),
  when("Late Spring", "New kids, new chicks. The barn smells of milk and straw."),
  "Hay dust in the light, and every animal watching to see what you'll do.",
 ],
 "dairy": [
  "Cold water running through stone, all year long, never asked to.",
  "Milk becomes something else in here, if you give it time.",
 ],
 "butchery": [
  "A quiet room for serious work. Respect lives in how clean it's kept.",
  "Everything here has a reason, and the reason is: waste nothing.",
 ],
 "garden": [
  clue("One bed has been walked barefoot, more than once.", secretLeft="beds"),
  clue("The herb bed smells sweet in a way the herbs alone don't explain.", secretLeft="herbbed"),
  when("Late Spring", "Seedlings in the cold frame, leaning toward the light."),
  when("High Summer", "The beds are loud with bees. Something is ready every day."),
  when("Early Fall", "Squash vines going gold. Harvest is a race against the cold."),
  "Terraced beds stepping down the slope, each one somebody's patience.",
 ],
 "compost": [
  clue("The old fork leans just so, as if someone left it mid-thought.", secretLeft="fork"),
  "Warmth rising off a pile on a cool morning. Rot, doing its holy work.",
 ],
 "orchard": [
  clue("Among the windfalls, one thing isn't an apple.", secretLeft="windfalls"),
  when("Early Fall", "The branches are heavy. The air smells like cider already."),
  "Old trees, older than anyone alive. They've seen every kind of year.",
 ],
 "hills": [
  clue("High in the rocks, the spring runs warmer than it should.", secretLeft="spring"),
  when("First Frost", "The deer come down the draw earlier now, before the dark."),
  "Here the land stops being tended and starts tending itself.",
 ],
 "river": [
  clue("Some of the river stones are too smooth and too neatly set, as if someone placed them.", secretLeft="stones"),
  when("High Summer", "Cool air off the water. Everything for a mile comes here to drink."),
  "Fast water over stones, and tracks in the mud from last night's visitors.",
 ],
 "fire": [
  clue("Something glints in the old ashes.", secretLeft="ashes"),
  clue("The log benches are worn smooth where someone sat to watch the sun go down.", secretLeft="benches"),
  "No matches anywhere. Just a ring of stones, a board and a stick.",
 ],
 "build": [
  "A wall at shoulder height, waiting for the rest of its life.",
  "Mud, sand and straw. A house is just dirt that someone believed in.",
 ],
 "range": [
  "A long quiet lane. Here, patience is the whole lesson.",
  "Know what's behind it. The board says so, and it means everything.",
 ],
 "circle": [
  "Everything you've tended, all at once, turning like a dance.",
 ],
 "micro_brine": ["Salt-green light, and the tiny workers that turn cabbage into kraut."],
 "micro_compost": ["A furnace made of living things, so many it hums."],
 "micro_milk": ["An ocean of lanterns, rising slowly in the cold."],
 "micro_soil": ["Under the garden, a market where roots trade sugar for stone."],
 "micro_starter": ["A cathedral built by yeast, one breath at a time."],
}

for rid, hints in H.items():
    p = os.path.join(ROOT, rid + '.json')
    if not os.path.exists(p): p = os.path.join(ROOT, rid.replace('_', '-') + '.json')
    if not os.path.exists(p):
        for f in os.listdir(ROOT):
            if json.load(open(os.path.join(ROOT, f))).get('id') == rid: p = os.path.join(ROOT, f)
    r = json.load(open(p))
    r['hint'] = hints
    json.dump(r, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
    print(rid, len(hints))
