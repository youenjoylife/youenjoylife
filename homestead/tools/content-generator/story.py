"""The story spine (scratchpad spine/PROPOSAL.md, approved by the author): a mind game in a magical
homestead. The world gets stranger as you stop grabbing; the family learned the year until it
answered how they saw it. Stages 1, 3 and 4 of the plan (stage 2, The Grip engine, is in js).

Stage 1, quiet it: friend leftovers out, glimmers out, one vision each (fire, frost; the hail is
a scene now), three voices and one question, the Thread asks instead of urges after act 2, the
lintel line, "Let go, and go in.", the new go-in ending.
Stage 3, the wild and the reveal: each act's set pieces on the places that already exist, Aja in
four stages, the fourth hand, hiddenTo magic where grabbing stopped, patterns, the book lines.
Stage 4, trim: 30 puzzles to 19, the year-two crafts hidden behind yearTwo, the pale stag without
the bow, seasons on the hollows (with time as the fallback), year two's Thread in your own hand.

All family and story text is draft, awaiting the family's own words. The author's book lines are
verbatim (cited inline). Story, never claims.

Runs last. It edits content in place, so it keeps whole copies of the files it touches in
content/story_undo.json; unstory.py (first in the chain) puts them back.
"""
import json, os, re
from chainlib import *
from chainlib import C, _load, _save

UNDO = os.path.join(C, 'story_undo.json')
if os.path.exists(UNDO):  # run twice without unstory: start from the clean copy
    for f, d in json.load(open(UNDO))['whole'].items(): _save(f, d)
    os.remove(UNDO)
FILES = ['config.json', 'items.json', 'skills.json', 'index.json'] + ['rooms/' + f for f in _load('index.json')['rooms']]
json.dump({"whole": {f: _load(f) for f in FILES}}, open(UNDO, 'w'), ensure_ascii=False)

K = Kit('story')
cfg = K.cfg
skills = _load('skills.json')
T = 'story'

def ev(eid): return next((e for e in cfg['events'] if e['id'] == eid), None)
def walk(o, fn):
    """Apply fn to every dict, depth first."""
    if isinstance(o, dict):
        fn(o)
        for v in list(o.values()): walk(v, fn)
    elif isinstance(o, list):
        for v in o: walk(v, fn)
def drop_sentences(text, pat):
    parts = re.split(r'(?<=[.!?"])\s+', text)
    return ' '.join(p for p in parts if not re.search(pat, p))
def page(pid, part, title, text, hand):
    skills[pid] = {"tag": T, "part": part, "title": title, "text": text if isinstance(text, list) else [text], "source": "story", "hand": hand}
def all_rooms_and_cfg(): return list(K.rooms.values()) + [cfg, K.items]
def gate_if(h, cond):
    """Add a condition to a hotspot (keeping any it had)."""
    h['if'] = {"all": [h['if'], cond]} if h.get('if') else cond

YH = "In Yoshua's quick, slanting hand. (Draft, after Yoshua's books.)"
AH = "In Aja's round, looping hand. (Draft, waiting for Aja's own words.)"
MINE = "In a fourth hand. You know it. It's yours."

# =============================================================== STAGE 1: quiet it
# --- friend leftovers: the post comes to the mailbox; nobody takes your hand but the light
MAIL = {"{Friend} brings something up from the mailbox.": "Something in the mailbox, after all this time.",
        "{Friend} brings another Flatirons postcard from Delia.": "Another Flatirons postcard from Delia, in the mailbox.",
        "{Friend} comes up from the gate with a letter, still sealed, and holds it out to you.": "A letter in the mailbox, still sealed."}
for e in cfg['events']:
    if e['id'] in ('vo_delia', 'vo_martin', 'vo_delia2', 'y2_delia', 'vo_county'):
        a = (e.get('if') or {}).get('all')
        if a: e['if']['all'] = [c for c in a if 'friend' not in c]
        for k, v in MAIL.items(): e['text'] = e['text'].replace(k, v)
for eid in ('act5', 'frostFinale'):
    e = ev(eid)
    if e: e['text'] = drop_sentences(e['text'], r'\{Friend\}|\{friend\}')
e = ev('frostFinale')
if e and 'light is waiting' not in e['text']:
    e['text'] = e['text'].replace(' "It\'s time. The circle."', '') + " Up on the hill, the light is waiting."

