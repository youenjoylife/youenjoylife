"""Playtest fixes: paths that show on time, items that behave, and words that agree.

- A path the Thread points to is known the moment its note appears; the dairy is
  known from the first milking.
- Full buckets can be tipped out anywhere (Open); the rain barrel takes back water;
  the starter crock takes flour wherever you carry it; straw goes into a too-green pile.
- The starter is older than Amiya, everywhere. How to play starts at the gate.
- The starter tells you to wait, not that it's flat, right after you feed it.
- Fallback lines that read badly with some names are rewritten.
Safe to re-run. Run after thread.py.
"""
import json, os, re
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def path(rid): return 'rooms/' + ('compost-yard' if rid == 'compost' else rid) + '.json'
def room(rid): return load(path(rid))
def put(r): save(path(r['id']), r)
TAG = 'fixes'
def acts(h, verb):
    a = h['actions'].get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    return [x for x in a if not (isinstance(x, dict) and x.get('tag') == TAG)]
def prepend(h, verb, rules):
    h['actions'][verb] = [dict(r, tag=TAG) for r in rules] + acts(h, verb)
def hs(r, hid): return next(h for h in r['hotspots'] if h['id'] == hid)

# ---------------------------------------------------------------- paths show on time
l = room('land')
for e in l['exits']:
    sh = json.dumps(e.get('show') or {})
    m = re.search(r'"flag": "(th\d)"', sh)
    if m and e.get('hidden'):
        e['hidden']['if'] = {"flag": m.group(1)}
put(l)
b = room('barn')
for e in b['exits']:
    if e['to'] == 'dairy' and e.get('hidden'): e['hidden']['if'] = {"marked": "milkedAt"}
put(b)

# ---------------------------------------------------------------- items that behave
it = load('items.json')
FULL = {'water_bucket': "You tip the water out onto the thirstiest plant you can see.",
        'spring_water': "You pour the spring water out. It runs downhill, the way it wanted to.",
        'manure_bucket': "You tip the manure out at the edge of the yard. The pile can have it later.",
        'compost_bucket': "You scatter the compost along a bed. Nothing is wasted.",
        'clay_soil': "You tip the subsoil out in a heap. The hill can have it back.",
        'pig_manure': "You tip the pig bedding out by the compost bays."}
for k, t in FULL.items():
    i = it['items'][k]
    i.setdefault('actions', {})['open'] = {"text": t + " The bucket's empty again.", "do": [{"swap": [k, "bucket"]}]}
    i['look'] = re.sub(r' \(Open it to tip it out\.\)$', '', i['look']) + ' (Open it to tip it out.)'
it['combos'] = [c for c in it['combos'] if c.get('tag') != TAG]
it['combos'].append({"tag": TAG, "items": ["starter", "flour"], "text": "You stir a handful of flour and a splash of water into the crock and tie the cloth back over it. Give it a few hours to wake up and bubble.",
                     "do": [{"set": "starterFed"}, {"mark": "fedAt"}, {"skill": "sourdough"}]})
save('items.json', it)

g = room('garden')
prepend(hs(g, 'barrel'), 'use', [
    {"with": "water_bucket", "text": "Your bucket's already full. You pour it back into the barrel; nothing wasted.", "do": [{"swap": ["water_bucket", "bucket"]}]},
    {"with": "spring_water", "text": "You top the barrel up with spring water. It'll be here when the beds need it.", "do": [{"swap": ["spring_water", "bucket"]}]}])
# the catch-all only for things that aren't buckets
for u in hs(g, 'barrel')['actions']['use']:
    if u.get('with') == '*': u['text'] = "The barrel wants something to carry water in. An empty bucket."
put(g)

cy = room('compost')
prepend(hs(cy, 'hotbay'), 'use', [
    {"with": "straw", "if": {"flag": "tooGreen"}, "text": "You tuck dry straw down between the layers along the edge. The sharp smell softens. Turn it with the fork next time and work the rest in.", "do": [{"unset": "tooGreen"}, {"take": "straw"}, {"skill": "compost_ratio"}]},
    {"with": "straw", "if": {"flag": "hotPile"}, "text": "You tuck the straw over the top like a blanket. It'll hold the heat and keep the rain off.", "do": [{"take": "straw"}]},
    {"with": "straw", "text": "The hot bay's empty. Straw goes into a new pile in the building bay, with the greens."}])
