"""The Notebook, trimmed, and the learning made real.

Testers counted about 175 notebook entries. The maker: "Once you feed the starter and learn a
puzzle about sourdough, you are done." So the notebook keeps one short entry per real skill
(what you noticed, what you did), one page of the puzzles you figured out, the patterns page,
and the family's pages read together.

  1. Skills merge into about two dozen entries. Every skill id stays (the story still checks
     them); a merged one gets "into": <entry id>, and the entry gets "nb": {title, part, lead}.
     The lead is 1-3 sentences. The book's numbers are still there, folded under the lead.
  2. config.nbPuzzles: one or two sentences for each puzzle you've solved.
  3. "Try it for real" field cards (config.outside, with steps): small things to try outside,
     using only the methods and numbers already in the game's text. Safety first; "with an
     adult" for kids. The notebook lists them with a tick box and a Print button.
Story, not claims. Safe to re-run; run last in the chain.
"""
import json, os
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')

# ---------- 1. one entry per real skill ----------
# entry id: (title, part, lead, [members merged into it])
ENTRIES = {
  'fire_plough': ("Fire by hand", "Fire and wood",
    ["A dry spindle spun on a soft, dry hearth board makes hot dust, and the dust becomes an ember. The ember goes into a nest of dry grass with cattail fluff at its heart.",
     "It takes many tries. The ones that don't work are part of it."],
    ['cattail']),
  'firewood': ("Dry wood", "Fire and wood",
    ["Green wood thuds when you knock it and hisses in the stove. Dry wood rings like a bell. What you split this year is for next winter."],
    ['winter_fire']),
  'compost_ratio': ("Compost", "The ground",
    ["A pile is alive. Two or three parts brown to one part green, damp like a wrung-out sponge, turned while it's hot.",
     "Your nose reads it. Finished compost is dark, crumbly, and smells like a forest floor."],
    ['compost_heat', 'compost_turn', 'compost_smell', 'compost_finished', 'raw_manure', 'micro_compost', 'micro_soil', 'micro_all']),
  'seed_sequence': ("Seedlings", "The ground",
    ["Start, bump up, harden off, transplant, in that order. Tender things learn the weather slowly, a little more sun each day."],
    ['site']),
  'hail': ("Hail", "The ground",
    ["Hail can come in almost any month here. Cover before the storm. After it, wait a few days before deciding what's dead."],
    ['hail_recovery']),
  'squash_onions': ("Before the frost", "The ground",
    ["Everything comes in before the first killing frost. Squash, onions and potatoes cure before they're stored, and garlic goes in as the soil cools."],
    ['potato_curing', 'garlic', 'calendar']),
  'read_land': ("Reading the land", "The ground",
    ["Watch before you do anything permanent: where water runs and pools, where the sun lands, where the wind comes from.",
     "Willows and cattails mark wet ground. Cottonwood holds a riverbank."],
    ['ditch', 'riparian']),
  'water_store': ("Water", "The ground",
    ["Keep the spring covered and the ground above it clear. Rain barrels are for seedlings. Doubtful water is filtered, then boiled."],
    ['pump']),
  'forage_greens': ("Wild food: certain or nothing", "Wild things",
    ["Learn one or two plants at a time, through a whole season. A mushroom you can't name with total certainty stays where it is."],
    ['mushroom_rule']),
  'forage_berries': ("Wild fruit", "Wild things",
    ["Serviceberries come first, then wild plum and chokecherry. The fruit only, never the pits. Bears, birds and deer want it too."],
    ['wild_fruit', 'bears_fruit']),
  'herbs': ("Drying herbs", "Wild things",
    ["Small bundles, upside down, somewhere warm, airy and dark. Dry when a leaf crumbles at once."], []),
  'goats': ("Goats", "Animals",
    ["Close every gate behind you. A goat must stay dry. A doe in milk eats a great deal of hay: count it before the snow."],
    ['hay_math']),
  'milking': ("Milking", "Animals",
    ["Same time, same routine, grain on the stand, a calm goat. Squeeze, don't pull. Clean hands and cold milk."],
    ['raw_milk', 'micro_milk']),
  'night_digger': ("Cone-shaped holes", "Animals",
    ["Small holes overnight looked like damage. Watched, they were a skunk digging out the grubs and cutworms that cut your seedlings."], []),
  'crows': ("Crows remember", "Animals",
    ["Crows pull up sprouting seed, and they eat huge numbers of grasshoppers and grubs. They remember faces for years."], []),
  'old_fish': ("The old fish", "Animals",
    ["The big old fish keep a stream full. Leave the old ones and the small ones, and stop before the pool goes quiet."], []),
  'sourdough': ("Sourdough", "Kitchen and cellar",
    ["A starter is flour, water and wild yeast. Feed it, keep it warm, not hot, and it doubles. Then it bakes bread."],
    ['micro_starter']),
  'cheese': ("Cheese and butter", "Kitchen and cellar",
    ["Raw milk sours into clabber on its own, and clabber starts butter and cheese. Rennet sets a firm curd. Cream shaken in a jar breaks into butter."],
    ['rennet', 'cream', 'butter']),
  'kraut': ("Ferments", "Kitchen and cellar",
    ["Salt pulls water out of cabbage to make its own brine. Keep everything under the brine and it keeps itself. If something smells bad, it is bad."],
    ['micro_brine', 'chile_ferment', 'wild_vinegar', 'food_safety']),
  'coldbox': ("Keeping food", "Kitchen and cellar",
    ["Cold, dark and dry keep food: a root cellar, tins with tight lids, eggs under lime water, fruit dried in the sun. Apples apart from everything else."],
    ['pantry', 'eggs', 'orchard', 'drying']),
  'beans': ("Beans, corn and cast iron", "Kitchen and cellar",
    ["Beans dry on the plant until they rattle, and keep for years in jars. Corn for masa simmers in ash water. Cast iron stays dry and lightly oiled."],
    ['nixtamal', 'cast_iron']),
  'gambrel': ("Meat and hide", "Kitchen and cellar",
    ["An animal's life, used all the way: hung and cooled, cured slowly with salt, the hide scraped clean. The first time, with an experienced hand."],
    ['dry_cure', 'hide']),
  'tallow': ("Candles and soap", "Hands",
    ["Fat rendered slowly until it runs clear makes candles. Fat and lye from hardwood ash make soap, with gloves and eye protection."],
    ['soap']),
  'dye': ("Onion-skin dye", "Hands",
    ["Onion skins simmered long give yellow-orange to deep rust, and alum holds the color."], []),
  'cob': ("Cob", "Hands",
    ["Clay soil, sand and straw, trodden together, built up in layers. Test the soil in a jar first, and keep the wall's feet dry."],
    ['jar_test', 'living_roof']),
  'archery': ("The bow", "Hands",
    ["Breath, stance, draw, anchor, focus. A miss is information. Only what you'll use, and only a clean shot."],
    ['hunt']),
  'hospitality': ("Many hands", "Hands",
    ["What you make goes further shared. What comes back through people is worth more than what you could have kept."],
    ['best_friend']),
}
sk = load('skills.json')
for sid in sk:
    sk[sid].pop('into', None); sk[sid].pop('nb', None)
