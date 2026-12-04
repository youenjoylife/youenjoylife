"""Round 10, acts: the last numbered menus become verb acts, the journal can be written in, the lantern
matters, the five hollows over the low door are a puzzle you decode, Breath on Glass goes somewhere, and
the winter fire is laid in order again.

Runs after r9verbs (after r10clues when it's in the chain). unstory.py puts the content back at the start
of every chain run, so the in-place edits here are redone each run; everything added is tagged 'r10acts'.

1. MENUS -> ACTS (the model is Amiya's kite: a wrong verb has a cost you can see, the right ones in order):
   - The pale stag: reaching for it startles it (twice and it's gone), Ask is refused, Stay, then Soften,
     then Release lets it go up the draw (the trail north). The bow still works the old way.
   - The hail: while it falls you run (any doing verb, the cloth if you have it) or you stay; walk away
     and it falls without you. After it, the wreck: Take/Make pulls it and sows again, Soften shows what's
     still alive (then your hands keep the living), Stay or Release waits.
   - Delia's letters: what you make of them is what you do at the hill she meant (Soften: she saw
     something real; Stay: it's the whole question; Release: tired eyes at dusk).
   - The deer by the road: Take what it gives (only if you've been taught), Make a grave, Stay or Release
     and leave it to the crows. Ask gets nothing.
   - Ruth and Eli: Stay (walk with them), Use water or something you grew, Release (let them be). Each
     has its own result. Doing verbs make you a tour guide (a cost on the bar).
   The very last choice, at the circle, stays a menu (Stay); Be goes straight through.
2. Write back in the journal: every Me/You page has a "You:" line in the Notebook with replies to tap;
   the reply shows next season on the earlier page in the family's hand. A writing desk in the front
   room opens the page that's waiting. The old front-room question menus are gone.
3. The lantern: lit with any carried fire (ember pot, candles, the hand drill), by Use or any doing verb
   or Ask. The lit stove gives up a coal in a pot. Only by lantern light can the hollows over the low
   door be read; in the dark the door can't be answered.
4. The five hollows (hand, circle, eye, palm, dot in a ring) are the Patterns' own marks; each answers
   one verb (Ask, Release, Stay, Soften, Listen). Scratched under them: eye, palm, circle. Stay, then
   Soften, then Release opens it; anything else in between puts the light out. The dust words (TAKE,
   MAKE) still block until those verbs loosen, and their fallbacks still hold.
5. Breath on Glass: its hidden steps show a line; its end opens the smoke behind the second hill as a
   place to walk to (their fire, still warm, and a coal you can carry); it fades at the frost.
6. The winter fire: tinder, kindling crossed over, dry wood, then the damper, in that order, with any
   verb bar. Wrong order teaches and keeps the piece.
"""
import json
from chainlib import *
from chainlib import _load, _save

T = 'r10acts'
K = Kit(T)
cfg = K.cfg
skills = _load('skills.json')
for k in [k for k, v in skills.items() if v.get('tag') == T]: del skills[k]

DOING = ('take', 'use', 'open', 'make', 'close')
GRASP = lambda v: {"grasp": v}
LETGO = lambda v, key: {"letgo": [v, key]}


def ev(eid):
    return next(e for e in cfg['events'] if e['id'] == eid)


def addtext(e, t):
    if t not in e['text']: e['text'] += t


def doing(rid, hid, rule_fn):
    """the same act for every doing verb (use: empty-handed and with anything)"""
    for v in DOING:
        K.rules(rid, hid, v, rule_fn())
    K.rules(rid, hid, 'use', dict(rule_fn(), **{"with": "*"}))


def early(rid, *hids):
    er = K.room(rid).get('early')
    if er is None: return
    for h in hids:
        if h not in er: er.append(h)


# ====================================================================== 1. MENUS -> ACTS
# ---------------------------------------------------------------- the pale stag
stag = ev('stag')
stag['do'] = [d for d in stag['do'] if 'choice' not in d]
for d in stag['do']:
    if 'set' in d: d['set'] = ['stagHere']
addtext(stag, " It doesn't run. It's waiting for something.")
STAG = ALL(F('stagHere'), NF('stagDone'))
BOW = ALL(STAG, {"has": "bow"}, NF('r10_bowDown'))
GONE = ("You go at it, hand out, the way you'd go for a horse that won't be caught. It finishes looking at you. Then it turns and walks through the backstop "
        "as if the earth were fog. Where it stood, nothing: no track, no trail. Only the grass, flattened, slowly standing back up.")
STARTLE = ("You take a step toward it with your hand out. It steps back, once, and the grass where it stood stands up again behind it. "
           "It's still watching. Not your hand. You.")
FOLLOW = ("You let it go. You don't follow, and you don't need to. It walks up the draw, unhurried, and stops once at the trees to look back at you, the way a person would. "
          "Then it's gone. Where it stood: a salt lick, and a trail running north.")
SHOOED_DO = [unset('stagHere'), sset('stagShooed', 'stagDone'), meter(spirit=-1), GRASP('take'),
             ripple("You reached for the pale stag. It went through the backstop like fog, and left no trail.", "stag")]
FOLLOW_DO = [unset('stagHere'), sset('stagFollowed', 'stagDone'), evo(3), meter(spirit=2), LETGO('take', 'stag'),
             ripple("You stood still, and saw it, and let it go. The pale stag left you a trail north.", "stag")]
for v in DOING:
    K.rules('range', 'stag', v, R(GONE, *SHOOED_DO, i=ALL(STAG, F('r10_stagStartled'))),
            R(STARTLE, sset('r10_stagStartled'), GRASP('take'), i=STAG))
K.rules('range', 'stag', 'use',
        R("The stag isn't there. The arrow flies into the hollow cottonwood. A hum, then bees like smoke. You run. The board was right: KNOW WHAT'S BEHIND IT.",
          unset('stagHere'), sset('stagMissed', 'wildHive', 'stagDone'), meter(spirit=-1), GRASP('take'),
          ripple("Your arrow missed the stag and hit a wild hive.", "stag"), w='bow', i=ALL(BOW, {"roll": ["stagArrow", 50]})),
        R("You nock and draw. The stag kneels, and changes: an old mule deer buck, teeth worn to the gums. He wouldn't have seen another winter. You and {friend} carry him down on a pole to hang in the butchery. Meat for the cold months, when the work is done.",
          unset('stagHere'), sset('stagTaken', 'carcassDeer', 'stagDone'), meter(food=3), GRASP('take'),
          ripple("The pale stag was an old buck. He fed you all winter.", "stag"), w='bow', i=BOW),
        R(GONE, *SHOOED_DO, w='*', i=ALL(STAG, F('r10_stagStartled'))),
        R(STARTLE, sset('r10_stagStartled'), GRASP('take'), w='*', i=STAG))
K.rules('range', 'stag', 'look',
        R("Up the draw, half in the mist, the stag stands with its head low over the salt, the way an old animal eats: slowly, as if every mouthful were the last of a long list.", i=ALL(STAG, F('r10_stagSoft'))),
        R("It has walked a little way up the draw, and stopped, and it's looking back at you, the way a person would. Waiting.", i=ALL(STAG, F('r10_stagStill'))),
        R("A stag the color of bone, in a mist that wasn't there. Too big. It looks straight at you, and at the bow in your hand.", i=BOW))
