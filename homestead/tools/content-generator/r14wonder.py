"""Round 14, wonder: double down on what testers loved, and make the weak puzzles real. Runs last in the chain
(after r13flow). unstory.py puts the content back at the start of every chain run, so the in-place edits here are
redone each run; everything added is tagged 'r14wonder'. Engine: js/grip.js (margin replies answer the next day,
each page takes your pencil and answers in its own words, {yours}/{yoursFirst} quote your margin lines back, the
first page that wants an answer comes with a pencil and an invitation), js/ui.js (a new way's mark says where you
saw it first: config.glyphSeen).

A. THE STAG ARC. First the doing works, then it fades, and you learn to stand still and listen.
   1. Early (the first time you come to the range before Late Summer): a buck at the field's edge, only a little
      strange. A bow hangs on a peg on the backstop post (year one). Shoot him and he's meat: salt it and hang it
      from the cellar's beam hooks (food). Stand still and he comes close and feeds. Or let him be.
   2. High Summer, a few days on: he comes back paler, in a mist. Arrows miss or pass through; walking at him only
      moves him. Standing still brings him close enough to breathe on your hand: stillness first, the rest after.
      Under the bow peg, cut small: an eye, an open palm, a circle (Stay, Soften, Release).
   3. Late Summer: the pale stag as before (lines kept; the carcass now hangs in the cellar, not the parked
      butchery). It remembers what you did; the ring at the end says what you did across the arc.
B. MARGINS. The first page that wants an answer comes with a pencil and an invitation; answers come the next
   morning; every page takes your pencil differently and answers differently; later pages quote your lines.
C. MARKS. Early objects carry the marks before they're yours (milking stand: open hand; pasture gate rail: open
   palm; hearthstone: eye, ring, circle), and a new way says where you met its mark. Amiya's crayon tin is the key
   to her door game (pink: hand, yellow: ring, red: circle, blue: eye). The gatepost carries a five-mark sentence
   from the start that you can only read once all five ways are yours: the big late cipher.
D. THE FIFTH HOLLOW. Be stays yours once you've been to the circle, so it fills the bare hollow.
E. NIGHT WATCH. The hearthstone's marks show on the first look at the ring, and again when you sit down.
F. HONEST LATE PUZZLES. The jar reads thin, thin, thick against the post's thick, thin, thick (add sand). The
   calendar wall asks which card comes next in the year, one at a time. Amiya pencilled where the wing is. One
   windfall look finds the seed. The crows, Bigu and the butter step close cleanly.
"""
from chainlib import *
from chainlib import _load, _save
import json

T = 'r14wonder'
K = Kit(T)
cfg = K.cfg
NOT = lambda c: {"not": c}
CNT = lambda c, op, n: {"count": [c, op, n]}
V = lambda v: {"verb": v}
inc = lambda n: {"inc": n}
reset = lambda n: {"reset": n}
grasp = lambda v: {"grasp": v}


def ev(eid):
    return next(e for e in cfg['events'] if e['id'] == eid)


def acts_of(rid, hid, verb):
    h = K.hs(rid, hid); a = h.setdefault('actions', {}).get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    h['actions'][verb] = a
    return a


signs = cfg.setdefault('glyphSigns', [])
signs[:] = [s for s in signs if s.get('tag') != T]
pats = cfg.setdefault('patterns', [])
pats[:] = [p for p in pats if p.get('tag') != T]
slots = cfg.setdefault('textSlots', {})
for k in list(slots):
    slots[k] = [x for x in slots[k] if not (isinstance(x, dict) and x.get('tag') == T)]

# ====================================================================== A. THE STAG ARC
rng = K.room('range')
for hid in ['r14_peg', 'r14_buck', 'r14_pale']:
    if hid not in rng.setdefault('early', []): rng['early'].append(hid)

HASBOW = {"has": "bow"}
PEG_MARKS = "Under the peg, cut small into the post: an eye, an open palm, a circle. Someone has gone over the eye in crayon, twice."
K.hotspot('range', {"id": "r14_peg", "name": "Bow Peg on the Backstop Post", "rect": [1330, 330, 150, 330], "if": NF('yearTwo'), "actions": {
    "look": [R("The peg on the backstop post, empty. " + PEG_MARKS, sset('r14_pegMarks'), i=ANY(HASBOW, F('r14_bowTaken'))),
             R("On the backstop post, on a single peg out of the weather: a recurve bow, unstrung, wrapped in waxed cloth, and a quiver of arrows. "
               "Somebody hung it where it would be found. " + PEG_MARKS, sset('r14_pegMarks'))],
    "take": [R("You have it already. The peg is bare.", i=HASBOW),
             R("You lift the bow off its peg and string it. Your hands seem to know how. It's light, and quiet, and honest.",
               give('bow'), sset('r14_bowTaken', 'r14_pegMarks'))],
    "use": [R("You unstring the bow and hang it back on its peg, in its waxed cloth. The post looks right again.", take('bow'), w='bow')],
    "listen": [R("Wind across the post. If the bow is on its peg, a low note in the string.")],
    "stay": [R("You stand by the post a while. The three marks under the peg are worn smooth at the edges, like something touched often, on the way past. "
               "The eye most of all.", sset('r14_pegMarks'))],
}})
K.art('range', {"if": NF('yearTwo'), "group": [
    {"rect": [1390, 340, 26, 320], "fill": "#6a5038", "r": 2},
    {"rect": [1370, 380, 70, 10], "fill": "#4a3828", "r": 2, "if": ALL(NOT(HASBOW), NF('r14_bowTaken'))},
    {"ellipse": [1405, 470, 22, 90], "fill": "none", "stroke": "#7a5030", "if": NOT(HASBOW)},
]})