# --- glimmers out; the one taking vision out (fire and frost stay; the hail is a scene below)
cfg['glimmers'] = {k: [] for k in cfg.get('glimmers', {})}
def no_taking(d):
    for k in ('do',):
        if isinstance(d.get(k), list): d[k] = [x for x in d[k] if not (isinstance(x, dict) and x.get('vision') == 'taking')]
for o in all_rooms_and_cfg(): walk(o, no_taking)

# --- three voices (Delia, the unsigned letter, Walt) and one question at the end (vo_delia2)
CUT_VOICES = {'vo_sky', 'vo_county', 'vo_hal', 'vo_wren', 'vo_clipping'}
cfg['events'] = [e for e in cfg['events'] if e['id'] not in CUT_VOICES]
for q in cfg['quests']:
    if q.get('title') == 'Who Were They?':
        for st in q.get('steps', []):
            if st.get('done', {}).get('count', [None])[0] == 'voices': st['done'] = {"count": ["voices", ">=", 3]}

# --- the lintel line (Conversations, book2.txt 3713-3714)
skills['page_wave']['text'] = ["then perhaps life is more fluid than we were told it to be"]
skills['page_wave']['hand'] = "In Yoshua's quick, slanting hand, scratched with a nail. (After Yoshua's book, Conversations.)"

# --- the go-in ending: the gate from the other side
for en in cfg['endingList']:
    if en.get('id') == 'through':
        en['text'] = ["The circle turns inside out.",
                      "Every place you tended is here at once, each one inside the others.",
                      "Then it's dusk, and you're at the gate. From the other side.",
                      "Someone is standing in the road with a rusty bucket, afraid. You remember afraid.",
                      "Four hands are writing on a scrap of paper. A quick, slanting one. A round, looping one. A child's careful capitals.",
                      "And one you know. Yours.",
                      "\"Start at the end. The beginning never was.\" April 3rd."]

# =============================================================== STAGE 3: the wild and the reveal
# ---------------- Act 1. Survivor: they knew you were coming, and when.
K.event({"id": "st_lanternYou", "room": "gate", "if": ALL(F('win_drawn'), NF('st_lanternYou')),
         "text": "In the fog on the glass, before it fades: a gate, three hills, a house with smoke. At the gate, a small figure holding a bucket. You.",
         "do": [sset('st_lanternYou')]})
K.event({"id": "st_coals", "room": "fire", "if": ALL(F('fireMade'), NF('st_coals')),
         "text": "Across the clearing, in the old cold ring, a coal stirs and glows. Nobody touched it.",
         "do": [sset('st_coals')]})
# Conversations, book2.txt 259-260
K.rules('kitchen', 'table', 'look',
        R("On the back of Amiya's drawing of the stove, in Yoshua's quick hand: \"would you like to play a game? The game is simple, and the rules will reveal themselves as you play the game.\"",
          sset('st_game'), i=ALL(F('stoveLit'), NF('st_game'))))
# Cooking, book3.txt 5654-5655
K.rules('kitchen', 'sill', 'look',
        R("Morning on the sill: red chiles, blue jars, gold honey, all of it in color now. Under a jar, a scrap in his hand: \"What have you taken for granted, only seeing the surface of?\"",
          sset('st_surface'), i=ALL(F('stoveLit'), NF('st_surface'))))
K.rules('frontroom', 'radio', 'look',
        R("Batteries long dead. You turn the knob anyway. A girl's voice, very close: \"You found it.\" Then nothing at all.",
          sset('st_radio3'), i=NF('st_radio3')))

# ---------------- Act 2. Tender: the map draws things before they happen.
def juniper(d):
    if not isinstance(d.get('choice'), dict) or "Juniper won" not in d['choice'].get('prompt', ''): return
    for op in d['choice']['options']:
        th = (op.get('then') or [{}])[0]
        if op['text'].startswith('Take her collar') and 'pencil' not in th.get('text', ''):
            th['text'] = th.get('text', '') + " The barn goes gray at the edges, like a pencil sketch of itself."
            th.setdefault('do', []).append({"tighten": "take"})
        if op['text'].startswith('Stand beside her') and 'milk fills' not in th.get('text', ''):
            th['text'] = th.get('text', '') + " Color seeps back into the barn, slow, the way milk fills a pail."
