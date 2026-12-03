"""Distill: less to read, and what's left is the essentials.

Playtesters (and the maker) said there's too much to read: notebook pages that run to 900
characters, milking as one huge paragraph, small sermons tacked onto good moments, visions
in nearly every new place, opinion questions answered on autopilot. This pass, run last:

  1. Teaching pages lead with "The essentials": what you do, the one or two numbers that
     matter (the books' numbers, exactly), and the book's own words where it has them.
  2. The longest action texts are cut to what happens, the facts, one sensory line.
  3. Sermon tails come off (lines that tell you what to feel), unless the line is the
     maker's own writing (those stay, verbatim).
  4. Visions: three a year outside the Fold (the first fire, the first life taken, the
     first frost). The breathing pause before the stag goes; the stag itself stays.
  5. Opinion questions: two left (the newspaper clipping, which pays off later, and
     Delia's shapes in the light, which is the mystery). The rest of the voices still
     arrive as pages; they just don't ask you to vote.
  6. Glimmers: a few small concrete ones, rarely.
Story, not claims. Safe to re-run; run after house.py (last in the chain).
"""
import json, os, glob
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'distill'
ESS = '<span class="ess">The essentials</span>'

# ---------- 1. teaching pages: the essentials, then the book's own words ----------
SK = {
  'fire_plough': ([
    "Spin a dry spindle on a notched hearth board, pressing down, until hot dust in the notch smolders into an ember.",
    "Mullein stalk for the spindle, cottonwood for the board. Soft, dry, dead wood: it dents under a thumbnail without crumbling. Not pine, fir or spruce: they glaze with pitch.",
    "Drop the ember into a tinder bundle: dry grass, cattail fluff at the heart.",
    "Plan on a month of attempts before it comes easily."], []),
  'cheese': ([
    "Raw milk at 68-75°F clabbers on its own in 48-72 hours. Save a few tablespoons: that's your wild culture.",
    "Tomme: 2 gallons at 88-90°F, 1/4 cup clabber, wait 45-60 minutes, add rennet, wait for a clean break. Cut, cook slowly to 100°F, press 12 hours, flip, 12 more.",
    "Salt the rind and age it at 50-55°F and 75-85% humidity. Young at 4 weeks, hard at 6 months.",
    "Brush back blue-green mold. Scrape off anything fuzzy black or orange-red that smells bad."], []),
  'sourdough': ([
    "Starter: 50 g whole-grain flour, 50 g unchlorinated water. Every day keep 50 g and feed it 50 g flour, 50 g water.",
    "Ready when it doubles within 4-8 hours of a feeding (day 5-7), or a spoonful floats.",
    "Two loaves: 1000 g flour, about 700 g water, 200 g active starter, 25 g salt.",
    "The cob oven is ready when you can hold your hand 6 inches over the floor for 3-4 seconds. Bread goes in first."], []),
  'kraut': ([
    "Salt at 2-3% of the vegetables' weight (20-30 g per kilogram), non-iodized.",
    "Slice a 2 lb cabbage thin, add 1 tablespoon salt, massage 5-10 minutes until wet, pack a quart jar until the brine covers it.",
    "Keep it under the brine at 65-75°F. Crisp at 3-5 days, full at 3-4 weeks. Then somewhere cold."],
    ["As the author puts it: \"The brine itself is the protection.\""]),
  'ditch': ([
    "Ditch water, when it runs, is the cheapest water there is, and rich in silt.",
    "Nobody keeps the turns now. Snowmelt still finds its way down by gravity; the rest is rain barrels, the cistern and the spring.",
    "16-20 inches of precipitation a year: about half what a vegetable garden needs."],
    ["\"It's not the amount of inches you've got, it's how you use them.\""]),
  'riparian': ([
    "Cottonwood and willow roots hold stream banks. Plant cottonwood along any water.",
    "Willow water: steep crushed green tips a day or two and soak cuttings in it before planting.",
    "Dead, dry cottonwood at a creekside tree's base makes a hearth board for the hand drill."], []),
  'soap': ([
    "Lye the old way: rainwater poured slowly through hardwood ash (oak, maple, beech), twice. Pine ash is too weak.",
    "Strong enough when a fresh egg floats with a quarter-sized patch showing.",
    "Gloves, eye protection, good air, no children or animals in the room. Weigh the fat exactly.",
    "Ash lye makes a soft soap, for laundry more than skin. A hard bar cures 4-6 weeks."],
    ["\"Soap is fat plus an alkali, full stop.\""]),
  'food_safety': ([
    "A leaking, bulging, moldy or wrong-smelling jar goes out without tasting it.",
    "Water-bath canning only for high-acid food. Low-acid food needs a pressure canner.",
    "White kahm yeast on a ferment: skim it. Bright or fuzzy mold, slime, a putrid smell: the bin."],
    ["In the author's words: \"if something smells bad... it is bad.\""]),
  'dry_cure': ([
    "Salt at 2.5-3% of the meat's weight. Cold, turned every 2-3 days, about 1 day per 1/4 inch of thickness.",
    "Then hang it: guanciale 4-8 weeks at 55-60°F and 75% humidity. Done at 30-40% weight lost.",
    "New to it? The author says nitrite is what's recommended. White bloom is welcome; a rotten smell goes to the compost."], []),
  'wild_vinegar': ([
    "A jar three-quarters full of apple scraps, water to cover, about 1 tablespoon sugar per cup, a cloth on top. A splash of old mother speeds it.",
    "Stir every day or so. Yeast makes alcohol, then the vinegar bacteria, with air, make vinegar: about 4-6 weeks.",
    "Save the white jelly mother for the next batch. Fuzzy or bright mold: throw it out."], []),
  'living_roof': ([
    "Heavy: 4 inches of wet growing medium adds 25-40 lbs per square foot. The roof must carry it.",
    "Waterproofing first: EPDM membrane, seams sealed, edges turned up. Then 1-2 inches of drainage.",
    "Not topsoil: about 50/30/20 crushed brick, pumice and compost, planted with sedums, native grasses, yarrow."], []),
  'chile_ferment': ([
    "Chopped chiles under a 2% salt brine, or blended to a paste with garlic and a little water. Gloves on.",
    "Keep it under the brine 2-3 weeks, then blend. A loose lid is milder, a tight one deeper.",
    "No vinegar needed. Keep it cold once it tastes right. Chiles to keep dry go on a ristra."], []),
  'raw_milk': ([
    "Raw milk sours on its own into clabber: at 68-75°F it thickens in 24-48 hours and sets in 48-72.",
    "That clabber starts cultured butter and wild cheese.",
    "One homesteader's practice, not professional or medical advice. Conventional guidance cautions against raw milk, for infants especially."],
    ["\"Cleanliness is the practice that makes raw milk safe.\""]),
  'read_land': ([
    "Watch a year before doing anything permanent: wind, where water runs and pools, shade, where plants thrive.",
    "Walk it after rain. Willows, cattails and sedges mark wet ground. Caliche 6-18 inches down turns water sideways.",
    "Weeds are a map: curly dock for compacted, iron-rich soil; dandelion for ground it's opening up."], []),
  'milking': ([
    "Morning and evening, same time, same routine. A stressed goat won't let her milk down.",
    "Grain on the stand, a warm damp cloth on the udder, the first squirts into a dark strip cup to check for clots.",
    "Squeeze, don't pull, until the udder is soft. Strain into clean glass and chill it right away: fresh 7-10 days."],
    ["Yoshua, on the strip cup: \"I used to do this and now I don't. Varying opinions exist, but some say you want that initial bacteria in your milk for fermentation.\""]),
  'rennet': ([
    "Rennet sets milk into a firm curd. Traditionally it comes from the fourth stomach of a nursing kid, lamb or calf.",
    "Dry strips of it and store them in salt. Soak a 1-inch square in warm salted whey for 24 hours. Strength varies: experiment.",
    "Nettle: about 2 tablespoons of strained, simmered nettle liquid per gallon sets a soft curd."], []),
  'hail_recovery': ([
    "Wait a few days before deciding what's dead. Crowns, vine tips and roots often come back.",
    "Cut only what's clearly finished, once new growth shows.",
    "Mid-July hail still leaves time to resow bush beans (around 50 to 60 days), lettuce, spinach, radishes, turnips.",
    "The real defense: hail cloth over hoops, before the storm."], []),
  'coldbox': ([
    "An insulated box only stays cold if you keep adding cold: fresh jugs of spring water every day. Open it as little as you can.",
    "Root cellar: 32-50°F and dark. Potatoes 38-40°F. Carrots and beets 32-35°F in damp sand. Squash 50-55°F and dry.",
    "No cellar: a buried can lined with straw holds 35-45°F through winter."], []),
  'mushroom_rule': ([
    "A failed ferment is compost. A misidentified mushroom can kill you.",
    "Learn one mushroom completely, from someone who knows this land, before the next. When in doubt, set it down."],
    ["Never eat a mushroom you can't identify \"with total, boring, unexciting certainty.\""]),
  'water_store': ([
    "A spring box must be covered: no livestock, debris or light. Never graze or compact the ground uphill of a spring.",
    "Rain barrels are for seedlings, not drinking.",
    "Doubtful water: filter first, then a rolling boil for one minute (three, above 6,500 feet)."], []),
  'calendar': ([
    "Seeds indoors February to April. Tomatoes and peppers out after the last frost, June 1 as the target.",
    "First killing frost October 5-15: harvest everything before it. Garlic in once the soil drops below 60°F, around October 15.",
    "Potatoes cure 10-14 days before the cellar. October: firewood in."],
    ["\"Read it as a rhythm, not a rulebook.\""]),
  'winter_fire': ([
    "The book's winter fire is the rocket mass heater: small dry wood (1-3 inches) burned hot, the exhaust run through a cob bench. 80-90% less wood.",
    "One 2-3 hour morning fire can warm a well-insulated room all day; the bench radiates for 8-24 hours."],
    ["\"Don't let the heat leave until it's given you everything it has.\"", "October, on the calendar: \"Firewood in. Wind-proof everything before the chinooks.\""]),
  'butter': ([
    "Culture the cream: about 2 tablespoons of clabber, 68-72°F, 12-24 hours, until thick and sour.",
    "Chill it to 34-38°F, then churn, or shake a half-full jar 10-20 minutes. It breaks into butter and buttermilk.",
    "Wash the butter until the water runs clear, or it goes rancid. Goat butter comes out white."], []),
  'micro_starter': ([
    "Wild yeast eats the flour's sugars and breathes out the gas that raises the bread.",
    "Lactic acid bacteria make the sour, and the acid keeps harmful bacteria out.",
    "A fed starter doubles in about 4-8 hours. A neglected one comes back: scoop off the top and feed what's underneath."], []),
  'gambrel': ([
    "Hang by the hind legs right after, so it bleeds out fully. For a goat, 5-10 minutes before skinning.",
    "A gambrel through the Achilles tendons, hoisted clear of the ground. Table, knives and buckets ready first.",
    "Age a goat at 34-38°F for 5-10 days. The first time, work with an experienced hand."], []),
  'hide': ([
    "Hides rot: you have hours to a day to start, or freeze it.",
    "Scrape off all fat and flesh on a frame, from the center out, 2-4 hours. Dried like that, it's rawhide.",
    "Soft leather: brain paste worked in 30-60 minutes, then stretched the whole time it dries. Smoke both sides."], []),
  'jar_test': ([
    "Shake soil and water hard in a jar and let it settle for hours: sand, then silt, then clay on top. Good cob soil shows visible clay.",
    "Squeeze test: holds its shape, has clay; crumbles, too sandy; sticky and never crumbles, add sand.",
    "Foothills subsoil is often gritty. Test before you decide."], []),
  'firewood': ([
    "Dry wood, never green, never treated. Dead standing wood is usually ready here; green wood wants 1-2 years.",
    "Hardwood (oak, fruit woods, apple) burns hotter and longer. Pine, fir, spruce and juniper: more smoke, more popping."], []),
  'archery': ([
    "20-30 arrows a day at varying distances builds the form.",
    "Breath, stance, draw, anchor, focus: the release comes from all of it. A miss is information."],
    ["\"Thousands of arrows, shot slowly enough to notice what each one taught.\""]),
  'eggs': ([
    "Clean, unwashed eggs: leave the bloom on.",
    "1 ounce of pickling lime per quart of non-chlorinated water. Eggs in pointy end down, the crock closed tight.",
    "Cool, dark, the eggs always covered: they last 1 to 2 years."], []),
  'hay_math': ([
    "A goat eats 2-4% of her body weight a day; a doe in milk, the top of that. One milking doe can eat about half a ton of hay through a foothills winter.",
    "Drying a doe off lowers what she needs.",
    "Count your hay before the snow, not after."], []),
  'cob': ([
    "About 1 part clay soil to 3-4 parts sharp sand, straw at 15-20%, until a twisted rope of it holds. Screen the soil through 1/2-inch mesh.",
    "Tread it 20-30 minutes a batch. Layers no more than 12 inches high, each drying 1-3 days.",
    "Foundation at least 6 inches above grade; 12-18 is better."],
    ["\"A perfect cob wall on a poor foundation will fail.\""]),
  'drying': ([
    "Get the moisture below 10% and microbes stop. Foothills air is made for it.",
    "A solar dryer (screened frame, dark back, clear cover) reaches 120-140°F.",
    "Apple rings: 1/4 inch thick, a lemon-water dip, 135°F for 6-12 hours. Serviceberries dry like raisins."], []),
  'micro_brine': ([
    "Salt pulls water from the cabbage to make the brine, and holds back the spoilers.",
    "Lactic bacteria turn the sugars into lactic acid. The sour brine is what keeps it.",
    "No air, no mold. Lift out anything moldy, push the rest back under, weight it."], []),
  'micro_milk': ([
    "Goat milk's cream mostly stays suspended: that's why the book reaches for a separator.",
    "Casein clusters join into curd when acid or rennet arrives.",
    "Lactic bacteria eat the milk sugar and slowly turn milk into clabber."], []),
  'forage_berries': ([
    "Serviceberry: white flowers in April, blue-purple berries in June-July, among the first fruit of the year.",
    "Sweet raw; jam, syrup, or dried for the trail.",
    "Bears, birds and deer want them too. Fresh keeps a week; dried, 10 months or more."], []),
  'goats': ([
    "Close every gate behind you.",
    "Woven wire on wooden posts, at least 4 feet; 5 for Nubians. A hot wire at nose height.",
    "A goat must never get wet: three solid walls, a roof, a dry floor."], []),
  'night_digger': ([
    "Small cone-shaped holes overnight: usually a skunk digging for grubs and cutworms.",
    "Cutworms curl into a C and cut transplants off at the soil line. A cardboard collar stops them.",
    "A skunk stamps and raises its tail before it sprays. Back away slowly."], []),
  'hunt': ([
    "Only what you'll use, only a clean shot. A deer gives 50-80 lbs of lean meat.",
    "Bleed it, open it without cutting the gut, skin it soon. Below 40°F as fast as you can."],
    ["\"The skill matters, but the relationship matters more.\""]),
  'herbs': ([
    "Bundles of 5-10 stems, upside down, somewhere warm, airy and dark. 1-3 weeks at this elevation.",
    "Dry when a leaf crumbles at once."],
    ["\"I don't recommend you do as I do.\""]),
  'compost_ratio': ([
    "Roughly two to three parts brown to one part green, by volume.",
    "Browns: straw, dry leaves, wood chips, cardboard. Greens: kitchen scraps, fresh manure, grass clippings, green weeds.",
    "Never compost anything sprayed, or hay and manure from an unknown source."], []),
  'orchard': ([
    "Apples and pears keep longest: 32-35°F, humid, 2-6 months.",
    "Keep apples away from other produce: their ethylene spoils it.",
    "Check monthly. Pick pears firm and let them ripen indoors."], []),
  'wild_fruit': ([
    "Wild plum fruits in August; chokecherry in August and September, astringent raw, good cooked.",
    "Use the fruit only. Never eat the seeds or crack the pits."], []),
  'cattail': ([
    "Dried cattail fluff is the classic tinder, wherever there's standing water. Keep it dry.",
    "The bundle: dry grass twisted into a nest, cattail fluff at the heart.",
    "Shoots, pollen and roots are food; the leaves weave."], []),
  'seed_sequence': ([
    "Seed, bump up, harden off, transplant, in that order. Bump up at two sets of true leaves; lift by a leaf, never the stem.",
    "Harden off over 7-10 days, a little more sun each day."],
    ["\"In Colorado, June 1st is a 'safe' bet.\""]),
  'site': ([
    "Zone 5b, 5,430 feet. Last frost May 10-20, first frost October 5-15: 138-158 days between.",
    "Alkaline clay or rocky loam, pH 7.0-8.0. 16-20 inches of precipitation a year.",
    "Hail in almost any month; chinook winds in spring and fall."], []),
  'tallow': ([
    "Render slowly: 1-inch pieces, 1/4 cup water, 225-250°F until it runs clear. Strain well.",
    "Dip wicks again and again, cooling between dips. 10-20% beeswax firms the candle."], []),
  'raw_manure': ([
    "Most manure goes through the compost first; raw chicken manure burns plants. A 130-160°F pile kills weed seeds.",
    "Rabbit manure can go straight onto the beds.",
    "Know where your manure and hay come from: some herbicides survive the pile."], []),
  'forage_greens': ([
    "Spring greens: dandelion, chickweed, miner's lettuce, wood sorrel, early nettles. Young dandelion is mildest.",
    "Learn one or two plants at a time, through a whole season."],
    ["The first rule: \"Not pretty sure. Not it looks like. Certain.\""]),
  'micro_soil': ([
    "A plant sends up to 40% of the sugar it makes out through its roots, to feed the soil life that feeds it minerals back.",
    "Tilling tears the fungal networks. Feed the soil with compost and mulch."], []),
  'squash_onions': ([
    "Harvest everything before the first killing frost (October 5-15). Cure squash at 80-85°F for 10-14 days: cured, it keeps 4-6 months.",
    "Onions are ready when half the tops flop. Cure in shade 2-3 weeks, until the skins rustle.",
    "Store squash at 50-55°F, onions at 35-50°F, both dry."], []),
  'bears_fruit': ([
    "Ripe fruit and windfalls draw bears. Pick as it ripens; clean up windfalls.",
    "Don't feed deer or elk. Wrap young trunks in hardware cloth before winter."], []),
  'pantry': ([
    "Sacks don't stop mice. Tins and glass with tight lids do.",
    "Below about 10 percent moisture, dry food keeps. Store it airtight.",
    "Dry beans keep for years in jars."], []),
  'cast_iron': ([
    "Dry and lightly oiled, never soaking. Fat baked on again and again makes it slick.",
    "Preheated, it holds heat: a crisp crust from below.",
    "Lard to about 375°F, tallow past 400°F."], []),
  'crows': ([
    "Crows pull up sprouting seed, but they eat huge numbers of grasshoppers, grubs and cutworms.",
    "They remember faces for years, and teach other crows.",
    "Net or cover seed rows until the sprouts are a few inches tall."], []),
  'compost_finished': ([
    "Dark, crumbly, smells like a forest floor, about half the volume you started with, and cool after turning.",
    "Worms showing up means 2-4 weeks out. A month or two resting makes it better."], []),
  'dye': ([
    "Onion skins give yellow-orange to deep rust. A mordant (alum) binds the color.",
    "Simmer the skins 30-60 minutes, strain, add wetted, mordanted wool, simmer 30-60 more, cool in the bath."], []),
}
sk = load('skills.json')
for sid, (lines, quotes) in SK.items():
    if sid in sk:
        sk[sid]['text'] = [ESS] + lines + quotes
        sk[sid]['distilled'] = True