K.rules('range', 'stag', 'ask', R("You ask it to stay. It lowers its antlers to the grass, slowly, and lifts them, and the mist thickens between you. It won't be asked. Asking is a kind of reaching.",
                                  sset('r10_stagAsked'), i=STAG))
K.rules('range', 'stag', 'listen', R("Its breath, long and slow. The grass bows when it breathes out and stands when it breathes in. Behind you, nothing: the whole range is holding still with you.", i=STAG))
K.rules('range', 'stag', 'stay',
        R("You stand still. It watches the bow in your hand, not you. Leave the bow.", i=BOW),
        R("You stay. It doesn't come closer. It's waiting for something you haven't done yet.", i=ALL(STAG, F('r10_stagStill'))),
        R("You stand still and just look at it. It walks up the draw a little way, and stops, and looks back at you, the way a person would. Waiting.",
          sset('r10_stagStill'), i=STAG))
K.rules('range', 'stag', 'soften',
        R("You stop seeing an omen, or meat, or a ghost. You see an old animal, very tired, very calm, who has walked this draw every fall of his life. He lowers his head to the salt.",
          sset('r10_stagSoft'), i=ALL(STAG, F('r10_stagStill'), {"not": BOW})),
        R("You try to let your eyes go soft, but you're braced: half ready to run, half ready to follow. It can tell. It hasn't moved, and it's waiting for you to stand still.",
          i=STAG))
K.rules('range', 'stag', 'release',
        R("You unstring the bow and lay it in the grass at your feet, and stand there with both hands empty. The stag looks at you now. Only you.", sset('r10_bowDown'), i=BOW),
        R(FOLLOW, *FOLLOW_DO, i=ALL(STAG, F('r10_stagSoft'))),
        R("You let it go. It doesn't go anywhere. You can't let go of something you haven't really seen yet.", i=STAG))
K.rules('range', 'stag', 'be', R(FOLLOW, *FOLLOW_DO, i=STAG))
early('range', 'stag')

# ---------------------------------------------------------------- the hail
HAILED = [{"if": {"flag": "hailCover"}, "text": "Under the hail cloth, the tomatoes stand untouched.", "do": []},
          {"if": {"notFlag": "hailCover"}, "text": "The tomatoes are shredded to the stalks.", "do": [sset('tomatoesHailed')]}]
WRECK_IN = {"rules": [R("<span class=\"down\">Then sun, on a ruin.</span> Chard in ribbons, squash leaves like lace, beans stripped.",
                        sset('hailDone'), mark('hailDay'), {"rules": HAILED}, sset('r10_wreck'), i=NF('hailDone'))]}
fear = ev('st_hailFear')
fear['do'] = [sset('r10_hailNow')]
addtext(fear, " The cloth is on the shed wall. The tomatoes are out in the open.")
HAILING = ALL(F('r10_hailNow'), NF('st_hailFaced'))
RAN_CLOTH = ("You run. Stones bounce off your shoulders. You drag the hail cloth over the tomatoes and hold its corners down until it's over. Your hands shake for an hour.")
RAN_HOLD = ("You run. Stones bounce off your shoulders. The cloth is already over the tomatoes; you kneel and hold its edges down until it's over. Your hands shake for an hour.")
STAYED = ("You stay where you are. The stones slow in the air, every one of them holding the whole garden, small and upside down and bright. Then they fall, and it's over.")
RAN_DO = lambda: [sset('st_hailFaced', 'hailCover', 'st_hailRan'), unset('r10_hailNow'), {"tighten": "use"}, take('hailcloth'), unset('cloth_on_table'), sset('gotHail'), WRECK_IN]
HOLD_DO = lambda: [sset('st_hailFaced', 'st_hailRan'), unset('r10_hailNow'), {"tighten": "use"}, WRECK_IN]
STAY_DO = lambda: [sset('st_hailFaced', 'st_hailStayed'), unset('r10_hailNow'), skill('st_storm'), WRECK_IN]
K.hotspot('garden', {"id": "r10_hail", "name": "Hail Coming Down", "rect": [560, 250, 440, 230], "if": HAILING, "actions": {}})
K.art('garden', {"if": HAILING, "group": [{"rect": [0, 0, 1536, 1024], "fill": "#2a3a30", "opacity": 0.35, "r": 0, "noEdge": True}] +
                 [{"ellipse": [80 + (i * 137) % 1400, 60 + (i * 211) % 700, 6, 6], "fill": "#f4f4f0", "opacity": 0.9} for i in range(40)]})
for hid in ('r10_hail', 'beds'):
    for v in DOING:
        K.rules('garden', hid, v, R(RAN_HOLD, *HOLD_DO(), i=ALL(HAILING, F('hailCover'))), R(RAN_CLOTH, *RAN_DO(), i=HAILING))
    K.rules('garden', hid, 'use', R(RAN_HOLD, *HOLD_DO(), w='*', i=ALL(HAILING, F('hailCover'))), R(RAN_CLOTH, *RAN_DO(), w='*', i=HAILING))
    K.rules('garden', hid, 'use', R(RAN_CLOTH, *RAN_DO(), w='hailcloth', i=HAILING))
for hid in ('r10_hail', 'sky'):
    K.rules('garden', hid, 'stay', R(STAYED, *STAY_DO(), i=HAILING))
    K.rules('garden', hid, 'release', R("You let the tomatoes go. " + STAYED, *STAY_DO(), i=HAILING))
K.rules('garden', 'r10_hail', 'look', R("White stones the size of marbles, bouncing knee-high off the paths. The tomatoes are out in the open, and the hail cloth is still rolled on the shed wall.", i=ALL(HAILING, NF('hailCover'))),
        R("White stones the size of marbles, bouncing knee-high. The hail cloth is over the tomatoes, but its corners are lifting in the wind.", i=HAILING))
K.rules('garden', 'r10_hail', 'ask', R("You ask it to stop. It doesn't. It's weather. It isn't listening to anybody.", i=HAILING))
K.rules('garden', 'r10_hail', 'listen', R("A roar on the shed roof like thrown gravel, and under it, one bean leaf after another, snapping.", i=HAILING))
K.rules('garden', 'r10_hail', 'soften', R("You try to see it softly. It's hard to be soft with ice coming down on your hands. Your heart is still pounding: run, or stay.", i=HAILING))
K.event({"id": "r10_hailAway", "if": ALL(HAILING, {"not": {"room": "garden"}}),
         "text": "Behind you, from the garden, a roar like gravel thrown on a tin roof, ten minutes of it. Then nothing at all.",
         "do": [sset('st_hailFaced', 'st_hailAway'), unset('r10_hailNow')]})
# the wreck after it
hail = ev('hail')
hail['do'] = [d for d in hail['do'] if 'choice' not in d] + [sset('r10_wreck')]
WRECK = ALL(F('r10_wreck'), NF('hailPull'), NF('hailTrim'), NF('hailSit'))
PULL = R("You clear the wreck down to the dirt and sow again: bush beans, turnips, lettuce, radishes. Maybe ten weeks to frost. Maybe enough.",
         sset('hailPull'), clock(1), skill('hail_recovery'), ripple("After the hail, you sowed again.", "hail"), i=ALL(WRECK, NF('r10_wreckSoft')))