walk(K.room('barn'), juniper)
K.rules('barn', 'goats', 'ask',
        R("Grain in an open hand. You ask her, out loud. After a long minute she steps up onto the stand, as if it were her idea. It was.",
          sset('goatAsked'), i=ALL(F('barnAwake'), NF('goatAsked'))),
        R("She leans into your hand. Nothing else is asked."))
# the bare footprints in the north field are already there (sawPrints); you can stand where they stop
K.rules('land', 'northfield', 'stay',
        R("You stand where the footprints stop. It smells like bread baking. There's no oven out here.",
          sset('st_bread'), i=ALL(F('sawPrints'), NF('st_bread'))))
K.rules('amiya', 'drawings', 'look',
        R("Pinned low, a new one: a skunk in the garlic bed under a fat moon, digging. The paper is yellow with age.",
          sset('st_skunk1'), i=ALL({"seen": "garden"}, NF('st_skunk1'))),
        R("The skunk drawing. Same moon, same garlic, same hole by the stake. She drew it before you ever saw it.",
          sset('st_skunk2'), i=ALL(F('diggerWatched'), F('st_skunk1'), NF('st_skunk2'))))

# ---------------- Act 3. Observer: fear comes back once, hard, then breaks.
hail = ev('hail')
if hail:
    cond = json.loads(json.dumps(hail['if']))
    hail['if'] = ALL(hail['if'], F('st_hailFaced'))
    K.event({"id": "st_hailFear", "if": ALL(cond, NF('st_hailFaced')), **({"room": hail['room']} if hail.get('room') else {}),
             "text": "<span class=\"down\">The sky goes green-black.</span> The first stones crack off the shed roof like thrown gravel. Your heart is going hard.",
             "do": [{"choice": {"prompt": "The hail is coming down. What do you do?", "options": [
                 {"text": "Run. Drag the hail cloth over the tomatoes.",
                  "then": [R("You run. Stones bounce off your shoulders. You hold the cloth's corners down until it's over. Your hands shake for an hour.",
                             sset('st_hailFaced', 'hailCover', 'st_hailRan'), {"tighten": "use"})]},
                 {"text": "Stay where you are. Watch it fall.",
                  "then": [R("You stay. The stones slow in the air, every one of them holding the whole garden, small and upside down and bright. Then they fall, and it's over.",
                             sset('st_hailFaced', 'st_hailStayed'), skill('st_storm'))]}]}}]})
# The End of Your Best Friend, book5.txt 1494
page('st_storm', "Yoshua's Journal", "Found after the hail", ["Afraid no more, walk into the stormy night."], YH)
K.event({"id": "st_swifts", "room": "land", "if": ALL(F('smoke_wait'), NF('st_swifts')),
         "text": "At dusk the swifts pour out of the chimney and stitch the sky together, end to end. You watch until it's shut.",
         "do": [sset('st_swifts')]})
K.rules('land', 'cistern', 'stay',
        R("You sit at the cistern's lip and say nothing. Down in the dark, your name comes back up. You never said it.",
          sset('st_echoName'), i=ALL({"act": 3}, NF('st_echoName'))))
K.event({"id": "st_vigilDoor", "if": ALL(F('nightVigil'), NF('st_vigilDoor')),
         "text": "Amiya's map has a new door on it, in yellow crayon, right where the fire circle is. It wasn't there last night.",
         "do": [sset('st_vigilDoor')]})
# Conversations, book2.txt 2596
K.rules('fire', 'benches', 'look',
        R("Scratched into the bench where you sat all night, in his hand: \"the way to exist exists right here.\"",
          sset('st_exist'), i=ALL(F('nightVigil'), NF('st_exist'))))
# Cooking, book3.txt 5606-5607
K.rules('garden', 'beds', 'look',
        R("The ladybugs did it. On a seed packet tucked by the stake, his hand: \"I am not here to control nature, but to flow with it.\"",
          sset('st_flow'), i=ALL(F('aphidsGone'), NF('st_flow'))))

# ---------------- Act 4. Unfolder: "We are not leaving. We are arriving."
# Cooking, book3.txt 5619-5620
K.rules('cellar', 'deepdoor', 'open',
        R("You push. The harder you push, the more solid it gets. Burned small into the wood: \"work with what is rather than force what is not.\"",
          sset('st_force'), i=ALL({"act": 4}, NF('deepOpen'), NF('st_force'))))
# The End of Your Best Friend, book5.txt 1154-1155
K.rules('cellar', 'deepdoor', 'look',
        R("Scratched over the low door, so small you have to put your face to it: \"There is no me, there is no you, what are we to do, but see right through?\"",
          sset('st_through'), i=ALL({"act": 4}, F('st_force'), NF('st_through'))))