put(cy)

k = room('kitchen')
tb = hs(k, 'table')
for rule in tb['actions']['make']:
    if isinstance(rule, dict) and rule.get('text', '').startswith("The starter's flat"):
        rule['text'] = "The starter's flat. Feed it first and give it time to bubble up."
prepend(tb, 'make', [{"if": {"all": [{"has": "flour"}, {"flag": "starterFed"}, {"notElapsed": ["fedAt", 0.5]}]},
                      "text": "You fed the starter not long ago. It's only starting to stir. Give it a few hours to bubble up, then come back."}])
put(k)

# ---------------------------------------------------------------- words that agree
cfg = load('config.json')
s = json.dumps(cfg, ensure_ascii=False)
s = s.replace('A starter older than Yoshua.', 'A starter older than Amiya.')
s = s.replace('<b>You begin in town</b>, the morning after the lights went out. Explore, find out where everyone went, and follow the cairns up into the foothills.',
              '<b>You begin at the gate</b>, at the end of a long walk up from the empty town. Look, touch, and listen. The homestead shows itself to people who pay attention.')
cfg = json.loads(s)
cfg['defaults']['take'] = ["That stays where it is.", "That's not something you can carry."]
cfg['defaults']['eat'] = ["That's not food. You reconsider.", "Not even in a hard winter."]
cfg['defaults']['open'] = ["That doesn't open."]
cfg['defaults']['close'] = ["There's nothing there to close."]
way = next(q for q in cfg['quests'] if q['title'] == 'The Way')
way['text'] = "Five hollows over a low door under the hill. Five lessons, learned the slow way. (Not the narrow door in the kitchen: that one has three.)"
save('config.json', cfg)
print('fixes: thread paths, dairy, buckets, barrel, starter, straw, words')

# the Foothills hotspot covered the bucket and the barn: keep it to the skyline
gt = room('gate')
hs(gt, 'hills')['rect'] = [0, 160, 1536, 140]
put(gt)

# milk: the clock starts when the pail is full, not before the milking, and the walk to the
# dairy (and a stop or two) is fine. It still turns if it's really left.
def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in o.values(): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)
def mark_after_clock(o):
    do = o.get('do')
    if isinstance(do, list) and {"mark": "milkedAt"} in do and {"clock": 0.5} in do and {"swap": ["pail", "milk"]} in do:
        do.remove({"mark": "milkedAt"}); do.insert(do.index({"clock": 0.5}) + 1, {"mark": "milkedAt"})
bn = room('barn'); walk(bn, mark_after_clock); put(bn)
dy = room('dairy')
for u in hs(dy, 'cooler')['actions']['use']:
    if u.get('with') == 'milk' and u.get('if') in ({"elapsed": ["milkedAt", 1]}, {"elapsed": ["milkedAt", 2]}, {"elapsed": ["milkedAt", 3]}):
        # milk turns slowly, and raw milk that sours isn't waste: it clabbers (fixes2 adds the item)
        u["if"] = {"elapsed": ["milkedAt", 2]}  # the book: raw milk starts to thicken in a day or two
        u['text'] = "It sat warm too long, and it's soured. Raw milk doesn't rot when it sours: its own bacteria thicken it into clabber. Too late for the cream, but a start for cultured butter and wild cheese. Next time, into the cold right after milking."
        u['do'] = [{"swap": ["milk", "pail"]}, {"give": "clabber"}, {"skill": "milking"}]
put(dy)

# ---------------------------------------------------------------- playtest round 2
cy = room('compost')
FULLB = {"hasAny": ["water_bucket", "spring_water", "manure_bucket", "clay_soil", "pig_manure"]}
for hid in ('finished', 'barrow'):
    h = next((x for x in cy['hotspots'] if x['id'] == hid), None)
    if h: prepend(h, 'take', [{"if": FULLB, "text": "Your bucket's full. Tip it out first (Open it)."}])
# poor mixes show a sign right away, not only later
bb = hs(cy, 'buildbay')
def sign(o):
    c = o.get('choice') if isinstance(o, dict) else None
    if isinstance(c, dict) and c.get('prompt') == 'How much of each?':
        for opt in c['options'][1:]:
            for t in opt['then']:
                base = t['text'].split(' It packs down')[0]
                t['text'] = base + ' It packs down wet and heavy, and it already smells a little sharp.'
    if isinstance(o, dict):
        for v in o.values(): sign(v)
    elif isinstance(o, list):
        for v in o: sign(v)
