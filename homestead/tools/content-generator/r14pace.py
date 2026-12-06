"""Round 14, pace: interest keeps rising across the whole year. Runs last in the chain (after r13flow).
unstory.py puts the content back at the start of every chain run, so the in-place edits here are redone each run;
everything added is tagged 'r14pace'. Engine (js/engine.js) gains:
  - only Wait (a day let go on purpose) turns a season or brings the frost; a harvest, a sickbed or a long job that
    takes days never does;
  - config.seasonWaitFor [{if, text}]: the season never turns mid-scene (someone at the gate, a goat down, the hay
    undecided): the day goes, the season waits a day, and says why;
  - the frost is told the night before with what is still out in the weather (config.frostOut), and told again on a
    Wait if that was long ago;
  - thread steps may carry `ready` (+ waitText/waitWhy): a step the year hasn't reached never leads the Next line; if
    only such steps are left, Next says "not yet", names what the season is really waiting on (the gate read whole,
    its "any" branches too), and teaches Wait;
  - config.crisisGap [days, steps] spaces new troubles.

1. EARLY FALL HAS A SHAPE. Its turning waits on the harvest too: squash cut, and the cellar holding three kinds of
   things put by (or two weeks gone by). A lead step on the Next line gives the plain route (squash under the cold
   frame's glass, potatoes in the shed's warm dark, onions in its shade, apples straight down). Filling the cellar is
   its own moment: the tally on the cellar post, a mark in a fourth hand. Bramble's low days and the hay count both
   live here now, one after the other, and the hay is told plainly as a choice, in the barn, with a warning the day
   before it decides for you.
2. CHORES CUT. The tomato seedlings are already potted up when you find them (someone did it before they left): set
   them out on the table (in shade: the table goes into the shed's shadow as you do it), then plant them. If Early
   Summer ends with them still waiting, {friend} plants them out in its last days: no tomato goes out in High Summer.
   The winter fire's tinder is one trip and one action once your hands know it; with tinder, kindling and wood in
   hand the fire lays itself small to big in one go; a laid winter fire lends a wisp to warm the flue.
3. SUMMER LIGHTER. The broody hen is High Summer only; the swarm comes in Early or High Summer (when swarms come);
   Bramble's sickness moved to Early Fall; troubles come two days and a dozen actions apart.
4. NEXT. The pale stag's note and the ditch never lead Next before their time; they say "not yet", point at what
   the season waits on, and at Wait.
"""
from chainlib import *
import json

T = 'r14pace'
K = Kit(T)
cfg = K.cfg
V = lambda v: {"verb": v}


def ev(eid):
    return next(e for e in cfg['events'] if e['id'] == eid)


def thread():
    return next(q for q in cfg['quests'] if q.get('tag') == 'thread')


def step_of(prefix):
    return next(s for s in thread()['steps'] if prefix in s['t'])


def swap_cond(c, old, new):
    """replace one atom inside a condition tree"""
    if c == old: return new
    if isinstance(c, dict): return {k: swap_cond(v, old, new) for k, v in c.items()}
    if isinstance(c, list): return [swap_cond(x, old, new) for x in c]
    return c


def at_least(n, conds):
    import itertools
    return ANY(*[ALL(*combo) for combo in itertools.combinations(conds, n)])


LS, EF, HSx = {"phase": "Late Summer"}, {"phaseIs": "Early Fall"}, {"phaseIs": "High Summer"}

