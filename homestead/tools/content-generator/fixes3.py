"""Round 5 fixes: skill mechanics. What you do is what happens.

1. No scripted first mistakes. The hand drill, the milking stand and the compost bay
   used to make your first try fail on its own (fixes2's naive tries, now removed) and
   then ask a one-option question. Now the first try is yours: carry the right things and
   do it, and it works the book's way. The Act IV milking ceremony stays a real choice.
   Wrong tries come only from real wrong choices: greens alone on the pile, browns alone,
   tomatoes straight into full sun, a pail held out to a goat in the pen.
   Compost: one layer teaches, then you build it up to 3 by 3 by 3 over a few days.
2. Obvious pairings: pail on the goats, pots and seedlings on each other or the bench,
   hail cloth over the hardening table, the fork on the finished heap, buckets at every
   water with a clear "it's full, tip it out", water from the river, the kettle for the
   pump, the egg crock's clean water, the fridge's vinegar, `make` on the starter you
   carry, the oldest beans at the footprints, the carved door's water hollow, more food
   for the crows, plums, chokecherries and trout you can carry.
   Things a room names exist from the start: rain barrel, manure barrow, finished heap,
   kettle, barn bell; the cellar lantern says what lights it.
3. Cheese That Won't Set: fresh milk or chilled, kettle or stove, it warms to the book's
   88 to 90°F in the kettle's water. Nettle rennet sets a soft curd (the book: "not as
   firm as animal rennet but functional for soft cheeses"), so it makes a soft cheese and
   is used up. The press no longer says "no rennet" against the puzzle's own line.
4. Book accuracy: ash is not soap, the stanchion lets one person milk alone, starter is
   fed flour and water, a stove that won't draw doesn't simmer anything, green wood hisses
   and smokes (no creosote claim: the books don't make it), wild greens only when you can
   name them for certain, swifts are gone by Early Fall.
5. Seasonal fades: before the work that turns the season, a warning if an open puzzle
   won't outlast it. The old trout doesn't put a line in your hand after the line fades.
Food at 0 by winter (round-5 item 6) is not done here: the stores check already speaks to
it, and a new penalty risks the route.
Safe to re-run. Runs after fixes2, before deepen.
"""
import copy, json, os
from chainlib import Kit, R, F, NF, ALL, ANY, PZ, sset, unset, take, give, swap, skill, clock, meter, mark, focus, C

K = Kit('fixes3')
TAG = K.tag
ALWAYS = {"act": 1}   # true from the first day: a hotspot with a condition shows at once
SMOKE = ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'))
NO_DRAW = "Not on a stove that won't draw. All smoke, no heat. The stove first."


def acts(rid, hid, verb):
    v = K.hs(rid, hid)['actions'].get(verb, [])
    return v if isinstance(v, list) else [v]

def strip_with(rules, w):
    """Copy the rules that answer item w, as plain rules a {"rules": ...} effect can fire."""
    out = []
    for r in rules:
        if isinstance(r, dict) and r.get('with') == w:
            r = {k: v for k, v in copy.deepcopy(r).items() if k not in ('with', 'tag')}
            out.append(r)
    return out

def plain(rules):
    return [{k: v for k, v in copy.deepcopy(r).items() if k != 'tag'} for r in rules if isinstance(r, dict) and not r.get('with')]

def insert_at(rid, hid, verb, idx, *rules):
    h = K.hs(rid, hid); a = h['actions']
    cur = a.get(verb, [])
    if isinstance(cur, str): cur = [{"text": cur}]
    elif isinstance(cur, dict): cur = [cur]
    a[verb] = cur[:idx] + [dict(r, tag=TAG) for r in rules] + cur[idx:]

# =====================================================================
# 1. first tries are yours: preempt the one-option hands menus
# =====================================================================
def hands_choice(rule):
    for d in rule.get('do', []) if isinstance(rule, dict) else []:
        c = d.get('choice') if isinstance(d, dict) else None
        if isinstance(c, dict) and c.get('hands') in ('handdrill', 'milking', 'compost'): return c
    return None

