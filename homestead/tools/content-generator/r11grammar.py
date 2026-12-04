"""Round 11, grammar: the verbs are a language with marks, learned by watching, and four new locks are
sentences in it. Runs last in the chain (after r10fix, after r11breaks and r11menus when they're there).
unstory.py puts the content back at the start of every chain run, so the in-place edits here are redone
each run; everything added is tagged 'r11grammar'.

1. THE MARKS (config.glyphKey, drawn by js/grip.js on the Patterns page): each verb has a mark.
   Ask is an open hand, Listen a dot in a ring, Stay an eye, Soften an open palm, Release a circle,
   Take a closed hand (once you've seen it cut somewhere), Be a hollow with nothing cut in it. A mark
   shows in the key as the verb becomes yours. The marks are also in the world: inside the lid of
   Amiya's crayon tin, carved over the milking stand, in the margins of Yoshua's pages.
   config.glyphSigns lists the inscriptions you've found (and the sentence you wrote, at the end).
2. FOUR LOCKS, escalating. Each is a sequence of verbs read from marks; a wrong order fails in a way
   that says why; the order is clued somewhere else. None is on the Thread; each leaves a pattern.
   - The bee gum (hills, act 2): a dot in a ring, then a closed hand. Listen, then Take a share.
     Ask carries Take once Take is gone. The reward is Amiya's spring drawing.
   - The salt lick (north field, act 3): three marks round a post with no first. The stake where the
     deer trail leaves the trees has them top to bottom: Listen, Stay, Soften. Staring breaks it.
     The reward is Amiya's summer drawing.
   - Amiya's tin (her room, act 4): MY DOOR GAME, four bare hollows under a blossom, grass, an apple
     and a snowflake. Her four season drawings each carry one mark: Ask, Listen, Release, Stay.
   - The bare hollows (under the hill): SAY IT YOUR WAY. END WHERE WE ENDED. Four different marks of
     your own, any order, then Be. Repeating yourself or using your hands wipes it. Yoshua answers.
3. ROOM TEXT IS OBSERVATION: the dairy, the milk pail, the hills' tinder line, the compost yard's
   cellar-key line no longer say the answer. The clues stay where they were (the barn's cold air and
   running water, the thread's own lines, the fire ring's half-burned twist, the note in the fork).
4. ONE MORE STEP: Breath on Glass (the hills don't match from a grown-up's height: crouch to the
   drawing), the aphids (one ladybug, and it flies to the herb bed, still under its frost cloth),
   the fruit share (tipped on the ground it brings a bear; leave it on the branch), green wood (on
   the old stack it wets the dry wood; the empty rails beside it).
"""
import json
from chainlib import *
from chainlib import _load, _save

T = 'r11grammar'
K = Kit(T)
cfg = K.cfg
skills = _load('skills.json')
for k in [k for k, v in skills.items() if v.get('tag') == T]: del skills[k]

BEING = ['ask', 'listen', 'stay', 'soften', 'release']
DOINGV = ['take', 'use', 'open', 'make', 'close']
HEIR = {'take': 'ask', 'open': 'ask', 'make': 'use'}
G = {'ask': '✋', 'listen': '⊙', 'stay': '👁', 'soften': '🖐', 'release': '◯', 'take': '✊', 'be': '◌'}
NAME = {'ask': 'an open hand', 'listen': 'a dot in a ring', 'stay': 'an eye', 'soften': 'an open palm',
        'release': 'a circle', 'take': 'a closed hand', 'be': 'a hollow with nothing cut in it'}


def rules_of(rid, hid, verb):
    h = K.hs(rid, hid); a = h.setdefault('actions', {}).get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    h['actions'][verb] = a
    return a


def retext(rid, hid, verb, old, new):
    n = 0
    for r in rules_of(rid, hid, verb):
        if old in r.get('text', ''):
            r['text'] = r['text'].replace(old, new); n += 1
    assert n, (rid, hid, verb, old)


def skill_page(sid, title, text, part="Amiya's Drawings", hand="One of Amiya's drawings, in crayon.", art=None):
    d = {"tag": T, "part": part, "title": title, "source": "story", "hand": hand, "text": text}
    if art: d['art'] = art
    skills[sid] = d


def drawing_art(*shapes):
    return [{"rect": [0, 0, 800, 520], "fill": "#fbf6e8", "r": 0, "noEdge": True}] + list(shapes)


def stick(x, y, s=1.0, col="#3a3a3a"):
    return [{"circle": [x, y, 18 * s], "fill": "none", "stroke": col, "width": 5},
            {"line": [x, y + 18 * s, x, y + 80 * s], "stroke": col, "width": 5},
            {"line": [x, y + 40 * s, x - 30 * s, y + 60 * s], "stroke": col, "width": 5},
            {"line": [x, y + 40 * s, x + 30 * s, y + 60 * s], "stroke": col, "width": 5},
            {"line": [x, y + 80 * s, x - 22 * s, y + 130 * s], "stroke": col, "width": 5},
            {"line": [x, y + 80 * s, x + 22 * s, y + 130 * s], "stroke": col, "width": 5}]


# ============================================================== 1. THE MARKS
cfg['glyphKey'] = [
    {"verb": "ask", "glyph": "hand", "name": NAME['ask']},
    {"verb": "listen", "glyph": "ring", "name": NAME['listen']},
    {"verb": "stay", "glyph": "eye", "name": NAME['stay']},
    {"verb": "soften", "glyph": "palm", "name": NAME['soften']},
    {"verb": "release", "glyph": "circle", "name": NAME['release']},
    {"verb": "take", "glyph": "fist", "name": NAME['take'], "when": F('r11_sawFist'), "heir": "ask"},
    {"verb": "be", "glyph": "bare", "name": NAME['be']},
]
cfg['glyphKeyText'] = "Cut over the low door, burned into lids, drawn in corners: one mark for each way of being. A mark comes clear here as the way becomes yours."

# the marks in the world: Amiya's own key, inside the lid of her crayon tin (three of them, in pictures, no words)
CRAYON_LID = R("You lift the lid of the crayon tin. Inside it, in her careful crayon, a row of her signs, each beside a little picture: "
               "a dot inside a ring, beside an ear pressed to the ground. An eye, beside a cat sitting very still at a mousehole. "
               "An open hand with nothing in it, beside a goat sniffing it. Then the colors, sorted, and the slot for blue.",
               sset('r11_lidSeen'), i=ALL({"act": 2}, NF('r11_lidSeen')))
