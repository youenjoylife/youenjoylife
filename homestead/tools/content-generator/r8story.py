"""Round 8, the story: direction, pacing of the strange, the mystery's payoffs, and color as the game.

1. Direction. The Thread keeps a plain Next line all game long, through acts 3 to 5 and up to
   the circle (the engine no longer lets the newest pattern take the Next slot; the pattern
   shows apart, under it). Waiting steps say what moves the year meanwhile (the vigil, the
   winter fire). Thread nudges line up with their steps again. Side puzzles: at most two open,
   and they speak quietly ("For when you have a moment").
2. One strange thing at a time: surreal events carry {"strange": true}; the engine lets one
   happen per trip or per day and queues the rest.
3. The mystery pays off. Yoshua's Me and You pages are the spine: shown in full when found,
   and each comes before the thing it predicts (the man in the long coat, the knock, the
   tracks, the night by the fire, the blue crayon, the switch). Each promise pays off with a
   family secret: the long coat on the peg (it was Yoshua, waving), the knock (the baby), the
   April 3rd page in the calendar (four hands), the switch (LEAVE IT, so the hill's light shows),
   the river's "someone waiting" (you). The dead radio can be tuned, over the year, with the
   being verbs, until Amiya's voice comes through: the emotional center.
4. Color as the game: config.colour. The world starts mostly pencil-gray; each understanding
   (fire, the stove, the goats, the loop, patterns stamped, verbs released, the vigil, the
   low door) adds color, and the blue stays out until Amiya's blue crayon is found.
   Her drawings foretell: the man waving in the field, the sky she gave the crow to keep.
5. Kid-safe strangeness: footprints, the fire vision, the dark cellar read uncanny-wonderful.
   Margin notes that named your state become things in the world; narrator sermons go.
   The skunk and crow quiz-choices become scenes you answer with a verb.

All family text is draft, awaiting the family's own words. No em dashes. Runs after story.py.
"""
import json, re
from chainlib import *
from chainlib import _load, _save

K = Kit('r8story')
cfg = K.cfg
T = 'r8story'
skills = _load('skills.json')
skills = {k: v for k, v in skills.items() if v.get('tag') != T}

def ev(eid): return next((e for e in cfg['events'] if e['id'] == eid), None)
def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in list(o.values()): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)
def retext(old, new):
    """Replace a sentence wherever it appears in rooms, config and items (strings only)."""
    def fix(d):
        for k, v in list(d.items()):
            if isinstance(v, str) and old in v: d[k] = v.replace(old, new)
            elif isinstance(v, list): d[k] = [x.replace(old, new) if isinstance(x, str) and old in x else x for x in v]
    for o in list(K.rooms.values()) + [cfg, K.items, skills]: walk(o, fix)
def rules_after(rid, hid, verb, after_tag, *rules):
    """Tagged rules placed right after another script's rules on a hotspot verb (before the defaults)."""
    K.rules(rid, hid, verb, *rules)
    acts = K.hs(rid, hid)['actions']; cur = acts[verb]
    mine = [r for r in cur if isinstance(r, dict) and r.get('tag') == T]; rest = [r for r in cur if not (isinstance(r, dict) and r.get('tag') == T)]
    i = max([n + 1 for n, r in enumerate(rest) if isinstance(r, dict) and r.get('tag') == after_tag] or [0])
    acts[verb] = rest[:i] + mine + rest[i:]
def no_dash(*ts):
    for t in ts: assert '—' not in t and '–' not in t, t

YCONVO = "Written as a conversation, Me and You, the way he argued with himself. (Draft fragment, after Yoshua's books.)"
def me(*lines): return '<br>'.join(f'<b>{who}:</b> {t}' for who, t in lines)
def page(pid, title, lines, hand=YCONVO):
    no_dash(title, *lines)
    skills[pid] = {"tag": T, "part": "Yoshua's Journal", "title": title, "text": [me(*lines)], "source": "story", "hand": hand}