PROMPT_TEXT = {
    'handdrill': "The hearth board under your foot, the spindle's tip in a socket by the notch. You spin it between flat palms, pressing down hard, hands working down the shaft, then quick back to the top.",
    'milking': "Juniper hops up onto the stand for her grain, and the stanchion closes gently around her neck. Settle her with grain. Strip the first squirts into the cup, then squeeze, don't pull.",
}
done = []
for rid in ('fire', 'barn'):
    for h in K.room(rid)['hotspots']:
        for verb, rules in list(h.get('actions', {}).items()):
            if not isinstance(rules, list): continue
            out = []
            for rule in rules:
                ch = hands_choice(rule)
                if ch and ch['hands'] in PROMPT_TEXT:
                    kind = ch['hands']
                    good = ch['options'][ch.get('good', 0)]
                    rest = [d for d in rule.get('do', []) if not (isinstance(d, dict) and 'choice' in d)]
                    n = {"tag": TAG}
                    if rule.get('with'): n['with'] = rule['with']
                    cond = rule.get('if')
                    if any(o.get('if') for o in ch['options']):   # the Act IV ceremony stays a real choice
                        cond = ALL(cond, {"not": {"act": 4}}) if cond else {"not": {"act": 4}}
                    if cond: n['if'] = cond
                    n['text'] = ((rule.get('text') or '') + ' ' + PROMPT_TEXT[kind]).strip()
                    n['do'] = rest + [{"rules": copy.deepcopy(good['then'])}, {"hands": kind}]
                    out.append(n); done.append(f"{rid}.{h['id']}.{verb}")
                out.append(rule)
            h['actions'][verb] = out
assert len(done) == 5, done

# the stand holds her so one person can milk alone (the book: "on the milk stand with grain")
K.rules('barn', 'stanchion', 'look', R("A raised stand with a stanchion that closes gently around a goat's neck while she eats her grain. It holds her steady, so one person can milk alone."))

# compost: one layer teaches, then the pile is built up over a few days
BROWN = {"hasAny": ["leaves", "straw"]}; GREEN = {"hasAny": ["scraps", "manure_bucket"]}
SMALL = {"count": ["layers", "<", 3]}
BUILD = ("A thick layer of leaves and straw, a thinner one of scraps and manure: two to three parts browns to one part greens, by volume. "
         "Over the next few days you build it up the same way, layer on layer, to about 3 by 3 by 3 feet, big enough to hold its heat. "
         "Move it to the hot bay: a pitchfork and two pairs of hands.")
BUILD_DO = [{"reset": "layers"}, {"inc": "layers"}, {"inc": "layers"}, {"inc": "layers"}, take(['leaves', 'straw', 'scraps']),
            {"swapIf": ["manure_bucket", "bucket"]}, clock(1), skill('compost_ratio'), {"hands": "compost"}]
ONLY_GREEN = ("You fork in scraps and manure on their own. It packs down wet and heavy and already smells sharp. You fork it back apart. "
              "Greens feed the heat; browns hold the air. The book says roughly two to three parts brown to one part green, by volume: leaves or straw with it.")
ONLY_BROWN = "Leaves and straw on their own make a dry, fluffy heap that would sit there all summer. Greens feed the heat: scraps, fresh manure."
K.rules('compost', 'buildbay', 'make', R(BUILD, *BUILD_DO, i=ALL(BROWN, GREEN, SMALL)))
for w in ('leaves', 'straw', 'scraps', 'manure_bucket'):
    K.rules('compost', 'buildbay', 'use',
            R("Big enough. Move it to the hot bay.", i={"count": ["layers", ">=", 3]}, w=w),
            R(BUILD, *BUILD_DO, i=ALL(BROWN, GREEN, SMALL), w=w),
            R(ONLY_GREEN if w in ('scraps', 'manure_bucket') else ONLY_BROWN, w=w))
# the hot bay, turned once already when it was moved: say so plainly
insert_at('compost', 'hotbay', 'use', next(i for i, r in enumerate(acts('compost', 'hotbay', 'use')) if r.get('with') == 'pitchfork' and r.get('if') == {"notElapsed": ["lastTurn", 2.5]}),
          R("{Friend} leans on the fork. \"We just built it. Let it heat first. Then turn it every 5 to 7 days while it's hot.\"",
            i=ALL({"notElapsed": ["lastTurn", 2.5]}, {"count": ["turns", "<", 1]}), w='pitchfork'))

# =====================================================================
# 2. obvious pairings
# =====================================================================
# --- milking: the pail at the stand, the pail held out to the goats
stand = plain(acts('barn', 'stanchion', 'make'))
K.rules('barn', 'stanchion', 'use', R(None, {"rules": stand}, w='pail'))
K.rules('barn', 'goats', 'use',
        R("Juniper sidesteps the pail and Bramble swings her hind end away. In the pen they're goats. Up on the stand with grain in front of them, they stand still to be milked.",
          {"rules": stand}, i={"has": "pail"}, w='pail'), last=True)