# --- 1. the buck at the field's edge
BEFORE = {"before": "Late Summer"}
K.event({"id": "r14_buck1", "room": "range",
         "if": ALL(BEFORE, NF('stagDone', 'stagHere', 'r14_b1', 'yearTwo')),
         "text": "At the far end of the lane, past the bales, a mule deer buck is browsing the edge of the north field. Ordinary, mostly: summer-red, "
                 "his antlers still in velvet. Only he's paler about the muzzle than a young deer should be, and when you move he doesn't startle. He just looks.",
         "do": [sset('r14_b1', 'r14_buckHere'), mark('r14_b1At')]})
BUCK = ALL(F('r14_buckHere'), NF('r14_b1Done'))
SHOT1 = R("You nock an arrow and draw, and breathe out, and let it go, the way the bow page says: breath, stance, draw, anchor. A clean shot. He runs a short way "
          "into the north field and lies down in the grass. You stand a long moment before you go to him. Then the work, right there and quick, so the meat "
          "cools. You carry home what you can, wrapped in the bow's waxed cloth: heavy, and dark, and enough.",
          give('meat'), sset('r14_shot1', 'r14_b1Done'), unset('r14_buckHere'), skill('archery'),
          ripple("You shot a buck at the edge of the north field. He fed you.", 'stag'), i=ALL(BUCK, HASBOW))
WALK1 = R("You walk toward him with your hands out. He lets you come halfway down the lane, then lifts his head and goes, not fast, into the tall grass of the "
          "north field. Your hands were the wrong thing to bring. If you meant to take him, there's a bow on the peg.",
          sset('r14_b1Done', 'r14_b1Left'), unset('r14_buckHere'), i=BUCK)
STILL1 = ["You stand still in the lane. He goes back to browsing, and each time he lowers his head he's a step nearer, until you can hear the grass tear. "
          "For a while there's only that. When he lifts his head and walks off into the north field, it's because he's finished, not because of you.",
          sset('r14_b1Still', 'r14_b1Done'), unset('r14_buckHere'), evo(1), meter(spirit=1),
          ripple("You stood still, and the buck came close enough to hear him eat.", 'stag')]
K.hotspot('range', {"id": "r14_buck", "name": "A Buck at the Field's Edge", "rect": [1150, 330, 240, 230],
                    "if": ALL(BUCK, {"notElapsed": ['r14_b1At', 1]}), "actions": {
    "look": [R("A mule deer buck at the edge of the north field, summer-red, the velvet on his antlers catching the light. Paler about the muzzle and the eyes "
               "than he should be. He looks at you a little longer than deer look, and at the bow in your hand.", i=HASBOW),
             R("A mule deer buck at the edge of the north field, summer-red, the velvet on his antlers catching the light. Paler about the muzzle and the eyes "
               "than he should be. He looks at you a little longer than deer look. On the backstop post, a bow on a peg.")],
    "use": [dict(SHOT1, **{"with": "bow"}),
            R("He watches your hand, not what's in it. Not that.", w='*')],
    "take": [SHOT1, WALK1], "open": [WALK1], "make": [WALK1],
    "stay": [R(*STILL1[:1], *STILL1[1:], i=BUCK)],
    "soften": [R("He's a deer, that's all: hungry, careful, beautiful in an ordinary way. He goes back to eating as if you'd said so out loud, a step nearer "
                 "each time he lowers his head. When he's done he walks off into the north field without hurrying.", *STILL1[1:], i=BUCK)],
    "release": [R("You let him be. You don't need anything from him today. He browses along the field's edge and out of sight.",
                  sset('r14_b1Let', 'r14_b1Done'), unset('r14_buckHere'), i=BUCK)],
    "listen": [R("Grass tearing. His breath, through his nose. Then nothing: he's stopped eating to listen to you listening.")],
    "ask": [R("He flicks an ear at you and goes on eating. Whatever you asked, he's heard it before.")],
}})
K.art('range', {"if": ALL(BUCK, {"notElapsed": ['r14_b1At', 1]}), "group": [
    {"brush": "muledeer", "x": 1270, "y": 440, "s": 1.1, "color": "#8a6448", "antlers": True, "flip": True}]})