K.rules('amiya', 'crayons', 'open', CRAYON_LID)
K.rules('amiya', 'crayons', 'look', R("A red tin of crayons, sorted by color. Inside the lid, her signs: the dot in a ring by an ear, the eye by a watching cat, the open hand by a goat.",
                                      i=ALL(F('r11_lidSeen'), NF('crayon_home'), {"any": [F('crow_done'), {"not": ANY(F('crowsFed'), F('crowsScared'), F('crowsShot'))}]})))
# carved over the milking stand, where somebody waited for the letdown a long time
K.rules('barn', 'beam', 'listen', R("The beam creaks once. Low on its end, over the milking stand, something is carved, worn dark by hands: an eye, open, and under it a line of notches, dozens, like days counted. Somebody sat here waiting a long time, and learned to.",
                                    sset('r11_beamEye'), i=ALL({"act": 2}, NF('r11_beamEye'))))
K.rules('barn', 'stanchion', 'look', R("Polished pale where a hundred necks rested. Over it, carved in the end of the beam, an eye, worn dark by hands, and a line of notches under it like days counted.",
                                       sset('r11_beamEye'), i=ALL({"act": 2}, F('milkLearned'), NF('r11_beamEye'))))
# Yoshua's margins: the marks drawn beside the line they belong to
MARGIN = {
    'page_compost': "In the margin, beside the word ask, a small open hand, drawn twice, the second one bigger.",
    'page_loft': "In the margin by the birds, a dot inside a ring, gone over so many times the pencil shines.",
    'y_r9pocket': "In the margin by look twice, a small eye. Under it, smaller: twice.",
    'page_noone': "Under the line, charcoal: an open palm, fingers spread, as if pressed flat against the wall.",
    'page_wave': "Cut beside the words, a circle, not quite closed where the nail slipped.",
}
for sid, line in MARGIN.items():
    sk = skills.get(sid)
    if sk and line not in sk['text']: sk['text'] = list(sk['text']) + [line]

# ============================================================== 2. THE LOCKS
SIGNS = []


def seqlock(rid, hid, key, seq, steps, done_fx, wrong, gate, done_flag, done_lines=None, extra_verbs=()):
    """A sequence lock on a hotspot. seq: verbs in order; steps: text for each; wrong(verb, i) -> (text, reset)
    or None. A doing verb's heir (Ask for Take) counts once the verb has gone. Rules are put ahead of
    whatever the hotspot already says."""
    c = 'r11_' + key
    verbs = BEING + DOINGV + list(extra_verbs)
    acts = {v: [] for v in verbs}
    n = len(seq)
    ok = set()
    for i, v in enumerate(seq):
        cands = [(v, None)]
        if v in HEIR: cands.append((HEIR[v], {"gripGone": v}))
        for vv, extra in cands:
            cond = ALL(gate, {"count": [c, "==", i]}, *([extra] if extra else []))
            fx = [{"inc": c}] if i < n - 1 else list(done_fx) + [{"reset": c}, sset(done_flag)]
            acts.setdefault(vv, []).append(R(steps[i], *fx, i=cond))
            if extra is None: ok.add((vv, i))
    for v in list(acts):
        for i in range(n):
            if (v, i) in ok: continue
            w = wrong(v, i)
            if not w: continue
            text, reset = w
            fx = [{"reset": c}] if reset and i > 0 else []
            acts[v].append(R(text, *fx, i=ALL(gate, {"count": [c, "==", i]})))
    if done_lines:
        for v, t in done_lines.items():
            acts.setdefault(v, []).insert(0, R(t, i=F(done_flag)))
    for v, rs in acts.items():
        if not rs: continue
        if v == 'use':
            rs = rs + [dict(r, **{"with": "*"}) for r in rs]
        K.rules(rid, hid, v, *rs)


# ---------------------------------------------------------------- L1: the bee gum (2 marks)
GUM_GATE = ALL({"act": 2}, {"before": "First Frost"})
K.hotspot('hills', {"id": "r11_gum", "name": "Bee Gum", "rect": [1020, 420, 120, 150], "if": {"act": 2}, "actions": {}})
K.rules('hills', 'r11_gum', 'look',
        R("The bee gum hums in the sun. The board sits back where it was. The ring and the closed hand are warm under your palm, as if they'd been read.", i=F('r11_gumDone')),
        R("A hollow log stood on end among the rocks, a board weighted over its top, bees going in and out of a knot-hole low down. A bee gum: somebody's hive, older than the house. "
          "Burned into the board, two marks, an arrow from one to the other: a dot inside a ring, then a hand with its fingers closed.",
          sset('r11_gumSeen', 'r11_sawFist'), i={"before": "First Frost"}),
        R("A hollow log stood on end among the rocks, a board weighted over its top. Quiet now, the bees clustered inside for the cold. Burned into the board: a dot inside a ring, then a closed hand.",
          sset('r11_gumSeen', 'r11_sawFist')))
GUM_STEPS = [
    "You put your ear near the knot-hole and listen. A low hum, even and unhurried, like a kettle that won't boil. A calm hive. Under your hand on the board, the dot in its ring is warm, warmer than the wood around it.",
    "You lift the board slowly, the way the hum asks, and the bees keep humming. Old comb hangs inside, gold and dark. You break off one piece from the edge, only one, and set the board back. "
    "It's the best thing you've eaten all year. Tucked under the board where it rested, wrapped in waxed paper: a drawing, in crayon.",
]
GUM_DONE = [skill('r11_d_spring'), meter(food=1, spirit=1), evo(2), sset('r11_sawFist'),
            ripple("You listened to an old bee gum before you lifted its lid, and it let you take a share.", "r11_gum")]