sign(bb); put(cy)

k = room('kitchen')
ov = hs(k, 'oven')
def coolbread(o):
    if isinstance(o, dict):
        if isinstance(o.get('text'), str) and o['text'].startswith('Too cool.') and {"give": "bread"} not in o.get('do', []):
            o['do'].insert(1, {"give": "bread"})
        for v in o.values(): coolbread(v)
    elif isinstance(o, list):
        for v in o: coolbread(v)
coolbread(ov)
hs(k, 'starter')['if'] = {"notHas": "starter"}
k['desc'] = [{"if": {"flag": "stoveLit"}, "text": "Cookstove, starter, table, fiddle, cob oven, cellar trapdoor, calendar room."},
             {"text": "A cold cookstove, a long table, the woodbox, a cat who isn't sure about you."}]
put(k)

f = room('fire')
hs(f, 'plough')['if'] = {"notHas": "fire_plough"}
put(f)

bn = room('barn')
hs(bn, 'goats')['if'] = {"all": [{"notFlag": "brambleGone"}, {"notFlag": "goatsOut"}]}
put(bn)

gt = room('gate')
gt['desc'] = [{"if": {"flag": "gateOpen"}, "text": "The gate stands open. The path climbs to the barn."},
              {"if": {"flag": "unlocked"}, "text": "The gate, shut behind you, its chain hanging loose. The note. The long road back to town."},
              {"if": {"flag": "bucketLifted"}, "text": "The gate, chained and padlocked. The note on the post. The road back to town."},
              {"text": "The gate, the note, the bucket, the long road back to town."}]
put(gt)

hi = room('hills')
gr = next((x for x in hi['hotspots'] if x['id'] == 'greens'), None)
if gr: prepend(gr, 'eat', [{"text": "You pick a few leaves and eat them standing up. Bitter and bright.", "do": [{"meter": {"spirit": 1}}]}])
put(hi)

cfg = load('config.json')
q = next(x for x in cfg['quests'] if x['title'] == 'The Way')
save('config.json', cfg)
print('fixes: round 2')

# ---------------------------------------------------------------- playtest round 3
# the river: "wait by the tracks" works by looking again (Stay comes much later in the year)
rv = room('river'); tr = hs(rv, 'tracks')
stay = acts(tr, 'stay')
look = [x for x in acts(tr, 'look')]
base_look = [r for r in look if not r.get('tag')]
for r in base_look:
    if not r.get('text', '').endswith('If you crouched here and waited, something would come.'): r['text'] = r.get('text', '') + ' If you crouched here and waited, something would come.'
for r in base_look: r.setdefault('do', []); (r['do'].append({"set": "tracksLooked"}) if {"set": "tracksLooked"} not in r['do'] else None)
tr['actions']['look'] = [dict(tag=TAG, **{"if": {"all": [{"flag": "tracksLooked"}, {"notFlag": "tracksRead"}]}, "text": "You crouch by the tracks and wait, as still as you can. Much later a doe steps from the willows, drinks, looks right at you, and goes. You're grinning.", "do": [{"meter": {"spirit": 1}}, {"evo": 1}, {"set": "tracksRead"}]})] + base_look
for h in rv.get('hint', []):
    if isinstance(h, dict) and 'Wait long enough by the tracks' in h.get('text', ''):
        h['text'] = h['text'].replace('Wait long enough by the tracks', 'Crouch by the tracks long enough')
put(rv)

# the frost: a warning and a choice before the fatal step
g = room('garden'); bd = hs(g, 'beds')
for u in bd['actions']['use']:
    if u.get('with') == 'hardened' and u.get('if') == {"before": "Early Summer"}:
        u['text'] = "You kneel at the bed with the first tomato in your hand. {Friend} looks up at the hills, where there's still snow on the north faces. \"Is it time?\""
        u['do'] = [{"choice": {"prompt": "Plant the tomatoes now?", "options": [
            {"text": "Plant them now. They're ready.", "then": [{"text": "", "do": [{"die": "frost_tomatoes"}]}]},
            {"text": "Wait until the last frost has passed.", "then": [{"text": "You set them back in their pots. Late spring nights here can still freeze. A few more weeks."}]}]}}]
    if u.get('with') == 'hardened' and u.get('if') == {"flag": "bedsAmended"} and {"mark": "plantedAt"} not in u['do']:
        u['do'].append({"mark": "plantedAt"})
    if u.get('with') == 'hardened' and not u.get('if') and {"mark": "plantedAt"} not in u.get('do', []):
        u['do'].append({"mark": "plantedAt"})