# =============================================================== 1. DIRECTION
cfg['puzzleCap'] = 2
th = next(q for q in cfg['quests'] if q.get('tag') == 'thread')
steps = th['steps']
# the nudges had slid onto the wrong steps (the first nine got th1..th9's): put them back where they belong
nud = [] if th.get('r8nudged') else [(s.pop('nudge', None), s.pop('where', None)) for s in steps]
nud = [n for n in nud if n[0]]
th['r8nudged'] = True
def step_for(k):
    if k == 1: return next((s for s in steps if s['t'].startswith('Keep the milk cold')), None)
    return next((s for s in steps if s.get('show') == {"flag": f"th{k}"}), None)
for i, (n, w) in enumerate(nud[:9]):
    s = step_for(i + 1)
    if s is None or 'bow' in json.dumps(n): continue
    s['nudge'] = n
    if w: s['where'] = w
# new steps through acts 3 to 5, plain words, in the family's voice where it's theirs
def st(t, show, done, why, nudge=None):
    no_dash(t, why)
    d = {"t": t, "show": show, "done": done, "why": why, "tag": T}
    if nudge: d['nudge'] = nudge
    return d
steps[:] = [s for s in steps if s.get('tag') != T]
def at(pred): return next(i for i, s in enumerate(steps) if pred(s))
VIGIL_NUDGE = ["\"The fire circle, after dark. Don't leave until morning.\"", "\"Light the fire at the circle and Stay there, all night.\""]
VIGIL = st("Sit up all night by the fire, at the fire circle.", ALL(F('th7'), {"act": 3}, F('fireMade'), NF('nightVigil'), {"before": "Late Summer"}),
           ANY(F('nightVigil'), {"not": {"before": "Late Summer"}}), "Until the sky grays. The year turns at night.", VIGIL_NUDGE)
VIGIL2 = st("Sit up all night by the fire, at the fire circle.", ALL({"act": 3}, F('fireMade'), NF('nightVigil'), {"before": "Early Fall"}),
            ANY(F('nightVigil'), {"not": {"before": "Early Fall"}}), "Until the sky grays. The year turns at night.", VIGIL_NUDGE)
WINTER = st("Lay the winter fire in the cookstove: a tinder bundle, kindling, dry wood.", ALL(ANY({"not": {"before": "Early Fall"}}, F('deepOpen')), NF('winterFireLaid')),
            F('winterFireLaid'), "The first cold night is coming. A fire you could light in the dark, with cold hands.",
            ["\"What would you want ready, the first night it freezes?\"", "\"Tinder from the hills, kindling and dry wood from the old stack, laid in the cookstove.\""])
UNDER = [
    st("Go through the low door, under the hill.", F('deepOpen'), {"seen": "underhill"}, "It was never shut."),
    st("Sit on the worn floor under the hill, and stay.", {"seen": "underhill"}, F('noticedFine'), "Everyone who came before you sat right there.",
       ["\"Under the hill, the floor is worn smooth in one place.\"", "\"Stay on the worn floor under the hill.\""]),
    st("Wait for the first frost. Go where you like. Listen to things.", ALL(F('noticedFine'), F('winterFireLaid')), ANY(F('frostCame'), {"act": 5}),
       "The cellar is full, the fire is laid. The cold is coming, and you're ready."),
    st("Up on the hill, the light is waiting. Go to it, and stay.", ANY(F('frostCame'), {"act": 5}), ALL({"act": 5}, {"seen": "circle"}),
       "You know the way."),
]
# in Early Fall the winter fire and the low door come first; the pale stag can't jam the year
CELLAR = st("When you're ready, light the lantern and go to the back of the cellar.", ALL({"not": {"before": "Early Fall"}}, {"act": 4}, NF('th9'), NF('deepOpen')),
            F('deepOpen'), "What's at the back of the dark, when you stop reaching for the light?")
for s_ in steps:
    if ('Something pale comes' in s_['t'] or 'waiting at the north field' in s_['t'] or '"th8"' in json.dumps(s_.get('show'))) and 'deepOpen' not in json.dumps(s_.get('show')):
        s_['show'] = ALL(s_['show'], NF('deepOpen'))