def gum_wrong(v, i):
    doing = v in DOINGV
    if i == 0:
        if doing:
            return ("You lift the board without listening first. The hum jumps to a roar; bees boil up over the rim and you drop the board and back away fast, a sting throbbing on your wrist. "
                    "From a few steps off you look at the marks again. The ring comes first.", False)
        if v == 'ask': return ("You ask the hive. It hums, the same as before. The first mark on the board isn't a hand at all: it's a dot inside a ring.", False)
        if v == 'stay': return ("You sit by the log and wait. Guard bees come out and hang in the air in front of your face, reading you. The marks on the board don't say wait. You haven't heard the hive yet.", False)
        if v in ('soften', 'release'): return ("You let your shoulders go. The bees don't care how you feel; they care what you do next. Nothing on the board warms.", False)
    if i == 1:
        if v == 'listen': return ("Still calm, the same low hum. The ring is warm. The closed hand waits.", False)
        if v == 'ask': return ("You ask. Nothing in the hum changes, and nothing on the board answers: the second mark isn't an open hand, it's a closed one. A share, taken, gently.", False)
        if v in ('stay', 'soften', 'release'):
            return ("You hang about by the log, and the hum climbs, higher, curious about you. The warmth goes out of the ring. You stopped listening and started hovering; they noticed.", True)
        if doing: return ("Your hands aren't for that, here. The closed hand on the board is for one thing: a share, lifted from under the lid.", False)
    return None


seqlock('hills', 'r11_gum', 'gum', ['listen', 'take'], GUM_STEPS, GUM_DONE, gum_wrong, GUM_GATE, 'r11_gumDone',
        done_lines={'take': "One comb was the share. The rest is theirs.", 'ask': "One comb was the share. The rest is theirs.",
                    'listen': "The hum, low and even. They've forgotten you already."})
K.rules('hills', 'r11_gum', 'take', R("The bees are clustered for the cold. Whatever the board says, now isn't the time.", i=ALL({"phase": "First Frost"}, NF('r11_gumDone'))))
K.rules('hills', 'r11_gum', 'listen', R("Under the board, a deep, slow hum: the whole hive in a ball, keeping each other warm.", i=ALL({"phase": "First Frost"}, NF('r11_gumDone'))))
skill_page('r11_d_spring', "JUNIPER SAYS YES IF YOU ASK",
           ["A girl holding her hand out flat to a goat, nothing in it, and the goat sniffing it. Blossoms on the tree behind them, pink scribbles. In the corner, very carefully, an open hand. Under it: JUNIPER SAYS YES IF YOU ASK. On the back: 1."],
           art=drawing_art({"rect": [0, 400, 800, 120], "fill": "#8aa860"}, {"circle": [620, 160, 70], "fill": "#e8a8c0"},
                           *stick(300, 230), {"ellipse": [470, 340, 70, 40], "fill": "#e8e0d0"}, {"circle": [700, 470, 26], "fill": "none", "stroke": "#c8504a", "width": 4}))
SIGNS.append({"id": "r11_gum", "text": "On the bee gum's board in the hills: ⊙ then ✊, an arrow between.", "when": F('r11_gumSeen'), "done": F('r11_gumDone')})

# ---------------------------------------------------------------- L2: the salt lick (3 marks, order on the stake)
LICK_GATE = ALL({"act": 3}, {"before": "First Frost"})
K.hotspot('hills', {"id": "r11_stake", "name": "Notched Stake", "rect": [1250, 720, 80, 120], "if": {"act": 3}, "actions": {
    "look": [R("Where the deer trail leaves the trees, a gray stake driven into the ground, three notches cut down one side and a mark burned into each, top to bottom: "
               "a dot inside a ring, an eye, an open palm. Scratched beside them, a child's deer three times: its head up, then standing still, then its head down to something.",
               sset('r11_stakeSeen'))],
    "listen": [R("Wind in the pines. The stake says nothing. Its top notch, the ring, faces up the draw, the way the deer come.", sset('r11_stakeSeen'))],
    "take": [R("It's driven deep, and someone meant it to stay. You leave it.")],
    "stay": [R("You stand by the stake as the light goes. Up the draw, a twig. You hear them before anything else.", sset('r11_stakeSeen'))]}})
K.hotspot('land', {"id": "r11_lick", "name": "Salt Lick", "rect": [1300, 330, 80, 100], "if": {"act": 3}, "actions": {}})
K.rules('land', 'r11_lick', 'look',
        R("The cedar post at the edge of the north field, the salt on top licked into a saddle. The deer's hearts in the dust all round it. The three marks are warm.", i=F('r11_lickDone')),
        R("At the edge of the north field, a cedar post with a block of salt on top, licked by years of tongues into a smooth saddle. "
          "Three marks are burned into the post, all the way round it, so that none of them comes first: an eye, an open palm, a dot inside a ring. "
          "The dirt around it is trampled into small split hearts.", sset('r11_lickSeen')))
LICK_STEPS = [
    "You listen past the wind. Up the draw, a twig, then another, unhurried: something coming down at dusk, the way it does every dusk. Now you know where they'll come from. "
    "You move round the post, so the air goes from them to you and not the other way.",
    "You sit down in the grass on that side of the post and stay. Not a sound from you. The light goes long. A doe steps out of the pines, and stops, and looks at the post, and at you, a long time.",
    "You don't look straight at her. You let your eyes go soft, the way a field looks at things, and she stops being a deer you're watching and starts being a deer. "
    "She comes. She licks the salt three steps from you, her breath loud in the quiet, and a spotted fawn steps out behind her. When they've gone, there's something on the post you didn't see before: "
    "a flat tin nailed to the back of it, out of the rain. Inside, a drawing.",
]
LICK_DONE = [skill('r11_d_summer'), evo(3), meter(spirit=2),
             ripple("At the salt lick you listened, stayed and softened, and a doe and her fawn came close enough to hear breathing.", "r11_lick")]


def lick_wrong(v, i):
    if v in DOINGV:
        if i == 0: return ("Gray salt, licked into a saddle, gritty with dust. It isn't for you.", False)
        return ("You reach for the post, and the field empties. Up in the pines, a snort, and hooves going away. Hands are loud.", True)
    if i == 0:
        if v == 'stay': return ("You sit by the post and wait. The light goes. Up the draw, a sharp snort, and hooves going away. You were sitting where they could smell you. You never heard where they were coming from.", False)
        if v == 'soften': return ("You let your eyes go soft on an empty field. Nothing's come yet to be soft with.", False)
        if v == 'release': return ("You let go of wanting anything to come. The field is a field. The marks on the post stay cold.", False)
        if v == 'ask': return ("You ask the field, out loud. Your voice carries a long way at dusk. The pines go very still.", False)
    if i == 1:
        if v == 'listen': return ("Twigs, nearer. They're coming the way you thought.", False)
        if v == 'soften': return ("You go soft-eyed, still walking round the post, and a deer at the edge of the trees sees a thing that moves, and is gone.", True)
        if v in ('release', 'ask'): return ("You turn away from the draw and the moment with it. When you look back, nothing's coming.", True)
    if i == 2:
        if v == 'listen': return ("Her breath, and the grass, and your own heart, loud.", False)
        if v == 'stay': return ("You stay, still. So does she, at the edge of the pines, looking. Somebody has to stop being a watcher first.", False)
        if v == 'ask': return ("You speak to her, softly. She's gone at the first word, white tail up.", True)
        if v == 'release': return ("You let her go before she's come. She takes you at your word and turns back into the trees.", True)
    return None