tb = hs(g, 'table')
for r in tb['actions']['look']:
    if r.get('text', '').endswith("They've learned wind and sun. Ready."):
        r['text'] = "Darker leaves, sturdier stems. They've learned wind and sun. Ready, when the weather is."
put(g)
dz = load('deaths.json')
dz['frost_tomatoes']['lesson'] = "In zone 5b, 5,000 to 6,000 feet, the last frost comes around May 10 to 20, and it can sneak into June. Tender plants go out after it. June 1 is a safe bet."
save('deaths.json', dz)

# the compost layer question is asked once; after you know the mix, you just build
cy = room('compost'); bb = hs(cy, 'buildbay')
mk = acts(bb, 'make')
qi = next(i for i, r in enumerate(mk) if 'choice' in json.dumps(r.get('do', [])) and ('How much of each?' in json.dumps(r.get('do', [])) or '"hands": "compost"' in json.dumps(r.get('do', []))))
good = mk[qi]['do'][0]['choice']['options'][0]['then']
known = [dict(tag=TAG, **{"if": {"skill": "compost_ratio"}, "text": "", "do": [{"rules": good}]})]
bb['actions']['make'] = mk[:qi] + known + mk[qi:]
# the finished heap gives up its secret once
fh = hs(cy, 'finished')
uses = fh['actions']['use']
for u in uses:
    if u.get('with') == 'bucket' and not u.get('if') and 'oilcloth' in u.get('text', ''):
        u['text'] = "Dark, crumbly compost fills the bucket. It smells like the forest floor."
put(cy)

# the clay bank takes the bucket you're carrying
hl = room('hills'); cl = hs(hl, 'clay')
prepend(cl, 'take', [{"if": {"has": "bucket"}, "text": "A heavy bucket of subsoil.", "do": [{"swap": ["bucket", "clay_soil"]}]}])
put(hl)

# the cheese press says how to get nettle rennet; the stove simmers nettles too
dy = room('dairy'); pr = hs(dy, 'press')
for r in pr['actions']['make']:
    if r.get('text', '').startswith('You need chilled milk and rennet'):
        r['text'] = "You need chilled milk and rennet: from the buckling's fourth stomach, or nettles simmered on a stove and strained."
put(dy)
k = room('kitchen'); sv = hs(k, 'stove')
prepend(sv, 'use', [{"with": "nettles", "text": "Nettles simmered in a little water until they wilt, then strained: nettle rennet. About 2 tablespoons per gallon of milk sets a soft curd, softer than animal rennet.", "do": [{"swap": ["nettles", "nettle_rennet"]}, {"skill": "rennet"}]}])
put(k)

cfg = load('config.json')
cfg['defaults']['speak'] = ["You say a few words out loud. Nothing answers, but the place seems to listen."]
for q in cfg['quests']:
    for st in q.get('steps', []):
        if st.get('t') == 'Open the padlocked cellar': st['t'] = 'Find the key to the padlocked cellar'
        if st.get('t') == 'Milk clean and chill it fast': st['t'] = 'Milk the goats'
save('config.json', cfg)
print('fixes: round 3')

# ---------------------------------------------------------------- playtest round 4
it = load('items.json')
it['items']['eggs'].setdefault('actions', {})['eat'] = [
    {"if": {"flag": "stoveLit"}, "text": "{Friend} cracks two into the hot pan. Breakfast, the first in a long while that tastes like anything.", "do": [{"take": "eggs"}, {"meter": {"spirit": 1}}]},
    {"text": "Raw? Not without a fire going."}]
save('items.json', it)
gt = room('gate'); mb = hs(gt, 'mailbox')
prepend(mb, 'look', [{"if": {"all": [{"flag": "gotLetter"}, {"flag": "hasNotebook"}]}, "text": "The dented mailbox, empty now, its flag down."}])
put(gt)
print('fixes: round 4')