# --- potting up: anything sensible at the bench, pots and seedlings on each other
bench = plain(acts('garden', 'bench', 'make'))
for w in ('seedlings', 'pots', 'compost_bucket'):
    K.rules('garden', 'bench', 'use', R(None, {"rules": bench}, w=w))
# combos are tried newest first: the plain pointer goes in before the one that works in the garden
K.combo('seedlings', 'pots', "Pot them up at the potting bench, in the garden, with finished compost.", [])
K.combo('seedlings', 'pots', "", [{"rules": bench}], cond={"room": "garden"})
K.combo('seedlings', 'compost_bucket', "", [{"rules": bench}], cond={"room": "garden"})
K.combo('pots', 'compost_bucket', "Pots and compost. Now the seedlings, at the potting bench.", [])

# --- hardening off: shade first (the hail cloth is shade too)
K.rules('garden', 'table', 'use',
        R("It's shaded already.", i=F('cc_shade'), w='hailcloth'),
        R("You stretch the hail cloth over its hoops above the table. Dappled shade, for the first days out.", sset('cc_shade'), w='hailcloth'))

# --- the finished heap: the fork digs, the bucket carries
fin = acts('compost', 'finished', 'use')
K.rules('compost', 'finished', 'use',
        R("You dig into the low heap with the fork. Near the base, an oilcloth bundle: a brass key tagged CELLAR, and a folded page in Yoshua's quick, slanting hand. Bring the bucket for the compost itself.",
          skill(['compost_finished', 'page_compost']), sset('cellarKey'), give('cellar_key'), clock(0.5), i=ALL(NF('cellarKey'), {"notHas": "bucket"}), w='pitchfork'),
        R(None, {"rules": strip_with(fin, 'bucket')}, i={"has": "bucket"}, w='pitchfork'),
        R("Dark, crumbly, ready. The fork turns it fine; the bucket carries it.", w='pitchfork'))

# --- water: a full bucket says so, the milk pail stays for milk, the river fills a bucket
FULL = [('compost_bucket', 'compost'), ('manure_bucket', 'manure'), ('pig_manure', 'pig bedding'), ('clay_soil', 'clay')]
for rid, hid in (('land', 'pond'), ('garden', 'barrel'), ('kitchen', 'sink'), ('hills', 'spring'), ('river', 'water')):
    K.rules(rid, hid, 'use', *[R(f"Your bucket's full of {what}. Tip it out first (Open it).", w=w) for w, what in FULL],
            R("The pail's for milk, nothing else. The rusty bucket carries water.", w='pail'))
K.rules('river', 'water', 'use',
        R("A heavy bucket of river water, for the garden and the goats. To drink it: filter it first, then a rolling boil.", swap('bucket', 'water_bucket'), w='bucket'),
        R("Your bucket's already full.", w='water_bucket'))

# --- the kettle: on the stove from the start, and it has water in it for the pump
k = K.room('kitchen')
if 'kettle' not in k['early']: k['early'].append('kettle')
K.hs('kitchen', 'kettle')['if'] = ALWAYS
K.rules('kitchen', 'kettle', 'take',
        R("You carry the kettle to the sink, pour a little down the top of the pitcher pump and work the handle. Gurgle, cough, then a cold, steady gush. The kettle goes back on the stove.",
          sset('pumpPrimed'), skill('pump'), i=ALL(NF('pumpPrimed'), F('pump_fixed'))),
        R("You carry the kettle to the sink and pour a little down the top of the pitcher pump. Gurgle, cough, a gasp of water... and it sinks away with a sigh. Something down there isn't holding. The kettle goes back on the stove.",
          sset('pump_coughed'), focus('pump'), i=NF('pumpPrimed')),
        R("It lives on the stove. Use it there."))
K.rules('kitchen', 'sink', 'use', R("Air. It needs priming: a little water down the top. There's water in the kettle on the stove.", i=NF('pumpPrimed')))