seqlock('land', 'r11_lick', 'lick', ['listen', 'stay', 'soften'], LICK_STEPS, LICK_DONE, lick_wrong, LICK_GATE, 'r11_lickDone',
        done_lines={'stay': "You sit by the post a while. They'll come again at dusk, whether you're here or not.",
                    'listen': "Up the draw, the evening coming down."})
# staring is the instructive wrong verb once she's there
K.rules('land', 'r11_lick', 'look', R("You look straight at her, the way you'd look at a thing you want. Her head comes up. A stamp, a snort, and she's gone into the pines. A stare is what a hunter does.",
                                      {"reset": "r11_lick"}, i=ALL(LICK_GATE, {"count": ["r11_lick", "==", 2]}, NF('r11_lickDone'))))
skill_page('r11_d_summer', "I CAN HEAR THEM COMING",
           ["A girl lying in tall grass with her ear on the ground, and far off, very small, a deer. The grass is taller than she is, colored hard in summer yellow. In the corner, a dot inside a ring. Under it: I CAN HEAR THEM COMING. On the back: 2."],
           art=drawing_art({"rect": [0, 320, 800, 200], "fill": "#d8c050"}, {"ellipse": [300, 380, 110, 26], "fill": "#e8c8a0"},
                           {"ellipse": [640, 300, 30, 18], "fill": "#8a6a48"}, {"circle": [700, 470, 26], "fill": "none", "stroke": "#3a3a3a", "width": 4}, {"circle": [700, 470, 6], "fill": "#3a3a3a"}))
SIGNS.append({"id": "r11_stake", "text": "On the stake where the deer trail leaves the trees: ⊙, 👁, 🖐, top to bottom.", "when": F('r11_stakeSeen'), "done": F('r11_lickDone')})
SIGNS.append({"id": "r11_lick", "text": "Round the salt-lick post in the north field, with no first: 👁 🖐 ⊙.", "when": F('r11_lickSeen'), "done": F('r11_lickDone')})
cfg['patterns'] = [p for p in cfg['patterns'] if p.get('tag') != T]

# ---------------------------------------------------------------- L3: Amiya's tin (4 marks, the seasons)
# her other two drawings: fall in the crook of the old apple tree, winter in the window-seat drawer
K.hotspot('orchard', {"id": "r11_crook", "name": "Paper in the Crook", "rect": [520, 600, 70, 60], "if": ALL({"act": 4}, NF('r11_d3')), "actions": {
    "look": [R("Folded into the crook of the oldest tree, where a child could reach standing on the low limb: a drawing, the crayon gone soft with weather.", sset('r11_d3'), skill('r11_d_fall'))],
    "take": [R("You unfold it from the crook: a drawing, the crayon gone soft with weather.", sset('r11_d3'), skill('r11_d_fall'))]}})
for v in ('ask', 'open', 'stay'):
    K.rules('orchard', 'r11_crook', v, R("Folded into the crook of the oldest tree: a drawing, the crayon gone soft with weather.", sset('r11_d3'), skill('r11_d_fall')))
WS = R("In the window-seat drawer, under the flannel, a drawing you didn't see before, flat and careful, as if put there for someone to find.", sset('r11_d4'), skill('r11_d_winter'), i=ALL({"act": 4}, NF('r11_d4')))
K.rules('frontroom', 'windowseat', 'open', WS)
K.rules('frontroom', 'windowseat', 'stay', dict(WS, text="You sit in the window seat, knees up, and the drawer under you sticks against your heel. In it, under the flannel, a drawing, flat and careful, as if put there for someone to find."))
skill_page('r11_d_fall', "LET IT GO ALL THE WAY ROUND",
           ["A girl on a hill letting go of a kite's string, and the string going up in a loop, and apples red on the tree behind her. In the corner, a circle. Under it: LET IT GO ALL THE WAY ROUND. On the back: 3."],
           art=drawing_art({"rect": [0, 400, 800, 120], "fill": "#8aa860"}, {"poly": "560,70 610,130 560,190 510,130", "fill": "#c8504a"},
                           *stick(300, 250), {"circle": [140, 200, 70], "fill": "#3a7a3a"}, {"circle": [120, 190, 12], "fill": "#c8504a"},
                           {"circle": [700, 470, 26], "fill": "none", "stroke": "#3a3a3a", "width": 4}))
skill_page('r11_d_winter', "STAYING IN. WATCHING THE SNOW",
           ["A girl in the window seat, knees up, very still, and snow coming down outside in big blue dots. The stove drawn behind her with orange scribbles. In the corner, an eye. Under it: STAYING IN. WATCHING THE SNOW. On the back: 4."],
           art=drawing_art({"rect": [200, 60, 400, 300], "fill": "#dfe8f0"}, {"circle": [280, 120, 8], "fill": "#6a8ac8"}, {"circle": [420, 180, 8], "fill": "#6a8ac8"},
                           {"circle": [520, 110, 8], "fill": "#6a8ac8"}, *stick(400, 260, 0.8), {"ellipse": [700, 470, 30, 16], "fill": "none", "stroke": "#3a3a3a", "width": 4},
                           {"circle": [700, 470, 7], "fill": "#3a3a3a"}))
TIN_GATE = {"act": 4}
K.hotspot('amiya', {"id": "r11_tin", "name": "Tin Under the Bed", "rect": [640, 650, 200, 90], "if": {"act": 4}, "actions": {}})
PICS = ['blossom', 'stalk of grass', 'apple', 'snowflake']
K.rules('amiya', 'r11_tin', 'look',
        R("Amiya's tin, the lid open a finger's width, the four hollows still holding their marks: the open hand, the ring, the circle, the eye.", i=F('r11_tinDone')),
        R("Under the bed, pushed to the back where only a child could reach, a flat tin box. Scratched on its lid in careful capitals: MY DOOR GAME. "
          "Four bare hollows in a row, and over each one a tiny picture scratched with a pin: a blossom, a stalk of grass, an apple, a snowflake. "
          "Under them, smaller: IN ORDER OF THE YEAR. LIKE MY DRAWINGS.", sset('r11_tinSeen')))