# ---------------------------------------------------------------- round 5: the world after the lights
# Ditch water runs by gravity from the creek, but there's no ditch company now and nobody upstream
# keeps the turns: water only comes down when the creek runs high. The book's teaching stays.
sk = load('skills.json')
d = sk['ditch']
d['title'] = "Ditch water, after"
d['text'] = [
  "If you have water rights and ditch access, ditch water is your most abundant and affordable source, typically rich in minerals and silt that benefit the garden. Learn your water rights before you count on it.",
  "Yoshua's place had one ditch share, and some years it barely ran. Back then they rented extra ditch water when they needed it, and mixed in well, city water, drip, sprinklers and hand watering.",
  "Now there's no ditch company and nobody upstream keeping the turns. A ditch needs no power, only gravity, so when the creek runs high with snowmelt a little still finds its way down. The rest is rain barrels, the cistern and the spring.",
  "With only 16-20 inches of precipitation a year, about half what a vegetable garden needs, \"it's not the amount of inches you've got, it's how you use them.\""]
pf = sk['page_fire']
pf['text'] = [t.replace("You've got someone holding the board.", "Someone will come to hold the board.") for t in pf['text']]
save('skills.json', sk)
l = room('land'); hg = hs(l, 'headgate')
for r in hg['actions']['look']:
    if 'OUR TURN' in r.get('text', ''):
        r['text'] = "A wooden headgate where the ditch comes in. Nailed to it, from before: OUR TURN: EARLY & HIGH SUMMER. Nobody upstream keeps the turns now. When the creek runs high, water still comes down on its own."
for r in hg['actions']['open']:
    if r.get('text') == "The ditch is nearly dry. Not your turn.": r['text'] = "The ditch is nearly dry. The creek's too low to feed it."
    if r.get('text', '').startswith('Your turn.'): r['text'] = "The creek's running high with snowmelt. You crank the headgate up and water spreads across the pasture in a bright sheet. Deep soaking, the old way, by gravity alone."
for r in hg['actions']['close']:
    if r.get('text', '').startswith("You crank it shut; downstream"): r['text'] = "You crank it shut. Whoever's downstream, if anyone is, gets the rest. The pasture has drunk deep."
put(l)
f = room('fire'); bn = hs(f, 'benches')
u = bn['actions'].get('use')
if isinstance(u, dict) and '{friend}' in u.get('text', ''):
    bn['actions']['use'] = [{"if": {"friend": True}, **u}, {"if": {"flag": "fireMade"}, "text": "You sit by the fire and watch the stars come out over the Flatirons. The quiet doesn't feel empty.", "do": [{"meter": {"spirit": 1}}, {"clock": 0.5}]}]
put(f)
print('fixes: round 5')

# ---------------------------------------------------------------- round 6 (deep playtests)
# the river: sitting with the tracks works the first time
rv = room('river'); tr = hs(rv, 'tracks')
base = [r for r in acts(tr, 'look') if not r.get('tag')]
tr['actions']['look'] = [dict(tag=TAG, **{"if": {"notFlag": "tracksRead"}, "text": "Split hearts: deer. Small five-fingered hands: raccoon. You crouch by the tracks and wait, as still as you can. Much later a doe steps from the willows, drinks, looks right at you, and goes. You're grinning.", "do": [{"meter": {"spirit": 1}}, {"evo": 1}, {"set": ["tracksRead", "tracksLooked"]}]})] + base
put(rv)
# garlic too early: a warning and a choice first
g = room('garden'); gb = hs(g, 'garlicbed')
for u in gb['actions']['use']:
    if u.get('with') == 'garlic' and u.get('if') == {"before": "Early Fall"} and 'choice' not in json.dumps(u.get('do', [])):
        lost = {"text": u['text'], "do": u['do']}
        u['text'] = "You kneel with the braid. The soil is warm under your hand, still summer-warm."
        u['do'] = [{"choice": {"prompt": "Plant the garlic now?", "options": [
            {"text": "Plant it now.", "then": [lost]},
            {"text": "Wait until the soil cools.", "then": [{"text": "You hang the braid back up. Garlic waits for cold ground."}]}]}}]