i7 = at(lambda s: 'Something pale comes' in s['t'])
steps.insert(i7, CELLAR)
steps.insert(i7, WINTER)
steps.insert(i7, VIGIL)
i9 = at(lambda s: s.get('show') == {"flag": "th9"})
steps.insert(i9, VIGIL2)
steps.extend(UNDER)
th['done'] = ALL({"act": 5}, {"seen": "circle"})
th['text'] = "The family left a trail for whoever came next. It runs through one year."
for s in steps:
    if s.get('t', '').startswith('"Something pale comes'):
        s['why'] = "What do you see when you stop aiming? (Until summer's end, the year is yours: the river, the garden, whatever calls.)"

# =============================================================== 2. ONE STRANGE THING AT A TIME
STRANGE = ['digger', 'crows', 'act2', 'dream', 'figureWalks', 'smallKingdom', 'aja3', 'vo_walt', 'y2_hal', 'st_coals', 'st_lanternYou', 'st_swifts',
           'st_vigilDoor', 'st_palm', 'st_fh1', 'st_fh2', 'st_fh3', 'st_fh4', 'st_fh5']
for e in cfg['events']:
    if e['id'] in STRANGE: e['strange'] = True

# =============================================================== 3. THE MYSTERY: Me and You first, then the thing itself
# the Me/You pages show in full when found (class "found mepage" keeps them out of the quiet-find rule)
MEPAGE = '<span class="found mepage">✦</span>'
def me_event(eid, pid, room, cond, found):
    s = skills[pid]
    K.event({"id": eid, "room": room, "if": ALL(cond, {"not": {"skill": pid}}),
             "text": f"{MEPAGE} {found}<br><span class=\"mepage-text\">{s['text'][0]}</span>", "do": [skill(pid)]})
for e in cfg['events']:
    m = re.match(r'yj_(me\d)$', e['id'])
    if m and 'skill' in json.dumps(e['do']):
        pid = 'y_' + m.group(1)
        if pid in skills and 'mepage' not in e['text']:
            e['text'] = e['text'].replace('<span class="found">✦</span>', MEPAGE) + f"<br><span class=\"mepage-text\">{skills[pid]['text'][0]}</span>"
# before the tracks: "Look at the tracks. Then look up."
e = ev('yj_me3')
if e: e['if'] = ALL(F('th5'), NF('tracksRead'), {"not": {"skill": "y_me3"}})
# before the night by the fire
e = ev('yj_me4')
if e: e['if'] = ALL({"act": 3}, F('fireMade'), NF('nightVigil'), {"not": {"skill": "y_me4"}})
# before the man in the long coat (act 1 into 2): a little scary, and the payoff's seed
page('y_mecoat', "Long coat", [('Me', "There's someone in the north field at dawn. Long coat. Just standing."), ('You', "Did you go out to him?"),
                              ('Me', "He waved. I waved back. He looked so relieved."), ('You', "Who was it?"), ('Me', "Ask me in a year.")])
me_event('r8_mecoat', 'y_mecoat', 'land', F('barnAwake'), "Caught on the pasture fence, a page with two voices.")
# it comes before the figure it foretells (the long coat comes a little later, never in the same step)
e = ev('act2')
if e and 'y_mecoat' not in json.dumps(e['if']):
    e['if'] = ALL(e['if'], ANY({"skill": "y_mecoat"}, {"not": {"before": "High Summer"}}))
# before the knock behind the cellar wall
page('y_meknock', "Patient", [('Me', "Something knocks behind the cellar wall at night. Patient."), ('You', "Are you going to open it?"),
                             ('Me', "Aja says it isn't asking to come in."), ('You', "Then what's it doing?"), ('Me', "She just smiled, and put her hand on her belly.")])
me_event('r8_meknock', 'y_meknock', 'kitchen', ALL(F('cellarKey'), NF('st8_knockHeard')), "On the cellar trapdoor's ring, folded twice, a page with two voices.")
# before the crows give the blue back
page('y_meblue', "The blue", [('Me', "Amiya lost her blue crayon. She cried for a whole sky."), ('You', "Where did it go?"),
                             ('Me', "She says she gave it to the white-feathered crow. To keep for someone."), ('You', "For who?"), ('Me', "She said you'd ask that.")])
