"""Round 13, flow: the middle of the year gets as good as its ends. Runs last in the chain (after r12fix).
unstory.py puts the content back at the start of every chain run, so the in-place edits here are redone each run;
everything added is tagged 'r13flow'. Engine (js/engine.js, js/grip.js) gains:
  - conditions {"verb": v} / {"notVerb": v}: that way of being is (not) on your bar now;
  - config.notYet: a puzzle tried before you hold the way that solves it says so, honestly, a little further each
    time, never the same line twice running (lines escalate, then a tail turns over);
  - event "crisis": a new trouble comes at most once a day and six steps after the last (S.crisis), each with a cue;
  - event "scene": an arrival is its own step (nothing else piles on, no puzzle announcements that step);
  - the Thread closes a step out loud ("✓ ...") before the next Next;
  - grip: a verb leaves at most once a day and ten steps after the last (S.gripLoss), each with its own small
    scene first (config.grip[].ritualText); at most one verb goes faint per step.

1. NOT YET. Puzzles open only once you hold the way that solves them (the cellar shape: Soften; the kite and the
   narrow crock: Release; the ducks, the heron, Bigu, the stones, the echo: Stay; the hen: Ask). Tried early, the
   shape, the kite and the crock answer with escalating "not yet" lines. The river tracks and the orchard share
   point at what they want; in Early Summer, staying by the canes and leaving the rest is a share (Release isn't
   yours yet), so the waxwing step closes.
2. STRANGERS ARRIVE ON SCREEN. Jeda and Oli (twice), Wendall, Berry, Ruth and Eli each come with a cue wherever you
   are (a voice from the gate path, an engine on Gate Road, humming along the ditch, a truck idling); they meet you
   in the yard when you come, as a scene of its own, and wait. Ask them; decide with your verbs. If you leave them
   waiting two days, they tell you to your face, and only go (or settle in) while you're there to see it.
   Emma's smoke rises from the ring before you find her there. Berry is a choice now, not a given.
3. PACING. The troubles of the summer are crises: one a day, each with its own cue (the swarm's roar from the
   orchard, Bramble's wrong bleat from the barn). Verb losses are spaced a day apart, each with a small scene;
   the low door takes Take only (Make leaves later, on its own).
4. NEXT. Stale steps fixed: the frost step closes when the frost has come; "the first freeze" never shows before
   Late Summer. Solved steps are closed with a ✓ line (engine).
5. COMPOST. Lay the first layer by the ghost pile's bands; after that your hands know it, and one more armful
   brings the barrow round and lays the rest in one go.
6. THE KITE. Looking twice and listening point at the knots: the kite pulls to go; the knots hold it.
7. SENTENCES. Each season has one sentence of marks you read and then perform: Early Summer, over the duck-house
   door (open hand, eye: Ask, then Stay); High Summer, burned in the old fork's handle (ring, eye, palm: Listen,
   Stay, Soften at the last forkful); Late Summer, scratched on the fire ring's hearthstone (eye, ring, circle:
   Stay, Listen, Release at the vigil). Saying one through is its own moment, and the Patterns page keeps it.
"""
from chainlib import *
import json

T = 'r13flow'
K = Kit(T)
cfg = K.cfg
NOT = lambda c: {"not": c}
CNT = lambda c, op, n: {"count": [c, op, n]}
V = lambda v: {"verb": v}
NV = lambda v: {"notVerb": v}
SS = lambda *f: {"stepsSince": list(f)}


def ev(eid):
    return next(e for e in cfg['events'] if e['id'] == eid)


def thread():
    return next(q for q in cfg['quests'] if q.get('tag') == 'thread')


def step_of(prefix):
    return next(s for s in thread()['steps'] if s['t'].startswith(prefix) or prefix in s['t'])


def acts_of(rid, hid, verb):
    h = K.hs(rid, hid); a = h.setdefault('actions', {}).get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    h['actions'][verb] = a
    return a


def strip_room(cond):
    """drop a {"room": [...]} test from an event's `if`"""
    if isinstance(cond, dict) and 'all' in cond:
        return ALL(*[strip_room(c) for c in cond['all'] if not (isinstance(c, dict) and list(c) == ['room'])])
    return cond