# the venison: salt it and hang it from the cellar's beam hooks
K.item_rules('meat', 'look', R("Wrapped venison, cool and dark, and it won't stay cool for long. It wants salt and a cool hook: the cellar beam has iron hooks for cured meat.",
                               i=NF('r14_meatHung')))
HANG = R("You rub the venison with salt from the sack on the shelf, by its weight, the way the cure page has it, and hang it from the beam hooks, clear of the "
         "floor, where the cellar air moves around it. Meat for the cold months.",
         take('meat'), sset('r14_meatHung'), meter(food=3), skill('dry_cure'), w='meat')
K.rules('cellar', 'hooks', 'use', HANG)
# the bow you shot him with is the same bow; the hill deer don't need to teach it again
K.rules('hills', 'deer', 'use', R("He's broadside, head down. You don't draw. One deer from the north field this year was enough.",
                                  w='bow', i=ALL(F('r14_shot1'), NF('archeryReady'))))

# --- 2. the pale buck, a few days on
K.event({"id": "r14_buck2", "room": "range",
         "if": ALL(F('r14_b1'), {"phaseIs": "High Summer"}, {"elapsed": ['r14_b1At', 1]}, NF('r14_b2', 'stagDone', 'stagHere', 'yearTwo')),
         "text": "He's back at the far end of the lane. The same buck, or nearly. His coat has gone the color of dry grass, and the pale at his muzzle has spread up "
                 "over his face like frost on a window. A mist lies low in the north field that the sun isn't burning off.",
         "do": [{"rules": [R(" It can't be him. You know where he went: into the cellar, in salt. He looks at you as if he knows that too, and doesn't mind.",
                             i=F('r14_shot1')),
                           R(" He looks at you the way he did when you stood still: as if you'd been introduced.", i=F('r14_b1Still'))]},
                sset('r14_b2', 'r14_paleHere'), mark('r14_b2At')]})
PALE = ALL(F('r14_paleHere'), NF('r14_b2Done'), NF('stagHere'), BEFORE)
GONE2 = lambda t: R(t, sset('r14_b2Done', 'r14_b2Gone'), unset('r14_paleHere'),
                    ripple("The pale buck let your arrows through, and went back into the mist.", 'stag'))
SHOTS2 = [R("You draw. Your breath is wrong, and the arrow goes where your breath went: into the grass, a yard short. He doesn't run. He lowers his head, slowly, "
            "and lifts it, as if you'd said something he'd heard before.", inc('r14_b2shot'), grasp('take'), i=ALL(PALE, HASBOW, CNT('r14_b2shot', '==', 0))),
          R("You draw again, slower, and this time the arrow flies true, and goes through the place where he's standing, and through the mist, and thunks into "
            "the backstop. He's still there. He hasn't moved. Whatever this is, an arrow isn't how you meet it.",
            inc('r14_b2shot'), i=ALL(PALE, HASBOW, CNT('r14_b2shot', '==', 1))),
          dict(GONE2("He walks back into the mist before you can draw a third time. Not running. Just done. The mist goes with him."), **{"if": ALL(PALE, HASBOW)})]
WALKS2 = [R("You walk toward him. With every step you take, he takes one back, exactly one, keeping the same distance, as if the distance were the thing he came "
            "to show you.", inc('r14_b2walk'), i=ALL(PALE, CNT('r14_b2walk', '==', 0))),
          R("You try again, faster. He keeps the distance as easily as a shadow keeps to a wall. Coming at him only moves him. Something else is wanted; you can "
            "feel it the way you feel weather.", inc('r14_b2walk'), i=ALL(PALE, CNT('r14_b2walk', '==', 1))),
          dict(GONE2("He turns and walks into the mist, unhurried, and the mist folds shut behind him. You stand in the lane with your hands out, holding nothing."),
               **{"if": PALE})]