TRIM = R("Slow work. You keep every crown with a living tip, cut away only what's truly dead, and sow beans in the gaps. Half the garden was never as gone as it looked.",
         sset('hailTrim'), clock(1.5), skill('hail_recovery'), ripple("After the hail, you kept the living.", "hail"), i=ALL(WRECK, F('r10_wreckSoft')))
SIT = R("It's hard not to touch it. You sit by the beds a long time, and do nothing, and watch what the garden does. By evening the chard stumps have green in their hearts.",
        sset('hailSit'), evo(2), skill('hail_recovery'), ripple("After the hail, you waited.", "hail"), LETGO('make', 'hail'), i=WRECK)
K.hotspot('garden', {"id": "r10_wreck", "name": "The Hail Wreck", "rect": [320, 470, 690, 80], "if": WRECK, "actions": {}})
K.art('garden', {"if": WRECK, "group": [{"ellipse": [380 + i * 70, 505 + (i % 3) * 12, 26, 9], "fill": "#6a7a3a", "opacity": 0.85} for i in range(9)]})
for v in DOING:
    K.rules('garden', 'r10_wreck', v, TRIM, PULL)
K.rules('garden', 'r10_wreck', 'use', dict(TRIM, **{"with": "*"}), dict(PULL, **{"with": "*"}))
K.rules('garden', 'r10_wreck', 'look', R("Chard in ribbons, squash leaves like lace, beans stripped to the string. It looks like nothing is left.", i=WRECK))
K.rules('garden', 'r10_wreck', 'soften',
        R("You stop seeing a ruin, and just look. Down in the shredded chard, every crown that still has a living tip shows itself, green at the heart. The squash runners are torn, not dead. Half of it is only waiting for your hands to be gentle.",
          sset('r10_wreckSoft'), i=ALL(WRECK, NF('r10_wreckSoft'))),
        R("Green at the hearts of the crowns. Your hands could keep what's living.", i=WRECK))
K.rules('garden', 'r10_wreck', 'stay', SIT)
K.rules('garden', 'r10_wreck', 'release', SIT)
K.rules('garden', 'r10_wreck', 'ask', R("You ask the garden what it needs. A chard stump cut to the ground has a green nub at its heart already. Not a no. A not yet.", i=WRECK))
K.rules('garden', 'r10_wreck', 'listen', R("Drip off the shed roof. Somewhere a bean leaf, folded by a stone, unfolds with a tick.", i=WRECK))
early('garden', 'r10_hail', 'r10_wreck')

# ---------------------------------------------------------------- Delia: what you make of it is what you do at the hill
DEL2_HELD = "She saw a light like noon at dusk, and maybe three shapes walking into it. Her dead radio said one word."
DEL1_HELD = "It might have been the family come back. She doesn't believe that. Mostly."
d2 = ev('vo_delia2')
d2['do'] = [d for d in d2['do'] if 'choice' not in d] + [sset('r10_deliaHill')]
addtext(d2, " <span class=\"dim\">The hill she means is the one over the road. You can see it from the gate.</span>")
d1 = ev('y2_delia')
d1['do'] = [d for d in d1['do'] if 'choice' not in d] + [sset('r10_deliaLast')]
addtext(d1, " <span class=\"dim\">From the gate you can see the hill she means.</span>")
B = lambda who, held, stance, you: {"believe": {"who": who, "held": held, "stance": stance, "you": you}}
D1 = ALL(F('r10_deliaLast'), NF('r10_delia1Done'))
D2 = ALL(F('r10_deliaHill'), NF('r10_delia2Done'))
K.rules('gate', 'hills', 'soften',
        R("You let your eyes go soft on the hill over the road. For a breath, at the edge of seeing, two figures stand on it against the sky. One of them raises a hand. Then it's grass. It was you. You remember now, the way you remember a dream at noon.",
          sset('r10_delia1Done'), B("Delia, about last year", DEL1_HELD, "trust", "It was me. I remember now."), i=D1),
        R("You let your eyes go soft on the hill, the way Delia's must have, tired, at the end of her route. For a breath the top of it is too bright, bright as noon, and you could swear there are shapes in it. Then it's dusk again. She saw something real.",
          sset('r10_delia2Done'), B("Delia, about the light", DEL2_HELD, "trust", "They found a way through. She saw something real."), i=D2))
K.rules('gate', 'hills', 'stay',
        R("You stay at the gate and watch the hill until the light goes. Nobody stands on it. Somebody always might. Maybe there's always someone like you.",
          sset('r10_delia1Done'), B("Delia, about last year", DEL1_HELD, "open", "Someone like me. Maybe there's always someone like me."), i=D1),
        R("You stay at the gate and watch the hill until dusk, the hour she saw it. It goes blue, then gray. Nothing walks up it. Something did, once, or didn't. What it was is the whole question.",
          sset('r10_delia2Done'), B("Delia, about the light", DEL2_HELD, "open", "She saw something. What it was is the whole question."), i=D2))
K.rules('gate', 'hills', 'release',
        R("You let her postcard go. Two of them on a hill, last year. Nobody you know. You've never been here before. You're almost sure.",
          sset('r10_delia1Done'), B("Delia, about last year", DEL1_HELD, "doubt", "I've never been here before. I'm almost sure."), i=D1),
        R("You let her story go. A tired woman, the last week of her route, at dusk, with a dead radio and a family missing. Grief tells stories. The hill is just a hill, going dark.",
          sset('r10_delia2Done'), B("Delia, about the light", DEL2_HELD, "doubt", "Tired eyes at dusk, and a dead radio. Grief tells stories."), i=D2))
K.rules('gate', 'hills', 'ask', R("You ask the hill what she saw. Wind in the grass. A hawk, very high. The hill doesn't answer questions about itself. What you make of it is up to you: how you look at it, or how long, or whether you let it go.",
                                  i=ANY(D1, D2)))

# ---------------------------------------------------------------- the deer by the road
rd = ev('roadsideDeer')
rd['do'] = [sset('r10_roadDeer')]
addtext(rd, " She's lying in the road where you'll have to decide about her.")
DEER = ALL(F('r10_roadDeer'), NF('roadDeerUsed'), NF('r10_deerLeft'), NF('r10_deerBuried'))
KNOWS = ANY(F('butcheryTaught'), F('emmaRoadkill'))
USE_D = R("You work quickly in the cool of the morning: backstrap, hindquarters, the hide rolled for later. Nothing wasted. It's a strange thing, to be grateful to a road.",
          meter(food=2), sset('roadDeerUsed'), ripple("You took what the deer by the road could give.", "road"), i=ALL(DEER, KNOWS))
CANT_D = R("You kneel by her and don't know where to begin. You'd waste most of her, and she'd still be dead. Someone who knows how could show you. Or you could let the road's other guests have her.",
           sset('r10_deerTried'), i=DEER)