put(g)
# feeding a starter that's already fed doesn't restart it
k = room('kitchen'); st = hs(k, 'starter')
prepend(st, 'use', [{"with": "flour", "if": {"flag": "starterFed"}, "text": "It's already fed and working. Feeding it again just starts it over. Leave it be."}])
put(k)
it = load('items.json')
it['combos'] = [c for c in it['combos'] if not (c.get('tag') == TAG and c.get('if'))]
it['combos'].insert(0, {"tag": TAG, "items": ["starter", "flour"], "if": {"flag": "starterFed"}, "text": "It's already fed and working. Feeding it again just starts it over. Leave it be."})
save('items.json', it)
print('fixes: round 6')

# fresh potatoes into the bins: a warning and a choice first
ce = room('cellar'); bi = hs(ce, 'bins')
for u in bi['actions']['use']:
    if u.get('with') == 'potatoes' and u.get('do') == [{"take": "potatoes"}, {"die": "potato_mush"}]:
        u['text'] = "Fresh-dug potatoes, the skins still thin enough to rub off with a thumb. {Friend} frowns at them."
        u['do'] = [{"choice": {"prompt": "Into the bins as they are?", "options": [
            {"text": "Yes. In they go.", "then": [{"text": "", "do": [{"take": "potatoes"}, {"die": "potato_mush"}]}]},
            {"text": "Not yet. Let the skins toughen first.", "then": [{"text": "You set them aside. Skins that thin bruise and rot. They want curing somewhere dark and airy first."}]}]}}]
put(ce)
gt = room('gate')
for e in gt['exits']:
    if e['to'] == 'land': e['blocked'] = "The gate's shut."
put(gt)

# ---------------------------------------------------------------- round 7: the story holds together
ic = room('icebox')
ic['first'] = ic['first'].replace("a summer's worth of smell", "weeks of smell").replace("GRANPA + GOATS", "PAPA + GOATS")
for h in ic['hotspots']:
    for v, a in h['actions'].items():
        if isinstance(a, str): h['actions'][v] = a.replace('GRANPA + GOATS', 'PAPA + GOATS').replace('TO GRANPA FROM AMIYA', 'TO PAPA FROM AMIYA')
for a in ic['art']:
    if 'raw' in a: a['raw'] = a['raw'].replace('GRANPA', 'PAPA')
put(ic)
ca = room('calendar')
s_ca = json.dumps(ca, ensure_ascii=False).replace("her small, precise hand", "her round, looping hand")
put(json.loads(s_ca))
# the doubt comes early: a clipping in the mailbox, late spring
cfg = load('config.json')
HELD = "A neighbor's letter to the paper: no school for the girl, chanting at the fire, strangers paying to learn. 'Call it what you like.'"
E = [{"id": "vo_clipping", "tag": TAG, "room": "gate", "if": {"all": [{"flag": "barnAwake"}, {"phase": "Late Spring"}, {"flag": "hasNotebook"}]},
      "text": "Caught in the mailbox hinge, a newspaper clipping from before the lights went out. LETTERS: <i>\"The family up Gate Road keeps that girl out of school. You can hear them chanting at their fire at night. People pay to go up there and 'learn'. Call it what you like. I know what I'd call it.\"</i> Unsigned.",
      "do": [{"inc": "voices"}, {"choice": {"prompt": "\"I know what I'd call it.\" What would you call it?", "options": [
        {"text": "A cult. That's what it sounds like.", "then": [{"text": "", "do": [{"believe": {"who": "A neighbor, in the paper", "held": HELD, "stance": "doubt", "you": "A cult. That's what it sounds like."}}]}]},
        {"text": "A family doing things differently. Neighbors talk.", "then": [{"text": "", "do": [{"believe": {"who": "A neighbor, in the paper", "held": HELD, "stance": "trust", "you": "A family doing things differently. Neighbors talk."}}]}]},
        {"text": "I don't know yet. I'll keep reading.", "then": [{"text": "", "do": [{"believe": {"who": "A neighbor, in the paper", "held": HELD, "stance": "open", "you": "I don't know yet. I'll keep reading."}}]}]}]}}]}]
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e['id'] not in ids] + E
th = next(e for e in cfg['endingList'] if e.get('id') == 'through')
save('config.json', cfg)
print('fixes: round 7')