# ====================================================================== 1. NOT YET
cfg['notYet'] = [x for x in cfg.get('notYet', []) if x.get('tag') != T]


def not_yet(rid, hid, verbs, ready, lines, tail, do=None, cond=None):
    e = {"tag": T, "room": rid, "hs": hid, "verbs": verbs, "ready": ready, "lines": lines, "tail": tail}
    if do: e['do'] = do
    if cond: e['if'] = cond
    cfg['notYet'].append(e)


# --- the shape past the bins wants Soften
not_yet('cellar', 'r9_shape', ['stay', 'listen', 'ask', 'take', 'open', 'use', 'make', 'close'], V('soften'), [
    "You stay, facing it. It stays, facing you. Neither of you moves. After a while your heart says go back up the steps. "
    "You don't, not at once. But nothing changes, and you start to understand that nothing you can do from here will change it.",
    "You come a step closer than last time. The shape is exactly as it was. Whatever this asks of you, it isn't nearer, "
    "or louder, or braver. You don't know yet what it is.",
    "Your hand wants a lantern, a stick, a name to call out. None of those is it. Whatever would let you see this properly is a way of "
    "looking, and you haven't got it yet. It's somewhere further on in the year.",
    "You leave it be, and on the stairs you notice: it hasn't moved in all the times you've come down. Whatever it is, it isn't in a hurry. "
    "Neither, it turns out, are you.",
], [
    "It's still there, crouched past the bins. You nod to it, the way you'd nod to a neighbor you haven't met yet.",
    "You don't try anything this time. You only check that it's there. It is.",
    "The bins, the dark, the shape. Your eyes slide off it the way they always do. Some day they won't.",
], do=[sset('r9_shapeSeen', 'r9_shapeFaced')], cond=NF('r9_coatSeen'))

# the not-yet lines carry the shape now; r13bugs' one 'stay again' line would contradict them once Soften is yours
_sh = K.hs('cellar', 'r9_shape')['actions']
_sh['stay'] = [r for r in _sh.get('stay', []) if not (isinstance(r, dict) and r.get('tag') == 'r13bugs')]

# --- the kite wants Release (the doing verbs keep their own answer: pulling cracks a rib and tightens Take)
not_yet('river', 'r9_kite', ['stay', 'ask', 'listen', 'soften'], V('release'), [
    "You stand under the cottonwood with the string in your hand. Up there the kite leans into every gust. Down here the knots on the low limb "
    "hold it, tight as a fist. Whatever it wants, it isn't more pulling, and it isn't waiting.",
    "You look from the kite to the knots and back. There's one thing this wants, and your hands don't know how to do it yet. "
    "It's a way of opening them you haven't learned.",
    "The string hums against your palm. You could stand here all day. It will still be tied off at the bottom, and you'll still be holding on.",
], [
    "The kite, the branch, the knots. Not yet.",
    "The tail is still wound three times round the branch, waiting for the day your hands can let go of something.",
    "You leave the string where it is. It'll keep.",
], do=[sset('r9_kiteSeen', 'r9_kiteHeld')], cond=NF('r9_kiteFree'))

# --- the narrow crock wants Release; stuck, you twist free empty-handed on the third try
UNSTICK = {"rules": [{"if": CNT('ny_r9_crock', '>=', 3), "do": [unset('r9_crockStuck')]}]}
not_yet('pantry', 'r9_crock', ['take', 'open', 'make', 'close', 'stay', 'ask'], V('release'), [
    "You twist. The neck of the crock holds your wrist like a cuff. It isn't the crock holding you. It's your fist.",
    "You pull, and pull, and your fist only gets bigger for it. Whatever gets you out of this, it isn't a harder pull.",
    "In the end you work your hand free by turning it, slowly, empty, knuckles scraped raw. The roll is still at the bottom. "
    "There's a way to have it, and you haven't got it in you yet.",
], [
    "Your fist again, and the cuff of the neck again. You know this one now. You turn your hand out, slowly, empty.",
    "The roll at the bottom, the narrow neck, your own hand. You turn it out empty and leave it for another day.",
], do=[UNSTICK], cond=F('r9_crockStuck'))