me_event('r8_meblue', 'y_meblue', 'kitchen', ALL(ANY(F('crowsFed'), F('crowsScared'), F('crowsShot')), NF('crow_done')), "Under the sugar tin, a page with two voices.")
# before the light on the hill (act 4): why the switch is taped OFF
page('y_meswitch', "LEAVE IT", [('Me', "I threw the main switch and taped it. LEAVE IT."), ('You', "Why?"),
                               ('Me', "You can't see the light on the hill with the porch light on."), ('You', "That's it?"), ('Me', "That's all of it. You'll see.")])
me_event('r8_meswitch', 'y_meswitch', 'cellar', ALL({"act": 4}, NF('frostCame')), "Taped under the main switch, a page with two voices.")
# the cellar note no longer forbids the cellar the Thread sends you to
retext("The cellar stays locked. It's the last thing you should open.", "The back of the cellar is the last thing you should open.")

# ---- payoffs, one family secret each
# the man in the long coat: it was Yoshua, from their side of the year, waving at you
K.rules('kitchen', 'door', 'look',
        R("A long coat hangs on the peg by the door. It wasn't there before. The hem is wet to the knee with dew and it smells of bread. In the pocket, in Yoshua's quick, slanting hand: \"WENT OUT TO THE NORTH FIELD TO SEE THE NEW ONE COME UP THE ROAD. THEY LOOKED SCARED. I WAVED. I DON'T THINK THEY SAW.\" You saw.",
          sset('st8_coat'), i=ALL({"act": 4}, NF('st8_coat'))))
# the knock: heard (the existing listen line), then, under the hill, answered
K.rules('cellar', 'deepdoor', 'listen',
        R("From behind the far wall, very faint, something like a knock, patient, not asking to be let in.", sset('st8_knockHeard'), i=NF('st8_knockHeard')))
K.rules('underhill', 'walls', 'listen',
        R("The knock again, right under your palm, from inside the wall. Twice, soft. Then a flutter, like something small turning over in its sleep. You laugh out loud. It was never asking to come in. It was saying hello. Aja's hand on her belly, on the other side of everything.",
          sset('st8_knockAnswered'), i=NF('st8_knockAnswered')))
# April 3rd, and four hands: the calendar's last page
K.rules('calendar', 'chart', 'look',
        R("The last page is next April. One day is circled: the 3rd. Written in the square, in four hands. Aja's round one: WE GO IN. Yoshua's slanting one: WE ARRIVE. Amiya's capitals: BLUE SKY. And under them, newer, in yours: I WRITE THE NOTE.",
          sset('st8_april'), i=ALL({"act": 4}, F('st_bigroom'), NF('st8_april'))))
# the river: someone was waiting to meet you. Look at the tracks, then look up.
for verb in ('look', 'stay'):
    for r_ in K.hs('river', 'tracks')['actions'].get(verb, []):
        if isinstance(r_, dict) and 'a doe steps from the willows' in r_.get('text', '') and 'look up' not in r_['text']:
            r_['text'] = r_['text'].replace("and goes. You're grinning.",
                "and goes. You're grinning. Then you look up, the way his page said. In the still water past the doe, your own face, waiting. Someone at the river was waiting to meet you.")
# the switch, seen again after the page
K.rules('cellar', 'mainswitch', 'look',
        R("OFF, and LEAVE IT. You know why now. Up the hill, at dusk, the light shows plainer with every bulb in the valley dark.", i=F('st8_switch_page')))
for e in cfg['events']:
    if e['id'] == 'r8_meswitch': e['do'].append(sset('st8_switch_page'))

# ---- the dead radio, tuned over the year with the being verbs, until her voice comes through
RADIO = [
    ('listen', 'st8_r1', ALL({"act": 2}), "Under the hiss, so faint you hold your breath: a girl humming. The same three notes, over and over. You know the tune. You don't know from where."),
    ('stay', 'st8_r2', ALL({"act": 3}, F('st8_r1')), "You stay by it until the window goes dark. The hiss thins. \"Is somebody there?\" A girl's voice. \"Papa says somebody always comes.\""),
    ('soften', 'st8_r3', ALL({"act": 3}, F('st8_r2')), "You stop turning the dial and let it rest where it wants. Her voice, clear for a breath: \"Did you find my blue? I gave it to the crow to keep. Tell him it's okay now.\""),
    ('listen', 'st8_r4', ALL({"act": 4}, F('st8_r3')), "\"We are not leaving,\" she says, very close. \"Mama says we're arriving. The baby kicks when you're near the low door. Did you feel it?\""),
    ('stay', 'st8_r5', ALL({"act": 4}, F('st8_r4'), ANY(F('crow_done'), F('crayon_done'))), "No static at all. \"You found it. You always find it.\" A small laugh. \"Papa says the colors come with us. They come with you too. Hi.\" Then, softer, the thing she says to the goats at night: \"Goodnight, everybody.\" The dial is warm under your hand."),
]
for verb, flag, cond, text in RADIO:
    no_dash(text)
    K.rules('frontroom', 'radio', verb, R(text, sset(flag), evo(1), i=ALL(cond, NF(flag))))