TIN_STEPS = [
    "Under the blossom, the first hollow takes a mark: an open hand comes up in it, like breath on glass, and stays.",
    "Under the stalk of grass, a dot inside a ring comes up, and stays. Two.",
    "Under the apple, a circle. Three.",
    "Under the snowflake, an eye, and the lid lifts a finger's width by itself. Inside, on a bed of cotton wool: a small knitted ear, gray, the same yarn as the goat on her pillow. "
    "And a note in crayon: FOR THE NEW ONE. MY LAST GAME HAS NO MARKS. YOU MAKE THEM. UNDER THE HILL. "
    "You tuck the ear into the knitted goat's head. It was only ever tucked, never sewn. The goat looks finished.",
]
TIN_DONE = [skill('r11_tinNote'), evo(3), meter(spirit=2), sset('r11_earHome'),
            ripple("You read Amiya's four drawings in the order of the year, and her tin opened: Ask, Listen, Release, Stay.", "r11_tin")]
TIN_SEQ = ['ask', 'listen', 'release', 'stay']


def tin_wrong(v, i):
    if v in DOINGV:
        if i == 0: return ("The lid won't lift. It isn't stuck. It's waiting. MY DOOR GAME, it says.", False)
        return ("You pry at the lid, and the marks go out of the hollows, all of them at once. Hands don't play this game.", True)
    if v in G and v != 'be':
        return ("For a breath, %s comes up in the hollow under the %s, and goes out, and the rest go dark with it. Inside the tin, something small rattles, like a laugh at a wrong guess."
                % (NAME[v], PICS[i]), i > 0)
    return None


seqlock('amiya', 'r11_tin', 'tin', TIN_SEQ, TIN_STEPS, TIN_DONE, tin_wrong, TIN_GATE, 'r11_tinDone',
        done_lines={v: "The tin is open. The game is played. The last one, her note says, is under the hill." for v in BEING + ['take', 'open']})
K.rules('amiya', 'amiyabed', 'look', R("A small bed under a patchwork quilt. The knitted goat lies on the pillow with both its ears now, looking pleased with itself.", i=F('r11_earHome')))
skill_page('r11_tinNote', "MY LAST GAME HAS NO MARKS",
           ["In Amiya's tin, with the knitted ear: FOR THE NEW ONE. MY LAST GAME HAS NO MARKS. YOU MAKE THEM. UNDER THE HILL.",
            "Under the four hollows on the lid, once you know to look: an open hand, a dot in a ring, a circle, an eye. Spring, summer, fall, winter. Ask, listen, let go, stay."])
SIGNS.append({"id": "r11_tin", "text": "On Amiya's tin, MY DOOR GAME: four hollows under a blossom, grass, an apple, a snowflake. IN ORDER OF THE YEAR.", "when": F('r11_tinSeen'), "done": F('r11_tinDone')})
for sid, n, glyph in (('r11_d_spring', 1, '✋'), ('r11_d_summer', 2, '⊙'), ('r11_d_fall', 3, '◯'), ('r11_d_winter', 4, '👁')):
    SIGNS.append({"id": sid, "text": "Amiya's drawing %d (%s): %s in the corner." % (n, ['spring', 'summer', 'fall', 'winter'][n - 1], glyph), "when": {"skill": sid}})

# ---------------------------------------------------------------- L4: the bare hollows (compose, end in Be)
K.hotspot('underhill', {"id": "r11_bare", "name": "Bare Hollows", "rect": [420, 730, 700, 80], "actions": {}})
BC = 'r11_bn'
WIPE = [{"reset": BC}] + [unset(*['r11_b_' + v for v in BEING])] + [unset(*['r11_p%d_%s' % (i, v) for i in range(1, 5) for v in BEING])]
BARE_LOOK_DONE = "Five hollows around the worn floor, and in four of them your marks, still faintly lit. The fifth is bare, and that's its mark. On the wall above, the line in his hand that answered you."
K.rules('underhill', 'r11_bare', 'look',
        R(BARE_LOOK_DONE, i=F('r11_bareDone')),
        R("Four of the hollows hold your marks: {sentence}. The fifth is bare, a different shape from the others, no edge at all. Whatever goes there, you don't hold yet.",
          i=ALL({"count": [BC, "==", 4]}, NF('r11_beHeld'))),
        R("Four of the hollows hold your marks: {sentence}. The fifth is bare, a different shape from the others, no edge at all.", i={"count": [BC, "==", 4]}),
        R("Around the worn floor, cut into the clay where you'd sit, five hollows, bare: nothing cut in their floors at all. "
          "Under the first, in three hands, his, hers and a child's: SAY IT YOUR WAY. END WHERE WE ENDED.",
          {"rules": [R(" Amiya's note said: you make the marks.", i=F('r11_tinDone'))]},
          {"rules": [R(" So far, yours: {sentence}.", i={"count": [BC, ">", 0]})]}, sset('r11_bareSeen')))
CUT = {1: "The first hollow takes it: %s, cut clean into the clay as if it had always been there.",
       2: "The second hollow takes it: %s. Beside your first mark it starts to read like something.",
       3: "The third: %s. The room is very quiet, listening to you say it.",
       4: "The fourth: %s. One hollow left, bare, a different shape from the others: no edge at all."}
for v in BEING:
    rs = [R("You already said that. The marks let go of the clay, all of them at once, smooth again. A sentence that says one thing twice is a sentence you're holding on to.",
            *WIPE, i=ALL(F('r11_b_' + v), NF('r11_bareDone')))]
    for n in range(4):
        rs.append(R(CUT[n + 1] % NAME[v], {"inc": BC}, sset('r11_b_' + v, 'r11_p%d_%s' % (n + 1, v)),
                    i=ALL({"count": [BC, "==", n]}, NF('r11_bareDone'))))
    rs.append(R("The fifth hollow won't take that. It has no edge to cut a mark in.", i=ALL({"count": [BC, "==", 4]}, NF('r11_bareDone'))))
    K.rules('underhill', 'r11_bare', v, *rs)
for v in DOINGV:
    rs = [R("Your hand on the clay smears the marks out, all of them. Hands don't write here.", *WIPE, i=ALL({"count": [BC, ">", 0]}, NF('r11_bareDone'))),
          R("Clay, smooth, cool. Nothing for hands to do.", i=NF('r11_bareDone'))]
    if v == 'use': rs = rs + [dict(r, **{"with": "*"}) for r in rs]
    K.rules('underhill', 'r11_bare', v, *rs)