BURY = R("It takes all afternoon to dig, at the edge of the field. When it's done you stand there a while, not sure who the grave was for.",
         sset('r10_deerBuried'), evo(1), ripple("You buried the deer by the road.", "road"), i=DEER)
LEAVE = lambda pre: R(pre + "By noon the crows have come, then the magpies, and at dusk, the coyote. In a week there's almost nothing left. The land doesn't waste anything either.",
                      sset('r10_deerLeft'), meter(spirit=1), LETGO('take', 'roaddeer'), ripple("You left the deer by the road to the crows and the coyotes.", "road"), i=DEER)
K.hotspot('gate', {"id": "r10_roaddeer", "name": "Deer by the Road", "rect": [760, 880, 260, 110], "if": DEER, "actions": {}})
K.art('gate', {"if": DEER, "group": [{"ellipse": [890, 935, 95, 30], "fill": "#8a6a4a"}, {"ellipse": [975, 925, 26, 18], "fill": "#7a5a3a"},
                                     {"line": [830, 950, 790, 975], "stroke": "#6a4a30", "width": 5}, {"line": [850, 952, 820, 985], "stroke": "#6a4a30", "width": 5}]})
for v in ('take', 'use', 'open', 'close'):
    K.rules('gate', 'r10_roaddeer', v, USE_D, CANT_D)
K.rules('gate', 'r10_roaddeer', 'use', dict(USE_D, **{"with": "*"}), dict(CANT_D, **{"with": "*"}))
K.rules('gate', 'r10_roaddeer', 'make', BURY)
K.rules('gate', 'r10_roaddeer', 'stay', LEAVE("You sit on the mailbox post and let the morning go by, and watch. "))
K.rules('gate', 'r10_roaddeer', 'release', LEAVE("You let her be the road's, and the crows'. "))
K.rules('gate', 'r10_roaddeer', 'look', R("A young doe, this spring's, on her side on the gravel. Not a mark on her but the one. The crows in the cottonwoods are very patient.", i=DEER))
K.rules('gate', 'r10_roaddeer', 'ask', R("You ask her nothing. She has nothing left to give but what she's already giving. A crow drops to the gravel ten feet off and waits, head tipped, to see what you'll do.", i=DEER))
K.rules('gate', 'r10_roaddeer', 'soften', R("You stop seeing roadkill. A doe of this spring, who crossed this road a hundred times. The crows aren't waiting for her to be ugly. They're waiting for her to be food. So is the ground.", i=DEER))
K.rules('gate', 'r10_roaddeer', 'listen', R("Flies, already. The crows talking it over in the cottonwoods.", i=DEER))
K.event({"id": "r10_deerGone", "if": ALL(DEER, {"act": 5}), "do": [sset('r10_deerLeft')]})
early('gate', 'r10_roaddeer')

# ---------------------------------------------------------------- Ruth and Eli
visit = ev('visitArrives')
visit['do'] = [d for d in visit['do'] if 'choice' not in d]
COMMON = ("Ruth stops where the ditch leaves the creek. \"It was wider here. Braided, my grandmother said, all through the willows.\" At the bend she finds the chokecherries without looking "
          "and pulls a branch down for Eli. \"Bitter now. After a frost they sweeten.\" Then she looks at the pasture a long time. \"Grass up to the horses' bellies. Bison, elk. You heard them before you saw them.\" "
          "She doesn't say it sadly. She says it the way you'd tell someone where you grew up. At the truck, Eli sets a handful of chokecherries on the gatepost. \"For your jam,\" Ruth says. "
          "\"Or the birds. Somebody will eat them.\" The pickup goes back down the road slowly, the way people drive when they're still looking.")
END_DO = [sset('visitDone'), unset('visitNow'), mark('visitAt')]
RUTH = F('visitNow')
WALK = R("You go down toward the creek together. Ruth takes her time, and so do you. " + COMMON +
         " You stay at the pasture fence after they've gone, where she stood, and for a moment you can almost hear it: a herd moving in tall grass, far off, before you see it.",
         *END_DO, sset('r10_ruthWalked'), evo(1), ripple("You walked to the creek with Ruth and Eli, at her pace.", "visit"), i=RUTH)
WATER = lambda w: R("You fill a cup at the spring and hold it out. Eli drinks two and fills a jar. \"Tastes like rock,\" he says. Ruth laughs. \"That's how you know it's good. Same spring. It was here first.\" " + COMMON,
                    *END_DO, sset('r10_ruthWater'), meter(spirit=1), ripple("You gave Ruth and Eli water from the spring. Eli took a jar of it home.", "visit"), w=w, i=RUTH)
GROWN = ["tomatoes", "squash", "bread", "eggs", "potatoes", "cured_potatoes", "onions", "cured_onions", "cabbage", "apples", "cheese", "butter"]
GIFT = lambda it: R("You hold it out. Ruth weighs it in her hand and nods. \"Good dirt,\" she says. \"Somebody's been feeding it.\" " + COMMON,
                    take(it), *END_DO, sset('r10_ruthGift'), meter(spirit=1), ripple("You sent Ruth and Eli home with something you grew. \"Good dirt,\" she said.", "visit"), w=it, i=RUTH)
LETBE = R("You nod and leave them to it, and go back to your work. A while later you look up. They're down by the creek, and Ruth is waving you over, so you go. " + COMMON,
          *END_DO, LETGO('make', 'ruth'), ripple("You let Ruth and Eli be. Later she waved you down to the creek.", "visit"), i=RUTH)
GUIDE = R("You start showing them around: the goats, the stove, the new beds, the compost. Ruth listens politely, and her eyes keep going past you, up to the hills, down to the creek. Eli kicks a stone. This isn't what they came for.",
          sset('r10_ruthToured'), GRASP('make'), i=ALL(RUTH, NF('r10_ruthToured')))
for rid, rect in (('gate', [1230, 560, 200, 330]), ('land', [1120, 600, 170, 260])):
    K.hotspot(rid, {"id": "r10_ruth", "name": "Ruth and Eli", "rect": rect, "if": RUTH, "actions": {}})
    x, y = rect[0] + 60, rect[1] + rect[3] - 10
    K.art(rid, {"if": RUTH, "group": [{"brush": "person", "x": x, "y": y, "s": 0.85, "seed": 71, "coat": "#4a6a8a", "hairStyle": "long", "hair": "#c8c8c8"},
                                      {"brush": "person", "x": x + 80, "y": y + 5, "s": 0.8, "seed": 73, "coat": "#8a3a2a", "hair": "#2a1a10"}]})
    K.rules(rid, 'r10_ruth', 'look', R("Ruth stands with one hand on the truck's warm hood, looking up at the hills like she's reading something there. Eli is looking at the goats, and then at her, and then where she's looking.", i=RUTH))
    K.rules(rid, 'r10_ruth', 'stay', WALK)
    K.rules(rid, 'r10_ruth', 'ask', R("You ask if you can walk with them. \"It's your place,\" Ruth says. \"Come if you want.\" She takes your arm instead of Eli's. " + WALK['text'][len("You go down toward the creek together. "):], *WALK['do'], i=RUTH))
    K.rules(rid, 'r10_ruth', 'release', LETBE)
    K.rules(rid, 'r10_ruth', 'soften', R("You stop seeing visitors on your land. You see someone come home to a place that kept going without her, and doesn't know her, and she doesn't mind. She doesn't need you to do anything. Maybe walk with her. Maybe let her be.",
                                         sset('r10_ruthSoft'), i=RUTH))
    K.rules(rid, 'r10_ruth', 'listen', R("Ruth is humming, under her breath, something with no words. Eli asks her a question you don't catch. She points at the creek.", i=RUTH))
    for w in ('water_bucket', 'spring_water'):
        K.rules(rid, 'r10_ruth', 'use', WATER(w))
    for it in GROWN:
        K.rules(rid, 'r10_ruth', 'use', GIFT(it))
    for v in ('take', 'open', 'make', 'close'):
        K.rules(rid, 'r10_ruth', v, GUIDE, R("They're polite about it. They didn't come for a tour.", i=RUTH))
    K.rules(rid, 'r10_ruth', 'use', R("Ruth smiles at it. \"Keep it,\" she says. \"We didn't come for anything.\"", w='*', i=RUTH), GUIDE)
    early(rid, 'r10_ruth')
