"""Yoshua's journal: the heart of the year.

About thirty pages in Yoshua's own voice (short, first person, wry, deep lightly), placed
across the year from the first night to the Fold. Early pages read like a man who just
arrived and is scared of everything; later ones let slip that the lights went out years
ago, and that the family were never hiding: they were learning to let go. Five of them are
written as a conversation between "Me" and "You", his old trick for arguing with himself,
and slowly it turns out the "You" is whoever finds the journal.

Each page is found in a place (config event with tag 'yoshua', room, if, a short found
line, and do: skill). At most one new page per place per season.
Also rewrites the text and hand (only) of the family's older Yoshua pages (page_*, f_*) so
they sound like the same man, keeping their ids, titles and facts.

Philosophy is the character's view, never stated as fact. No medical claims. Short
fragments of the owner's books only; the rest is new. The "(Draft fragment ...)" note in
each hand stays in the source and is cut on screen (undraft() in ui.js).
Safe to re-run. Run last, after portal.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'yoshua'
PART = "Yoshua's Journal"
DRAFT = " (Draft fragment, after Yoshua's books.)"
F = lambda *x: {"flag": list(x) if len(x) > 1 else x[0]}
PH = lambda p: {"phase": p}
ALL = lambda *x: {"all": list(x)}
ANY = lambda *x: {"any": list(x)}
def me(*lines):
    """A Me/You exchange in one paragraph: ('Me', '...'), ('You', '...')."""
    return '<br>'.join(f'<b>{who}:</b> {t}' for who, t in lines)
CONVO = "Written as a conversation, Me and You, the way he argued with himself."

# (id, title, hand, text, room, if, found line)
# Each page is one standout line, or two short ones: a quote you'd underline, not a read.
PAGES = [
  # ------------------------------------------------------------ Late Spring: alone, afraid, the first skills
  ('y_firstnight', "The first night", "On the inside cover of a seed catalog, in pencil, the letters shaky.", [
    "Every sound is a story I'm telling myself. Bigu sleeps through all of it, which is either wisdom or bad hearing."],
   'kitchen', F('stoveLit'), "In the drawer under the stove, a seed catalog with a page inside."),
  ('y_handdrill', "Smoke, and then not", "On a scrap of brown paper, smudged with charcoal and something like blood from a blister.", [
    "Smoke, then a coal, glowing like it had been in there the whole time, waiting for me to quit."],
   'fire', F('fireMade'), "Wedged between two stones of the ring, a charcoal-smudged page."),
  ('y_asking', "Asking, not taking", "On the back of a feed-store receipt, smelling of goat.", [
    "Juniper won't let down if my hands are scared. So today I asked her. Out loud. The pail filled."],
   'dairy', F('barnAwake'), "Behind the cooler's latch, a folded receipt."),
  ('y_pile', "Nothing is lost", "In a coffee can by the bays, the paper soft and wavy from the steam.", [
    "Nothing leaves this place. It just changes clothes."],
   'compost', F('hotPile'), "In a warm coffee can by the bays, a page gone soft with steam."),
  ('y_me1', "Me and You", CONVO + " Pencil, on the back of a feed tag.", [
    me(('Me', "Everything up here wants something."), ('You', "And you?"), ('Me', "To not be scared of all of it."), ('You', "Put it on the list. Under goats."))],
   'hills', F('barnAwake'), "Snagged on a juniper atop the path, a feed tag with two voices."),

  # ------------------------------------------------------------ Early Summer: unlearning, old memories, the wink
  ('y_unlearn', "Unlearning", "On the back of a seed packet, pressed hard enough to dent the paper.", [
    "Every time I'm certain, I'm wrong in a new and educational way.",
    "Not learning more. Unlearning what isn't true."],
   'garden', PH('Early Summer'), "In the cold frame's hinge, a seed packet written on the back."),
  ('y_quake', "Panic, curiosity, trust", "Folded small behind the oldest crock, in a hand steadier than the others.", [
    "First panic. Then curiosity. Then something under both of them that felt like trust.",
    "I'm still waiting on the third one."],
   'cellar', PH('Early Summer'), "Behind the oldest crock, folded small, a page."),
  ('y_outage', "No book", "In the flour-dusted margin of a recipe card that only says BREAD?", [
    "Then the lights went out, so my plan of having no book worked out perfectly. Sweet.",
    "The bread wants longer than you think. It always does."],
   'kitchen', PH('Early Summer'), "In the recipe box, a card that only says BREAD?"),
  ('y_me2', "Which one", CONVO + " On a page torn from a goat-kidding log.", [
    me(('Me', "Aja asked who I'm talking to. I said myself. She said, which one?"), ('You', "I'm just reading."), ('Me', "Reading what?"), ('You', "This."))],
   'barn', PH('Early Summer'), "Pinned to the kidding board with a bent nail, a page."),
  ('y_bigu', "Master Bigu", "On a page with a torn corner and what might be a tooth mark.", [
    "Greatest teacher on this homestead, and she has never once read a book. Thank you, Master Bigu."],
   'craft', PH('Early Summer'), "Under the wool basket, a page with a bite out of the corner."),

  # ------------------------------------------------------------ High Summer: hail, coyote, a small tree, the first life
  ('y_hail', "The raft", "Rolled tight inside a canning ring, the paper rippled as if it got wet and dried.", [
    "Use a teaching like a raft: cross the river, then set it down.",
    "I've been carrying this garden on my back since April."],
   'garden', ALL(F('hailDone'), {"elapsed": ["hailDay", 3]}), "Days after the hail, rolled in a canning ring by the beds, a page."),
  ('y_coyote', "Everybody eats", "On the back of the coop's feed tally, the pencil gone soft with handling.", [
    "Everybody here is hungry for something. So, no villains.",
    "I left a gate open somewhere in my chest that I didn't know was shut."],
   'barn', ANY(F('coyoteSeen'), F('coyoteMet'), F('coyoteTrap')), "Tacked inside the coop door, over the feed tally, a page."),
  ('y_plum', "A small tree", "On a page folded around a plum pit.", [
    "We planted a plum. A small one, because the small ones root deep.",
    "Amiya asked why trees grow so slow. I said so they can watch us."],
   'orchard', ALL(F('ajaClue2'), PH('High Summer')), "At the foot of a young plum, a page folded around a pit."),
  ('y_me3', "Somebody is", CONVO + " The page has been folded into quarters and opened many times.", [
    me(('Me', "I keep writing like somebody's going to find these."), ('You', "Somebody is. I'm reading this by the river."), ('Me', "I know. Look at the tracks. Then look up."))],
   'river', ALL(F('tracksRead'), PH('High Summer')), "In a jar among the cottonwood roots, a page folded in quarters."),
  ('y_hands', "Passing through my hands", "Stuck to the inside of the bread bin with a smear of old dough.", [
    "It was never mine. It was just passing through my hands for a while.",
    "Don't hover. Taste, hum, add."],
   'kitchen', ALL(PH('High Summer'), ANY(F('riverasStay'), PH('Late Summer'))), "Stuck inside the bread bin, a page with dough on it."),
  ('y_feel', "How good it is to feel", "On the back of the butchery's knife list, pinned under the whetstone.", [
    "My hands shook. I didn't try to stop them. How good it is to feel anything at all."],
   'butchery', F('carcassBuckling'), "Under the whetstone, on the back of the knife list, a page."),

  # ------------------------------------------------------------ Late Summer: enough for everyone, the people, the light
  ('y_bear', "Enough for everyone", "Weighted under a windfall apple, written in a hurry.", [
    "Plant enough for everyone. Everyone includes the bear.",
    "I don't love it. I'm learning to love not loving it."],
   'orchard', ALL(F('bearSign'), PH('Late Summer')), "Under a windfall apple, a page written in a hurry."),
  ('y_me4', "Your fire", CONVO + " The paper smells of woodsmoke.", [
    me(('Me', "You there?"), ('You', "Reading by the fire. Your fire, actually."), ('Me', "Does it feel like I'm talking to you, or you to me?"), ('You', "I can't tell anymore."))],
   'fire', ALL({"act": 3}, PH('Late Summer')), "In the woodbox, under the kindling, a page that smells of smoke."),
  ('y_kick', "Someone knocking", "On a seed-saving envelope, filed between the yarrow and the mint.", [
    "Something knocked, very politely, from the other side of everything.",
    "I don't want to hand this one my old fears. I want to hand them a garden."],
   'herbs', ALL(F('ajaClue3'), PH('Late Summer')), "Between the yarrow and the mint, an envelope holding only a page."),
  ('y_common', "Common unity", "Nailed inside the lid of the tool chest, the nail rusted through the paper.", [
    "Twelve at the table, one pot, and nobody asked what anybody used to be.",
    "Community. Common unity. Turns out it's just what the word says."],
   'land', ALL(PH('Late Summer'), ANY(F('wendallHere'), F('riverasStay'), F('berryHere'))), "Nailed inside the tool chest lid, a page from long ago."),
  ('y_crash', "Not where I'd been", "On the back of an old county map, in a careful hand.", [
    "After the truck, everything was bright, and I was coming back, but not necessarily to where I had just been."],
   'hills', PH('Late Summer'), "Under a flat stone on the ridge, a county map, written on the back."),
  ('y_portal', "Coming back", "On a page that was folded into a paper boat, still a little damp.", [
    "Under the water, it was the quietest I have ever been.",
    "I came back because there was bread to bake. Use the ford. I mean it."],
   'river', ALL(PH('Late Summer'), ANY(F('crossedOnce'), PH('Early Fall'))), "A paper boat caught in the reeds. Unfolded, it's a page."),

  # ------------------------------------------------------------ Early Fall: the gateless gate, burning, the door
  ('y_gateless', "The gateless gate", "Copied onto paper and tucked into a crack in the gatepost.", [
    "The lock was for a fear that moved out a while ago and forgot to take its furniture."],
   'land', PH('Early Fall'), "In a crack in the gatepost, on the leaving side, a folded page."),
  ('y_burn', "Fire burns", "Half a page, the edges browned, as if it came out of the fire and somebody changed their mind.", [
    "Tonight I burned the notebook of rules. It's all in the hands now.",
    "The hands know where the gate latch is in the dark."],
   'fire', PH('Early Fall'), "At the edge of the ring, half a page the fire didn't finish."),
  ('y_me5', "Whoever's reading", CONVO + " The last of them, on good paper, written slowly.", [
    me(('Me', "Last one, probably."), ('You', "Who are you?"), ('Me', "Whoever's reading. Hi. I've been writing to you the whole time."))],
   'kitchen', PH('Early Fall'), "Under Amiya's drawing on the table, squared to the edge, one more page."),
  ('y_door', "The lessons are the door", "Behind the last jar on the bottom shelf, wrapped in a square of cheesecloth.", [
    "I thought the lessons were the house. They were the door.",
    "Leave the cellar full. Somebody always comes."],
   'cellar', PH('Early Fall'), "Behind the last jar, wrapped in cheesecloth, a page."),
  ('y_end', "The end (or the beginning)", "The last page in his hand, folded into the shape of a small door.", [
    "If you're reading this, you were always here.",
    "The end. Or the beginning, depending on how you look at it. Y."],
   'circle', {"act": 5}, "At the edge of the light, a page folded like a small door."),
]

# ---------------------------------------------------------------- the older pages, in the same voice (text and hand only)
SLANT = "In Yoshua's quick, slanting hand"
REWRITE = {
  'page_cairn': (SLANT + ", on a page folded small enough to fit under a stone.", [
    "People who notice small things are exactly who this place is for. Y."]),
  'page_gate': (SLANT + ", tied to the gate with garden twine.", [
    "The land will feed you if you feed it first. Start at the end. The beginning never was.",
    "The key is where the rain once went."]),
  'page_compost': (SLANT + ", wrapped around the key and smelling of the heap.", [
    "The goat will not be told. I'm learning to ask, which is humbling, because she's a goat.",
    "The cellar stays locked. It's the last thing you should open."]),
  'page_loft': (SLANT + ", the oldest page in the chest.", [
    "I burned out so completely I couldn't hear a bird for a year.",
    "The birds came back first. Then, slowly, whoever was wearing the costume."]),
  'page_fire': (SLANT + ", pressed flat under the hand drill.", [
    "Last match, April 3rd. Forty minutes with the hand drill, some language I won't write down. Fire.",
    "Someone will come to hold the board."]),
  'page_wall': (SLANT + ", the paper stiff with dried cob.", [
    "Tried to build the wall alone. It leaned. Called a friend. We finished before sunset.",
    "I'm accepting the lesson. Slowly. Like cob."]),
  'page_control': (SLANT + ", pinned up where he'd see it every milking.", [
    "The land doesn't respond to control. It responds to relationship. I argued with that for a week, then lost to a goat."]),
  'page_garlic': (SLANT + ", tucked where the garlic would keep an eye on it.", [
    "I did nothing, which took enormous effort. By Thursday something else had solved it.",
    "Observation, not reaction. I'm getting less bad."]),
  'page_circle': (SLANT + ", folded small and a little stained.", [
    "I cried at the table. Amiya said, \"That's the circle.\" She was three. I'm still catching up to her."]),
  'page_quiet': (SLANT + ", under the kindling, where he must have known you'd reach.", [
    "Before the lights went out there was a quiet. Not silence. More like a held breath.",
    "The world was never the thing holding us together anyway."]),
  'page_noone': (SLANT + ", in charcoal, on the wall itself.", [
    "Last night I tried to remember who I was. Nobody came. It was the most peaceful thing I've ever felt."]),
  'page_wave': (SLANT + ", scratched with a nail.", [
    "We are an infinite wave of potential. I wrote that once, thinking it was a metaphor. Now I'm not so sure."]),
  'page_door': ("The last page in his hand, written slowly, the letters bigger than usual.", [
    "The door is the same door. You don't open it. You stop holding it shut."]),
  'page_turn': (SLANT + ", tucked in among the apples.", [
    "Whoever you are, it's your turn. Don't be afraid. Or be afraid, and come anyway. The apples are ripe."]),
  'page_worm': (SLANT + ", with a floury thumbprint in the corner.", [
    "Amiya offered me a worm. I declined, graciously.",
    "Thank you, God, for all of it. The worm included."]),
  'page_eleven': (SLANT + ", wrapped around the fork handle with twine.", [
    "Aja asked what I was doing. I said, \"Becoming.\" She handed me the fork. That was the project."]),
  'page_bramble': (SLANT + ", the bottom corner chewed off.", [
    "Sat in the goat pen to meditate on non-attachment. Bramble ate my notes. Lesson complete."]),
}
BOOK = "In Yoshua's quick, slanting hand."  # adapted from the opening of Doing It With Your Best Friend (kept out of the player's view)
REWRITE_HOW = {
  'f_rooftop': [
    "My first garden fried on a Brooklyn roof. I collapsed to my knees. Very rock star.",
    "Still doing it. Who does that?"],
  'f_denver': [
    "Just because you don't see a change doesn't mean something incredible isn't happening underneath.",
    "I've been hoping that's true about me ever since."],
  'f_afraid': [
    "Fear was running all over the world, and something strange happened. I wasn't afraid.",
    "I had a picture of myself at sixty-five, running barefoot through the snow."],
  'f_aja': [
    "Then I met Aja. We didn't go hiking, we went foraging. Our dates had field guides."],
  'f_goats': [
    "Amiya was a month old when the goats came. They were born the same week she was. Juniper still thinks they're sisters."],
  'f_five': [
    "Building from scratch: try, fail, and try again a million times over.",
    "A million is not an exaggeration. I've been counting."],
  'f_question': [
    "Question everything. This page included.",
    "You may hear the truth, whatever it turns out to be for you. Then you can question that too."],
}

# ---------------------------------------------------------------- checks: the voice has no em dashes; places exist; one page per place per season
rooms = {json.load(open(os.path.join(C, 'rooms', f)))['id'] for f in load('index.json')['rooms']}
SEASON = {}
LATER = {'y_hail': 'High Summer', 'y_coyote': 'High Summer', 'y_feel': 'High Summer'}  # flag-timed pages, by when they come
for pid, title, hand, text, rid, cond, found in PAGES:
    assert rid in rooms, (pid, rid)
    assert 1 <= len(text) <= 4, pid
    for t in [title, hand, found] + text: assert '\u2014' not in t and '\u2013' not in t, pid
    s = json.dumps(cond)
    key = (rid, LATER.get(pid) or next((p for p in ['Early Fall', 'Late Summer', 'High Summer', 'Early Summer'] if p in s), 'act5' if '"act": 5' in s else 'Late Spring'))
    assert key not in SEASON, (pid, SEASON.get(key))
    SEASON[key] = pid
for h, text in REWRITE.values():
    for t in [h] + text: assert '\u2014' not in t, h
for text in REWRITE_HOW.values():
    for t in text: assert '\u2014' not in t

# ---------------------------------------------------------------- write
sk = load('skills.json')
sk = {k: v for k, v in sk.items() if v.get('tag') != TAG}
for pid, title, hand, text, rid, cond, found in PAGES:
    sk[pid] = {"part": PART, "title": title, "text": text, "source": "story", "hand": hand + DRAFT, "tag": TAG}
for pid, (hand, text) in REWRITE.items():
    if pid in sk and sk[pid].get('part') == PART:
        sk[pid]['text'] = text
        sk[pid]['hand'] = hand + DRAFT
for pid, text in REWRITE_HOW.items():
    if pid in sk:
        sk[pid]['text'] = text
        sk[pid]['hand'] = BOOK + DRAFT
save('skills.json', sk)

cfg = load('config.json')
E = []
for pid, title, hand, text, rid, cond, found in PAGES:
    E.append({"id": 'yj_' + pid[2:], "tag": TAG, "room": rid,
              "if": {"all": [cond, {"not": {"skill": pid}}]},
              "text": f'<span class="found">✦</span> {found}', "do": [{"skill": pid}]})
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids]
# the first-night page comes as the stove catches, before dawn's text ends that round of events
first = next(e for e in E if e['id'] == 'yj_firstnight')
at = next((i for i, e in enumerate(cfg['events']) if e['id'] == 'dawn'), len(cfg['events']))
cfg['events'][at:at] = [first]
cfg['events'] += [e for e in E if e is not first]
save('config.json', cfg)
print('yoshua:', len(PAGES), 'new pages;', len(REWRITE) + len(REWRITE_HOW), 'older pages in his voice;', sum(1 for p in PAGES if p[2].startswith('Written as a conversation')), 'conversations')