K.hotspot('range', {"id": "r14_pale", "name": "The Pale Buck", "rect": [1150, 300, 260, 250], "if": PALE, "actions": {
    "look": [R("Paler than a deer should be, and not white yet. He stands at the edge of the mist, and the mist stands with him. He doesn't graze. He's "
               "watching you to see what you'll do.")],
    "use": [dict(r, **{"with": "bow"}) for r in SHOTS2] + [R("He doesn't look at what's in your hand. He looks at you.", w='*')],
    "take": SHOTS2[:0] + WALKS2, "open": WALKS2, "make": WALKS2,
    "stay": [R("You stop where you are. You stand still in the lane, longer than is comfortable, long enough to stop wanting anything from it, and he comes up "
               "out of the mist, step by step, until you can see the pale lashes on his eyes. Close enough to touch. You don't. He breathes once on your hand, warm. "
               "Then he turns and walks back into the mist, unhurried, and stops at its edge to look back at you, the way a person would. "
               "It feels like the first line of something. Stand still. The rest comes after.",
               {"rules": [R(" On the backstop post, under the bow peg, the eye someone went over twice in crayon catches the light.", i=F('r14_pegMarks'))]},
               sset('r14_b2Still', 'r14_b2Done'), unset('r14_paleHere'), evo(2), meter(spirit=1),
               ripple("You stood still, and the pale buck came close enough to breathe on your hand.", 'stag'), i=PALE)],
    "listen": [R("His breath, slower than yours. The mist moves when he breathes. You slow down a little without meaning to. He's waiting for something, "
                 "and it isn't a sound.", i=PALE)],
    "ask": [R("You ask him what he wants. He doesn't come. He doesn't go. He waits, the way you wait for someone to stop talking.", i=PALE)],
    "soften": [R("You try to see him softly, but inside you're still walking toward him. He waits for you to stop first.", i=PALE)],
    "release": [R("You let him go. He doesn't go anywhere. He's waiting for you to stand still first.", i=PALE)],
}})
K.art('range', {"if": PALE, "group": [
    {"brush": "glow", "x": 1280, "y": 420, "r": 260, "color": "#ffffff", "o": 0.55},
    {"ellipse": [1270, 520, 260, 24], "fill": "#ffffff", "opacity": 0.45},
    {"brush": "muledeer", "x": 1280, "y": 430, "s": 1.25, "color": "#d8ccb8", "antlers": True, "flip": True}]})

# --- 3. the pale stag remembers; the carcass hangs in the cellar now (the butchery is parked)
st = ev('stag')
st['do'] = [d for d in st['do'] if not (isinstance(d, dict) and d.get('tag') == T)]
st['do'].insert(0, {"tag": T, "rules": [
    R("It's him. Paler than the buck at the field's edge, paler than the one in the mist. It looks at you the way he did when you stood still.", i=F('r14_b2Still')),
    R("You shot a deer here once. This isn't that deer. It looks at you anyway, without blame, and waits.", i=F('r14_shot1')),
    R("You've met it before, smaller, in the mist. It's let the mist go now.", i=F('r14_b2')),
]})
for r in acts_of('range', 'stag', 'use'):
    if 'carry him down on a pole to hang in the butchery' in r.get('text', ''):
        r['text'] = r['text'].replace('carry him down on a pole to hang in the butchery.',
                                      'carry him down on a pole and hang him from the beam hooks in the cellar, clear of the floor.')

# the ring at the end: what you did across the arc, honestly
ring = slots.setdefault('arc_ring', [])
for x in ring:
    if isinstance(x, dict) and x.get('text') == "A pale stag going up the draw, and no arrow.":
        x['if'] = ALL(F('stagFollowed'), NF('r14_shot1'))
ring += [
    {"tag": T, "text": "A buck at the field's edge that fed you, and a pale stag after him that you let go up the draw, with no arrow.", "if": ALL(F('stagFollowed'), F('r14_shot1'))},
    {"tag": T, "text": "A pale stag that knelt and was an old buck, and fed you all winter.", "if": F('stagTaken')},
    {"tag": T, "text": "An arrow in a hollow cottonwood, and bees like smoke.", "if": F('stagMissed')},
    {"tag": T, "text": "A pale stag gone through the backstop like fog, before you'd seen it.", "if": F('stagShooed')},
    {"tag": T, "text": "A buck at the field's edge, salted and hung from the cellar beam.", "if": ALL(F('r14_meatHung'), NF('stagDone'))},
]

# the peg's marks are a sentence too: stay, soften, release
signs.append({"tag": T, "id": "r14_peg", "text": "Under the bow peg at the range: 👁 🖐 ◯. Someone went over the eye twice in crayon.",
              "when": F('r14_pegMarks'), "done": F('stagFollowed')})
K.event({"id": "r14_peg_said", "if": ALL(F('r14_pegMarks'), F('stagFollowed')),
         "text": '<span class="pattern">👁 🖐 ◯ Stay, soften, let go. First the standing still. The buck taught you that, before the stag asked for the rest.</span>',
         "do": [evo(1)]})
pats.append({"tag": T, "id": "r14_peg", "glyph": "eye", "title": "Stand still first; the rest comes after", "when": ALL(F('r14_pegMarks'), F('stagFollowed'))})