# the walk's own result, at the frost: the chokecherries sweeten, like she said
K.rules('gate', 'chokecherries', 'look', R("Eli's handful of chokecherries, still on the gatepost, black and wrinkled now. The frost got to them first, like she said. You try one: sweet, finally.",
                                           i=ALL({"act": 5}, F('visitDone'))))
K.event({"id": "r10_ruthGone", "if": ALL(RUTH, {"act": 5}), "do": [unset('visitNow'), sset('visitDone')]})

# ---------------------------------------------------------------- the circle: the last choice stays a choice; Be needs none
K.rules('circle', 'light', 'be', R("There is the light, and the door, and no one standing apart from it, deciding. You don't go in. There's no in. There's only here, all the way through.",
                                   sset('ascended'), skill('t_circle'), {"ending": "through"}))

# ====================================================================== 2. WRITE BACK IN THE JOURNAL
PAST = lambda you, them: "<b>You:</b> %s<br>%s" % (you, them)
MORE = {
    'y_me1': {"on": "y_me1", "options": [
        {"text": "\"Put me on the list too.\"", "past": "<b>Me:</b> (under someone's line about the list) Done. You're under goats, over the stove. Good company."},
        {"text": "\"What scares you most?\"", "past": "<b>Me:</b> (under a question in pencil) That nobody finds these.<br><b>Aja:</b> Somebody did."},
        {"text": "\"I'm scared of all of it too.\"", "past": "<b>Me:</b> (under a line in pencil) Then we're two. Two is a lot less than one, up here."}]},
    'y_me5': {"on": "y_me4", "options": [
        {"text": "\"I'm here.\"", "past": PAST("I'm here.", "<b>Me:</b> I know. I can hear the page turn.")},
        {"text": "\"Don't go yet.\"", "past": PAST("Don't go yet.", "<b>Me:</b> Nobody really goes. Look at the fire.")},
        {"text": "\"Hi.\"", "past": PAST("Hi.", "<b>Me:</b> Hi. There you are.")}]},
    'y_mecoat': {"on": "y_mecoat", "options": [
        {"text": "\"I saw him too.\"", "past": "<b>Me:</b> (under your line) Then he's real. Or we both need sleep."},
        {"text": "\"Next time, go out to him.\"", "past": "<b>Me:</b> (under your line) I did. He wasn't there. The grass was flat where he'd stood, and warm."},
        {"text": "\"It's been a year. Who was it?\"", "past": "<b>Me:</b> (under your line) You tell me. You've got the coat."}]},
    'y_meknock': {"on": "y_meknock", "options": [
        {"text": "\"I hear it too.\"", "past": "<b>Me:</b> (under your line) Then it's knocking for you now."},
        {"text": "\"What did she mean, her hand on her belly?\"", "past": "<b>Aja:</b> (under your line, rounder) That some doors open from the inside."},
        {"text": "\"I'm not opening it.\"", "past": "<b>Me:</b> (under your line) Good. You won't have to."}]},
    'y_meblue': {"on": "y_meblue", "options": [
        {"text": "\"The crow gave it to me.\"", "past": "<b>Amiya:</b> (in blue crayon) I TOLD YOU."},
        {"text": "\"I'll keep it safe.\"", "past": "<b>Amiya:</b> (in blue crayon) USE IT. THATS WHAT ITS FOR."},
        {"text": "\"For who?\"", "past": "<b>Amiya:</b> (in blue crayon) FOR YOU SILLY."}]},
    'y_meswitch': {"on": "y_meswitch", "options": [
        {"text": "\"I see it.\"", "past": "<b>Me:</b> (under your line) Then leave the switch where it is."},
        {"text": "\"It's dark down here.\"", "past": "<b>Me:</b> (under your line) It is, for a while. Then it's only dark, and you can see."},
        {"text": "\"I turned it back on.\"", "past": "<b>Me:</b> (under your line) Everyone does, once. Then they turn it off themselves."}]},
    'y_r9crock': {"on": "y_r9crock", "options": [
        {"text": "\"Me too.\"", "past": "<b>Amiya:</b> (in crayon) ME TOO TOO."},
        {"text": "\"What was the pickle?\"", "past": "<b>Me:</b> (under your line) Whatever you're holding."},
        {"text": "\"Forty years is fast.\"", "past": "<b>Me:</b> (under your line) Aja says I'm still at it."}]},
}
reps = cfg.setdefault('replies', {})
for k, v in MORE.items():
    if k in skills and k not in reps: reps[k] = v
for page, r in reps.items():
    on = skills.get(r['on'])
    if on and not any('{reply:%s}' % page in t for t in on['text']):
        on['text'] = on['text'][:-1] + [on['text'][-1] + "{reply:%s}" % page]
# the old front-room question menus go; the Notebook and the desk take their place
cfg['events'] = [e for e in cfg['events'] if not e['id'].startswith('r9_rep_')]
cfg['replyPrompt'] = "There's room under the last line, in pencil. What do you say back?"
cfg['replyTip'] = "There's room in the margin, under the last line. You could write back: in your Notebook, or at the writing desk in the front room."
HAS_PAGE = ANY(*[{"skill": k} for k in reps])
K.hotspot('frontroom', {"id": "r10_desk", "name": "Writing Desk", "rect": [860, 470, 250, 190], "if": HAS_PAGE, "actions": {}})
K.art('frontroom', {"if": HAS_PAGE, "group": [{"rect": [865, 480, 240, 22], "fill": "#6a4a30", "r": 4}, {"rect": [880, 500, 18, 150], "fill": "#5a3d28"},
                                               {"rect": [1072, 500, 18, 150], "fill": "#5a3d28"}, {"rect": [930, 462, 110, 20], "fill": "#f2ead6", "r": 2},
                                               {"line": [950, 470, 1020, 466], "stroke": "#8a8070", "width": 2}, {"line": [1045, 458, 1080, 476], "stroke": "#c8a040", "width": 4}]})