# the door opens for an empty mind: while Take or Use is still held, it waits (the old empty-hands path opens it once they loosen)
OPEN_MIND = ALL({"act": 4}, NF('deepOpen'), {"gripGone": ["take", "use"]})
for verb in ('soften', 'stay'):
    K.rules('cellar', 'deepdoor', verb,
            R("Nothing in you is reaching for anything. You rest a palm on the wood. It was never shut.", sset('deepOpen'), evo(5), i=OPEN_MIND),
            R("Your mind is still full: TAKE, USE, still in it, still reaching. The door waits.",
              sset('st_doorTold'), i=ALL({"act": 4}, NF('deepOpen'), ANY({"gripHeld": "take"}, {"gripHeld": "use"}))))
K.event({"id": "st_palm", "room": "kitchen", "if": ALL(F('myc_done'), NF('st_palm')),
         "text": "The spore print is still on the table. The threads branch like the river delta. Like Amiya's map. Like the lines in your own palm. One drawing, three sizes.",
         "do": [sset('st_palm')]})
K.rules('kitchen', 'table', 'look',
        R("The high chair. The sanding goes one leg further than it did. Fresh pale dust on the floor under it.",
          sset('st_chair'), i=ALL(F('crayon_done'), NF('st_chair'))))
K.rules('calendar', 'chart', 'look',
        R("The room is bigger than the house allows. Every page on the wall is a day of your year. A few of them haven't happened yet.",
          sset('st_bigroom'), i=ALL({"act": 4}, NF('st_bigroom'))))
# Conversations, book2.txt 6612-6614
K.rules('orchard', 'apples', 'look',
        R("One apple left at the very top, for whoever. Carved small in the trunk, his hand: \"If I, in this moment, plant a fruit tree, I know I am creating something now that I will potentially get to appreciate in the future\"",
          sset('st_tree'), i=ALL(F('gotApples'), NF('st_tree'))))

# the fourth hand: pages you don't remember writing
FOURTH = [("fh1", ALL({"act": 4}), "The starter rose while I wasn't watching it. I think that was the whole lesson."),
          ("fh2", ALL({"act": 4}, F('deepOpen')), "I set everything down at the low door and it opened. I'd been carrying more than tools."),
          ("fh3", ALL({"act": 4}, F('crayon_done')), "Every drawing on that wall is my year. She drew it before I came. I'm not scared of that anymore."),
          ("fh4", ALL({"act": 5}), "The same note in four places. I think I'm in four places too."),
          ("fh5", ALL({"act": 5}, {"seen": "circle"}), "If you're reading this, the lights went out for you too.")]
for i, (pid, cond, text) in enumerate(FOURTH):
    page('st_' + pid, "A Fourth Hand", f"{i + 1}.", [text], MINE)
    prev = [F('st_' + FOURTH[i - 1][0])] if i else []
    K.event({"id": 'st_' + pid, "if": ALL(cond, *prev, {"not": {"skill": 'st_' + pid}}),
             "text": "<span class=\"found\">✦</span> In your notebook, a page you don't remember writing. The handwriting is yours.",
             "do": [skill('st_' + pid), sset('st_' + pid)]})

# ---------------- Act 5. Transcendent: four hands, yours the newest.
NOTE = {"barn": "goats", "compost": "hotbay", "kitchen": "stove", "river": "water"}
for rid, hid in NOTE.items():
    K.rules(rid, hid, 'listen',
            R("It's humming. One low note. Somewhere else on the land, another note answers.",
              sset('st_note_' + rid), i=ALL({"act": 5}, NF('st_note_' + rid))))
K.rules('circle', 'ring', 'look',
        R("Four notes, one chord. The barn, the pile, the stove, the river. It was always one chord.",
          sset('st_chord'), i=ALL(*[F('st_note_' + r) for r in NOTE], NF('st_chord'))))
K.rules('land', 'wood_stack', 'listen',
        R("You knock a split you stacked green in the summer. It rings like a bell, long, and the whole stack answers.",
          sset('st_bell'), i=ALL({"act": 5}, NF('st_bell'))))
