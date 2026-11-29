"""Room text corrected to match the books (see book_check/out_*.json room_conflicts).
Each fix is an exact substring swap inside one room file. Safe to re-run."""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content', 'rooms')
FIXES = {
 'garden.json': [
  ("Zone 5b, about 5,300 feet: frost until late May, frost again in early October, hail in summer, chinook winds in winter.",
   "Zone 5b, 5,000 to 6,000 feet: last frost around May 10 to 20 (it can sneak into June), first frost October 5 to 15, hail in summer, chinook winds in spring and fall."),
  ("You hang the onions in loose bunches to dry and cure.", "You lay the onions out in the shade where the air moves, two or three weeks, until the necks are dry and the skins rustle. Then you braid them."),
  ("Squash and onions come in before the hard freeze. The onions want drying first.", "The squash has to come in before the hard freeze, then cure somewhere warm. The onions come up from August, when the tops flop, and cure in the shade."),
  ("You spread the finished compost over the beds and work it into the top of the soil.", "You lay the finished compost over the beds, an inch or two on the surface. You don't till it in: the worms take it down."),
 ],
 'gate.json': [("Zone 5b, about 5,300 feet. Frost hangs on here until late May and comes back in early October.", "Zone 5b, 5,000 to 6,000 feet. Frost hangs on to mid-May, sometimes into June, and comes back in early October.")],
 'micro_compost.json': [
  ("Fine white threads braided through the straw: actinomycetes, half bacterium, half fungus in shape.", "Fine white threads braided through the straw: fungal mycelium, slowly taking apart the toughest part of the straw, the lignin."),
  ("\"Geosmin. The smell of good earth after rain.", "\"The smell of good earth after rain."),
 ],
 'micro_soil.json': [("and bring back water and phosphorus. The plant pays us in sugar", "and bring back water and minerals. The plant pays us in sugar, up to forty percent of what it makes")],
 'micro_milk.json': [("\"We're small,\" they say. \"Smaller than a cow's. That's why we rise so slowly. Give us 48 to 72 hours in the cold and we'll be a thin layer of cream on top for you to skim.\"",
                      "\"Goat milk holds us,\" they say. \"We stay mixed all through it. Leave us cold for days and only a few of us drift up. Spin us in a separator and we'll all come out together.\"")],
 'micro_starter.json': [("and the whole starter doubles in an hour. It's ready to bake.", "and the bubbles keep coming. By the time it doubles, four to eight hours later, it's ready to bake.")],
 'micro_brine.json': [("You and {friend} swim up, plant your feet on the leaf, and push it down, down, under the shining surface. The fuzz dies off without air. When you're full-size you'll tuck a weight on top.",
                       "You and {friend} swim up and look hard at the fuzz. That part has to go. When you're full-size you lift out the moldy leaf, push everything else back under the shining brine, and tuck a weight on top.")],
 'dairy.json': [
  ("Goat cream rises slowly, in a thin layer, because the fat globules are small. It needs 48 to 72 hours.", "Goat milk holds most of its cream in suspension. Left cold for two or three days, only a thin layer comes up. A separator does it properly."),
  ("The milk has been chilling for two or three days. A thin, pale layer of cream has risen. Ready to skim.", "The milk has been chilling for two or three days. A thin, pale layer of cream has come up, not much. Goat milk keeps most of it. Skim what's there."),
  ("You could take it, but the cream hasn't had time to rise. 48 to 72 hours, chilled. Unless you find a cream separator.", "Goat milk holds its cream; only a little comes up, and it takes two or three days of cold. A cream separator would do it properly."),
  ("\"Goat cream takes its time. Small fat globules. 48 to 72 hours in the cold, then skim.\"", "\"Goat milk holds its cream. Cow cream rises on its own; goat cream mostly stays mixed. The book says get a separator.\""),
  ("\"Butter from cream, or culture the milk into yogurt and churn it with water around 60 degrees.\"", "\"Culture the cream warm, then chill it hard before you churn. Cold cream comes together.\""),
  ("Cultured butter: you'll churn the yogurt with water. What temperature water?", "Cultured butter: the cultured cream is thick and tangy. How cold should it be when you churn?"),
  ("Cold, around 60°F.", "Chilled hard: 34 to 38°F."),
  ("You add cold water, around 60°F, and churn. The cultured butter gathers in tangy golden clumps. You wash and press it.", "You chill it hard, 34 to 38°F, and churn. The cultured butter gathers in tangy white clumps: goat butter is white, not yellow. You wash it in cold water and press it."),
  ("You've made warm, sad yogurt soup. Next time: cold water, around 60°F.", "You've made warm, sad soup. Next time: chill it to 34 to 38°F first."),
  ("Ice-cold, straight from the spring.", "Just cool, around 60°F."),
  ("Too cold. It churns and churns and never quite comes together. Around 60°F is the sweet spot.", "Not cold enough. It churns and churns and never quite comes together. Chill it hard, 34 to 38°F."),
  ("Warm the raw milk gently, add a spoon of whey from the last batch for its wild culture, stir in the rennet and let it set.", "Warm the raw milk gently to 88-90°F, add active clabber for its wild culture, stir in the rennet and let it set."),
  ("stir in last batch's whey and the rennet", "stir in a little clabber and the rennet"),
  ("salt, mold and press. By morning", "salt, mold and press, twelve hours, flip, twelve more. By the next day"),
 ],
 'kitchen.json': [("\"BUTTER: cream from the cooler after two or three days. Or yogurt + water about 60°F. Churn till it thumps.\"", "\"BUTTER: culture the cream warm, 68-72°F, half a day to a day. Chill it to 34-38°F. Churn till it thumps. Wash cold.\"")],
 'butchery.json': [("the hide salted for later", "the hide fleshed right away, before it can turn"), ("The deer hide, salted and folded, waiting for the craft room.", "The deer hide, fleshed and rolled, waiting for the craft room. Hides don't wait long."), ("Salted Hide", "Fleshed Hide"), ("You heft the salted hide.", "You heft the fleshed hide.")],
 'craft.json': [("It'll cure for weeks before it's gentle on skin.", "It cures four to six weeks. Ash-lye soap stays soft: better for laundry than for skin."),
                ("You simmer the papery onion skins in water. The water turns gold, then rust. In goes the wool.", "You simmer the papery onion skins in water. The water turns gold, then rust. In goes the wool, mordanted first with alum so the color holds.")],
 'build.json': [("Then you build it onto the wall in thick, kneaded handfuls, course by course, up to the roof line. The room is closed in.", "Then you build it onto the wall in thick, kneaded handfuls, one lift of a foot or less at a time, letting each dry a day or three before the next. Over the weeks the room closes in."),
                ("You and {friend} sister heavier rafters onto the old ones, deck it solid, and lay the EPDM membrane slowly, seams sealed, edges turned up. Then drainage, soil and sod.", "You and {friend} sister heavier rafters onto the old ones (the book says an engineer should look at any existing roof first), deck it solid, and lay the EPDM membrane slowly, seams sealed, edges turned up. Then a drainage layer and a light growing mix, not topsoil, and sod.")],
 'land.json': [("bucking the fallen pine, splitting,", "bucking the deadfall scrub oak, splitting,")],
 'pantry.json': [("pack them into a small crock with salt until they weep their own brine, and weight them under it.", "cover them in a 2% brine in a small crock and weight them under it. Two or three weeks, then blend."),
                 ("cover them with water and a splash of the old vinegar with its mother, and tie a cloth over the top.", "cover them with water sweetened a little, a tablespoon of honey to the cup, add a splash of the old vinegar with its mother, and tie a cloth over the top. Four to six weeks, stirring now and then.")],
 'calendar.json': [("Early, so it has weeks: Early or High Summer", "When the cold comes: cures begin late in the year"), ("The week before First Frost", "In the heat of High Summer, so it dries fast")],
}
total = 0
for fn, fixes in FIXES.items():
    p = os.path.join(C, fn); raw = open(p).read(); d = json.loads(raw)
    hits = {o: 0 for o, _ in fixes}
    def walk(o):
        if isinstance(o, str):
            for a, b in fixes:
                if a in o: hits[a] += 1; o = o.replace(a, b)
            return o
        if isinstance(o, list): return [walk(x) for x in o]
        if isinstance(o, dict): return {k: walk(v) for k, v in o.items()}
        return o
    d = walk(d); json.dump(d, open(p, 'w'), indent=2, ensure_ascii=False)
    new_of = dict(fixes)
    for a, n in hits.items():
        total += n
        if not n and json.dumps(new_of[a], ensure_ascii=False)[1:-1] not in raw: print('NOT FOUND', fn, '|', a[:70])
print('fixed', total)