WB = {"writeBack": True}
K.rules('frontroom', 'r10_desk', 'look', R("A small writing desk under the lamp. Yoshua's notebook pencil is here on its string, worn down to a stub by somebody. There's room in the margins of his pages, if you have something to say back."))
for v in ('use', 'open', 'make', 'take', 'stay', 'ask', 'soften'):
    K.rules('frontroom', 'r10_desk', v, R("You sit at the desk with the journal open and the pencil in your hand.", WB))
K.rules('frontroom', 'r10_desk', 'listen', R("The pencil on its string ticks against the desk leg when the house settles."))
early('frontroom', 'r10_desk')

# ====================================================================== 3. THE LANTERN
LIT = F('lanternLit')
SRC = [('ember_pot', "A live coal from the pot, nested in its own dry ash, in the lantern's cup. A smoky, sullen light, but light. The back of the cellar shows itself, all the way to the hillside.", [take('ember_pot')]),
       ('candles', "A tallow candle in the lantern. The cellar glows, all the way back to the hillside.", [meter(spirit=1)]),
       ('fire_plough', "You kneel on the cellar floor and spin the drill on its board until a coal drops into the lantern's cup, onto the twist of old wick still in there. It catches. The back of the cellar shows itself, all the way to the hillside.", [])]
lant = K.hs('cellar', 'lantern')
lant['if'] = {"notFlag": "r10_never"}  # never paced away: the Thread names it
for it, txt, do in SRC:
    K.rules('cellar', 'lantern', 'use', R(txt, sset('lanternLit'), *do, w=it, i=NF('lanternLit')))
for v in ('ask', 'open', 'make', 'take', 'close'):
    K.rules('cellar', 'lantern', v, *[R(txt, sset('lanternLit'), *do, i=ALL(NF('lanternLit'), {"has": it})) for it, txt, do in SRC],
            R("It stays on its hook, where it lights the most. It wants fire carried down to it from somewhere that has some.", i=NF('lanternLit')))
K.rules('cellar', 'lantern', 'use', *[R(txt, sset('lanternLit'), *do, i=ALL(NF('lanternLit'), {"has": it})) for it, txt, do in SRC])
K.rules('cellar', 'lantern', 'look', R("An empty tin lantern on its hook. The back of the cellar is black past it; the low door is only a darker dark. Its cup is blackened, as if more than candles have burned in it.", i=NF('lanternLit')),
        R("Lantern light, warm over the shelves, and for the first time all the way to the back: the low door in the hillside, and over it, small cut shapes that throw tiny shadows.", i=ALL(LIT, NF('deepOpen'), {"act": 3})))
# the lit stove gives up a coal in a pot (once Use is gone and the ember pot went into the stove, this is how fire goes down the steps)
BURNING = ALL(F('stoveLit'), {"not": ANY(ALL(F('smoke_wait'), NF('smoke_flown'), NF('smoke_fixed')), ALL(F('smoke_flown'), NF('smoke_fixed')))})
COAL = R("You scoop a live coal from the firebox with the ash shovel into the old clay pot from the warming shelf, and bed it in ash. Fire you can carry.",
         give('ember_pot'), i=ALL(BURNING, {"act": 3}, NF('lanternLit'), {"notHas": "ember_pot"}))
K.rules('kitchen', 'stove', 'take', COAL)
COAL_ASK = dict(COAL, text="You ask the stove for a coal to carry. It gives one up: you scoop it into the old clay pot from the warming shelf and bed it in ash.")
# the shape doesn't get smaller in the light
K.rules('cellar', 'r9_shape', 'look', R("In the lantern light it's worse. Its shadow goes up the earth wall twice its size, and the light shakes when your hand does. Light doesn't make it less of a man.",
                                        sset('r9_shapeSeen'), i=ALL(LIT, NF('r9_coatSeen'))))

# ====================================================================== 4. THE FIVE HOLLOWS
DOOR = ALL({"act": 3}, NF('deepOpen'))
DARK = ALL(DOOR, NF('lanternLit'))
LITD = ALL(DOOR, LIT)
GATE = ALL({"gripLoose": "take"}, ANY({"verbsLeft": ["<", 3]}, {"gripLoose": "make"}))
OK = ALL(LITD, GATE)
RESET = unset('r10_hEye', 'r10_hPalm')
PG = lambda g: {"patGlyph": g}
dd = 'deepdoor'
DARK_LOOK = ("Behind the bins, set into the hillside: a low door, no handle, no lock. Something is cut into the lintel over it, but this far past the lantern hook it's too dark to read. "
             "Your fingertips find five small hollows in a row, and that's all they can tell you.")
LIT_LOOK = ("By lantern light the lintel over the low door shows itself: five small hollows in a row, each with a sign cut in its floor. A hand. A circle. An eye. An open palm. A dot in a ring. "
            "You've seen those marks before: in the margins of your Notebook, on the Patterns page.")
DUST = {"rules": [R(" The hand is packed with dust in the shape of a word: TAKE.", i={"not": {"gripLoose": "take"}}),
                  R(" The open palm is packed with dust in the shape of a word: MAKE.", i={"not": ANY({"verbsLeft": ["<", 3]}, {"gripLoose": "make"})}),
                  R(" All five are clean.")]}
WORN = {"rules": [R(" The eye, the palm and the circle are worn smooth, the way a step is worn.", i=ALL(PG('eye'), PG('palm'), PG('circle'))),
                  R(" Some are worn smooth, the way a step is worn; some are still rough, new-cut, as if nobody here had done that yet.")]}
ROW = (" Under them, scratched small with a nail, three of the signs again, joined by a line like a path: the eye, then the open palm, then the circle."
       " The last of the three has an arrow at the end of the line, pointing at the door.")
LITNOW = {"rules": [R(" The eye and the palm hold a little light, like cups.", i=ALL(F('r10_hEye'), F('r10_hPalm'))),
                    R(" The eye holds a little light, like a cup.", i=F('r10_hEye'))]}
# the owner's line over the door (story.py's st_through look) reads by the same lantern light
QUOTE = {"rules": [R(" Scratched beside them, so small you have to put your face to it: \"There is no me, there is no you, what are we to do, but see right through?\"",
                     sset('st_through'), i=NF('st_through'))]}
K.rules('cellar', dd, 'look', R(DARK_LOOK, sset('r10_doorDark'), i=DARK),
        R(LIT_LOOK, QUOTE, DUST, WORN, {"text": ROW}, LITNOW, sset('r10_hollowsRead'), i=LITD))
DARK_TRY = R("In the dark you can't tell what it wants. Your hand on the wood finds five small hollows over it, and something cut in each, too shallow to read with fingers. You'd need light.",
             sset('r10_doorDark'), i=DARK)
for v in ('stay', 'soften', 'release', 'ask'):
    K.rules('cellar', dd, v, DARK_TRY)
STILL_DUSTY = "One of the hollows is still packed with dust. The door waits."
EYE = R("You stay, facing the door, the way you stayed with the shape past the bins. Over the lintel, the eye hollow takes the lantern light and keeps it, a small cup of light.",
        sset('r10_hEye'), unset('r10_hPalm'), {"rules": [R(" It holds it faintly, as if it doesn't know you yet.", i={"not": PG('eye')})]}, i=OK)