K.rules('frontroom', 'radio', 'look',
        R("The dial has moved since you last looked, a hair to the left, as if someone on the other end is tuning too.", sset('st8_dialSeen'), i=ALL(F('st8_r2'), NF('st8_r5'), NF('st8_dialSeen'))))

# ---- Amiya's drawings foretell; the blue crayon is a thread you can follow
rules_after('amiya', 'drawings', 'look', 'story',
        R("Pinned at her eye height: a tall man in a long coat in a green field, one hand up, waving. Under it: PAPA SAYING HI TO THE NEW ONE.",
          sset('st8_d_coat'), i=NF('st8_d_coat')),
        R("A new one, or one you missed: a sky colored in gray, hard, with the side of the crayon. Under it: I GAVE MY BLUE TO THE CROW TO KEEP.",
          sset('st8_d_blue'), i=ALL(F('st8_d_coat'), NF('crow_done'), NF('st8_d_blue'))),
        R("The gray sky drawing. Someone has gone over a corner of it in blue, hard, so the paper shines.",
          sset('st8_d_blue2'), i=ALL(F('st8_d_blue'), F('crow_done'), NF('st8_d_blue2'))),
        R("Mama in a circle, with a smaller circle inside her, and an ear drawn against a wall. KNOCK KNOCK. WHO IS THERE. BABY.",
          sset('st8_d_knock'), i=ALL(F('st8_knockAnswered'), NF('st8_d_knock'))))
K.rules('amiya', 'crayons', 'look',
        R("A red tin of crayons, sorted by color, the blue slot empty. Tucked under the lid, in her capitals: BLUE IS AT THE CROWS. ASK NICE.",
          sset('st8_tin'), i=ALL(ANY(F('crowsFed'), F('crowsScared'), F('crowsShot')), NF('crow_done'), NF('st8_tin'))))

# ---- the skunk and the crows: scenes you answer with a verb, not a quiz
dig = ev('digger')
if dig:
    dig.setdefault('r8orig', dig['do'])
    ch = next(d['choice'] for d in dig['r8orig'] if 'choice' in d)
    opt = {o['text'][:4]: o['then'][0] for o in ch['options']}
    chase, watch = opt['Grab'], opt['Stay']
    dig['do'] = [d for d in dig['r8orig'] if 'choice' not in d]
    if 'hasn\'t seen you' not in dig['text']: dig['text'] += " It hasn't seen you yet."
    K.rules('garden', 'digger', 'stay', R(watch['text'], *watch['do']))
    for v in ('listen', 'soften'): K.rules('garden', 'digger', v, R(watch['text'], *watch['do']))
    for v in ('take', 'use', 'make', 'open', 'close'): K.rules('garden', 'digger', v, R(chase['text'], *chase['do']))
crw = ev('crows')
if crw:
    crw.setdefault('r8orig', crw['do'])
    ch = next(d['choice'] for d in crw['r8orig'] if 'choice' in d)
    opt = {o['text'][:4]: o['then'][0] for o in ch['options']}
    scare, share = opt['Buil'], opt['Leav']
    crw['do'] = [d for d in crw['r8orig'] if 'choice' not in d]
    if 'question' in crw['text'] and 'at you' not in crw['text']: crw['text'] = crw['text'].replace("like a question.", "like a question, and looks at you.")
    K.rules('land', 'crowpost', 'make', R(scare['text'], *scare['do'], i=F('crowsHere')))
    SHARE = "You stand still and let them have the far row. " + share['text']
    for v in ('stay', 'release', 'soften', 'ask'): K.rules('land', 'crowpost', v, R(SHARE, *share['do'], i=F('crowsHere')))
    for v in ('take', 'use', 'open', 'close'):
        K.rules('land', 'crowpost', v, R("You run at them, waving. They lift, circle once, and settle two rows over, watching you. The white-feathered one hasn't moved.", i=F('crowsHere')))