# ---------- 2 & 3. long action texts, and sermon tails (exact substrings) ----------
MILK_OLD = "Juniper eats. A few first squirts go into the dark strip cup: clean milk, no clots. Then close, squeeze, release. The milk rings on the pail, then softens as it froths. (The family stopped stripping later: some say you want that wild bacteria for kraut and cheese.) Bramble next. You strain it through cloth. Warm milk thickens to clabber by tomorrow. For sweet milk, the cold trough in the dairy."
MILK_NEW = "Juniper eats. The first squirts go into the dark strip cup: clean, no clots. Close, squeeze, release. The milk rings on the pail, then froths. Bramble next. You strain it through cloth, for the cold trough in the dairy."
SUBS = [
  (MILK_OLD, MILK_NEW),
  (" Settle her with grain. Strip the first squirts into the cup, then squeeze, don't pull.", ""),
  ("Not straight on the hot plate: it would scald. The stove smokes and won't draw, but the firebox is warm, and the kettle's water at the back is warm enough for this. Fresh from the goat, but it's been cooling in the pail. You set it in the kettle's water at the back of the stove, off the hot plate, and wait. Warm as a body, then a little less. 88 to 90°F.",
   "Not on the hot plate: it would scald. You set the milk in the kettle's warm water at the back of the stove and wait. Warm as a body, then a little less: 88 to 90°F."),
  ("Not straight on the hot plate: it would scald. The stove smokes and won't draw, but the firebox is warm, and the kettle's water at the back is warm enough for this. You set it in the kettle's water at the back of the stove, off the hot plate, and wait. Warm as a body, then a little less. 88 to 90°F.",
   "Not on the hot plate: it would scald. You set the milk in the kettle's warm water at the back of the stove and wait. Warm as a body, then a little less: 88 to 90°F."),
  ("The stove smokes and won't draw, but the firebox is warm, and the kettle's water at the back is warm enough for this. Fresh from the goat, but it's been cooling in the pail. You set it in the kettle's water at the back of the stove, off the hot plate, and wait. Warm as a body, then a little less. 88 to 90°F.",
   "The stove smokes and won't draw, but the kettle's water at the back is warm enough. You set the milk in it and wait. Warm as a body, then a little less: 88 to 90°F."),
  ("Full dark, the lamp out. You crank, and turn the dial slowly, slowly. The hiss thins. A man laughing. A girl counting, in a whisper, to ten. A woman humming in a kitchen, maybe this kitchen. Then a voice reading aloud, slow and careful, and it's yours: \"...we planted the oldest bean where the footprints stop...\" From a journal you haven't written yet. The static closes over it like water. Between stations, only noise. Turn the knob, and everything starts to get clear.",
   "Full dark, the lamp out. You crank, and turn the dial slowly. The hiss thins. A man laughing. A girl counting to ten in a whisper. Then a voice reading aloud, slow and careful, and it's yours: \"...we planted the oldest bean where the footprints stop...\" From a journal you haven't written yet. The static closes over it like water."),
  ("You sit with your back to the tall stone all night. The cold comes, and the stars wheel over, and you don't sleep. At dawn the sun lifts exactly behind the pale stone on the ridge and pours through the notch, and a line of light runs across the ring, across the field, to the kitchen door. For a moment every ring there ever was is this ring, and everyone who ever sat up waiting is sitting here.",
   "You sit with your back to the tall stone all night. At dawn the sun lifts exactly behind the pale stone on the ridge and pours through the notch, and a line of light runs across the ring and the field to the kitchen door. Everyone who ever sat up waiting is sitting here."),
  ("You pack apple scraps and windfalls into the crock, cover them with water sweetened a little, a tablespoon of honey to the cup, add a splash of the old vinegar with its mother, and tie a cloth over the top. Four to six weeks, stirring now and then. Wild yeast will turn the sugar to alcohol, then the vinegar bacteria will turn that to vinegar.",
   "Apple scraps and windfalls into the crock, water to cover, sweetened a little (a tablespoon of honey to the cup), a splash of the old vinegar with its mother, a cloth tied over the top. Stir now and then. Four to six weeks."),
  ("<span class=\"found\">✦</span> The barn fills with color while the milk foams. Things you somehow missed appear: a loft ladder, a bell on the beam, pigs behind the back gate. The land will show you more as you learn it. When the pail is full, you turn the does out to pasture. They trot off, complaining the whole way.",
   "<span class=\"found\">✦</span> The barn fills with color while the milk foams. Things you missed appear: a loft ladder, a bell on the beam, pigs behind the back gate. When the pail is full you turn the does out to pasture. They trot off, complaining the whole way."),
  # sermon tails: what the scene already showed, said again as a lesson
  (" Somewhere in the middle of it you stop being the one who is sitting, and there's just the sitting, and the sun moving over all of it.", " The sun moves over all of it."),
  (" The one who stands is not the one who sat.", ""),
  (" Each part, it seems, holds the whole of everything.", " Inside those, smaller still."),
  ("Inside the hum, smaller hums. Inside those, smaller. Inside those, smaller still.", "Inside the hum, smaller hums. Inside those, smaller still."),
  (" Every farm along it is you, drinking.", ""),
  ("up to forty percent of what it makes it makes from sunlight", "up to forty percent of what it makes from sunlight"),
]
KEYS = ('text', 'desc', 'line', 'doneText', 'fadeText', 'prompt')
counts = {}
def sub_all(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str) and k in KEYS:
                o[k] = sub_str(v)
            elif isinstance(v, list) and k == 'text' and all(isinstance(x, str) for x in v):
                o[k] = [sub_str(x) for x in v]
            else: sub_all(v)
    elif isinstance(o, list):
        for v in o: sub_all(v)
