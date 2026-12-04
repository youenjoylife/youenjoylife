"""Round 12 audit fixes. Runs last in the chain (after r12fix); everything added is tagged 'r12audit'.
unstory puts the content back at the start of every chain run, so the in-place edits here are redone each run.

1. PLAYER TEXT: no state or nation names shown to the player. The book's planting date and the hail page keep
   their numbers and their `ref`; only the place name goes. The ducks are an old laying breed, not "bred in England".
2. THE BUTCHERY IS PARKED. Its only door needed yearTwo, which nothing sets, and its content needs a carcass
   (parked hunting) and a second pair of hands (the parked friend). It doesn't fit the game as it is, so:
   - the barn's door to it goes (it was a hidden exit you could "find" from the pig pen and never open);
   - the room moves from index.json "rooms" (built and shipped) to "parked" (kept on disk; chainlib's Kit still
     loads it, so the earlier scripts that write to it keep running);
   - the two live things that pointed into it move to the cellar's salt sack: the gut for the fiddle's third
     string (The Chord, Early Fall) and the calendar card "THE COLD, THEN THE CURES";
   - what only the butchery gave (meat, hide, tallow, rennet, charcuterie, and what those made: the hide frame,
     the rug, the soap) and the flags only it set are pruned from the built content, repeated until nothing more
     goes. Every edit keeps the meaning (a thing you can never hold is never held): rules that need it go, tests for
     its absence hold, an any() loses that branch. Most of it was already parked (craft, dairy press).
3. FLAGS READ BUT NEVER SET (dead branches):
   - tooGreen: the compost lesson now is the dry pile (pileDry); nothing makes a pile too green any more.
     Its hot-bay lines and the "Browns." straw event go.
   - op_clip_*: the newspaper clipping they remembered was cut (story.py, vo_clipping). The three echoes go.
   - dirtyMilk: no milking path skips the washing any more. The cooler's "bad hygiene" line goes.
   - r11_oatsSeen: looking at the chewed sack is what should set it, so leaving the mice to it (Release, Stay)
     answers once you've seen the hole.
   - r11_ov2/r11_ov3: the oven's old three-way menu branches (r11menus calls them unreachable); the plain
     fallback stays, the two dead branches go.
4. THE OLDEST BEAN: the pod stays on the vine after Late Summer (the rule reads phase >= Late Summer). From
   Early Fall the vine says so: browned, the last pods still rattling on it, so a late return reads right.
"""
from chainlib import *
from chainlib import _load, _save, C
import re

T = 'r12audit'
K = Kit(T)
cfg = K.cfg


def rules_of(rid, hid, verb):
    a = K.hs(rid, hid)['actions'].get(verb, [])
    return a if isinstance(a, list) else [a]


def drop_rules(rid, hid, verb, pred):
    h = K.hs(rid, hid)
    rs = h['actions'].get(verb)
    if isinstance(rs, list):
        h['actions'][verb] = [r for r in rs if not (isinstance(r, dict) and pred(r))]


def reads(r, flag):
    return flag in json.dumps(r.get('if', {}))


# ================================================================ 1. player text
sk = _load('skills.json')
TXT = {
    "\"In Colorado, June 1st is a 'safe' bet.\"": "\"Up here, June 1st is a 'safe' bet.\"",
    "afternoon storms in a Colorado summer": "afternoon storms in a high-country summer",
}
# the arc's note on text slots isn't shown to anyone; written without braces it can't be taken for a template token
if isinstance(cfg.get('textSlotsDoc'), str):
    cfg['textSlotsDoc'] = cfg['textSlotsDoc'].replace('{if, text, tag}', '(if, text, tag)')
for k in ('seed_sequence', 'hail'):
    for i, t in enumerate(sk[k]['text']):
        for a, b in TXT.items(): t = t.replace(a, b)
        sk[k]['text'][i] = t
_save('skills.json', sk)

for r in rules_of('land', 'ducks', 'look'):
    if isinstance(r, dict) and 'bred in England' in r.get('text', ''):
        r['text'] = r['text'].replace('Khaki Campbells, bred in England for eggs:', 'Khaki Campbells, an old breed kept for its eggs:')

# ================================================================ 2. the butchery, parked
barn = K.room('barn')
barn['exits'] = [e for e in barn['exits'] if e.get('to') != 'butchery']
idx = _load('index.json')
if 'butchery.json' in idx['rooms']:
    idx['rooms'].remove('butchery.json')
idx['parked'] = sorted(set(idx.get('parked', [])) | {'butchery.json'})
_save('index.json', idx)

# the fiddle's gut string: in the cellar's salt sack now
GUT = R("Deep in the salt your fingers find a coil, hard as wire: gut, cleaned and dried. A tag in Yoshua's hand: STRINGS?",
        give('chord_gut'), sset('chord_gut'), focus('chord'), i=ALL(PZ('chord'), NF('chord_gut')))