# ====================================================================== 1. EARLY FALL
cfg['seasonMinDays'][4] = 4
STORED = [F('st_potatoes'), F('st_onions'), ANY(F('st_squash'), F('squash_curing')), F('st_apples'), F('st_kraut'), F('st_sauce'), F('st_dryapples')]
HARVEST_READY = ALL(EF, F('squashIn'), at_least(3, STORED), NF('harvestHome'))
IN = ANY(F('harvestHome'), F('harvestLet'))  # a deed either way: the cellar filled, or the rest let go to the weather
g = cfg['seasonGates'][4]
assert g == ALL(F('winterFireLaid'), F('noticedFine')), g
cfg['seasonGates'][4] = ALL(F('winterFireLaid'), F('noticedFine'), IN)
cfg['gateWords'].update({"harvestHome": "the harvest in and put by (or the rest let go)", "loopClosed": "the farm's loop closing",
                         "nightVigil": "a night sat up with the fire", "goatAsked": "Juniper, asked rather than made"})

K.event({"id": "r14_harvestHome", "room": "cellar", "deed": True, "if": HARVEST_READY,
         "text": ("You set the last of it down and straighten up, and the cellar is full. Not full of things: full of the summer, put by. "
                  "{when st_potatoes}Potatoes in the dark bins. {/when}{when st_onions}Onions hanging in their braids. {/when}"
                  "{when st_squash}Squash along the top shelf, not touching. {/when}{when st_apples}Apples one layer deep, away from the potatoes. {/when}"
                  "The smell comes up around you: earth, sweet skins, cold stone. On the post by the steps there are pencil marks you never noticed, "
                  "a tally for every fall, years of them, in three hands. The newest mark is in a fourth hand. It's yours. You don't remember making it. "
                  "Overhead, through the open trapdoor, the geese are going over, calling, the way they must have every year somebody stood down here and counted."),
         "do": [sset('harvestHome'), meter(spirit=1), evo(2), ripple("You filled the cellar before the frost, and found a tally mark in your own hand on the cellar post.", "garden")]})

# the Next line: one plain route for the harvest, before the frost step
steps = thread()['steps']
steps[:] = [x for x in steps if x.get('tag') != T]
fr = step_of('The air smells of a frost')
steps.insert(steps.index(fr), {"tag": T, "lead": True, "where": "garden",
                               "t": "A wooden label among the squash vines: ALL IN BEFORE THE KILLING FROST.",
                               "show": ALL(EF, NF('harvestHome'), NF('harvestLet')),
                               "done": IN,
                               "why": ("Cut the squash and cure it under the cold frame's glass; potatoes cure in the warm dark of the shed, onions in its shade; "
                                       "apples go straight down. Cured, each goes to its place in the cellar: shelves, bins, hooks. The frost waits on this, or on you letting the rest go: Release, in the garden, on what's still growing."),
                               "stall": ["The squash leaves have gone ragged and gold overnight. Under them the squash sit dull and heavy, waiting to be cut.",
                                         "In the cellar, when you pass the trapdoor, a cold breath comes up: a lot of empty shelf down there."]})
if 'harvestHome' not in json.dumps(fr['show']): fr['show'] = ALL(fr['show'], IN)
# letting the rest go: a choice, not a clock
LET = ("You stand at the edge of the garden with the light going and let the rest of it go: whatever is still growing stays out, for the frost and the deer and the soil. "
       "What you've already picked is yours and stays where you put it. The squash leaves rattle. It's lighter than you thought it would be.")
for hid in ('squash', 'beds', 'potatoes', 'onions'):
    K.rules('garden', hid, 'release', R(LET, sset('harvestLet'), i=ALL(EF, NF('harvestHome'), NF('harvestLet'))))
# merge: one meaning for Release, said plainly. On a thing you carry it sets it down in the pile (r14fair);
# on what is still growing in the garden it leaves the rest of the harvest to the weather.
for g in cfg['grip']:
    if g['verb'] == 'use' and 'Release only sets a thing down' in g.get('heirText', ''):
        g['heirText'] = g['heirText'].replace("Release only sets a thing down, in the pile, where it waits.)",
                                              "Release sets a thing you carry down, in the pile, where it waits; Released in the garden, what's still growing is left to the weather.)")