REPLY = {
    'stay': "You start where Amiya starts. Watching. She'll be glad.",
    'listen': "You start with your ears. Aja does too. The goats taught her.",
    'ask': "You start by asking. It took me nine years to start there.",
    'soften': "You start soft. I always had to end up there, after everything else.",
    'release': "You start by letting go. Then what are the other three for? I'm smiling. I don't know either.",
}
BE_DONE = ("You don't cut anything into the fifth hollow. You just are, and it's filled: a hollow with nothing in it, and that's the mark. "
           "Your four light up, then all five. On the wall over them, in his hand, in charcoal, a line you're sure wasn't there a moment ago: "
           "<b>You:</b> {sentence}, ◌ Be. <b>Me:</b> ")
K.rules('underhill', 'r11_bare', 'be',
        *[R(BE_DONE + REPLY[v], sset('r11_bareDone'), skill('r11_y_sentence'), evo(4), meter(spirit=2),
            ripple("Under the hill you wrote a sentence in the marks, your own, and ended it in Be.", "r11_bare"),
            i=ALL({"count": [BC, "==", 4]}, F('r11_p1_' + v), NF('r11_bareDone'))) for v in BEING],
        R("You rest in it. The bare hollows wait for the rest of the sentence first: four marks of your own, then this.", i=NF('r11_bareDone')),
        R(BARE_LOOK_DONE))
# Be, when it's yours: the fifth hollow's look says so (Be grows at the circle or by the doe; both are act 5)
K.event({"id": "r11_beHeld", "if": ALL(F('r9_beGrown'), NF('r11_beHeld')), "do": [sset('r11_beHeld')]})
skill_page('r11_y_sentence', "Written on the wall over the bare hollows", [
    "<b>You:</b> (in the hollows, in marks, not words)",
    "<b>Me:</b> Everyone who sits here says it a different way. We sat here and said it ours, and then there wasn't anybody left to finish it. The hollow with nothing in it finishes it. It always did."],
    part="Yoshua's Journal", hand="In Yoshua's quick, slanting hand, in charcoal, on the wall over the hollows.")
SIGNS.append({"id": "r11_bare", "text": "Under the hill, round the worn floor: five bare hollows. SAY IT YOUR WAY. END WHERE WE ENDED.", "when": ANY(F('r11_bareSeen'), F('r11_bareDone')), "done": F('r11_bareDone'), "sentence": True})
# the low door is the first sentence anyone reads
SIGNS.insert(0, {"id": "r10_door", "text": "Over the low door, scratched under the five hollows: 👁 then 🖐 then ◯, an arrow to the door.", "when": F('r10_hollowsRead'), "done": F('deepOpen')})
cfg['glyphSigns'] = SIGNS
cfg['patterns'] += [
    {"tag": T, "id": "r11_pgum", "glyph": "ring", "title": "Hear it first, then take only a share", "when": F('r11_gumDone')},
    {"tag": T, "id": "r11_plick", "glyph": "palm", "title": "A stare is a grip. Soft eyes let it come", "when": F('r11_lickDone')},
    {"tag": T, "id": "r11_ptin", "glyph": "hand", "title": "The year has its own order: ask, listen, let go, stay", "when": F('r11_tinDone')},
    {"tag": T, "id": "r11_pbare", "glyph": "bare", "title": "Say it your way, and end in Be", "when": F('r11_bareDone')},
]
# a quiet pointer in the world to each lock, once (room hints are observation, never the answer)
K.hint('hills', "Among the rocks above the spring, a low hum that doesn't stop.", ALL({"act": 2}, NF('r11_gumSeen'), {"before": "First Frost"}))
K.hint('land', "At the edge of the north field, a post the deer have worn smooth.", ALL({"act": 3}, NF('r11_lickSeen'), {"before": "First Frost"}))
K.hint('amiya', "Something metal glints under the bed, at the very back.", ALL({"act": 4}, NF('r11_tinSeen')))
K.hint('underhill', "Around the worn floor, at the edge where you'd sit, five small hollows with nothing in them.", NF('r11_bareSeen'))

# ============================================================== 3. ROOM TEXT IS OBSERVATION
dairy = K.room('dairy')
for h in dairy.get('hint', []):
    if isinstance(h, dict) and 'What does it want' in h.get('text', ''):
        h['text'] = "Cold water runs through a stone trough, in at one end and out at the other, summer and winter."
retext('dairy', 'cooler', 'look', "Spring water through a stone trough, cold as January. Milk goes in the moment it's strained.",
       "Spring water through a stone trough, cold as January. The stone at the waterline is worn into a shallow shelf, the width of a crock.")
K.items['items']['milk']['look'] = "Warm raw goat's milk, warm as your own hand. Already, at the rim, the smell is changing, faintly."
hills = K.room('hills')
for h in hills.get('hint', []):
    if isinstance(h, dict) and 'cattails burst into fluff' in h.get('text', ''):
        h['text'] = "Dry grass rattles everywhere. Down at the creek bend, the wind pulls something pale off last year's brown heads and carries it off like smoke."
for f in hills.get('friend', []):
    if 'That\'ll take a coal' in f.get('text', ''): f['text'] = "\"Everything up here is so dry it squeaks. Listen to it.\""
comp = K.room('compost')
for f in comp.get('friend', []):
    if 'Something\'s buried in that finished pile' in f.get('text', ''):
        f['text'] = "\"Every bay is a different year. You can smell which is which.\""
# the aging bay is a plausible wrong place for the key: one summer, not two
AGE = ALL(F('th3'), NF('cellarKey'))
K.rules('compost', 'agebay', 'use', R("You dig into the aging bay. Warm in the middle still, twigs still twig-shaped, a seam of straw. One summer old, maybe. Nothing in it but what it was. Not black yet.", w='pitchfork', i=AGE),
        R("Eggshells, a husk, a seam of straw. One summer old, maybe; it isn't black yet. Nothing buried in it.", w='bucket', i=AGE))