K.rules('cellar', 'r11_salt_cellar', 'take', GUT)
K.rules('cellar', 'r11_salt_cellar', 'ask', GUT)
pz = next(p for p in cfg['puzzles'] if p['id'] == 'chord')
pz['nudge'] = ['"Strings were animals once. What does the cellar keep, salted, that isn\'t food?"',
               '"A coil of dried gut in the cellar\'s salt sack. Soften it in warm water, dry it taut, string it, and play where you worked."']
pz['hints'].pop('butchery', None)
pz['hints']['cellar'] = 'Something coiled, deep in the salt sack.'

# the calendar's cures card: the salt sack keeps the date
K.rules('cellar', 'r11_salt_cellar', 'look',
        R("Inked on the sack's tag: NOVEMBER. THE COLD, THEN THE CURES.", sset('calendar_k3'),
          i=ALL(F('calendar_read'), NF('calendar_k3'), NF('calendar_p3'))))


def retext(o, old, new):
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str) and old in v: o[k] = v.replace(old, new)
            else: retext(v, old, new)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, str) and old in v: o[i] = v.replace(old, new)
            else: retext(v, old, new)


retext(K.room('calendar'), 'The salt barrel in the butchery knows.', "The salt sack in the cellar knows.")

# what only the butchery gave (its meat, hide, tallow, rennet; the flags its door and hide pile set) can never be
# had now. Branches that need it are pruned from the built content; each edit keeps the meaning, since a thing you
# can never hold is never held: a rule that needs it goes, a test for its absence holds, an any() loses that branch.
BUILT = [K.rooms[f[:-5] if f != 'compost-yard.json' else 'compost'] for f in idx['rooms']]


def collect(o, gives, sets):
    if isinstance(o, dict):
        for k, v in o.items():
            vs = v if isinstance(v, list) else [v]
            if k in ('give', 'pickup'): gives.update(x for x in vs if isinstance(x, str))
            elif k in ('swap', 'swapIf') and isinstance(v, list) and len(v) > 1: gives.add(v[1])
            elif k == 'gives': gives.update(x for x in vs if isinstance(x, str))
            elif k == 'set': sets.update(x for x in vs if isinstance(x, str))
            collect(v, gives, sets)
    elif isinstance(o, list):
        for v in o: collect(v, gives, sets)


JS = ''.join(open(os.path.join(C, '..', 'js', f)).read() for f in os.listdir(os.path.join(C, '..', 'js')) if f.endswith('.js'))
g_built, s_built, g_park, s_park = set(), set(), set(), set()
collect([BUILT, cfg, K.items], g_built, s_built)
collect(K.room('butchery'), g_park, s_park)
DEAD_ITEMS = {i for i in g_park - g_built if not re.search(r"\b(give|pickUp)\(\s*['\"]" + i + "['\"]", JS)}
DEAD_FLAGS = {f for f in s_park - s_built if not re.search(r'\b' + f + r'\b', JS)}


def simp(c):
    """True / False / a smaller condition, given that DEAD_ITEMS are never held and DEAD_FLAGS never set."""
    if not isinstance(c, dict): return c
    parts = []
    for k, v in c.items():
        vs = v if isinstance(v, list) else [v]
        if k == 'has' and set(vs) & DEAD_ITEMS: return False
        if k == 'hasAny' and set(vs) & DEAD_ITEMS:
            left = [x for x in vs if x not in DEAD_ITEMS]
            if not left: return False
            parts.append({k: left}); continue
        if k == 'notHas' and set(vs) & DEAD_ITEMS:
            left = [x for x in vs if x not in DEAD_ITEMS]
            if left: parts.append({k: left if isinstance(v, list) else left[0]})
            continue
        if k == 'flag' and set(vs) & DEAD_FLAGS: return False
        if k == 'notFlag' and set(vs) & DEAD_FLAGS:
            left = [x for x in vs if x not in DEAD_FLAGS]
            if left: parts.append({k: left if isinstance(v, list) else left[0]})
            continue
        if k == 'not':
            s = simp(v)
            if s is True: return False
            if s is False: continue
            parts.append({k: s}); continue
        if k in ('all', 'any') and isinstance(v, list):
            ss = [simp(x) for x in v]
            if k == 'all':
                if False in ss: return False
                ss = [x for x in ss if x is not True]
                if ss: parts.append({k: ss})
            else:
                if True in ss: continue
                ss = [x for x in ss if x is not False]
                if not ss: return False
                parts.append({k: ss})
            continue
        parts.append({k: v})
    if not parts: return True
    out = {}
    for p in parts:
        if set(p) & set(out): return {"all": parts}
        out.update(p)
    return out


PRUNED = []