# --- puzzles open only once you hold the way that solves them
NEEDS = {'r9_shape': 'soften', 'r9_kite': 'release', 'r9_crock': 'release', 'ducks': 'stay', 'heron': 'stay',
         'bigu': 'stay', 'sunrise': 'stay', 'echowell': 'listen', 'r9_hen': 'ask'}
for p in cfg['puzzles']:
    if p['id'] in NEEDS:
        p['opens'] = ALL(p['opens'], V(NEEDS[p['id']]))

# --- the river tracks point at waiting; the stall nudges at the river say so plainly
K.rules('river', 'tracks', 'look',
        R("Fresh ones over yesterday's, again. Whoever comes here doesn't come while you're looking for them. "
          "They come to someone who's still. The mud at the edge is pressed flat in one place, where somebody used to crouch.",
          i=ALL(F('tracksLooked'), NF('tracksRead'), {"phase": "Early Summer"})))
s12 = step_of('Where does the ditch go all day')
s12['stallHere'] = ["At the water's edge the tracks are fresh again, and beside them a flat place pressed into the mud, the size of someone crouching.",
                    "Bigu, or something like her, has sat by the tracks so long the mud holds her shape. Whatever comes here comes to whoever waits."]
s12['stall'] = ["The ditch runs downhill all day toward the willows. Whatever is at the bottom of it is still there, still coming to drink.",
                "A leaf on the ditch, going the way everything in it goes: down, past the willows, toward a sound like a river."]

# --- the fruit share: before Release is yours, staying and leaving the rest is the share
SHARE_FX = [sset('r9_shared'), ripple("You left a share of the fruit for whoever else was waiting on it.", "orchardShare")]
K.rules('orchard', 'berries', 'stay',
        R("You sit by the canes a long while and don't pick another berry. Waxwings drop onto the fence one by one, sleek, masked, polite, "
          "and when they see you've stopped, they come down into the canes. What you leave is what they get. You leave it.",
          *SHARE_FX, i=ALL(F('gotBerries'), NF('r9_shared'), NF('r11_bare'), NV('release'))))
K.rules('orchard', 'apples', 'stay',
        R("You sit under the old trees until the light goes long, and you don't pick. Waxwings work the high branches, and at dusk something "
          "heavier shakes a limb at the far end of the row. Not all of it is yours. It never was. You leave it where it hangs.",
          sset('orchardWatched'), *SHARE_FX, i=ALL(ANY(F('gotBerries'), F('gotApples')), NF('r9_shared'), NF('r11_bare'), NV('release'))))

# ====================================================================== 2. STRANGERS ARRIVE ON SCREEN
WAITS = " They'll wait."


def arrival(eid, cue_id, cue_text, room='land'):
    """the arrival event becomes a scene in `room`, after a cue heard from anywhere"""
    e = ev(eid)
    base = strip_room(e['if'])
    K.event({"id": cue_id, "crisis": True, "if": ALL(base, NF(cue_id)), "text": f'<span class="calling">{cue_text}</span>', "do": [sset(cue_id)]})
    e['if'] = ALL(base, F(cue_id))
    e['room'] = room
    e['scene'] = True
    return e


def leaving(eid, wait_id, at_mark, waiting, warn_text, go_text=None):
    """a departure (or a settling in) happens only in the yard, with you there, after they've said so to your face"""
    K.event({"id": wait_id, "room": "land", "scene": True, "if": ALL(waiting, {"elapsed": [at_mark, 2]}, NF(wait_id)),
             "text": warn_text, "do": [sset(wait_id), {"markStep": wait_id}]})
    e = ev(eid)
    e['if'] = ALL(waiting, F(wait_id), SS(wait_id, '>=', 3))
    e['room'] = 'land'
    e['scene'] = True
    if go_text: e['text'] = go_text


# --- Jeda and Oli, the first time
JW = ALL(F('r11_jeda'), NF('riverasDone'))
j = arrival('riveras', 'r13_jedaCue', "From down by the gate path, a child's voice: \"Hello? Hello, the house?\" Then a woman's, hushing him. Someone is waiting at the gate.")
j['text'] = j['text'] + WAITS
leaving('r11_jedaGo', 'r13_jedaWarn', 'r11_jedaAt', JW,
        "Jeda has the pack on her shoulders now, and Oli is still at the rail with Bigu. \"We'll go when the shade reaches the gate,\" Jeda says to you, "
        "not unkindly, \"if nobody says otherwise.\" The shade is a few steps off.",
        "The shade reaches the gate. Jeda fills their bottle at the trough and they go on down the road, Oli looking back at the goats until the bend. "
        "You watched them go. Nobody said no. Nobody said anything.")