# ====================================================================== B. MARGINS THAT ANSWER BACK
cfg['replyWritten'] = {
    "y_me1": "You write it on the feed tag, under the last line, small. The tag is soft with weather and the words go in as if they were expected.",
    "y_me2": "You write under his line. The page is barn-damp and the pencil drags, so every word comes out a little darker than you meant it.",
    "y_me3": "You write it beside the river page's water stain. When you lift the pencil, the stain has dried in the shape of a thumb.",
    "y_me4": "You write it with the fire at your back. The page is warm, as if somebody had been holding it a long time before you.",
    "y_me5": "You write it at the kitchen table, in the low fall light. Your hand is steadier than it was in the spring. You notice that.",
    "y_mecoat": "You write it under the line about the coat, and you don't look up at the north field while you do. Then you do.",
    "y_r9pocket": "You write it small, beside the pocket, where Amiya would find it if she's the one who reads it next.",
    "y_meknock": "You write it with the house quiet. Under the floor, nothing knocks. It's listening.",
    "y_meblue": "You write it in pencil, though the page seems to want blue.",
    "y_meswitch": "You write it at the bottom of the cellar stairs, in the dark, by feel. Later, by daylight, the letters are straighter than you could have made them.",
    "y_r9crock": "You write it under the crock page, small, and wipe your hand on your knee afterward, as if the pencil had gone sticky.",
}
cfg['replyBack'] = {
    "y_me1": "The feed tag in your Notebook has a new line under yours, in pencil. Not your hand. His. It came overnight, the way frost does.",
    "y_me2": "Someone has answered you on the barn page. The pencil is the same pencil. The hand isn't yours.",
    "y_me3": "The river page has dried flat, and under your line, in his hand, there's an answer. The water stain has moved over to make room.",
    "y_me4": "On the woodbox page, under your line, an answer, smelling faintly of smoke. You didn't hear anyone come in.",
    "y_me5": "Under your last line on the kitchen page, his hand again, unhurried, as if he'd been sitting across the table.",
    "y_mecoat": "Under your line about the coat, an answer. The pencil pressed hard, the way you press when you've been out in the cold.",
    "y_r9pocket": "Beside the pocket, an answer to you. Some of the letters are a child's.",
    "y_meknock": "Under your line on the knocking page, an answer, written small, the way you'd whisper in a house where someone's sleeping.",
    "y_meblue": "Under your line on the crow page, an answer, and this one is in blue.",
    "y_meswitch": "The switch page has an answer under your line. You read it by the cellar window, and it reads better in the dark.",
    "y_r9crock": "Under your line on the crock page, an answer. The page smells of brine and of somebody laughing.",
}
# the first two-voice page comes early: caught on the pasture fence once you've been at it a while, milked or not
mc = ev('r8_mecoat')
if mc['if'] == ALL(F('barnAwake'), NOT({"skill": "y_mecoat"})):
    mc['if'] = ALL(ANY(F('barnAwake'), ALL(F('unlocked'), {"seen": "kitchen"}, CNT('steps', '>=', 30))), NOT({"skill": "y_mecoat"}))
# later pages quote your margin lines back
QUOTE4 = "{when r9_wrote}<br><b>Me:</b> Somebody wrote in my margin: “{yoursFirst}”. I've been carrying it around all week, like a good stone in a pocket.{/when}"
s4 = _load('skills.json')
for sid, extra in [('y_me4', QUOTE4),
                   ('y_meswitch', "{when r9_wrote}<br><b>Aja:</b> He reads your lines out loud at supper. Last night it was “{yours}”. Amiya made him read it twice.{/when}"),
                   ('y_me5', "{when r9_wrote}<br><b>Me:</b> I copied your lines onto the inside of the cover, so I can't lose them. The first one is still the one I come back to: “{yoursFirst}”.{/when}")]:
    tx = s4[sid]['text']
    tx[:] = [t for t in tx if 'r14q' not in t]
    tx.append('<span class="pastreply r14q">' + extra + '</span>')
for eid, extra in [('yj_me4', QUOTE4)]:
    e = ev(eid)
    e['text'] = e['text'].split('<span class="r14q">')[0]
    if e['text'].endswith('</span>'):
        e['text'] = e['text'] + '<span class="r14q">' + extra + '</span>'

# ====================================================================== C. MARKS, EARLIER; AMIYA'S KEY; THE GATEPOST SENTENCE
K.rules('barn', 'stanchion', 'look',
        R("A raised stand with a stanchion that closes gently around a goat's neck while she eats her grain. It holds her steady, so one person can milk alone. Burned small into its edge, rubbed shiny by hands: an open hand.", sset('r14_handMark'), i=ALL(NF('r14_handMark'), NF('milkLearned'), {"before": "Late Summer"})))