# ============================================================== 4. ONE MORE STEP
# ---- Breath on Glass: from a grown-up's height the hills don't match; crouch to the drawing
gate_h = rules_of('gate', 'hills', 'look')
for r in gate_h:
    if r.get('tag') == 'chains_e' and 'The drawing was a map' in r.get('text', ''):
        r['if'] = ALL(F('win_drawn'), NF('win_hills'), NF('r11_hillsWrong'))
        r['text'] = ("You look up from the gate at the hills. From where you stand there are four of them, the high country riding over the near ones, and no smoke anywhere. "
                     "Her drawing had three.")
        r['do'] = [sset('r11_hillsWrong')]
K.rules('gate', 'hills', 'look', R("Four hills from up here, the high one riding over the others. Her drawing had three. Whoever drew it wasn't standing where you're standing. Not at your height, anyway.",
                                   i=ALL(F('win_drawn'), NF('win_hills'), F('r11_hillsWrong'))))
for r in rules_of('gate', 'win_lantern', 'open'):
    if 'set' in json.dumps(r.get('do', [])) and 'win_drawn' in json.dumps(r.get('do', [])) and 'YOU' in r.get('text', ''):
        if 'height of a small face' not in r['text']:
            r['text'] = r['text'].replace("Under it, careful letters: YOU.", "Under it, careful letters: YOU. It's drawn low on the glass, at the height of a small face.")
CROUCH = ("You crouch by the gatepost, down to the height of the drawing, and look out past the lantern. From down here the high one has sunk behind the others. "
          "Three hills, the same three, in the same order. Where the drawing had smoke, a thread of smoke goes up from behind the second one, though nobody should be home. "
          "The drawing was a map, drawn from a child's height.")
CR = ALL(F('win_drawn'), F('r11_hillsWrong'), NF('win_hills'))
for hid, v in (('win_lantern', 'look'), ('win_lantern', 'stay'), ('hills', 'stay'), ('hills', 'soften')):
    K.rules('gate', hid, v, R(CROUCH, sset('win_hills'), i=CR))
win = next(p for p in cfg['puzzles'] if p['id'] == 'window')
if not any(s['t'] == 'The hills from here' for s in win['steps']):
    win['steps'].insert(len(win['steps']) - 1, {"t": "The hills from here", "done": ANY(F('r11_hillsWrong'), F('win_hills')),
                                                "ahead": "Look at the real hills from the gate.", "nudge": "\"A drawing of a place is a kind of map. Go back to where it was drawn from, and look up.\""})
for s in win['steps']:
    if s['t'] == 'Find the drawing in the world':
        s['nudge'] = "\"Somebody drew it, and she wasn't as tall as you. Where would her eyes have been?\""
win['nudge'] = ["\"Glass fogs from the warm side. What is warm inside a cold lantern?\"",
                "\"Open the little lantern on the gatepost, and look at the hills. If they don't match, get down to the drawing's height.\""]

# ---- the aphids: one ladybug, and it goes to the herb bed, which is still under its frost cloth
APH = ALL(F('aphids'), NF('aphidsGone'))
stay_a = rules_of('garden', 'aphids', 'stay')
for r in stay_a:
    if 'Observation, not reaction' in r.get('text', '') and 'r11' not in json.dumps(r.get('if', {})):
        r['if'] = F('r11_aphOpen')
K.rules('garden', 'aphids', 'stay',
        R("You resist. You just watch, a long morning. A ladybug lands, eats three aphids, cleans its face, and flies off low toward the herb bed by the cold frame. Nothing else comes. The aphids don't notice the loss.",
          sset('r11_aphLady'), i=ALL(APH, NF('r11_aphLady'), NF('r11_aphOpen'))),
        R("Another morning of watching. One ladybug, maybe the same one, and back it goes to the herb bed. Whatever is keeping the help away, it isn't here in the kale.",
          i=ALL(APH, F('r11_aphLady'), NF('r11_aphOpen'))))
K.rules('garden', 'aphids', 'soften', R("You stop hating them. Up close they're green as glass. Over in the herb bed, under its gray cloth, something small and many is pressing at the inside.", i=ALL(APH, NF('r11_aphOpen'))))
COVER = "Calendula, mint and yarrow by the cold frame, still under the old row-cover cloth from the frosts, pinned at the corners. The yarrow has flowered pale in the half-dark under it, and the cloth crawls with small shadows on the inside."
LIFT = ("You unpin the frost cloth and lift it off the herb bed. Out of the yarrow comes a small cloud: ladybugs, hoverflies, little dark wasps no bigger than a comma, lifting into the light. "
        "They've been there all along, a few steps from the kale, shut in.")
K.rules('garden', 'herbbed', 'look', R(COVER, i=ALL(APH, NF('r11_aphOpen'))))
K.rules('garden', 'herbbed', 'listen', R("Under the cloth, a fine dry ticking, like rain on paper from the inside.", i=ALL(APH, NF('r11_aphOpen'))))
for v in ('open', 'take', 'release', 'ask', 'make'):
    K.rules('garden', 'herbbed', v, R(LIFT, sset('r11_aphOpen'), i=ALL(APH, NF('r11_aphOpen'))))
K.rules('garden', 'herbbed', 'use', R(LIFT, sset('r11_aphOpen'), i=ALL(APH, NF('r11_aphOpen'))), R(LIFT, sset('r11_aphOpen'), w='*', i=ALL(APH, NF('r11_aphOpen'))))
K.rules('garden', 'aphids', 'listen', R("A busy sound in the leaves. And from the herb bed, under the cloth, wings that can't get out.", i=ALL(APH, NF('r11_aphOpen'))))

# ---- the fruit share: on the ground near the house, it's for the bear; leave it on the branch
GROUND = ("You tip a double handful back under the canes and along the old trees' roots. That night something heavy comes for it. "
          "In the morning the pile is gone and the grass flattened in a wide ring, and on the old tree's trunk, fresh, five long scratches at the height of your chest, the bark hanging in strips. "
          "Fruit on the ground near a house is an invitation. The waxwings never got near it.")
GROUND2 = "You think of the five scratches on the old trunk, and keep your hand closed. The ground isn't where the birds eat."
for hid in ('apples', 'berries', 'windfalls'):
    for r in rules_of('orchard', hid, 'use'):
        if r.get('tag') == 'r9depth' and 'Not empty.' in r.get('text', ''):
            r['text'] = GROUND
            r['do'] = [sset('r11_groundShare'), meter(spirit=-1), ripple("Fruit tipped on the ground by the house brought a bear to the old tree in the night.", "orchardShare")]
            r['if'] = ALL(NF('r9_shared'), NF('r11_groundShare'))
    K.rules('orchard', hid, 'use', *[R(GROUND2, w=it, i=ALL(NF('r9_shared'), F('r11_groundShare'))) for it in ('berries', 'apples', 'dried_berries', 'chokecherries', 'plums')])