PALM = R("You let your eyes go soft on the old wood, and your hands, and your shoulders. Beside the lit eye, the open palm fills with light too. Two.",
         sset('r10_hPalm'), {"rules": [R(" Faintly, as if it doesn't know you yet.", i={"not": PG('palm')})]}, i=ALL(OK, F('r10_hEye'), NF('r10_hPalm')))
OUT = lambda which: R("The %s flickers, and the lit hollows go dark, all of them at once. Not its turn. The door is patient." % which, RESET, i=OK)
OPEN = R("You let go of the door: of wanting it open, of the cellar behind you, of the whole year. The circle over the lintel fills with light, all the way round. "
         "Then the last hollow, the dot in its ring, lights by itself. Nobody pressed it. Nothing in you is reaching for anything. "
         "It was never shut. It swings inward, silent, onto earth-warm light.",
         {"gripGo": ["take", "make"]}, sset('deepOpen', 'r10_hollowsDone'), RESET, evo(5),
         ripple("By lantern light you read the five hollows over the low door, and it opened to Stay, then Soften, then Release.", "cellar"),
         i=ALL(OK, F('r10_hEye'), F('r10_hPalm')))
K.rules('cellar', dd, 'stay', EYE)
K.rules('cellar', dd, 'soften', PALM, R("The open palm is already full of light. The eye beside it, too.", i=ALL(OK, F('r10_hPalm'))), OUT('open palm'))
K.rules('cellar', dd, 'release', OPEN, OUT('circle'))
K.rules('cellar', dd, 'ask', R("You ask it to open. The hand hollow brightens, an open hand with nothing in it, and the door doesn't move; the lit hollows go dark, all of them. Asking is still wanting something.",
                               RESET, i=OK),
        R("You ask it to open. Nothing over the lintel brightens. " + STILL_DUSTY, sset('st_doorTold'), i=LITD))
K.rules('cellar', dd, 'listen', R("You listen. The dot in its ring glows, faintly, and from behind the wood comes the knock: patient, on the other side, the same as always. The other hollows keep what light they have.",
                                  i=LITD))
for v in ('open', 'take', 'make', 'close', 'use'):
    K.rules('cellar', dd, v, R("You push. The lit hollows go dark at once, all of them. The harder you push, the more solid it gets.", RESET, i=ALL(LITD, ANY(F('r10_hEye'), F('r10_hPalm')))))
cfg['patterns'] = [p for p in cfg['patterns'] if p.get('tag') != T] + [
    {"tag": T, "id": "r10_hollows", "glyph": "ring", "title": "Read by lantern light: watch, soften, let go", "when": F('r10_hollowsDone')}]
# the dust words and their hints stay (r8grip/r9verbs); the old one-verb opening is now only reachable as the sequence

# ====================================================================== 5. BREATH ON GLASS
win = next(p for p in cfg['puzzles'] if p['id'] == 'window')
for st in win['steps']:
    if st['t'] == 'Open it': st['ahead'] = "Glass fogs on the warm side."
    if st['t'] == 'Find the drawing in the world': st['ahead'] = "The drawing was of a place. Somewhere, it's real."
    if st['t'] == 'The fogged lantern': st['ahead'] = "A lantern on the gatepost, fogged from the inside."
win['fades'] = {"act": 5}
win['fadeText'] = "The lantern on the gatepost is only glass now. Whatever breathed in it has gone on ahead."
win['doneText'] = "Someone drew this place before you got here. Someone drew you. And behind the second hill, someone's fire is still going."
K.rules('gate', 'win_lantern', 'speak',
        R("Your breath on the glass. For a moment, from the other side, a small finger draws a star in it, and then a door, standing open.", i=F('r10_smokeFound')),
        R("Your breath on the glass. From the other side, a small finger draws three bumps in a row, and a line going up from behind the middle one. Then it fogs over.", i=ALL(F('win_drawn'), NF('win_hills'))),
        R("Your breath on the glass. From the other side, a small finger draws a line going up, and up, off the edge of the glass. Smoke. Then the fog closes.", i=ALL(F('win_hills'), NF('r10_smokeFound'))))
K.rules('gate', 'hills', 'look', R("Three hills. Behind the second, the thread of smoke goes straight up into still air. Smoke always leans. This doesn't. From the foothills, you could walk to it.",
                                   i=ALL(F('win_hills'), NF('r10_smokeFound'), {"before": "First Frost"})))
SMOKE = ALL(F('win_hills'), NF('r10_smokeFound'), {"not": {"act": 5}})
FIND = ("You climb the second hill. On the far side, in a fold of ground you can't see from anywhere else: a ring of flat stones around a cooking fire, burned down to coals and still breathing. "
        "A clay oven beside it, its little door warm to the touch, smelling of bread. In the ash at the ring's edge, pressed by a small finger: a gate, three hills, a house with smoke. "
        "The lantern's drawing. But here the stick person at the gate is drawn from behind, and beside the fire stand three more, looking up the hill. At you. "
        "Nobody is here. The coals are the same orange as the ones in your stove.")
FIND_DO = [sset('r10_smokeFound'), evo(2), meter(spirit=1), skill('r10_ashdraw'),
           ripple("Behind the second hill you found their fire, still going, and a drawing of you in the ash.", "window"),
           {"rules": [R(" You bank a coal from their ring into a clay pot that sits by the stones as if it were left for you. Fire you can carry.", give('ember_pot'), i={"notHas": "ember_pot"})]}]
K.hotspot('hills', {"id": "r10_smoke", "name": "Smoke Behind the Second Hill", "rect": [620, 90, 300, 220], "if": SMOKE, "actions": {}})
K.art('hills', {"if": SMOKE, "group": [{"path": "M770 300 q-14 -40 4 -80 t-6 -80 t8 -60", "stroke": "#d8d4cc", "width": 6, "fill": "none", "opacity": 0.75}]})
K.rules('hills', 'r10_smoke', 'look', R("From up here you can see it plain: behind the second hill, a thread of smoke going straight up. Nobody lives back there. There's no road. You could walk to it.", i=SMOKE))
for v in DOING + ('stay', 'soften', 'release', 'ask', 'listen', 'be'):
    K.rules('hills', 'r10_smoke', v, R(FIND, *FIND_DO, i=SMOKE))
K.rules('hills', 'r10_smoke', 'use', R(FIND, *FIND_DO, w='*', i=SMOKE))
skills['r10_ashdraw'] = {"tag": T, "part": "Amiya's Drawings", "title": "In the ash", "source": "story", "hand": "Pressed into ash with one finger, behind the second hill.",
                         "text": ["A gate, three hills, a house with smoke, and a stick person at the gate, drawn from behind. Beside a fire, three more stick people, one small, looking up the hill. Under the small one, a crooked star."],
                         "art": [{"rect": [0, 0, 800, 520], "fill": "#cfc8bc", "r": 0, "noEdge": True}, {"path": "M0 380 Q200 250 400 380 T800 380 L800 520 L0 520 Z", "fill": "#a8a094"},
                                 {"ellipse": [420, 430, 60, 22], "fill": "#e08a3a", "opacity": 0.8}, {"rect": [330, 360, 10, 60], "fill": "#3a3a3a"},
                                 {"rect": [370, 350, 10, 70], "fill": "#3a3a3a"}, {"rect": [500, 380, 8, 40], "fill": "#3a3a3a"}, {"rect": [140, 270, 8, 50], "fill": "#3a3a3a"}]}