# --- Jeda and Oli, again
JB = ALL(F('r11_jedaBack'), NF('r11_jedaBackDone'))
jb = arrival('jedaReturns', 'r13_jedaBackCue', "On the wind from the gate, a voice you know: Jeda's, saying Oli's name, tired. They've come back.")
leaving('r11_jedaGo2', 'r13_jedaBackWarn', 'r11_jedaBackAt', JB,
        "Jeda is standing now, the pack on. \"I said I wouldn't ask twice,\" she says, to you, looking at you. \"I'm not asking. I'm telling you we're going.\" Oli doesn't look up from the goats.",
        "When the shade reaches the gate they go, without looking back this time. The path is empty, and you were here to see it.")
# --- Wendall
WW = ALL(F('r11_wendall'), NF('wendallHere'))
w = arrival('wendallArrives', 'r13_wendallCue', "An engine, grinding up Gate Road, coughing. It stops at your gate, and doesn't go on.")
w['text'] = ("An old van stands at the gate, steaming. A man climbs out with white in his beard and sawdust in the white. \"Wendall,\" he says. "
             "\"Saw your smoke from the county road. I can build anything with a roof. I'll sleep in the van. Mind if I stay a while?\" "
             "He stands on his side of the gate with his cap in his hands, and waits.")
leaving('r11_wendallIn', 'r13_wendallWarn', 'r11_wendallAt', WW,
        "Wendall is still at the gate, cap still in his hands. \"I'll sleep in the van tonight, if it's all the same to you,\" he says. \"You can tell me in the morning.\" "
        "He looks at the latch, and then at you.",
        "Morning, and Wendall's van is still at the gate. There's split kindling by the woodpile that wasn't there. He looks at you over it, still asking, "
        "and you nod, because you never said go. One night becomes a week.")
# --- Berry: a choice now
BW = ALL(F('r13_berryWait'), NF('berryHere'), NF('r13_berryOn'))
b = arrival('berryArrives', 'r13_berryCue', "Down along the ditch, someone is humming, coming closer: a tune you almost know.")
b['if'] = ALL(b['if'], NF('r13_berryWait'))
b['text'] = ("Someone is walking up the ditch from the county road, a seed bag on one hip, humming something you almost know. \"Berry,\" they say, "
             "and look past you at the beds. \"I trade seeds. And work. Mostly I just like gardens somebody loves.\" They sit down on the ditchbank "
             "with the seed bag in their lap, and wait to see what you'll say.")