def prune(o, where):
    """Drop list entries (rules, exits, events, hotspots) whose `if`/`show` can never hold or whose `with` can never be
    held; simplify the conditions of the rest."""
    if isinstance(o, list):
        keep = []
        for x in o:
            if isinstance(x, dict):
                if x.get('with') in DEAD_ITEMS: PRUNED.append(where); continue
                dead = False
                for key in ('if', 'show'):
                    if key in x:
                        s = simp(x[key])
                        if s is False: dead = True
                        elif s is True: del x[key]
                        else: x[key] = s
                if dead: PRUNED.append(where); continue
            prune(x, where + '.' + x['id'] if isinstance(x, dict) and isinstance(x.get('id'), str) and where.count('.') < 2 else where)
            keep.append(x)
        o[:] = keep
    elif isinstance(o, dict):
        for k, v in o.items():
            if k in ('if', 'show') or not isinstance(v, (list, dict)): continue
            prune(v, where + '.' + k if where.count('.') < 3 else where)


def prune_all():
    for r in BUILT:
        prune(r['hotspots'], r['id']); prune(r.get('exits', []), r['id'] + '.exits'); prune(r.get('hint', []), r['id'] + '.hint')
        if isinstance(r.get('wake'), dict):
            w = simp(r['wake'])
            if w is True: del r['wake']
            else: r['wake'] = {"flag": "__never"} if w is False else w
    for k in ('events', 'puzzles'):
        prune(cfg[k], k)
    for e in cfg['events']:
        if 'ifCore' in e:
            w = simp(e['ifCore'])
            if w is True: del e['ifCore']
            else: e['ifCore'] = {"flag": "__never"} if w is False else w
    prune(K.items['items'], 'items')
    K.items['combos'] = [c for c in K.items['combos'] if not set(c.get('items', [])) & DEAD_ITEMS]
    K.items['recipes'] = [c for c in K.items.get('recipes', []) if not set(c.get('needs', [])) & DEAD_ITEMS]
    prune(K.items['combos'], 'combos')


def js_gives(i): return re.search(r"\b(give|pickUp)\(\s*['\"]" + i + "['\"]", JS)
def js_names(f): return re.search(r'\b' + f + r'\b', JS)


# what those branches gave or set is lost in turn: repeat until nothing more goes
while True:
    prune_all()
    g_now, s_now = set(), set()
    collect([BUILT, cfg, K.items], g_now, s_now)
    lost_i = {i for i in g_built - g_now if not js_gives(i)} - DEAD_ITEMS
    lost_f = {f for f in s_built - s_now if not js_names(f)} - DEAD_FLAGS
    if not lost_i and not lost_f: break
    DEAD_ITEMS |= lost_i
    DEAD_FLAGS |= lost_f

# ================================================================ 3. dead branches
# tooGreen
drop_rules('compost', 'hotbay', 'look', lambda r: reads(r, 'tooGreen'))
drop_rules('compost', 'hotbay', 'use', lambda r: reads(r, 'tooGreen'))
# the friend's "Browns." straw (and the clipping echoes): their flags are never set
cfg['events'] = [e for e in cfg['events'] if e['id'] not in ('fr_straw', 'op_clip_echo1', 'op_clip_echo2', 'op_clip_echo3')]
# dirtyMilk
drop_rules('dairy', 'cooler', 'use', lambda r: reads(r, 'dirtyMilk'))
# r11_oatsSeen: you see the hole by looking
K.rules('pantry', 'oats', 'look',
        R("Two sacks of rolled oats. One has a neat chewed hole, and a trail of oats behind the shelf. Mice.", sset('r11_oatsSeen'),
          i=ALL(NF('oatsTinned'), NF('mice_sifted'))))
# r11_ov2 / r11_ov3: the oven's dead menu branches
for r in rules_of('kitchen', 'oven', 'use'):
    if not isinstance(r, dict): continue
    for d in r.get('do', []):
        if isinstance(d, dict) and isinstance(d.get('rules'), list):
            d['rules'] = [x for x in d['rules'] if not (isinstance(x, dict) and (reads(x, 'r11_ov2') or reads(x, 'r11_ov3')))]

# ================================================================ 4. the oldest bean, after Late Summer
FALL = ALL({"phase": "Early Fall"}, {"elapsed": ["beanAt", 1]})  # a vine that has had its summer, not one planted this morning
K.rules('land', 'bean_spot', 'look',
        R("The vine has gone brown and brittle on its stake of nothing, but the last pods still hang from it, dry as paper. They rattle when the wind moves them.",
          i=ALL(F('bean_planted'), NF('bean_podded'), FALL)))
K.rules('land', 'bean_spot', 'take',
        R("The vine is brown and brittle now, but the pod was waiting. It comes away dry and light and rattles. You hold it to your ear like a shell, and it sounds like a field full of people, working.",
          give('bean_pod'), sset('bean_podded'), i=ALL(F('bean_planted'), NF('bean_podded'), FALL)))

print('r12audit: dead items', sorted(DEAD_ITEMS), 'dead flags', sorted(DEAD_FLAGS), 'pruned', len(PRUNED), sorted(set(PRUNED)))
K.save()