# --- the egg crock and the drinking crocks: where clean water comes from
K.rules('cellar', 'eggcrock', 'use',
        R("Water for something meant to keep a year wants to be clean: spring water, from the spring box up in the hills.", i=NF('st_eggs'), w='water_bucket'),
        R("Dry lime in a dry crock: plaster, not water glass. Clean water first: spring water, or a ladle from the drinking crocks once they're full.",
          i=ALL(NF('st_eggs'), NF('eggs_water'), NF('st_water1')), w='lime'))
K.rules('cellar', 'watercrocks', 'use', R("Pond, river or barrel water isn't for drinking. Fill these from the spring box up in the hills, once it's cleaned.", w='water_bucket'))

# --- the fridge: vinegar and water (the book wipes with vinegar)
CLEAN_FIRST = "Clean it first: vinegar and water on every shelf. There's vinegar in the pantry."
K.rules('icebox', 'interior', 'make', R(CLEAN_FIRST, i=NF('iceClean')))
K.rules('icebox', 'interior', 'use',
        R("Plain water just moves the smell around. Vinegar in it would cut it. There's vinegar in the pantry.", i=NF('iceClean'), w='water_bucket'),
        R("Plain water just moves the smell around. Vinegar in it would cut it. There's vinegar in the pantry.", i=NF('iceClean'), w='spring_water'),
        R("Gritty and gray, and the smell stays. Vinegar and water cuts it. There's vinegar in the pantry.", i=NF('iceClean'), w='ash'),
        R(CLEAN_FIRST, i=NF('iceClean'), w='straw'))

# --- the starter: fed flour and water; `make` on the starter you carry
K.rules('kitchen', 'starter', 'use',
        R("You pour off half, then stir in fresh flour and a splash of water from the jug, about equal parts, to a thick pancake batter. Within 4 to 8 hours it's bubbling and doubled.",
          sset('starterFed'), mark('fedAt'), skill('sourdough'), i=NF('starterFed'), w='flour'))
table = plain(acts('kitchen', 'table', 'make'))
K.items['recipes'] = [r for r in K.items.get('recipes', []) if r.get('tag') != TAG]
K.items['recipes'].append({"tag": TAG, "name": "Bread Dough", "needs": ["starter"], "if": {"room": "kitchen"},
                           "notYet": "Bread gets made at the long table in the kitchen.", "do": [{"rules": table}]})

# --- the oldest beans, at the footprints themselves
spot = acts('land', 'bean_spot', 'use')
K.rules('land', 'prints', 'use', R(None, {"rules": strip_with(spot, 'bean_few')}, i=F('bean_have'), w='bean_few'),
        R("Not with that. The prints only stop.", w='*'))
K.hs('land', 'bean_spot')['if'] = ANY(ALL(PZ('bean'), F('bean_have')), F('bean_planted'))

# --- the carved door: what the water shaped, or the water itself
WATER_FIT = "You pour a little along the carved line. It runs the channel, gathers in the wavy hollow and doesn't spill. Click."
K.rules('kitchen', 'carveddoor', 'use',
        R("It's full already.", i=F('tokStone'), w='crow_bead'),
        R("The blue bead, the blue of the sky right after rain, settles into the wavy hollow. Click.", take('crow_bead'), sset('tokStone'), i=NF('tokStone'), w='crow_bead'),
        R(WATER_FIT, swap('water_bucket', 'bucket'), sset('tokStone'), i=NF('tokStone'), w='water_bucket'),
        R(WATER_FIT, swap('spring_water', 'bucket'), sset('tokStone'), i=NF('tokStone'), w='spring_water'),
        R("An empty bucket. The hollow is shaped like water.", i=NF('tokStone'), w='bucket'))

# --- plums, chokecherries and trout you can carry, eat, and leave for the crows
K.item('plums', {"name": "Wild Plums", "look": "Small red-orange wild plums: tart, seedy, worth it.", "glyph": {"shape": "tomato", "color": "#d8603a"},
                 "actions": {"eat": [{"text": "Tart skin, sweet inside. You spit the stone.", "do": [take('plums'), meter(food=1)]}]}})
K.item('chokecherries', {"name": "Chokecherries", "look": "Dark red-purple chokecherries. Fruit only: never eat the seeds or crack the pits.", "glyph": {"shape": "onion", "color": "#5a1a2a"},
                         "actions": {"eat": [{"text": "You eat a few, spitting every pit. Your mouth puckers. Cooked into syrup they'd go further.", "do": [take('chokecherries'), meter(food=1)]}]}})