# The End of Your Best Friend, book5.txt 3841-3843; Aja's line approved by the author
K.rules('circle', 'light', 'listen',
        R("Somewhere close, Aja is singing, low, the way she sings to the goats: \"Don't be afraid to go into the light.\" Then softer: \"There are others to guide you, on your way home. You'll know the way\" In her arms, something small. Or only the shimmer.",
          sset('st_ajaSings'), i=NF('st_ajaSings')))

# ---------------- hiddenTo: magic where grabbing stopped (also guarded by gripGone for older engines)
HIDDEN = [
    ('land', 'st_dew', 'Footprints in the Dew', 'take', [720, 640, 140, 70],
     "Small bare footprints in the dew, walking toward the house. They're fresh. Nobody's here.",
     "They don't go anywhere. They just stop being footprints."),
    ('barn', 'st_bead', 'Blue Bead in the Manger', 'take', [300, 470, 70, 50],
     "A blue glass bead in the manger, on top of the hay, where you'd see it. Nobody put it there.",
     "You leave it. It looks like it's where it belongs."),
    ('kitchen', 'st_hand', 'Flour Handprint', 'use', [760, 600, 90, 60],
     "A small handprint in flour on the table. A child's. The flour is still soft.",
     "It's the size of Amiya's. You put your hand next to it, not on it."),
    ('garden', 'st_ring', 'Ring of Mushrooms', 'use', [600, 520, 160, 70],
     "A ring of small white mushrooms around the garlic bed, overnight. A perfect circle.",
     "You don't step inside it. You don't need to."),
    ('fire', 'st_glow', 'Glow in the Old Ring', 'clock', [180, 700, 140, 70],
     "The old ring is glowing, low and orange, though nobody laid a fire there in years.",
     "It's warm. It doesn't burn down."),
    ('compost', 'st_foxfire', 'Light in the Pile', 'clock', [880, 700, 160, 60],
     "The aging heap glows faintly at its seams, a cold blue-green light, like breath.",
     "The whole pile is breathing light. It always was."),
    ('orchard', 'st_setback', 'The Apple Set Back', 'make', [900, 280, 80, 70],
     "On the highest branch, an apple that was picked and set back, stem and all. It holds.",
     "Somebody did this for you, or for the birds. Same thing."),
    ('cellar', 'st_outline', 'Warm Outline in the Wall', 'open', [60, 110, 150, 70],
     "Behind the bins, a door-shaped warmth in the earth wall. You can feel it more than see it.",
     "It's breathing too. Everything down here is."),
    ('river', 'st_late', 'Your Reflection', 'close', [700, 640, 160, 60],
     "Your reflection in the slow water, a moment late. It smiles first.",
     "You smile back. You're not sure who started."),
    ('gate', 'st_hands', 'Four Handprints', 'open', [560, 640, 120, 70],
     "On the gatepost, four handprints in the dust: a big one, a round one, a small one. And yours, the newest.",
     "The dust is old. Your print is in it as if it always was."),
]
for rid, hid, name, verb, rect, look, stay in HIDDEN:
    K.hotspot(rid, {"id": hid, "name": name, "rect": rect, "hiddenTo": verb, "if": {"gripGone": verb},
                    "actions": {"look": look, "stay": stay, "listen": stay}})
    x, y, w, h = rect
    K.art(rid, {"if": {"gripGone": verb}, "brush": "glow", "x": x + w // 2, "y": y + h // 2, "r": max(w, h), "color": "#ffe8a0", "o": 0.45, "id": hid + "_glow"})

# ---------------- The Grip, as content (the engine is js; these refine grip.py's defaults)
GRIP = [
    # The End of Your Best Friend, book5.txt 1151-1152
    {"verb": "take", "loosen": ALL(F('winterFireLaid'), ANY(F('goatAsked'), {"act": 5})),
     "ghostText": "TAKE goes faint on your list. Somewhere, in his hand: \"let go of any lessons, do not hold onto them once they have served their purpose.\"",
     "goneText": "Take is gone. Whatever you need is already here."},
    {"verb": "use", "loosen": ALL(F('winterFireLaid'), ANY(F('loopClosed'), {"act": 4})), "ghostText": "USE goes faint. The loop runs on its own now.", "goneText": "USE is gone. Things are already being used, by each other."},
    {"verb": "clock", "loosen": F('nightVigil'), "ghostText": "The clock goes faint. You stopped counting somewhere in the night.", "goneText": "No clock. Just morning, and then the next one."},
    {"verb": "make", "loosen": F('winterFireLaid'), "ghostText": "MAKE goes faint. The winter fire is laid. The pile made itself.", "goneText": "MAKE is gone. Things grow."},
    {"verb": "open", "loosen": ANY(F('deepOpen'), {"act": 5}), "ghostText": "OPEN goes faint. Doors have stopped looking like problems.", "goneText": "OPEN is gone. Nothing here is shut."},
    {"verb": "close", "loosen": ANY(F('deepOpen'), {"act": 5}), "ghostText": "CLOSE goes faint.", "goneText": "CLOSE is gone. You leave things the way they are."},
    {"verb": "look", "loosen": F('noticedFine'), "ghostText": "LOOK becomes SEE.", "goneText": "You don't look at things anymore. You see them."},
]
cfg['grip'] = GRIP
cfg['verbsGrow'] = [{"verb": "listen", "when": {"act": 2}}, {"verb": "stay", "when": {"act": 2}}, {"verb": "ask", "when": {"act": 2}},
                    {"verb": "soften", "when": {"act": 3}}, {"verb": "release", "when": {"act": 3}},
                    {"verb": "be", "when": ALL({"act": 5}, {"room": "circle"})}]
cfg['patterns'] = [
    {"id": "pt_ask", "glyph": "hand", "title": "Ask. Don't take.", "when": F('goatAsked')},
    {"id": "pt_crows", "glyph": "hand", "title": "What's given, unasked", "when": F('crowsFed')},
    {"id": "pt_loop", "glyph": "circle", "title": "What leaves comes back", "when": F('loopClosed')},
    {"id": "pt_trout", "glyph": "circle", "title": "Let go, and it returns", "when": F('oldOneFree')},
    {"id": "pt_swifts", "glyph": "circle", "title": "The swifts come home", "when": F('smoke_wait')},
    {"id": "pt_vigil", "glyph": "eye", "title": "Sit with it all night", "when": F('nightVigil')},
    {"id": "pt_digger", "glyph": "eye", "title": "Watch before you fix", "when": F('diggerWatched')},
    {"id": "pt_aphids", "glyph": "eye", "title": "Observation, not reaction", "when": F('aphidsGone')},
    {"id": "pt_door", "glyph": "palm", "title": "Empty hands", "when": F('deepOpen')},
    {"id": "pt_hail", "glyph": "palm", "title": "Stay while it falls", "when": F('st_hailStayed')},
    {"id": "pt_notice", "glyph": "ring", "title": "Who is noticing", "when": F('noticedFine')},
    {"id": "pt_echo", "glyph": "ring", "title": "Your name, first", "when": F('st_echoName')},
]
# the being verbs arrive earlier: Listen and Stay in act 2, Soften and Release in act 3
acts = cfg.get('acts', [])
if len(acts) >= 4:
    acts[1]['verbs'] = ["Listen", "Stay"]; acts[2].pop('verbs', None); acts[2]['verbs'] = ["Soften", "Release"]; acts[3].pop('verbs', None)

# ---------------- the Thread asks instead of urges, after act 2
RIDDLE = {"th5": "What does water know about going downhill?", "th6": "Who else is the fruit for?",
          "th7": "What do you see when you stop aiming?", "th8": "What keeps the cold out, besides walls?",
          "th9": "What's at the back of the dark, when you stop reaching for the light?"}
# =============================================================== STAGE 4: trim
# ---- the pale stag, without the bow; the Thread passes it instead of the archery board
TH7 = ("SOMETHING PALE COMES TO THE NORTH FIELD AT THE END OF SUMMER. LEAVE THE BOW ON THE RACK.", "Something pale comes to the north field at summer's end. Leave the bow.")
for q in cfg['quests']:
    if q.get('tag') != 'thread': continue
    for st in q['steps']:
        s = json.dumps(st)
        s = s.replace('{"flag": "readRules"}', '{"flag": "stagDone"}')
        st.clear(); st.update(json.loads(s))
        fl = (st.get('show') or {}).get('flag')
        if isinstance(fl, str) and fl in RIDDLE and not st['t'].startswith('Something of theirs'): st['why'] = RIDDLE[fl]
        if 'Learn the bow' in st['t']: st['t'] = f"\"{TH7[1]}\""
        if 'archery range' in st['t']: st['t'] = st['t'].replace('archery range', 'north field')
for e in cfg['events']:
    if e['id'] == 'th7':
        e['text'] = re.sub(r"<b>.*</b>", f"<b>{TH7[0]}</b>", e['text'])
    if e['id'] == 'th8':
        e['if'] = json.loads(json.dumps(e['if']).replace('{"flag": "readRules"}', '{"flag": "stagDone"}'))
        e['text'] = e['text'].replace("Carved small at the bottom of the rules board, newer than the rest", "Where the pale one stood, carved small in the backstop post")
for k, short in (('th7', TH7[1]),):
    if k in skills:
        skills[k]['title'] = re.sub(r'^(\d+\.).*', lambda m: f"{m.group(1)} {short}", skills[k]['title'])
        skills[k]['text'] = [skills[k]['text'][0], f"\"{TH7[0]}\""]
if 'th8' in skills:
    skills['th8']['text'][0] = "Where the pale one stood, carved small in the backstop post."
stag = ev('stag')
if stag:
    stag['if'] = ALL(ANY({"phase": "Late Summer"}, {"phase": "Early Fall"}), {"seen": "range"}, NF('stagDone'))
    for d in stag['do']:
        if 'choice' in d:
            ops = d['choice']['options']
            low = next((o for o in ops if o['text'].startswith('Lower the bow')), None)
            if low and not any(o['text'].startswith('Stand still') for o in ops):
                low['if'] = {"has": "bow"}
                still = json.loads(json.dumps(low)); still.pop('if', None)
                still['text'] = "Stand still. Just look at it."
                still['then'][0]['text'] = "You stand still. It walks up the draw and waits for you, the way a person would. Then it's gone. Where it stood: a salt lick, and a trail running north."
                still['if'] = {"notHas": "bow"}
                ops.insert(ops.index(low) + 1, still)

# ---- puzzles: 30 to 19, keeping the seeing ones
CUT = {'pump', 'swarm', 'headgate', 'mice', 'soap', 'cheese', 'bramble', 'wall', 'pigs', 'claypot', 'hide'}
cfg['puzzles'] = [p for p in cfg['puzzles'] if p['id'] not in CUT]
def uncut(d):
    """A cut puzzle never opens: its {"pz"} content goes quiet, its {"focus"} effects go."""
    for k, v in list(d.items()):
        if isinstance(v, dict) and v.get('pz') in CUT and len(v) == 1: d[k] = {"flag": "__never"}
        if isinstance(v, list):
            d[k] = [{"flag": "__never"} if isinstance(x, dict) and len(x) == 1 and x.get('pz') in CUT else x
                    for x in v if not (isinstance(x, dict) and len(x) == 1 and x.get('focus') in CUT)]
for o in all_rooms_and_cfg(): walk(o, uncut)

# ---- the year-two crafts: butchery, bow lessons, soap, hide, cheese, vinegar, chiles wait for year two
Y2 = {"flag": "yearTwo"}
YEAR_TWO = {'range': ['rack', 'target', 'arrows', 'rules'], 'hills': ['deer'], 'dairy': ['press'],
            'pantry': ['vinegarcrock', 'chiles'], 'craft': ['vat', 'soap', 'frame', 'rugspot', 'candles']}
for rid, hids in YEAR_TWO.items():
    for h in K.room(rid)['hotspots']:
        if h['id'] in hids: gate_if(h, Y2)
for x in K.room('barn').get('exits', []):
    if x['to'] == 'butchery': x['show'] = {"all": [x['show'], Y2]} if x.get('show') else Y2

# ---- seasons turn on the hollows, with time as the fallback so nothing stalls
cfg['seasonGates'] = [
    ALL(F('stoveLit'), F('barnAwake')),
    ANY(F('goatAsked'), {"elapsed": ["season1", 12]}),
    ANY(ALL(F('hailDone'), F('loopClosed')), ALL(F('hailDone'), {"elapsed": ["season2", 12]})),
    ANY(F('nightVigil'), {"elapsed": ["season3", 12]}),
    ALL(F('winterFireLaid'), ANY(F('deepOpen'), {"elapsed": ["season4", 8]})),
]

# ---- year two's Thread, in your own hand (draft)
Y2NOTES = [("st_y2a", "kitchen", "Tucked in the starter jar's lid", "THE STARTER RISES WHILE YOU'RE NOT WATCHING. GO SEE THE GOATS."),
           ("st_y2b", "barn", "Folded into the stanchion's pin", "DON'T PULL HER UP. ASK. THEN GO SIT BY THE PILE."),
           ("st_y2c", "compost", "Under the fork's handle", "IT MAKES ITSELF. WALK DOWN TO THE WATER AND SAY NOTHING."),
           ("st_y2d", "river", "Under a flat stone by the water", "YOU KNOW THE WAY. YOU WROTE THIS.")]
for i, (nid, rid, where, note) in enumerate(Y2NOTES):
    prev = [F(Y2NOTES[i - 1][0])] if i else []
    K.event({"id": nid, "room": rid, "if": ALL(Y2, *prev, NF(nid)),
             "text": f"<span class=\"found\">✦</span> {where}, a note in a hand you know. Yours, from last year: <b>{note}</b>", "do": [sset(nid)]})
cfg['quests'] = [q for q in cfg['quests'] if q.get('tag') != T]
cfg['quests'].insert(1, {"title": "The Thread, in Your Hand", "tag": T, "show": Y2, "done": F(Y2NOTES[-1][0]),
                         "text": "Last year you left a trail. You don't remember leaving it.", "doneText": "You followed yourself all the way down to the water.",
                         "steps": [{"t": n[3].capitalize(), "show": F(n[0]), "done": F(Y2NOTES[i + 1][0]) if i + 1 < len(Y2NOTES) else F(n[0])} for i, n in enumerate(Y2NOTES)]})

# the tallow candle waits for year two too; the Thread's last note asks for the lantern (the ember pot lights it)
def lantern(o):
    for k, v in list(o.items()):
        if isinstance(v, str): o[k] = v.replace('light a candle', 'light the lantern').replace('LIGHT A CANDLE', 'LIGHT THE LANTERN')
        elif isinstance(v, list): o[k] = [x.replace('light a candle', 'light the lantern').replace('LIGHT A CANDLE', 'LIGHT THE LANTERN') if isinstance(x, str) else x for x in v]
walk(cfg['quests'], lantern); walk(cfg['events'], lantern); walk(skills, lantern)

# the north field is never empty before the stag comes: something to see, and when to come back
for q in cfg['quests']:
    if q.get('tag') == 'thread':
        for st in q['steps']:
            if TH7[1] in st['t']: st['done'] = ANY(F('stagDone'), F('th8'))
rg = K.room('range')
rg['hotspots'] = [h for h in rg['hotspots'] if h.get('tag') != T]
rg['hotspots'].append({"tag": T, "id": "northfield", "name": "The North Field", "rect": [380, 520, 700, 260],
    "if": ALL(NF('yearTwo'), NF('stagHere')),
    "actions": {"look": [R("Grass and an old backstop. The ground is scuffed where something stood, a long time, often. It's too early. Yoshua's note said the end of summer.", i=ALL(NF('stagDone'), {"before": "Late Summer"})),
                         R("Grass and an old backstop. The air feels like waiting. Something pale comes here at summer's end.", i=NF('stagDone')),
                         R("Grass, and a salt lick where the pale one stood. A trail runs north into the trees.")],
                "stay": [R("You stand in the grass a long time. Nothing comes. Not yet. The field doesn't mind waiting.", i=NF('stagDone')),
                         R("You stand where it stood. The trail north is still there, faint, the way a thought stays after you've had it.")]}})
# the gate: holding the key, Open turns it; the road says a key would
g = K.hs('gate', 'gate')
for r_ in g['actions']['open']:
    if r_.get('if') == {"has": "key"}:
        r_.pop('text', None)
        r_['text'] = "The key turns stiffly, then all at once. The padlock drops open in your hand. You unhook the chain and the gate swings wide with a long, dry creak."
        r_['do'] = [{"take": "key"}, {"set": ["unlocked", "gateOpen"]}, {"nameFriend": True}]
for e in K.room('gate')['exits']:
    if e.get('to') == 'land':
        e['blocked'] = "The padlock holds the gate shut. A key would turn it."
# a season never waits forever: High Summer turns after 20 days even if the hail never came
_g = K.cfg['seasonGates']
if len(_g) > 2 and {"elapsed": ["season2", 20]} not in _g[2].get('any', []):
    _g[2] = {"any": list(_g[2].get('any', [_g[2]])) + [{"elapsed": ["season2", 20]}]}
K.save()
_save('skills.json', skills)
print('story ok:', len(cfg['puzzles']), 'puzzles;', len(HIDDEN), 'hiddenTo;', len(cfg['patterns']), 'patterns')