b['do'] = [sset('r13_berryWait'), mark('r13_berryAt')]
BERRY_IN = [sset('berryHere'), {"companion": "Berry"}, meter(spirit=1), ripple("Berry came up the ditch humming, and you said stay.", "berry")]
IN_T = "\"Stay,\" you say. Berry's face opens. They stay for supper, and then for the season, and then nobody talks about leaving."
K.hotspot('land', {"id": "r13_berry", "name": "Berry, on the Ditchbank", "rect": [980, 700, 150, 210], "if": BW, "actions": {
    "look": [R("Someone thin and sunburned, sitting on the ditchbank with a cloth seed bag in their lap, humming. Their eyes keep going past you to the beds.")],
    "ask": [R("You ask what they're after. \"Somewhere to put these,\" Berry says, patting the bag. Beans in it, by the sound: dozens of kinds. "
              "\"And somewhere to be useful. I'm good with tomatoes. Bad with goats.\" They wait.")],
    "speak": [R("\"Nice ditch,\" Berry says. \"Somebody dug it right.\" They hum another bar. They're waiting for you to say something that matters.")],
    "listen": [R("The tune is old, with a turn in it you know from somewhere. Seeds whisper in the bag when they shift it on their knee.")],
    "stay": [R("You sit on the ditchbank too, a little way off. Berry hums. The water goes by. Nobody has decided anything yet, and it's yours to decide.")],
    "soften": [R("You stop seeing a stranger with a bag. You see someone who walks the ditches looking for gardens somebody loves, and stopped at yours.")],
    "open": [R(IN_T, *BERRY_IN)], "release": [R("You let go of the arithmetic of one more mouth. " + IN_T, *BERRY_IN)],
    "take": [R("You take the seed bag to carry it in. " + IN_T, *BERRY_IN)], "make": [R("You make up a bed in the hayloft without being asked. " + IN_T, *BERRY_IN)],
    "close": [R("\"Not this year,\" you say. Berry nods as if they'd guessed, and presses a twist of bean seed into your hand anyway. \"For the beds,\" they say, and go on "
                "down the ditch, humming. You watch them to the willows.", sset('r13_berryOn'), meter(spirit=-1),
                ripple("Berry came up the ditch humming, and you sent them on with thanks.", "berry"))],
}})
K.rules('land', 'r13_berry', 'use', R("Berry looks at it kindly. \"Keep it. I'm only after somewhere to be useful.\"", w='*'))
K.event({"id": "r13_berryWarn", "room": "land", "scene": True, "if": ALL(BW, {"elapsed": ['r13_berryAt', 2]}, NF('r13_berryWarn')),
         "text": "Berry is still on the ditchbank at supper, the seed bag for a pillow. \"I'll stay the night here, if that's all right,\" they say to you. \"You can tell me tomorrow.\"",
         "do": [sset('r13_berryWarn'), {"markStep": 'r13_berryWarn'}]})
K.event({"id": "r13_berryIn", "room": "land", "scene": True, "if": ALL(BW, F('r13_berryWarn'), SS('r13_berryWarn', '>=', 3)),
         "text": "In the morning there are weeds pulled along the bean row and Berry asleep in the hay. You set out a second bowl without deciding to. "
                 "They stay for the season, and nobody talks about leaving.",
         "do": BERRY_IN})
# --- Emma: smoke rises from the ring before you find her there
em = ev('emma_arrives')
K.event({"id": "r13_emmaCue", "crisis": True, "if": ALL(em['if'], NOT({"room": "fire"}), NF('r13_emmaCue')),
         "text": '<span class="calling">Across the pond, thin blue smoke rising from the fire ring. You didn\'t light it.</span>', "do": [sset('r13_emmaCue')]})
em['scene'] = True
# --- Ruth and Eli
r = ev('visitArrives')
RB = strip_room(r['if'])
K.event({"id": "r13_ruthCue", "crisis": True, "if": ALL(RB, NOT({"room": ["gate", "land"]}), NF('r13_ruthCue')),
         "text": '<span class="calling">Down on Gate Road a truck engine idles, and doesn\'t pass. Someone has stopped at your gate.</span>', "do": [sset('r13_ruthCue')]})
r['if'] = ALL(RB, {"room": ["gate", "land"]})  # they meet you at the gate or in the yard, whichever you come to first
r['scene'] = True
r['text'] = r['text'] + WAITS
rg = ev('r10_ruthGone')
rg['room'] = 'land'
rg['text'] = "The pickup is gone from the gate. On the top rail, laid straight, a chokecherry branch, the way Ruth pulled one down for Eli."
# --- Jeda and Oli coming back with salt: in the yard, with you there
rr = ev('riverasReturn')
rr['room'] = 'land'; rr['scene'] = True

# ====================================================================== 3. PACING: troubles one a day, each with a cue
for eid in ('r9_brood', 'r10_hawkSign', 'sk_coyCue', 'hailWarn', 'r10_windCue', 'rk_bearsign', 'smoke_back', 'oldOne'):
    ev(eid)['crisis'] = True
sw = ev('r9_swarm')
K.event({"id": "r13_swarmCue", "crisis": True, "if": ALL(sw['if'], NOT({"room": "orchard"}), NF('r13_swarmCue')),
         "text": '<span class="calling">From the orchard, a roar like rain coming, though the sky is clear. It doesn\'t stop.</span>', "do": [sset('r13_swarmCue')]})