K.rules('barn', 'bell', 'look', R("A small brass bell on the beam by the door, its rope worn pale where hands have pulled it. Burned into the wooden yoke it hangs from: an open hand.", sset('r14_handMark')))
K.rules('barn', 'gate', 'look',
        R("The pasture gate. On its top rail, burned small where a hand would rest while you watch the goats go out: an open palm.", sset('r14_palmMark'), i=NF('r14_palmMark')))
cfg['glyphSeen'] = {
    "ask": {"flag": "r14_handMark", "where": "burned into the edge of the milking stand"},
    "soften": {"flag": "r14_palmMark", "where": "burned into the pasture gate's top rail"},
    "stay": {"flag": "r13_hearthMarks", "where": "scratched on the fire ring's hearthstone"},
    "listen": {"flag": "r13_hearthMarks", "where": "scratched on the fire ring's hearthstone"},
    "release": {"flag": "r13_hearthMarks", "where": "scratched on the fire ring's hearthstone"},
}

# Amiya's crayon tin: four stubs, banded with her marks, in the colors of her drawings (the key to her door game)
TIN_KEY = ("In the crayon tin, four stubs worn nearly to nothing, each wrapped in a paper band with a mark drawn on it in pencil: the pink one, an open hand; "
           "the yellow one, a dot in a ring; the red one, a circle.")
K.rules('amiya', 'crayons', 'look',
        R(TIN_KEY + " The blue one is gone, but its band is still here, empty, with an eye drawn on it. I GAVE MY BLUE TO THE CROW TO KEEP, says the wall.",
          sset('r14_crayonKey'), i=ALL(F('r11_tinSeen'), NF('crow_done'))),
        R(TIN_KEY + " And the blue one, back in its band, with an eye drawn on it. Pink blossoms, yellow grass, red apples, blue snow.",
          sset('r14_crayonKey'), i=F('r11_tinSeen')))
for r in acts_of('amiya', 'r11_tin', 'look'):
    if r.get('text', '').endswith('IN ORDER OF THE YEAR. LIKE MY DRAWINGS.'):
        r['text'] += ' The pin-scratches are colored in with crayon: the blossom pink, the grass yellow, the apple red, the snowflake blue.'
signs.append({"tag": T, "id": "r14_crayons", "text": "Amiya's crayons: pink ✋, yellow ⊙, red ◯, blue 👁.", "when": F('r14_crayonKey'), "done": F('r11_tinDone')})

# the gatepost: a five-mark sentence, there from the start, readable only once all five ways are yours
FIVE = V(['stay', 'listen', 'ask', 'soften', 'release'])
ORDER = ['stay', 'listen', 'ask', 'soften', 'release']
MARKN = {'stay': 'the eye', 'listen': 'the dot in its ring', 'ask': 'the open hand', 'soften': 'the open palm', 'release': 'the circle'}
POSTREAD = ALL(F('r14_postRead'), NF('r14_postDone'))
post = {"id": "r14_post", "name": "Marks on the Gatepost", "rect": [300, 640, 120, 160], "if": F('unlocked'), "actions": {
    "look": [R("Low on the gatepost, five small marks, warm under your hand still: the eye, the ring, the hand, the palm, the circle. Under them, in pencil, the line in your own hand.",
               i=F('r14_postDone')),
             R("Low on the gatepost, under the lichen, five small marks, cut deep once and worn smooth by hands: an eye, a dot in a ring, an open hand, an open palm, "
               "a circle. You can read every one of them now. A sentence, left to right, the way the low door reads. Under the last mark there's something in pencil, "
               "too faint to read from standing.", sset('r14_postSeen', 'r14_postRead'), i=FIVE),
             R("Low on the gatepost, under the lichen, five small marks cut into the wood, worn almost smooth by hands. One might be an eye. One might be a hand. "
               "The rest are weather, or a language you can't read yet.", sset('r14_postSeen'))],
}}
for i, vb in enumerate(ORDER):
    rules = []
    if i < 4:
        rules.append(R(f"Under your hand, {MARKN[vb]} warms, and stays warm." + ("" if i else " The first word."), inc('r14_pn'),
                       i=ALL(POSTREAD, CNT('r14_pn', '==', i))))
    else:
        rules.append(R("The circle warms, last, and all five are warm at once under your hand, like a hand held back. Kneeling, you can read the pencil under them now. "
                       "It's your handwriting. It's older than the gate's paint.{when r9_wrote} It says: “{yoursFirst}”.{/when}{unless r9_wrote} It says: I GOT HERE. I'M STILL HERE.{/unless} "
                       "Under it, in his slanting hand: <b>Me:</b> You read the gate. Then you can read all of it. Go on in.",
                       sset('r14_postDone'), evo(2), meter(spirit=2), ripple("You read the sentence on the gatepost, and it was in your hand.", 'gate'),
                       i=ALL(POSTREAD, CNT('r14_pn', '==', 4))))
    rules.append(R("The marks go cool under your hand, all at once. Whatever the sentence says, it doesn't say that there. Start where it starts.",
                   reset('r14_pn'), i=POSTREAD))
    post['actions'][vb] = rules