def sub_str(s):
    for a, b in SUBS:
        if a in s: s = s.replace(a, b); counts[a[:40]] = counts.get(a[:40], 0) + 1
    return s

# ---------- 4. visions: three a year outside the Fold; no breathing pause ----------
CUT_VISIONS = {'vision_asking', 'vision_kingdom', 'vision_hail', 'vision_coyote'}
def no_pause(o):
    if isinstance(o, dict):
        for k, v in list(o.items()):
            if isinstance(v, list): o[k] = [x for x in v if not (isinstance(x, dict) and set(x.keys()) == {'pause'})]
            no_pause(o[k])
    elif isinstance(o, list):
        for v in o: no_pause(v)

# ---------- 5. opinion questions: two left ----------
KEEP_ASK = {'vo_clipping', 'vo_delia2', 'y2_delia'}
UNASK = {'vo_delia': None, 'vo_sky': None, 'vo_county': None, 'vo_hal': 'echo_hal', 'vo_wren': 'echo_wren', 'vo_martin': None, 'vo_walt': 'echo_walt'}

cfg = load('config.json')
cfg['events'] = [e for e in cfg['events'] if e.get('id') not in CUT_VISIONS]
for e in cfg['events']:
    if e.get('id') in UNASK:
        echo = UNASK[e['id']]
        e['do'] = [d for d in e.get('do', []) if not (isinstance(d, dict) and ('choice' in d or d == {"unset": echo}))] + ([{"unset": echo}] if echo else [])
# ---------- 6. glimmers: small, concrete, rare ----------
cfg['glimmers'] = {
  "1": ["You catch yourself humming something you don't know."],
  "2": ["The goat breathes out as you breathe in."],
  "3": ["Where does the fork end and the arm begin? You check. Twice."],
  "4": ["The thought 'I did that' arrives late, like a guest who missed dinner."],
  "5": [],
}
cfg['glimmerEvery'] = 6
no_pause(cfg); sub_all(cfg); save('config.json', cfg)
for f in sorted(glob.glob(os.path.join(C, 'rooms', '*.json'))):
    r = json.load(open(f)); no_pause(r); sub_all(r)
    with open(f, 'w') as fh: json.dump(r, fh, indent=2, ensure_ascii=False); fh.write('\n')
for p in ('items.json', 'deaths.json'):
    if os.path.exists(os.path.join(C, p)):
        d = load(p); sub_all(d); save(p, d)
sub_all(sk); save('skills.json', sk)
print(f'distill: {len(SK)} teaching pages to essentials; {sum(counts.values())} text cuts; {len(CUT_VISIONS)} visions cut; {len(UNASK)} opinion questions removed')