sw['if'] = ALL(sw['if'], ANY(F('r13_swarmCue'), {"room": "orchard"}))
sw['crisis'] = True; sw['cue'] = 'r13_swarmCue'  # once its cue was heard, the swarm is that same trouble: it doesn't wait another day
# (r13bugs: the swarm lifts 14 steps after it hangs, so the hang itself must not be held back behind its own cue)
gs = ev('goatSick')
K.event({"id": "r13_bramCue", "crisis": True, "if": ALL(gs['if'], NOT({"room": "barn"}), NF('r13_bramCue'), NF('r11_sick')),
         "text": '<span class="calling">From the barn, Bramble\'s bleat, once, and wrong: low and flat, not like her.</span>', "do": [sset('r13_bramCue')]})
gs['if'] = ALL(gs['if'], ANY(F('r13_bramCue'), {"room": "barn"}))
gs['crisis'] = True; gs['cue'] = 'r13_bramCue'

# --- verb losses: one a day, each its own small scene
RITUAL = {
    'make': "You sit down on the chopping block and look at your hands as if they were someone else's: the burn from the stove door, the split nail from the fork, "
            "clay still in the creases. They made a summer. You fold them in your lap, the way you'd fold a letter you won't send.",
    'use': "You reach for the bucket by the door and stop with your hand on the bail. It's already full. The cistern filled it; the pile warmed the beds; "
           "the beds fed the pail. Everything here is already being used, by everything else. You let the bail down gently.",
    'open': "Passing the gate, you lay your palm flat on the top rail, the way the low door taught you, and leave the latch alone. "
            "It swings a hand's width on its own, toward you, and stops.",
    'take': "Your hand closes on nothing, out of habit, and you watch it do it, and let it open again.",
    'clock': "You go to scratch the day's mark on the doorframe, and can't think which mark it would be. You put the nail back in your pocket.",
}
for g in cfg['grip']:
    if g['verb'] in RITUAL: g['ritualText'] = RITUAL[g['verb']]
# the low door takes Take; Make leaves later, on a day of its own
for h in K.room('cellar')['hotspots']:
    for verb, rules in (h.get('actions') or {}).items():
        if not isinstance(rules, list): continue
        for rl in rules:
            if not isinstance(rl, dict): continue
            for d in rl.get('do', []) or []:
                if isinstance(d, dict) and d.get('gripGo') == ['take', 'make']:
                    d['gripGo'] = ['take']

cfg['lossReserve'] = [{"room": "cellar", "if": ALL(NF('deepOpen'), {"gripGhost": "take"})}]

# ====================================================================== 4. NEXT: never stale
s17 = step_of('The first freeze will come at night')
s17['show'] = ANY({"phase": "Early Fall"}, ALL(F('deepOpen'), {"phase": "Late Summer"}), F('winterFireLaid'))  # (r13bugs: or once the winter fire is laid)
s25 = step_of('The air smells of a frost')
if '"before": "First Frost"' not in json.dumps(s25['show']):
    s25['show'] = ALL(s25['show'], {"before": "First Frost"})  # once the frost has come, the step about a frost to come is gone (r13bugs may have done it)
s26 = step_of('On the hill, at night')
s26['show'] = ANY(s26['show'], ALL({"phaseIs": "First Frost"}, F('noticedFine')))

# ====================================================================== 5. COMPOST: one trip a material, then the barrow
BROWN_GREEN = ['leaves', 'straw', 'scraps', 'manure_bucket']
REST = ("Your hands know the rhythm now. You bring the barrow round: one trip to the leaf drift, one to the bales, one to the scrap pail, and lay it the way "
        "the ghost pile was laid, thick brown, thin green, thick brown, thin green. The pile stands about 3 by 3 by 3 feet: big enough to hold its own heat. "
        "Move it to the hot bay: a pitchfork and two pairs of hands.")
REST_FX = [take(['leaves', 'straw', 'scraps']), {"swapIf": ["manure_bucket", "bucket"]}, {"reset": "r9_b"}, clock(0.5), skill('compost_ratio'), {"hands": "compost"}]
for n_now, incs in ((1, 2), (2, 1)):
    rl = R(REST, *([{"inc": "layers"}] * incs), *REST_FX, i=ALL(CNT('layers', '==', n_now), CNT('r9_b', '==', 0), NOT(F('hotPile'))))
    for it in BROWN_GREEN:
        K.rules('compost', 'buildbay', 'use', dict(rl, **{"with": it}))
    K.rules('compost', 'buildbay', 'make', rl)