for eid, (title, part, lead, members) in ENTRIES.items():
    if eid not in sk: continue
    sk[eid]['nb'] = {"title": title, "part": part, "lead": lead}
    for m in members:
        if m in sk: sk[m]['into'] = eid
save('skills.json', sk)

cfg = load('config.json')
# the order the notebook lists its headings in
cfg['nbParts'] = ["Fire and wood", "The ground", "Wild things", "Animals", "Kitchen and cellar", "Hands"]

# ---------- 2. what you figured out: one or two sentences a puzzle ----------
cfg['nbPuzzles'] = {
  'window': "A lantern fogged from the inside. Opened, it showed a drawing in the fog: a gate, three hills, and YOU.",
  'drypile': "The new pile wouldn't heat, and a squeezed fistful crumbled to dust. You watered it as you forked it over, and by morning it steamed.",
  'starter': "The starter sulked in the cold. Warm, not hot, and it rose.",
  'smoke': "The stove choked, and something cheeped up the flue: swifts, nesting. Whatever you chose for them, smoke goes up again.",
  'woodpile': "Your fresh rounds thudded and hissed; the old stack rang. You stacked yours bark up, off the ground, for a winter you won't see.",
  'bean': "Three old beans and a label: WHERE THE WALKING STOPS. Plant some, save some. Never all of either.",
  'chord': "Three strings, and every tune fell through the missing one. Gut from the salt, strung and tuned by ear, played where you worked.",
  'trout': "Trout in the deep pool and nothing to reach them, until a lost line in the willows and grasshoppers stiff with dew at first light.",
  'heron': "The heron only fishes when nothing moves. You stopped, really stopped, and saw where: the seam where fast water slides past slow.",
  'mycelium': "A mushroom with no name. Its print, under the glass, forks like the lines carved in the barn beam. Still not food.",
  'radio': "No batteries, but a crank folded on its back, and a wire up to the chimney. The whole house listening, in the dark.",
  'sunrise': "A ring of stones, a notch, a pale stone on the ridge. You sat up all night, and the sun came up exactly behind it.",
  'ducks': "Cabbages eaten to lace, silver trails in the dew: slugs, at night. The ducks are up at first light. You walked them to the garden.",
  'crows': "You left food on the flat stone and walked away without looking back. Something was left for you in return.",
  'bigu': "Bigu got up and looked back once. You followed, and when she sat, you sat.",
  'crayonwall': "On the crayon wall, an outline holding the small girl's hand. You filled it in.",
  'sourcrock': "A sour, wrong smell. You scooped off the slimy top, weighted a fresh leaf, and kept everything under the brine.",
  'sunclock': "A stick, its shadow, and a stone at noon, like Amiya's drawing. The shadow grew past the stone: the sun on its way back down the year.",
  'echowell': "The cistern said your name in a child's voice. You stayed until near dawn, and it spoke first.",
}