for vb in ['take', 'open', 'use', 'make']:
    post['actions'][vb] = [R("Your hand on the post rubs at the lichen, nothing else. The marks aren't for hands.", i=NF('r14_postDone'))]
K.hotspot('gate', post)
signs.append({"tag": T, "id": "r14_post", "text": "Low on the gatepost: 👁 ⊙ ✋ 🖐 ◯, all five, left to right. Something in pencil under them.",
              "when": F('r14_postRead'), "done": F('r14_postDone'), "sentence": True})
pats.append({"tag": T, "id": "r14_post", "glyph": "circle", "title": "Read the gate you came in by", "when": F('r14_postDone')})
ring.append({"tag": T, "text": "Five marks on the gatepost, read at last, in your own hand.", "if": F('r14_postDone')})

# ====================================================================== D. THE FIFTH HOLLOW: Be stays yours after the circle
K.event({"id": "r14_beKept", "if": ALL({"act": 5}, {"seen": "circle"}, NF('r9_beGrown')), "do": [sset('r9_beGrown')]})
for r in acts_of('underhill', 'r11_bare', 'look'):
    if r.get('text', '').endswith("Whatever goes there, you don't hold yet."):
        r['text'] += " It'll take the last way you learn, the one that isn't a doing at all."

# ====================================================================== E. THE NIGHT WATCH: the hearthstone, first look
for r in acts_of('fire', 'ring', 'look'):
    if r.get('tag') == 'r13flow' and 'hearthstone' in r.get('text', ''):
        r['if'] = ALL(NF('nightVigil'), NF('r13_hearthMarks'), ANY({"before": "Late Summer"}, F('echo_fire'), NOT(F('fireMade'))))
        r['text'] = ("Cold ash or live fire, the ring's flat hearthstone has marks on it, scratched with a nail and blackened by years of fires: an eye, a dot in a ring, "
                     "a circle, and a little crayon moon over them. Somebody's way of sitting up with the night, written down.")
for r in acts_of('fire', 'ring', 'stay'):
    if r.get('tag') == 'r12arc' and 'as if it\'s leaning in to hear something' in r.get('text', '') and 'hearthstone' not in r['text']:
        r['text'] += " By your knee, the hearthstone's marks: an eye, a dot in a ring, a circle, under a crayon moon."

# ====================================================================== F. HONEST LATE PUZZLES
# --- the jar: thin, thin, thick against the post's thick, thin, thick
for r in acts_of('build', 'jar', 'use'):
    if r.get('with') == 'clay_soil' and r.get('if') == NF('jarTested'):
        r['text'] = ("Jar a third full of subsoil, topped with water, shaken hard. By evening it has settled into bands: a thin line of sand at the bottom, a thin line "
                     "of silt, and then clay, a thick band of it, up to the water. Thin, thin, thick. The marks on the post beside it say thick, thin, thick.")
jl = acts_of('build', 'jar', 'look')
for r in jl:
    if r.get('if') == F('jarTested') and not r.get('tag'):
        r['if'] = ALL(F('jarTested'), F('wall_sand'))
        r['text'] = "Two settlings now, one on the other: thin, thin, thick, and then, with the sand, thick, thin, thick. Like the post. That's a wall."
K.rules('build', 'jar', 'look',
        R("Thin, thin, thick in the jar. Thick, thin, thick on the post. Whoever scratched the post built with earth that had a thick band at the bottom: more of "
          "the coarse stuff than this bank has. The sand pile is right there.", i=ALL(F('jarTested'), NF('wall_sand'), NF('cobDone'))))
for r in acts_of('build', 'sand', 'take') + acts_of('build', 'sand', 'make'):
    if r.get('tag') == 'chains_c' and r.get('do') == [sset('wall_sand')] and 'three, four shovels' in r.get('text', ''):
        r['text'] = ("You shovel coarse, sharp sand onto the tarp: three, four shovels for every one of clay. The book's mix, near enough. A handful goes in the jar "
                     "with a scoop of the clay, shaken. By evening it reads thick, thin, thick, like the post.")