K.hint('compost', "One good layer on the boards, laid like the ghost of the old pile. Your hands remember how it went.", ALL(CNT('layers', '==', 1)))

# ====================================================================== 6. THE KITE: an observation that points at the answer
K.rules('river', 'r9_kite', 'look',
        R("You follow the string down with your eyes. Up top the kite pulls to go, hard, with every gust. Down here it's tied off to the low limb in a fist of knots. "
          "Two things holding one kite: the branch, and whoever tied those knots. Only one of them is a knot you could undo.",
          sset('r13_kiteKnots'), i=ALL(F('r9_kiteSeen'), NF('r9_kiteFree'))))
K.rules('river', 'r9_kite', 'listen',
        R("The string hums in the wind like a plucked wire, all that pull running down to the knots on the low limb and stopping there.",
          sset('r9_kiteSeen'), i=NF('r9_kiteFree')))

# ====================================================================== 7. A SENTENCE EACH SEASON
signs = cfg.setdefault('glyphSigns', [])
signs[:] = [s for s in signs if s.get('tag') != T]
pats = cfg.setdefault('patterns', [])
pats[:] = [p for p in pats if p.get('tag') != T]


def sentence(sid, text, seen, done, said_text, pat_glyph, pat_title):
    signs.append({"tag": T, "id": sid, "text": text, "when": F(seen), "done": F(done)})
    K.event({"id": sid + '_said', "if": ALL(F(seen), F(done)),
             "text": f'<span class="pattern">{said_text}</span>', "do": [evo(1)]})
    pats.append({"tag": T, "id": sid, "glyph": pat_glyph, "title": pat_title, "when": ALL(F(seen), F(done))})


# Early Summer: the duck-house door. Ask, then Stay.
K.rules('land', 'ducks', 'look',
        R("Over the low door of the duck house, burned small into the lintel: an open hand, then an eye. Under them, in crayon, a slug, and a sun coming up.",
          sset('r13_duckMarks'), i=ALL(NF('r13_duckMarks'), NF('duck_done'), {"act": 2})))
sentence('r13_duck', "Over the duck-house door: ✋ then 👁. A crayon slug, a sun coming up.", 'r13_duckMarks', 'duck_done',
         "✋ 👁 You asked, and you stayed, and the ducks did the rest. Over the duck-house door the two marks look darker, as if someone had gone over them.",
         'eye', "Ask the ones who know, then stay up with them")
# High Summer: the last forkful. Listen, Stay, Soften.
K.rules('compost', 'r12_wheel', 'look',
        R("The last forkful you turned, steaming on top of the hot bay. Everything you've handled this summer, in one forkful. The old fork stands in it, and burned "
          "into its handle, worn nearly smooth by hands, three marks: a dot in a ring, an eye, an open palm.", sset('r13_forkMarks'), i=NF('r13_forkMarks')))
sentence('r13_fork', "Burned into the old fork's handle: ⊙, 👁, 🖐.", 'r13_forkMarks', 'loopClosed',
         "⊙ 👁 🖐 Listen, stay, soften. The fork's handle is warm where the marks are.",
         'circle', "Hear it go round, watch it go round, stop keeping score")
# Late Summer: the hearthstone. Stay, Listen, Release.
K.rules('fire', 'ring', 'look',
        R("The ring, and on its flat hearthstone, scratched with a nail and blackened by years of fires: an eye, a dot in a ring, a circle, and a little crayon moon over them.",
          sset('r13_hearthMarks'), i=ALL({"act": 3}, F('fireMade'), NF('nightVigil'), NF('r13_hearthMarks'))))
sentence('r13_hearth', "On the fire ring's hearthstone: 👁, ⊙, ◯, under a crayon moon.", 'r13_hearthMarks', 'nightVigil',
         "👁 ⊙ ◯ Stay, listen, let it go. In the gray morning the marks on the hearthstone are the only warm thing in the ring.",
         'eye', "Sit up with the night and let the fire go")

K.save()