early('hills', 'r10_smoke')

# ====================================================================== 6. THE WINTER FIRE, IN ORDER
stove = K.hs('kitchen', 'stove')
use = stove['actions']['use']
at = next((i for i, r in enumerate(use) if isinstance(r, dict) and r.get('tag') == 'r8fix'), None)
use[:] = [r for r in use if not (isinstance(r, dict) and r.get('tag') == 'r8fix')]
LATE = ALL({"not": {"before": "Late Summer"}}, NF('winterFireLaid'))
TIN, KIN, WOOD = F('r10_wfTinder'), F('r10_wfKindling'), F('r10_wfWood')
FLUE_WORK = ANY(ALL(F('smoke_flown'), NF('smoke_fixed'), {"hasAny": ["ember_pot", "fire_plough"]}),
                ALL(F('smoke_back'), NF('smoke_fixed'), NF('smoke_wait'), NF('smoke_flown'), NF('smoke_warm'), {"hasAny": ["ember_pot", "fire_plough"]}))
WHERE = {"rules": [R(" (With the stove going, you lay them on the hearth beside it, in the order they'll go in.)", i=BURNING)]}
LAID_TXT = ("You reach up the pipe and turn the damper handle open, and feel the draft start to pull at your fingers. Tinder bundle, kindling crossed over, dry split wood above, "
            "damper set. A fire you could light in the dark with cold hands.")
LAID = [unset('r10_wfTinder', 'r10_wfKindling', 'r10_wfWood'), sset('winterFireLaid'), meter(warmth=1), skill('winter_fire'), meter(spirit=1)]
WF = {
    'tinder_bundle': [R("You set the tinder bundle down first, loose, a nest with air in it. A coal will catch this. It won't catch anything bigger.", take('tinder_bundle'), sset('r10_wfTinder'), WHERE,
                        i=ALL(LATE, NF('r10_wfTinder'), {"not": FLUE_WORK})),
                      R("There's tinder on the grate already. More would only smother it.", i=ALL(LATE, TIN, {"not": FLUE_WORK}))],
    'kindling': [R("You cross the kindling over the tinder: a little cabin of sticks, leaning, so a flame can climb up between them.", take('kindling'), sset('r10_wfKindling'), WHERE,
                   i=ALL(LATE, TIN, NF('r10_wfKindling'))),
                 R("Kindling on a bare grate. One coal could never catch a stick this thick. Whatever catches first has to go in first.", i=ALL(LATE, NF('r10_wfTinder'))),
                 R("The kindling's in. Something bigger goes on it now.", i=ALL(LATE, KIN))],
    'dry_wood': [R("Two splits of dry wood laid across the kindling, not packed: air has to get between them. It's all in. But the pipe above the stove is shut tight; the damper handle lies flat across it.",
                   take('dry_wood'), sset('r10_wfWood'), WHERE, i=ALL(LATE, KIN, NF('r10_wfWood'), {"not": BURNING})),
                 R("Two splits of dry wood laid across the kindling on the hearth, not packed: air has to get between them. The stove's already drawing; the damper's open. It's all ready.",
                   take('dry_wood'), sset('r10_wfWood'), *LAID, i=ALL(LATE, KIN, NF('r10_wfWood'), BURNING)),
                 R("A split log on bare tinder would crush it flat, and a coal would only singe the bundle. Something smaller has to go between.", i=ALL(LATE, TIN, NF('r10_wfKindling'))),
                 R("A split log on a bare grate. Nothing under it would catch from one coal. Start smaller. Much smaller.", i=ALL(LATE, NF('r10_wfTinder'))),
                 R("Enough wood. Too much and it can't breathe.", i=ALL(LATE, WOOD))],
}
new = [dict(r, **{"with": it, "tag": T}) for it, rs in WF.items() for r in rs]
if at is None: at = len(use)
use[at:at] = new
DAMPER = R(LAID_TXT, *LAID, i=ALL(LATE, WOOD))
for v in ('open', 'use', 'close', 'take'):
    K.rules('kitchen', 'stove', v, DAMPER)
NEXT = lambda: [R("The winter fire goes in small to big. You start it: the tinder bundle on the grate, loose.", take('tinder_bundle'), sset('r10_wfTinder'), WHERE,
                  i=ALL(LATE, NF('r10_wfTinder'), {"has": "tinder_bundle"})),
                R("Small to big: the kindling next, crossed over the tinder.", take('kindling'), sset('r10_wfKindling'), WHERE, i=ALL(LATE, TIN, NF('r10_wfKindling'), {"has": "kindling"})),
                R("Small to big: dry split wood across the kindling. It's all in. The damper handle on the pipe lies flat, shut.", take('dry_wood'), sset('r10_wfWood'), i=ALL(LATE, KIN, NF('r10_wfWood'), {"has": "dry_wood"}, {"not": BURNING})),
                R("Small to big: dry split wood across the kindling, on the hearth. The stove's already drawing.", take('dry_wood'), sset('r10_wfWood'), *LAID, i=ALL(LATE, KIN, NF('r10_wfWood'), {"has": "dry_wood"}, BURNING)),
                R("The winter fire needs what catches first, then what catches from that, then what burns: a tinder bundle, kindling, dry wood.", i=ALL(LATE, NF('r10_wfWood')))]
K.rules('kitchen', 'stove', 'make', DAMPER, *NEXT())
NOFLUE = {"not": ANY(ALL(F('smoke_wait'), NF('smoke_flown'), NF('smoke_fixed')), ALL(F('smoke_flown'), NF('smoke_fixed')), ALL(F('smoke_back'), NF('smoke_fixed')))}
K.rules('kitchen', 'stove', 'ask', DAMPER,
        R("You ask the stove what a winter fire needs. The firebox grate says: small things first. The damper handle on the pipe says: and then air.", i=ALL(LATE, NOFLUE, NF('r10_wfTinder'))),
        R("You ask it what's next. It has tinder. It wants what catches from tinder.", i=ALL(LATE, TIN, NF('r10_wfKindling'))),
        R("You ask it what's next. It has tinder and kindling. It wants what burns long.", i=ALL(LATE, KIN, NF('r10_wfWood'))), COAL_ASK)
K.rules('kitchen', 'stove', 'look',
        R("Cold iron, the firebox door open. On the grate, the winter fire: tinder, kindling crossed over, dry wood above. Only the damper handle on the pipe still lies flat, shut.", i=ALL(LATE, WOOD, {"not": BURNING})),
        R("Cold iron, the firebox door open. On the grate, the start of a winter fire: tinder, and kindling crossed over it.", i=ALL(LATE, KIN, {"not": BURNING})),
        R("Cold iron, the firebox door open. On the grate, the start of a winter fire: a tinder bundle, loose.", i=ALL(LATE, TIN, {"not": BURNING})))

K.save()
_save('skills.json', skills)
print('r10acts ok:', len(reps), 'reply pages')