# the night before the frost: what is still out in the weather
cfg['frostOut'] = [
    {"if": ALL(NF('squashIn'), NF('sk_squashFrost')), "text": "The squash are still out on the vine."},
    {"if": ALL(LS, NF('dugPotatoes')), "text": "The potatoes are still in the ground."},
    {"if": ALL(LS, NF('pulledOnions')), "text": "The onions are still in their bed."},
    {"if": ALL(F('tomatoesPlanted'), NF('tomatoesPicked')), "text": "The last tomatoes are still on the vines."},
    {"if": ALL(F('squash_curing'), NF('squash_cured')), "text": "The squash curing under the cold frame's glass want bringing in."},
    {"if": ALL(F('gotGarlic'), NF('garlicPlanted')), "text": "The seed garlic isn't in the ground yet."},
]

# Bramble's low days move to Early Fall, and come before the hay count, never at the same time
for eid in ('goatSick', 'r13_bramCue'):
    e = ev(eid)
    assert 'Late Summer' in json.dumps(e['if']), eid
    e['if'] = ALL(swap_cond(e['if'], LS, EF), NF('r11_hay'))
hm = ev('hayMath')
hm['if'] = ALL(hm['if'], ANY(F('r11_sickDone'), F('brambleGone'), NF('barnAwake'), {"elapsed": ["season4", 6]}), ANY(NF('r11_sick'), F('r11_sickDone')),
               ANY({"room": ["barn", "loft"]}, {"elapsed": ["season4", 8]}))
if 'Three ways it can go' not in hm['text']:
    hm['text'] += (" Three ways it can go, and it's yours to pick: trade food for hay down the road (make a load, or hold out what you'd trade), "
                   "let Bramble's milk go so she eats less, or let Bramble go altogether. The hay and Bramble are both here in the barn.")
HAY = ALL(F('r11_hay'), NF('r11_hayDone'))
K.event({"id": "r14_hayWarn", "if": ALL(HAY, {"elapsed": ["r11_hayAt", 3]}, NF('r14_hayWarn')),
         "text": ("<span class=\"calling\">The hay won't stretch while you think about it.</span> By tomorrow night you'll be rationing it whether you choose or not. "
                  "In the barn: trade food for hay, let Bramble's milk go, or let her go. It's yours to decide."),
         "do": [sset('r14_hayWarn'), mark('r14_hayWarnAt')]})
for eid in ('r11_hayThin', 'sk_hookHay'):
    e = ev(eid)
    e['if'] = ALL(HAY, F('r14_hayWarn'), {"elapsed": ["r14_hayWarnAt", 1]})

# ====================================================================== the season never turns mid-scene
va = ev('visitArrives')
if mark('r14_ruthAt') not in va['do']: va['do'].append(mark('r14_ruthAt'))
NE = lambda m, n: {"notElapsed": [m, n]}  # a hold never lasts: whoever is waiting, the year waits a few days at most
cfg['seasonWaitFor'] = [
    {"if": ALL(K.hs('land', 'r11_jeda')['if'], ANY(NE('r11_jedaAt', 4), NE('r11_jedaBackAt', 4))), "text": "Jeda and Oli are still at the gate path, waiting on your answer."},
    {"if": ALL(K.hs('land', 'r11_wendall')['if'], NE('r11_wendallAt', 4)), "text": "Wendall is still at the gate with his cap in his hands."},
    {"if": ALL(K.hs('land', 'r13_berry')['if'], NE('r13_berryAt', 4)), "text": "Berry is still on the ditchbank, waiting to hear."},
    {"if": ALL(F('visitNow'), NE('r14_ruthAt', 2)), "text": "Ruth and Eli are here."},
    {"if": ALL(K.hs('barn', 'r11_bramsick')['if'], NE('r11_sickAt', 4)), "text": "Bramble is down in the corner of the barn."},
    {"if": ALL(HAY, NE('r11_hayAt', 6)), "text": "The hay is counted, and nothing's decided."},
]

