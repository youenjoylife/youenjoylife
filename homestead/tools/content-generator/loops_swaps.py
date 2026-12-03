"""Text swaps loops.py makes in place, kept apart so unloops.py can turn them back before the chain runs again."""
SWAP = [
  # Theo: the strip cup checks for clots; the book's own aside, kept, without the kraut
  ("(The family stopped stripping later: some say you want that wild bacteria for kraut and cheese.)",
   "(Yoshua stopped stripping later. Opinions vary: some say you want that first bacteria in the milk, for fermenting.)"),
  # cattails grow in wet ground; a coal isn't the easy part on a first try
  ("A coal is easy. Catching it is the hard part: you need a tinder bundle, dry grass with cattail fluff at its heart. Both grow in the hills.",
   "Before you spin, have something ready to catch the coal: a tinder bundle, dry grass with cattail fluff at its heart. Dry grass rattles all over the hills; cattails stand in the wet ground at the creek bend."),
  # the deer: the look and the shot agree
  ("He's quartering away, head down, walking. You draw,", "He's broadside, head down, browsing. You draw,"),
  # a story reason for the cold flue
  ("You open the stove to cook. Smoke rolls back out of the firebox,",
   "The stove went out in the night, the first warm night of summer. You light it again to cook, and smoke rolls back out of the firebox,"),
  # swifts: the nest was found half grown; they fly in about two weeks, not a day and a half
  ("The chimney's gone quiet. The swifts have flown.",
   "The chimney's gone quiet. The young swifts were half grown when you found them; after two weeks of suppers at the fire circle, they've flown."),
  # the cheese isn't in the cellar until you carry it there
  ("Your first wheel, set down in the cellar to grow its own rind.", "Your first wheel, pressed and waiting to go down to the cellar for its rind."),
  # the stove's kindling comes from the woodbox; the lantern's tinder from the ember pot's own ash
  ("Embers, kindling, split wood, damper open.", "Embers, kindling from the woodbox, split wood, damper open."),
  ("A live coal and a twist of dry grass in the lantern's cup.", "A live coal from the pot, nested in its own dry ash, in the lantern's cup."),
  # the bumped seedlings take a handful; the bucket keeps most for the beds
  ("set deeper in a bigger pot with a handful of finished compost.", "set deeper in a bigger pot with a handful of finished compost from the bucket. Plenty left for the beds."),
  # Wendall stays he; the friend at the frost needs no pronoun
  ("{Friend} is already pulling on their coat. \"It's time,\" they say. \"The circle.\"", "{Friend} is already at the door in a coat. \"It's time. The circle.\""),
  # the goats in the beans: a sag in the fence, not a gate you closed
  ("The gate was left on the latch. Bramble is in the beans, very pleased with herself.", "Bramble found the sag in the pasture fence. She's in the beans, very pleased with herself."),
  ("A gate left on the latch, and a goat in the beans.", "A sag in the fence, and a goat in the beans."),
  # the white-veined stone says where it belongs
  ("Not that one. That stone is spoken for. The river has plenty.", "Not the white-veined one: it's spoken for, a hollow by the carved door is waiting for it. The river has plenty of plain stones."),
  # where the Thread's next note waits
  ("Something of theirs is waiting in the river.", "Something of theirs is waiting down by the river."),
  ("Something of theirs is waiting in the archery range.", "Something of theirs is waiting at the archery range."),
  ("Something of theirs is waiting in the build site.", "Something of theirs is waiting at the build site."),
  ("Something of theirs is waiting in the compost yard.", "Something of theirs is waiting at the compost yard."),
]