K.rules('orchard', 'apples', 'look', R("Five long scratches on the old trunk at chest height, the bark hanging in strips. Above them, out of reach of anything that walks, the high apples, where the waxwings work.",
                                       i=ALL(F('r11_groundShare'), NF('r9_shared'))))

# ---- green wood: on top of the old stack it wets the dry wood; the empty rails are beside it
for r in rules_of('land', 'seasoned', 'use'):
    if r.get('with') == 'wood_quarters' and 'Beside it, on the empty rails' in r.get('text', ''):
        r['text'] = ("You stack the pale quarters on top of the old gray stack. By morning the old top row is dark and tacky with your sap, and yours haven't dried a breath, "
                     "pressed flat with no air between them. You lift them back down. The old stack sits on rails, off the ground, open to the wind. Yours needs its own.")
        r['do'] = [sset('r11_wetTop'), clock(0.5)]
if any(h['id'] == 'r11_rails' for h in K.room('land')['hotspots']):
    pass  # merged: r11breaks already owns the Empty Rails (green wood stays on the old stack until you move it); one hotspot, one rule set
else:
    RAILS_IF = ALL({"flag": "stoveLit"}, {"phase": "Early Summer"}, NF('wood_stacked'))
    K.hotspot('land', {"id": "r11_rails", "name": "Empty Rails", "rect": [70, 600, 250, 60], "if": RAILS_IF, "actions": {}})
    STACK = ("Not on the old stack, and not on the ground. On the empty rails beside it. You lay them bark up, cut ends to the wind, a row off the ground in the sun, the way the old stack was laid.")
    STACK_DO = [take('wood_quarters'), sset('wood_stacked'), mark('wood_at'), clock(0.5)]
    K.rules('land', 'r11_rails', 'look', R("Two long rails on blocks beside the old stack, gray with weather, empty. The wind comes straight across them.",
                                           {"rules": [R(" The top row of the old stack is still dark where your sap got into it.", i=F('r11_wetTop'))]}))
    K.rules('land', 'r11_rails', 'use', R(STACK, *STACK_DO, w='wood_quarters'), R("Empty rails, waiting for split wood.", w='*'), R("Empty rails, waiting for split wood."))
    for v in ('ask', 'make'):
        K.rules('land', 'r11_rails', v, R(STACK, *STACK_DO, i={"has": "wood_quarters"}), R("Empty rails, waiting for split wood."))
K.rules('land', 'r11_rails', 'listen', R("Wind across the rails, steady. Wood dries in moving air."))

# ---- merge fix: the fruit share agrees with the acts. Leaving the high fruit on the branch (r11_high, Release/Stay)
# is a share; tipping a basket out on the grass is ground fruit, and the ground is the bear's.
SHARE_SET = {"set": "r9_shared"}
for v in ('release', 'stay'):
    for r in rules_of('orchard', 'r11_high', v):
        if r.get('tag') == 'r11menus' and SHARE_SET not in r.get('do', []):
            r.setdefault('do', []).append(SHARE_SET)
GROUND_ITEM = ("You tip a double handful out onto the grass. That night something heavy comes for it. In the morning it's gone and the grass is flattened in a wide ring, "
               "and on the old tree's trunk, fresh, five long scratches at the height of your chest. Fruit on the ground near a house is an invitation. The waxwings never got near it.")
for it in ('berries', 'apples', 'dried_berries'):
    if it not in K.items['items']: continue
    for r in K.items['items'][it].get('actions', {}).get('release', []):
        if isinstance(r, dict) and r.get('tag') == 'r9depth' and 'Not empty.' in r.get('text', ''):
            r['text'] = GROUND_ITEM
            r['do'] = [sset('r11_groundShare'), meter(spirit=-1), ripple("Fruit tipped on the ground by the house brought a bear to the old tree in the night.", "orchardShare")]
            r['if'] = ALL(NF('r9_shared'), NF('r11_groundShare'))
    K.item_rules(it, 'release', R(GROUND2, i=ALL(NF('r9_shared'), F('r11_groundShare'))))

# ---- merge fix: asking the stove about beans only answers about beans when you carry them, so it never
# shadows what Ask at the stove means for the flue, the starter or the winter fire
for r in rules_of('kitchen', 'stove', 'ask'):
    if r.get('tag') == 'r11menus' and 'about beans' in r.get('text', '') and 'beans' not in json.dumps(r.get('if')).replace('r11_k_beans', ''):
        r['if'] = ALL(r['if'], {"has": "beans"})

for r in rules_of('cellar', 'krautcrock', 'ask'):
    if r.get('tag') == 'r11menus' and 'POUND TILL IT WEEPS' in r.get('text', '') and 'sourcrock' not in json.dumps(r.get('if')):
        r['if'] = ALL(r['if'], {"not": {"pz": "sourcrock"}})   # the sour crock's slick top: Ask reaches in (Take's heir), it doesn't read the label

# ---- merge fix: two days with Bramble are two days, not four (r11breaks put a clock on the old choice, r11menus adds its own)
for v in ('stay', 'use'):
    for r in rules_of('barn', 'r11_bramsick', v):
        d = r.get('do', [])
        if d.count({"clock": 2}) > 1:
            i = d.index({"clock": 2}); r["do"] = d[:i + 1] + [x for x in d[i + 1:] if x != {"clock": 2}]

# ---- merge fix: no law talk, no real place names in play text (plain in-world observation instead)
PLAIN = {
    " (It's why Colorado doesn't allow people to feed deer.)": " The pile you set out kindly has made the meadow a hunting ground.",
    "check every trap every 24 hours. Colorado requires it. As little suffering as possible.": "check every trap every 24 hours. Whatever's caught shouldn't wait. As little suffering as possible.",
}
def _plain(o):
    if isinstance(o, dict):
        for k, v in o.items(): o[k] = _plain(v)
    elif isinstance(o, list):
        for i, v in enumerate(o): o[i] = _plain(v)
    elif isinstance(o, str):
        for a, b in PLAIN.items(): o = o.replace(a, b)
    return o
_plain(cfg)
for rid in ('river', 'orchard', 'land'):
    _plain(K.room(rid))

K.save()
_save('skills.json', skills)
print('r11grammar ok')