K.item('trout', {"name": "Brown Trout", "look": "A foot-long brown trout, gold-bellied, wrapped in wet grass.", "glyph": {"shape": "paper", "color": "#a08040", "color2": "#6a5020"},
                 "actions": {"eat": [{"text": "Not raw. But at the fire it's supper.", "do": []}]}})
K.rules('river', 'plum', 'take', R("You and {friend} fill your shirts. Jam, drying, fermenting.", sset('plumsPicked'), give('plums'), skill('wild_fruit'),
                                   i=ALL({"phase": "Late Summer"}, NF('plumsPicked'))))
K.rules('river', 'chokecherry', 'take', R("Clusters into the pail. Syrup, jelly, wine: cooking takes most of the pucker. Fruit only. Never eat the seeds or crack the pits.",
                                          sset('chokesPicked'), give('chokecherries'), skill('wild_fruit'), i=ALL({"phase": "Late Summer"}, NF('chokesPicked'))))
K.rules('river', 'pool', 'take',
        R("A grasshopper drifted along the cut bank. A brown trout, a foot long, gold-bellied. You thank it.", {"inc": "fish"}, give('trout'), clock(0.5),
          i=ALL(NF('poolQuiet'), {"phase": "Early Summer"}, {"count": ["fish", ">=", 1]}, {"count": ["fish", "<", 3]})))
for f in ('trout',):
    for rid, hid in (('fire', 'ring'), ('kitchen', 'stove')):
        K.rules(rid, hid, 'use', R("Cleaned at the river, then over the heat, skin crackling. Supper, and some to spare.", take(f), meter(food=1, spirit=1),
                                   i=F('fireMade') if rid == 'fire' else ALL(F('stoveLit'), {"not": SMOKE}), w=f))
GIFT_FIRST = "Their gift is still on the stone. Take it first. That's how they know you got it."
LEFT = "Something's already there for them. Walk away. Let them come."
for f in ('plums', 'chokecherries', 'trout'):
    K.rules('land', 'crow_stone', 'use',
            R(GIFT_FIRST, i=F('crow_gift'), w=f), R(LEFT, i=F('crow_left'), w=f),
            R("You leave it on the flat stone and walk away without looking back. Behind you, a click of a beak.", take(f), sset('crow_left'), mark('crow_at'), focus('crows'),
              i=ALL(NF('crow_left'), NF('crow_done')), w=f))

# --- things a room names exist from the start
for rid, hid in (('garden', 'barrel'), ('compost', 'barrow'), ('compost', 'finished'), ('barn', 'bell')):
    r = K.room(rid)
    if hid not in r.get('early', []): r.setdefault('early', []).append(hid)
    K.hs(rid, hid)['if'] = ALWAYS
K.rules('barn', 'bell', 'look', R("A small brass bell on the beam by the door."))
K.rules('cellar', 'lantern', 'look', R("An empty tin lantern on its hook. The back of the cellar is black past it. It wants a light: a candle, or live coals carried in a pot from a fire.", i=NF('lanternLit')))
K.rules('cellar', 'lantern', 'use', R("It wants something that burns: a candle, or live coals from a fire.", i=NF('lanternLit'), w='*'), last=True)
for verb in ('take', 'open'):
    K.rules('cellar', 'lantern', verb, R("It stays on its hook, where it lights the most. Bring the light to it.", i=NF('lanternLit')))

# =====================================================================
# 3. cheese that will set
# =====================================================================
WARM = "You set it in the kettle's water at the back of the stove, off the hot plate, and wait. Warm as a body, then a little less. 88 to 90°F. You lift it out."
WARM_T = "You set it in the kettle's water at the back of the stove, off the hot plate, and wait, the scrubbed compost thermometer in the milk. 88, then 90. You lift it out."
FRESH = "Fresh from the goat, but it's been cooling in the pail. "
# a stove that won't draw still has a warm firebox: enough for a water bath, not for cooking
SMOKY = "The stove smokes and won't draw, but the firebox is warm, and the kettle's water at the back is warm enough for this. "
def warm_rules(w, lead=''):
    swap_do = [swap('cold_milk', 'cheese_milk')] if w == 'cold_milk' else [swap('milk', 'pail'), give('cheese_milk'), unset('dirtyMilk')]
    return [R("The stove's cold. Nothing to warm it with.", i=NF('stoveLit'), w=w),
            R(SMOKY + lead + WARM, *swap_do, sset('cheese_warmed'), focus('cheese'), i=SMOKE, w=w),
            R(lead + WARM_T, *swap_do, sset('cheese_warmed'), focus('cheese'), i={"has": "thermometer"}, w=w),
            R(lead + WARM, *swap_do, sset('cheese_warmed'), focus('cheese'), w=w)]