# ====================================================================== 2. CHORES
# --- the tomatoes: already potted up; set out in shade on the table; then the beds. Out by the end of Early Summer.
K.rules('garden', 'coldframe', 'take',
        R("You lift the old window. Under it, the tomato seedlings, already moved up into bigger pots with compost: somebody's careful work, "
          "the week before they left. They've only ever known glass. Out on the table first, in shade, a little more sun each day; then the fed beds.",
          sset('gotSeedlings', 'gotPots', 'cfOpen'), give('bumped'), i=ALL(NF('gotSeedlings'), NF('tomatoesPlanted'), {"before": "High Summer"})))
K.rules('garden', 'coldframe', 'look',
        R("An old window for a lid, trapping the sun. Inside, Yoshua's tomato seedlings, already potted up, leggy and reaching for the light.",
          i=ALL(NF('gotSeedlings'), NF('tomatoesPlanted'), {"before": "High Summer"})))
K.rules('garden', 'table', 'use',
        R("They've only ever known glass, so first you drag the table into the shed's shadow. Then out they go, for a few hours, and in; each day a little more sun. "
          "In a couple of days they'll be ready to gather.",
          take('bumped'), sset('cc_shade', 'hardening'), mark('hardenStart'), clock(0.5), w='bumped', i=NF('cc_shade')))
K.hint('garden', "The tomatoes want to go out while it's still Early Summer: hardened off on the table, then into the beds.",
       ALL({"phaseIs": "Early Summer"}, NF('tomatoesPlanted')), urgent=True)
# Early Summer's last days: {friend} plants them, so none goes out in High Summer
K.event({"id": "r14_tomsOut", "if": ALL(HSx, NF("tomatoesPlanted")),
         "text": ("Out in the garden, the tomatoes are in the beds. {Friend} set them out in the last days of Early Summer, while you were busy: "
                  "\"They couldn't wait any longer,\" {friend} says. \"Late frost was behind us. Another week and they'd have missed the summer.\""),
         "do": [{"rules": [{"if": F('cloth_on_table'), "do": [unset('cloth_on_table', 'cc_shade'), give('hailcloth')]}]},
                {"rules": [{"if": NF('bedsAmended'), "do": [sset('poorBeds')]}]},
                take('seedlings'), take('bumped'), take('hardened'), unset('hardening'),
                sset('gotSeedlings', 'gotPots', 'tomatoesPlanted', 'r14_tomsByFriend'), mark('plantedAt')]})

# --- the winter fire's tinder: one trip, and one action once your hands know the bundle
WF = ALL({"not": {"before": "Late Summer"}}, NF('winterFireLaid'), NF('r10_wfTinder'), {"notHas": "tinder_bundle"}, {"skill": "cattail"})
BUNDLE = ("Your hands know this one now: dry grass and juniper bark folded into a loose nest, a pull of cattail fluff from the edge of the seep tucked into its heart. "
          "A tinder bundle, made where the makings grow.")
K.rules('hills', 'grass', 'take', R(BUNDLE, take('dry_grass'), take('cattail'), give('tinder_bundle'), i=WF))
K.rules('hills', 'cattails', 'take', R(BUNDLE, take('dry_grass'), take('cattail'), give('tinder_bundle'), i=WF))
# --- the winter fire, laid in one go when everything is in hand (small to big)
WF_ALL = ALL({"not": {"before": "Late Summer"}}, NF('winterFireLaid'), NF('r10_wfTinder'), {"has": ["tinder_bundle", "kindling", "dry_wood"]})
LAY = ("Small to big: the tinder bundle on the grate, loose, a nest with air in it; kindling crossed over it; dry split wood across the kindling. "
       "Then you reach up the pipe and turn the damper handle open, and feel the draft start to pull at your fingers. A fire you could light in the dark with cold hands.")