# ---------------------------------------------------------------- round 8: felt more than shown
cfg = load('config.json')
FELT = {
  'act2': "<span class=\"phase\">At the far end of the north field</span> the air stands up in a long dark shape, very still, like a man in a long coat. You blink, and the field is only a field. {Friend} is looking at the same spot. Neither of you says so.",
  'figureWalks': "Along the ditch you have the feeling someone is keeping pace with you on the far bank, like heat over a road. When you turn, there's only the water, and {friend} smiling strangely.",
}
for e in cfg['events']:
    if e['id'] in FELT: e['text'] = FELT[e['id']]
save('config.json', cfg)
print('fixes: round 8')

# ---------------------------------------------------------------- round 9: you learn it yourself first
SOLO = [('barn', 'stanchion'), ('compost', 'buildbay'), ('compost', 'hotbay'), ('hills', 'spring')]
def drop_two(o):
    if isinstance(o, dict):
        for k, v in list(o.items()):
            if isinstance(v, list): o[k] = [x for x in v if not (isinstance(x, dict) and x.get('if') == {"friend": False})]
            drop_two(o[k])
    elif isinstance(o, list):
        for v in o: drop_two(v)
for rid, hid in SOLO:
    r = room(rid); drop_two(hs(r, hid)['actions']); put(r)
# the heavy jobs wait for people: say so, gently
WAIT = {('build', 'tarp'): "Treading cob takes two, rolling it across the tarp between you. Someone will come who's good at this.",
        ('build', 'shed'): "Roofing takes more hands than you have. Not yet.",
        ('land', 'cistern'): "A cistern takes two: one down the ladder, one hauling up. Not alone.",
        ('butchery', 'carcass'): "Hoisting takes two. Not alone.",
        ('butchery', 'gambrel'): "Hanging a carcass takes two. Not alone.",
        ('barn', 'buckling'): "A two-person job, done with care. Not alone.",
        ('hills', 'deer'): "You'd want someone along, to watch and help carry."}
def retext(o, new):
    if isinstance(o, dict):
        if o.get('if') == {"friend": False}: o['text'] = new
        for v in o.values(): retext(v, new)
    elif isinstance(o, list):
        for v in o: retext(v, new)
for (rid, hid), t in WAIT.items():
    r = room(rid); h = next((x for x in r['hotspots'] if x['id'] == hid), None)
    if h: retext(h['actions'], t); put(r)
print('fixes: round 9')

# ---------------------------------------------------------------- round 10: no law talk, the old ways instead
sk = load('skills.json')
sk['hunt']['text'] = [t.replace("Hunt legally. Colorado Parks and Wildlife issues licenses and tags for every species, and \"hunting without a license is poaching.\" Archery season for deer typically opens September 1 and runs through September; a deer gives 50-80 lbs of lean meat.",
                                "Take only what you'll use, and only a clean shot. Deer season, by the old calendar, was September; a deer gives 50-80 lbs of lean meat.") for t in sk['hunt']['text']]
save('skills.json', sk)
fr = room('fire'); em = hs(fr, 'emma')
for r in em['actions']['speak']:
    if isinstance(r, dict) and r.get('text', '').startswith('"Deer and elk killed on the road can be salvaged'):
        r['text'] = "\"A deer the cars hit used to be a waste and a phone call,\" Emma says. \"Now it's a gift nobody else is coming for. Take it the same day, before the heat does.\""
put(fr)
ra = room('range')
s_ra = json.dumps(ra, ensure_ascii=False).replace('Newer, below: \\"Trapping: check the law where you are, check traps daily, kill clean.\\"', 'Newer, below: \\"Trapping: check every trap every day. Kill clean. Waste nothing.\\"')
put(json.loads(s_ra))
rv = room('river')
s_rv = json.dumps(rv, ensure_ascii=False).replace("The book's rule if you trap: legal species, legal places, the right size of trap, and check every trap every 24 hours.", "The old rule if you trap: the right size of trap, and check every trap every 24 hours.")
put(json.loads(s_rv))
bn = room('barn')
s_bn = json.dumps(bn, ensure_ascii=False).replace("The careful way most books give: ", "The careful way: ").replace(" (Most books recommend this; the family did it for years before they stopped.)", " (The family did it this way for years, before they stopped.)")
put(json.loads(s_bn))
print('fixes: round 10')