SPOILED = R("It sat warm too long and soured in the pail. Clabber now, not cheese milk. The cold trough in the dairy, next time, straight after milking.",
            swap('milk', 'pail'), give('clabber'), i={"elapsed": ["milkedAt", 2]}, w='milk')
K.rules('kitchen', 'kettle', 'use', SPOILED, *warm_rules('milk', FRESH), *warm_rules('cold_milk'))
K.rules('kitchen', 'stove', 'use', SPOILED, *[dict(r, text=("Not straight on the hot plate: it would scald. " + r['text']) if r.get('text', '').startswith(('You set', FRESH, SMOKY)) else r.get('text'))
                                             for r in warm_rules('milk', FRESH) + warm_rules('cold_milk')],
        R("The stove smokes and won't draw, but the firebox is warm enough for a slow simmer at the back. " + "Nettles simmered in a little water until they wilt, then strained: nettle rennet. About 2 tablespoons per gallon of milk sets a soft curd, softer than animal rennet.",
          swap('nettles', 'nettle_rennet'), skill('rennet'), i=SMOKE, w='nettles'))
kettle_make = [{k: v for k, v in r.items() if k != 'with'} | {"if": ALL({"has": w}, r['if']) if r.get('if') else {"has": w}}
               for w in ('milk', 'cold_milk') for r in [SPOILED] * (w == 'milk') + warm_rules(w, FRESH if w == 'milk' else '')]
K.rules('kitchen', 'kettle', 'make', *kettle_make)
for w in ('milk', 'cold_milk'):
    K.items['recipes'].append({"tag": TAG, "name": "Warmed Milk", "needs": [w], "if": {"room": "kitchen"},
                               "notYet": "Milk for cheese warms in the kettle's water, at the back of the kitchen stove.",
                               "do": [{"rules": [{k: v for k, v in r.items() if k != 'with'} for r in ([SPOILED] if w == 'milk' else []) + warm_rules(w, FRESH if w == 'milk' else '')]}]})

# nettle rennet: a soft curd, a soft cheese; it's used up
K.item('soft_cheese', {"name": "Soft Nettle Cheese", "look": "A soft fresh cheese, set with nettle rennet and drained in cloth. Eat it soon.",
                       "glyph": {"shape": "pots", "color": "#f4ecd0"}, "actions": {"eat": [{"text": "Soft, mild, a little green. Good on bread.", "do": [take('soft_cheese'), meter(food=1, spirit=1)]}]}})
SOFT = ("Into the warm milk, a little clabber and the nettle rennet, about 2 tablespoons per gallon. You wait, longer than the books say animal rennet takes. "
        "It sets soft, not firm, but it sets. Too soft for the press: you ladle the curd into cloth, hang it to drain, and salt it. A soft fresh cheese.")
K.rules('dairy', 'press', 'make',
        R(SOFT, take('cheese_milk'), take('nettle_rennet'), give('soft_cheese'), sset(['cheese_made', 'cheese_warmed']), clock(1), skill(['cheese', 'rennet']), skill('raw_milk'), meter(spirit=1),
          {"ripple": {"text": "Your first cheese, soft, set with nettles.", "thread": "cheese"}},
          i=ALL({"has": "cheese_milk"}, {"has": "nettle_rennet"}, {"notHas": "rennet"})),
        R("Milk. The rennet from the last try went into milk that never set, so you need more: a kid's fourth stomach, or nettles simmered and strained. And warm the milk first, in the kettle's water at the back of the stove.",
          i=ALL({"has": "cold_milk"}, {"not": {"hasAny": ["rennet", "nettle_rennet", "cheese_milk"]}})))
K.rules('dairy', 'press', 'use',
        R(None, {"rules": plain(acts('dairy', 'press', 'make'))}, w='cheese_milk'),
        R(None, {"rules": plain(acts('dairy', 'press', 'make'))}, w='nettle_rennet'),
        R(None, {"rules": plain(acts('dairy', 'press', 'make'))}, w='rennet'))