LAY_DO = [take('tinder_bundle'), take('kindling'), take('dry_wood'), sset('winterFireLaid'), meter(warmth=1), skill('winter_fire'), meter(spirit=1)]
K.rules('kitchen', 'stove', 'make', R(LAY, *LAY_DO, i=WF_ALL))
K.rules('kitchen', 'stove', 'use', R(LAY, *LAY_DO, w='tinder_bundle', i=WF_ALL))
# --- a cold flue: the laid winter fire lends a wisp of its tinder, so no second trip to the hills
SB = ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_warm'), NF('smoke_wait'), NF('smoke_flown'))
SF = ALL(F('smoke_flown'), NF('smoke_fixed'))
WISP = "You pull a wisp of tinder from the winter fire laid in the box"
for w, src in (('ember_pot', 'coax a coal from the pot into it'), ('fire_plough', 'coax a coal off the hand drill into it')):
    K.rules('kitchen', 'stove', 'use',
            R(f"{WISP}, {src} until it flares, and hold it up inside the firebox, by the flue. A hollow whoomp, and this time the draft takes it, up the pipe and away.",
              sset('smoke_fixed'), meter(warmth=1), evo(1), w=w, i=ALL(SF, F('winterFireLaid'))),
            R(f"{WISP}, {src}, and hold it up inside the firebox, by the flue. A hollow whoomp as the draft catches, and then it chokes. Up the pipe, faint: cheeping.",
              sset('smoke_warm'), {"focus": "smoke"}, w=w, i=ALL(SB, F('winterFireLaid'))))

# ====================================================================== 3. SUMMER LIGHTER
b = ev('r9_brood')
assert {"phaseIs": ["High Summer", "Late Summer"]} in b['if']['all'], b['if']
b['if'] = swap_cond(b['if'], {"phaseIs": ["High Summer", "Late Summer"]}, HSx)
for eid in ('r9_swarm', 'r13_swarmCue'):
    e = ev(eid)
    assert '"High Summer", "Late Summer"' in json.dumps(e['if']), eid
    e['if'] = swap_cond(e['if'], {"phaseIs": ["High Summer", "Late Summer"]}, {"phaseIs": ["Early Summer", "High Summer"]})
cfg['crisisGap'] = [2, 12]

# the old "this turns the season" stops are untrue now (only Wait turns it): they go
for r in K.rooms.values():
    for h in r['hotspots']:
        for verb, rules in h.get('actions', {}).items():
            if isinstance(rules, list):
                h['actions'][verb] = [x for x in rules if not (isinstance(x, dict) and any(isinstance(d, dict) and str(d.get('set', '')).startswith('fadeWarn_') for d in x.get('do') or []))]
def retext(o):
    if isinstance(o, dict): return {k: retext(v) for k, v in o.items()}
    if isinstance(o, list): return [retext(x) for x in o]
    if isinstance(o, str) and '<b>The seasons</b> turn when the work of each one is done, not on a clock.' in o:
        return o.replace('<b>The seasons</b> turn when the work of each one is done, not on a clock.',
                         '<b>The seasons</b> turn when the work of each one is done, not on a clock, and only when you let a day go by (Wait). Nothing you do by hand turns one.')
    return o
for k in list(cfg): cfg[k] = retext(cfg[k])

# ====================================================================== 4. NEXT
st = step_of('arrow on the string')
st['ready'] = ANY(LS, F('stagDone'), F('th8'))
st['waitText'] = "The north field, at summer's end. Yoshua's note says the pale one comes then, and not before."
st['waitWhy'] = "Whatever you meet there before then is only passing through."
st = step_of('Where does the ditch go')
st['ready'] = ANY(V('stay'), F('tracksRead'), F('th6'))
st['waitText'] = "The ditch runs downhill all day. Whatever is at the bottom of it wants someone who can sit still, and that hasn't come to you yet. It will."
st['waitWhy'] = "Tend the barn and the beds."

K.save()
print('r14pace ok')