# --- the calendar wall: which card goes up next in the year?
CARDS = [  # (n, rank in the year, known-if, card text, short name)
    (1, 1, ANY(F('gotSeedlings'), F('calendar_k1')), "STARTING TOMATO SEEDS INDOORS: Late Spring, or before.", "Seeds indoors"),
    (2, 2, ANY(F('tomatoesPlanted'), F('calendar_k2')), "TRANSPLANTING TOMATOES OUT: Early Summer, after the last frost.", "Tomatoes out"),
    (4, 3, ANY({"skill": "compost_turn"}, F('calendar_k4')), "TURNING THE HOT PILE: every 5-7 days, while it's hot.", "Turning the hot pile"),
    (5, 4, ANY({"skill": "potato_curing"}, F('calendar_k5')), "CURING POTATOES: right after digging, 10-14 days, before the cellar.", "Curing potatoes"),
    (7, 5, ANY({"skill": "squash_onions"}, F('calendar_k7')), "SQUASH AND ONIONS IN: before the hard freeze.", "Squash and onions in"),
    (8, 5, ANY(F('winterFireLaid'), F('calendar_k8')), "LAYING THE WINTER FIRE: from Late Summer on, before the cold.", "The winter fire"),
    (6, 6, ANY(ANY(F('garlicPlanted'), F('soilCool')), F('calendar_k6')), "PLANTING GARLIC: mid-October, soil below 60°F.", "Garlic"),
    (3, 7, ANY({"skill": "dry_cure"}, F('calendar_k3')), "STARTING A DRY CURE: when the cold comes.", "The cures"),
]
avail = lambda n, known: ALL(known, NF(f'calendar_p{n}'))
ALLP = ALL(*[F(f'calendar_p{n}') for n, *_ in CARDS])
DONE = R(" The last card goes up, each season leaning on the one before. So that's how it fits.", sset('calendarDone'), skill('calendar'), meter(spirit=2), i=ALLP)
opts = []
for n, rank, known, text, name in CARDS:
    earlier = [ALL(k2, NF(f'calendar_p{n2}')) for n2, r2, k2, _, _ in CARDS if r2 < rank]
    then = []
    if earlier:
        then.append(R(f"You hold the card for <b>{name}</b> against the wall, and it won't sit. Something else in your hand belongs earlier in the year. "
                      "The wall fills from the left, the way the year does.", inc('calendar_miss'), i=ANY(*earlier)))
    then.append(R(f"You pin a card: <b>{text}</b>", sset(f'calendar_p{n}', 'calendar_new'), {"rules": [DONE]}))
    opts.append({"text": name, "if": avail(n, known), "then": then})
ANYAVAIL = ANY(*[avail(n, k) for n, _, k, _, _ in CARDS])
CAL = [R("You read the cards before you pin anything. Eight of them, one line each. The wall fills from the left, Late Spring first, and a card won't sit "
         "where the year hasn't got to yet.", sset('calendar_read'), i=ALL(NF('calendar_read'), NF('calendarDone'))),
       R(None, {"choice": {"prompt": "Which card goes up next?", "always": True, "options": opts}}, i=ALL(NF('calendarDone'), ANYAVAIL)),
       R("The blank ones wait. Their lines say where to look.", i=ALL(NF('calendarDone'), F('calendar_new'))),
       R("Nothing you've lived yet fits a blank card. Read their lines again.", i=NF('calendarDone'))]
K.rules('calendar', 'chart', 'make', *CAL)
K.rules('calendar', 'chart', 'use', *CAL[1:3])

# --- the carved door's wing: Amiya pencilled where it is
K.rules('frontroom', 'carveddoor', 'look',
        R("A narrow door, no keyhole. Three small hollows: a wavy line like water, a seed, a wing. Under them: BRING WHAT THE LAND IS MADE OF. Beside the wing, "
          "low down, in pencil, in a child's capitals: PAPAS FEATHER IS IN THE CHEST WITH THE MILK MACHINE.",
          sset('r14_wingClue'), i=ALL(NF('calendarOpen'), NF('tokFeather'), NOT({"has": "feather"}))))

# --- among the windfalls, one thing isn't an apple: one good look finds it
K.hs('orchard', 'windfalls')['secret']['times'] = 1

# --- threads that close cleanly
for p in cfg['puzzles']:
    if p['id'] == 'crows' and not p.get('fades'):
        p['fades'] = {"act": 5}
        p['fadeText'] = "The white-feathered crow has gone wherever crows go in the cold. On the flat stone, one small blue thing, left for nobody in particular."
    if p['id'] == 'bigu' and not p.get('fades'):
        p['fades'] = {"act": 5}
        p['fadeText'] = "Bigu has found her own warm stone for the winter. She doesn't need you to follow anymore. She looks back once, anyway."
rw = cfg['quests'][11]
if rw.get('title') == 'IV. Raw and Wild':
    rw['steps'] = [s for s in rw['steps'] if s.get('done') != F('st_butter')]
    rw['done'] = ALL(*[c for c in rw['done']['all'] if c != F('st_butter')])
    rw['doneText'] = "Raw milk to wild cheese, cabbage to kraut, scraps to vinegar."

K.save()
_save('skills.json', s4)  # skills.json is not part of the Kit