# =============================================================== 4. COLOR AS THE GAME
cfg['colour'] = {
    "base": 0.22,
    "adds": [
        {"id": "fire", "when": F('fireMade'), "add": 0.14},
        {"id": "stove", "when": F('stoveLit'), "add": 0.12},
        {"id": "barn", "when": F('barnAwake'), "add": 0.06},
        {"id": "ask", "when": F('goatAsked'), "add": 0.05},
        {"id": "loop", "when": F('loopClosed'), "add": 0.05, "text": "Green comes into the pile's edges and the barn's red deepens, as if someone went over them again, pressing harder."},
        {"id": "vigil", "when": F('nightVigil'), "add": 0.05, "text": "At first light the whole hillside comes up in color, the way it is in her drawings."},
        {"id": "blue", "when": F('crow_done'), "add": 0.04, "text": "You close your hand around the blue, and the sky over the land is blue again, all at once, like a page turned."},
        {"id": "door", "when": F('deepOpen'), "add": 0.05},
        {"id": "act2", "when": {"act": 2}, "add": 0.04},
        {"id": "act3", "when": {"act": 3}, "add": 0.06},
        {"id": "act4", "when": {"act": 4}, "add": 0.05},
        {"id": "radio", "when": F('st8_r5'), "add": 0.05, "text": "The color goes all the way out to the edges, and stays."},
    ],
    "perPattern": 0.02, "perGone": 0.025,
    "full": {"act": 5},
    "blue": ANY(F('crow_done'), F('crayon_done')),
}

# =============================================================== 5. KID-SAFE STRANGENESS, AND NO SERMONS
retext("In the middle they stop, as if whoever made them stepped up onto something that wasn't there.",
       "In the middle they simply stop, and around the last two a ring of tiny white clover flowers stands open, as if whoever walked here went on up, lightly, the way a kite goes.")
retext("And something is watching. Not from the trees. From everywhere at once, the way warmth watches. It is kind. It has been waiting for you to notice.",
       "And the whole clearing is listening, the way a held breath listens. Not to you. With you.")
retext("The back of the cellar is black, and something there is waiting.", "The back of the cellar is black, and quiet in a way that feels like listening.")
retext("The refrigerator, silent since the lights went out. You've been avoiding it.", "The refrigerator, silent since the lights went out, its door shut tight.")
retext("like a man in a long coat. You blink,", "like a man in a long coat, one hand raised, the way you'd wave to someone across a field. You blink,")
retext(" There is no exact, just as there are no exacts in life.", "")
if 'y_common' in skills:
    skills['y_common']['title'] = "Twelve at the table"
    skills['y_common']['text'] = [t for t in skills['y_common']['text'] if 'Common unity' not in t]
# the margin notes become things in the world, in a hand that isn't yours
MARGIN = ["A small crayon gate, open.", "A crayon goat with a very big smile.", "A clock drawn with no hands.",
          "A drawing of you, and the hill showing through you.", "The gate, drawn from the other side."]
for a, m in zip(cfg.get('acts', []), MARGIN): a['margin'] = m

# Mateo: the calendar room is where what you've noticed gets pinned
K.rules('calendar', 'chart', 'stay',
        R("You sit with the wall a while. Someone has pinned your patterns up among the days, in crayon glyphs: a hand, a circle, an eye. They're in the right weeks. You never told anyone.",
          sset('st8_pinned'), i=ALL({"act": 3}, NF('st8_pinned'))))

for e in cfg['events']:
    for t in [e.get('text', '')]: no_dash(t)
K.save()
_save('skills.json', skills)
print('r8story ok:', len(steps), 'thread steps; cap', cfg['puzzleCap'], '; strange', sum(1 for e in cfg['events'] if e.get('strange')))