# ---------- 3. try it for real: field cards ----------
ADULT = "with an adult"
CARDS = [
  {"id": "o_tinder", "skill": "fire_plough", "title": "Make a tinder nest",
   "text": "No fire needed. The part of fire-making you can practice anywhere is finding dry.",
   "steps": [f"Outside, {ADULT}, gather a double handful of bone-dry grass, and cattail fluff if there's standing water nearby.",
             "Twist the grass into a nest, with the fluff at the heart.",
             "Look for soft, dry, dead wood: it dents under a thumbnail without crumbling. That's what a hand drill wants.",
             "Don't light it. If you ever do, only with an adult, only where fires are allowed, with water at hand."]},
  {"id": "o_wood", "skill": "firewood", "title": "Listen to dry wood",
   "text": "That sound is half of fire-making.",
   "steps": ["Pick up two sticks outside: one that fell long ago, and one that fell recently.",
             "Knock them together, or on a stone, and listen. Dry wood rings. Wet wood thuds.",
             "Snap them. Dry wood breaks clean."]},
  {"id": "o_compost", "skill": "compost_ratio", "title": "Browns and greens",
   "text": "A pile is alive. You can feel when it's right.",
   "steps": ["Save a bowl of kitchen scraps: those are greens.",
             "Gather dry leaves, straw or torn plain cardboard: those are browns. Two or three parts brown to one part green.",
             "If you have a corner outside, start a little pile. Squeeze a handful: it should feel like a wrung-out sponge, damp all through, not dripping.",
             "No corner? Just notice how much of what you throw away was once alive."]},
  {"id": "o_seedling", "skill": "seed_sequence", "title": "Harden something off",
   "text": "Letting something tender learn the weather slowly.",
   "steps": ["Set a seedling or a houseplant outside in a sheltered spot for an hour.",
             "Bring it in tonight. Tomorrow, a little longer.",
             "Over 7-10 days, a little more sun each day. That's hardening off."]},
  {"id": "o_land", "skill": "read_land", "title": "Read a piece of land",
   "text": "Anywhere will do: a yard, a park, the strip of grass by the road.",
   "steps": ["Where does water run and pool when it rains?",
             "Where does the afternoon sun land? Where does the wind come from?",
             "Look for willows, cattails or sedges: they mark wet ground.",
             "Notice one thing you've walked past a hundred times."]},
  {"id": "o_herbs", "skill": "herbs", "title": "Hang herbs to dry",
   "text": "A kitchen-window version of the drying racks.",
   "steps": [f"Cut 5-10 stems of a kitchen herb ({ADULT}, if there are scissors).",
             "Tie them in a bundle and hang it upside down somewhere warm, airy and dark.",
             "Check it every few days. It's dry when a leaf crumbles at once."]},
  {"id": "o_sourdough", "skill": "sourdough", "title": "Wake a starter",
   "text": "Watch it the way you'd watch a seedling.",
   "steps": ["Stir 50 g of whole-grain flour and 50 g of unchlorinated water in a clean jar. Cover it loosely.",
             "Each day, keep 50 g and feed it another 50 g of flour and 50 g of water.",
             "Keep it warm, not hot: warm as a hand. Bubbles show up around day 3-4.",
             "By day 5-7 it should double within 4-8 hours of a feeding, or a spoonful will float in water."]},
  {"id": "o_milk", "skill": "milking", "title": "Meet an animal",
   "text": "Most people who tend animals love being asked.",
   "steps": ["Find someone near you who keeps goats, chickens or a cow: a farm stand, a neighbor, a fair.",
             "Ask them one question about their day.",
             "If they let you watch, notice the routine: same time, same place, a calm animal."]},
  {"id": "o_butter", "skill": "butter", "title": "Shake a jar of butter",
   "text": "The jar version of the churn. Good with two people taking turns.",
   "steps": [f"{ADULT.capitalize()}, half fill a clean jar with cold cream and close the lid tight.",
             "Shake it, taking turns, 10-20 minutes. It thickens, then suddenly breaks into butter and buttermilk.",
             "Pour off the buttermilk and rinse the butter in cold water until the water runs clear."]},
  {"id": "o_kraut", "skill": "kraut", "title": "A jar of kraut",
   "text": "The brine itself is the protection.",
   "steps": [f"{ADULT.capitalize()} on the knife, slice a cabbage thin and weigh it.",
             "Add non-iodized salt at 2-3% of its weight: 20-30 g per kilogram. Massage it 5-10 minutes, until it's wet.",
             "Pack it into a jar until the brine covers it. Keep it under the brine, at 65-75°F.",
             "Taste it at 3-5 days. If anything smells bad, or grows fuzzy or bright mold, out it goes."]},
  {"id": "o_jar", "skill": "jar_test", "title": "The jar test",
   "text": "What is the ground under you made of?",
   "steps": ["Put a few handfuls of soil in a clear jar, fill it with water and close the lid.",
             "Shake it hard, then set it down and leave it for hours.",
             "It settles in layers: sand at the bottom, then silt, then clay on top.",
             "Squeeze a damp handful too: if it holds its shape, it has clay; if it crumbles, it's sandy."]},
  {"id": "o_crows", "skill": "crows", "title": "Watch a crow",
   "text": "They're watching you too.",
   "steps": ["Find crows in a park or a field, and keep your distance.",
             "Watch what they eat and where they go. Count how many there are.",
             "They remember faces for years. Notice whether the same ones come back."]},
  {"id": "o_tracks", "flag": "tracksRead", "title": "Sit with the tracks",
   "text": "Something usually comes, if you're quiet long enough.",
   "steps": ["Find a muddy edge, a sandy path or a patch of snow.",
             "Look for tracks: birds, dogs, deer, the neighbor's cat.",
             "Crouch and wait a while."]},
  {"id": "o_digger", "flag": "diggerWatched", "title": "Watch before you fix",
   "text": "Observation, not reaction.",
   "steps": ["Next time something in a garden or yard looks wrong, don't fix it yet.",
             "Look again in the early morning. Small cone-shaped holes overnight are usually a skunk digging for grubs. If you meet one, back away slowly.",
             "Watch for a few days, and write down what you see, before you do anything."]},
  {"id": "o_sunclock", "flag": "sunclock_done", "title": "A sun clock",
   "text": "Amiya's drawing, on your own ground.",
   "steps": ["Push a straight stick upright into bare ground in full sun.",
             "At noon, set a stone at the tip of its shadow.",
             "Come back at noon weeks later. Has the shadow grown past the stone, or shrunk back?",
             "That's the sun moving through the year."]},
  {"id": "o_water", "flag": "heron_done", "title": "Read moving water",
   "text": "The heron's trick.",
   "steps": [f"Go to a stream {ADULT}, and stay on the bank.",
             "Look for the seam: the line where fast water slides past slow.",
             "Stand still a long time. Watch for shadows holding there, facing upstream."]},
  {"id": "o_bean", "flag": "bean_saved", "title": "Plant some, save some",
   "text": "Never all of either.",
   "steps": ["Take a few dry beans from the kitchen.",
             "Plant some in a pot of soil, a knuckle deep. Keep it watered and in the sun.",
             "Save the rest in a small jar. Write the date and your name on it."]},
  {"id": "o_listen", "act": 3, "title": "Five minutes, no phone",
   "text": "The homestead taught you. The world outside is where it's real.",
   "steps": ["Go outside. Put the phone somewhere you can't see it.",
             "Stand or sit for five minutes.",
             "Find three sounds you didn't notice at first."]},
]
mine = {c['id'] for c in CARDS}
cfg['outside'] = CARDS + [o for o in cfg.get('outside', []) if o['id'] not in mine]
save('config.json', cfg)
print('r8notebook ok:', len(ENTRIES), 'entries;', sum(1 for v in sk.values() if v.get('into')), 'merged;', len(CARDS), 'cards')