for f in ('soft_cheese',):
    K.rules('land', 'crow_stone', 'use',
            R(GIFT_FIRST, i=F('crow_gift'), w=f), R(LEFT, i=F('crow_left'), w=f),
            R("You leave it on the flat stone and walk away without looking back. Behind you, a click of a beak.", take(f), sset('crow_left'), mark('crow_at'), focus('crows'),
              i=ALL(NF('crow_left'), NF('crow_done')), w=f))

# =====================================================================
# 4. accuracy
# =====================================================================
K.rules('garden', 'aphids', 'use',
        R("You dust the leaves with ash. The aphids don't mind; now the kale is gray too. Tomorrow, more. This wants a different kind of attention.", w='ash'),
        R("You knock some off. Tomorrow, more. You're busy, not better.", meter(spirit=-1), w='*'))
K.rules('hills', 'greens', 'take',
        R("Only the ones you can name for certain, matched leaf for leaf to Yoshua's pressed pages: wild plants have look-alikes. The tender tops, a few from each plant. Plenty left.",
          give('greens'), skill('forage_greens'), i=ALL({"before": "High Summer"}, {"notHas": "greens"})))
K.rules('hills', 'greens', 'eat',
        R("You pick a few leaves you can name for certain, matched to Yoshua's pressed pages, and eat them standing up. Bitter and bright.", meter(spirit=1), i={"before": "High Summer"}))
deaths_p = os.path.join(C, 'deaths.json'); deaths = json.load(open(deaths_p))
dw = deaths.get('wet_wood') or deaths.get('deaths', {}).get('wet_wood')
dw['lesson'] = "Green wood spends its heat boiling off its own water. It hisses, smokes and barely warms. Burn dry, seasoned wood."
with open(deaths_p, 'w') as f: json.dump(deaths, f, indent=2, ensure_ascii=False); f.write('\n')
K.rules('kitchen', 'stove', 'use', R("It hisses. Steam whistles out of the ends, sap bubbles, and the kitchen fills with smoke. Green wood spends its heat boiling off its own water.",
                                     take('wet_wood'), {"die": "wet_wood"}, i=ALL({"not": {"pz": "woodpile"}}, F('stoveLit')), w='wet_wood'))

# swifts: in the chimney in summer, gone south by Early Fall
ev = next(e for e in K.cfg['events'] if e['id'] == 'smoke_back')
ev['if'] = ALL(*[c for c in (ev['if'].get('all') or [ev['if']]) if c != {"before": "Early Fall"}], {"before": "Early Fall"})
K.event({"id": "smoke_south", "room": "kitchen", "if": ALL(F('smoke_back'), NF('smoke_fixed'), {"phase": "Early Fall"}),
         "text": "The chimney's gone quiet. The swifts have flown south for the winter. One twist of lit straw by the flue and the stove draws like a held breath let go.",
         "do": [sset('smoke_fixed'), meter(warmth=1)]})

# =====================================================================
# 5. seasonal fades: say so before the work that turns the season
# =====================================================================
titles = {p['id']: p['title'] for p in K.cfg['puzzles']}
def fades_at(phase):
    return [p['id'] for p in K.cfg['puzzles'] if p.get('fades') and json.dumps(p['fades']).find('"phase": "%s"' % phase) >= 0]
def warn(rid, hid, verb, phase, flag, lead, cond):
    rules = []
    for pid in fades_at(phase):
        rules.append(R(f"{lead} {titles[pid]} won't wait past it. Do it again when you're ready.", sset(flag), i=ALL(cond, PZ(pid), NF(flag))))
    K.rules(rid, hid, verb, *rules)
TOMATO = ALL(F('tomatoesPlanted'), {"phase": "Late Summer"}, NF('tomatoesPicked'))
warn('garden', 'beds', 'take', 'Early Fall', 'fadeWarn_tomatoes', "The tomatoes are ready. Picking them turns the season, and", TOMATO)
TRACKS = ALL(F('hailDone'), NF('tracksRead'))
for verb in ('look', 'stay'):
    warn('river', 'tracks', verb, 'Late Summer', 'fadeWarn_tracks',
         "If you crouch here and wait for whatever comes, the day goes, and the season with it.", TRACKS)
# the old trout comes only while the line is still a thing in your hand
old = next(e for e in K.cfg['events'] if e['id'] == 'oldOne')
old['if'] = ALL(*[c for c in old['if']['all'] if c != {"before": "Early Fall"}], {"before": "Early Fall"})
old['text'] = old['text'].replace(" Your line is in your hand.", "")

K.save()
print('fixes3: preempted', ', '.join(done))
