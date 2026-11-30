"""Voices, and how it began.

Who were the family? The game never says. You hear it three ways:
- HOW IT BEGAN: the family's own pages about how the homestead came to be, found as
  you explore. Adapted from the opening of "Doing It With Your Best Friend" (the
  rooftop garden in Brooklyn, the quarter acre in Denver, not being afraid when the
  world shut down, Aja, the goats in the snowstorm, the five acres, and "question
  everything"). Drafts awaiting the family's own words.
- THEIR MISTAKES: the family's own pages about getting it wrong, told with humor.
- VOICES: outsiders' accounts, by letter or as faint figures who appear and fade.
  Each believes something different. None of it is the truth; it's theirs. After
  each, you're asked what you make of it, and your answer is kept for the year's end.

Everyone here except the family is fictional. Nothing suggests harm: the doubts are
about strangeness, certainty, rules and withdrawal, never cruelty.
Safe to re-run.
"""
import json, os

C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'voices'
BOOK = "Yoshua's journal, adapted from the opening of Doing It With Your Best Friend. A draft awaiting the family's own words."

# ------------------------------------------------------------------ pages
P = {}
def page(pid, part, title, text, source='story', hand=None):
    P[pid] = {"part": part, "title": title, "text": text, "source": source, "tag": TAG}
    if hand: P[pid]["hand"] = hand

HOW = "How It Began"
page('f_rooftop', HOW, "The garden of death", [
  "Almost twenty years ago I was a wide-eyed kid in Brooklyn who wanted to be a rock star. On the roof of our building someone had left a row of planters nobody ever came for. I got soil and seedlings and started my first garden: tomatoes, basil, cucumbers. A hose came out of somebody's window. It took me five years to find out whose.",
  "Fourth of July weekend we went to visit a friend in Jersey and stayed a few extra nights. Driving home it hit me: nobody was watching the plants, and it had been over a hundred degrees. Every one of them was fried. I collapsed to my knees on that roof.",
  "I've since been through pests, disease, hail, drought, total crop loss, and I'm still doing it. Who does that? For love? For food? When you figure it out, let me know."], hand=BOOK)
page('f_denver', HOW, "A quarter acre", [
  "Ten wild years in the city, and slowly it was taking its toll. Away from nature and fresh air, I felt a disconnect I couldn't name.",
  "So I moved to Denver and bought a quarter acre. I fell in love with all of it: waking early, planting seeds, amending soil, pruning fruit trees. Even weeding was glorious. It was little, but it was land I could call my own.",
  "That first year the tomatoes stalled for weeks. A friend told me, more or less: there's so much happening below the surface, the roots, the fungi, the soil all working together. Just because you don't see a change doesn't mean something incredible isn't happening underneath."], hand=BOOK)
page('f_afraid', HOW, "I wasn't afraid", [
  "I ended up in Boulder when a close friend asked me to move in. Two weeks later, the world shut down.",
  "Fear was running all over the world, and something strange happened. I wasn't afraid. This is what I've been preparing for, I thought. Growing and putting up food, knowing the wild plants, cooking on fire. I was glad to have the skills, but it was something else that did it: I'd spent ten years learning to calm my mind in chaos, to stay in wonder and presence instead of fear.",
  "Around then I had a vision of myself at sixty-five, running barefoot and shirtless through the snow in the mountains. It's a silly pursuit, maybe an insane one. I can't say I know what else to do with my time on this earth."], hand=BOOK)
page('f_aja', HOW, "Aja", [
  "Not much later I met Aja Rose, who loved this life as much as I did. We didn't go hiking, we went foraging, all over Boulder and the hills around it, for every wild edible and medicinal plant we could find.",
  "We traveled the country and a few others looking for land and people we felt aligned with. Maybe it's a local curse, maybe something else, but we ended up rooting in right back here. We built a chicken coop and a greenhouse. We kept rabbits.",
  "We tried to leave more than once. Against everything we'd imagined, we found a sweet life here instead."], hand=BOOK)
page('f_goats', HOW, "Goats in a snowstorm", [
  "Our daughter Amiya was a month old when the goats came. They were born the same week she was.",
  "We meant to wait until we had a proper place for them. Then our friend's herd was attacked, the mother might not live, and the day before a big March snowstorm she asked if we'd take the babies early. I thought about it for a second and said: let's just go for it.",
  "They lived in a dog crate in the greenhouse with a heater, the snow coming down outside, and I learned very fast how to bottle-feed baby goats."], hand=BOOK)
page('f_five', HOW, "Five acres", [
  "We started teaching fermentation, sourdough and medicine-making in our home, on the side of a steep mountain. We learned a lot about growing on a slope, but we longed for flatter land, and more of it.",
  "Then a friend, knowing we couldn't afford it ourselves, bought five acres just north of town: raw land, some trees, old fencing, a small house and little else. For us to build what we'd only seen in our dreams.",
  "Since then we've been digging in and building from scratch with not much more than a willingness to try, fail, and try again a million times over."], hand=BOOK)
page('f_question', HOW, "Don't take my word", [
  "This place has plenty of practical skills in it. But don't take my word, or anyone's who thought up any of this, as the ultimate truth. Life, ideas, beliefs, studies, theories are always changing. They may help us for a while.",
  "Question everything. Do what you have to do to grow your own intuition and discernment, so you can find your way through this endless wild landscape of opinions and beliefs and noise.",
  "In doing that, you may hear the truth, whatever it turns out to be for you."], hand=BOOK)

MIS = "Their Mistakes"
page('m_hail', MIS, "The year I wouldn't put up the cloth", [
  "Aja said put up the hail cloth. I said the land will tell us when. I said watching was enough. I said a lot of things.",
  "The land told us, in July, in about ten minutes. I sat in the shredded tomatoes for an hour. Aja sat next to me and didn't say a word, which was worse.",
  "Watching is not the same as doing nothing. Now the cloth goes up in June."], hand="Yoshua's journal. A draft awaiting the family's own words.")
page('m_rule', MIS, "A rule, corrected", [
  "Carved into the board, years ago: ALWAYS TRUST THE LAND.",
  "Under it, scratched through the word ALWAYS, newer and smaller, in a different hand: Trust the land. Check the sky. Ask someone who's lived here longer than you. — A."], hand="On the range board, in Aja's hand. A draft awaiting the family's own words.")
page('m_talk', MIS, "PAPA TALKING", [
  "A crayon drawing: a tall man with his arms out wide, mouth open, a big word bubble full of scribbles. Around him, people asleep sitting up. A goat asleep. The cat asleep. The sun going down. The moon coming up.",
  "Across the top in careful letters: PAPA TALKING ABOUT THE LAND."], hand="Amiya's drawing, pinned in the craft room. A draft awaiting the family's own words.")

VOI = "Voices"
VOICE_HAND = "One person's account of the family. Not the truth; theirs."
def voice(pid, title, text): page(pid, VOI, title, text, source='voice', hand=VOICE_HAND)
voice('v_delia', "Delia, the mail carrier", [
  "They paid for stamps in eggs. Every Tuesday the little girl ran down to the box and waved at my truck like I was a parade.",
  "The last year, they asked me to stop bringing the newspaper. Said they didn't need the news anymore. Some folks on my route said they were hiding from the world. I always figured they were hiding the world from that little girl for a while. Can't say I blame them."])
voice('v_sky', "A letter in crayon", [
  "DEAR AMIYA. My mom says your family is weird because you dont have a TV and your dad talks to the goats. I said the goats talk back. She said thats what I mean.",
  "I think you are not weird, I think you are just early. Can I come up again and see the cat that tells you things. Love, SKY. P.S. I colored the stove orange like you said."])
voice('v_county', "The county office", [
  "NOTICE (THIRD). Our records show unpermitted structures on this parcel, including a cob dwelling addition and a timber outbuilding with an earthen roof. Neighbors report the occupants are operating an unlicensed school or retreat, with paying visitors.",
  "No response has been received to prior notices. Please contact this office to schedule an inspection.",
  "Across the bottom, in pencil: \"We'd love to have you up. Bring boots. We'll show you the jar test.\""])
voice('v_hal', "Hal, from the next place over", [
  "Nice people. Strange people. Grew everything themselves and wouldn't take a check for eggs, only a trade. Ask him a simple question and you'd get a story about a tomato.",
  "When the lights went out, the whole valley went down to the shelter. They didn't. That's either faith or foolishness, and I've lived seventy years without learning the difference. I'll tell you this: their goats were the fattest in the county."])
voice('v_wren', "Wren, who stayed one summer", [
  "I came up here broken. I wanted someone to tell me what to do with my life. They didn't fix me. They handed me a shovel.",
  "People in town called it a cult. A cult of compost, maybe. Nobody made me stay; half the time I wanted to leave, and Aja would drive me to the bus if I asked. I never asked.",
  "Yoshua could talk for hours about the land speaking. Some nights by this fire I believed him. Some nights I thought he just loved the sound of his own voice. Probably both were true."])
voice('v_martin', "A letter, unsigned", [
  "I paid for a weekend of what the flyer called teachings and got a shovel and a riddle. Every question I asked got a question back.",
  "I wanted answers. They kept saying the answer was already in me. People like that are dangerous in a quiet way, because they make you feel like the answer was in you all along. What if it isn't? What if some of us actually need someone to just tell us?",
  "I hope you find what you came for. I didn't."])
voice('v_walt', "Walt, who farmed here before", [
  "We had this place before anybody had heard of them. Nineteen fifty-four to fifty-eight. The drought of fifty-six took the wheat, and the hail took what the drought left.",
  "My wife wanted to stay. Said the land wasn't done with us. I didn't listen. We sold out and moved to town, and I spent thirty years wondering.",
  "Whoever you are, I'll tell you the one thing I know: listen to the person who wants to stay."])
sk = load('skills.json')
sk = {k: v for k, v in sk.items() if v.get('tag') != TAG}
sk.update(P)
save('skills.json', sk)

# ------------------------------------------------------------------ events
def found(pid, room, where, cond=None):
    c = [{"seen": room}, {"flag": "barnAwake"}, {"not": {"skill": pid}}] + ([cond] if cond else [])
    return {"id": "pg_" + pid, "tag": TAG, "room": room, "if": {"all": c},
            "text": f"<span class=\"found\">✦</span> {where}", "do": [{"skill": pid}]}

HELD = {
  "Delia, the mail carrier": "They were hiding the world from a little girl for a while, and she didn't blame them.",
  "Sky, Amiya's friend": "They weren't weird, just early.",
  "The county office": "Unpermitted structures and an unlicensed school, three notices unanswered.",
  "Hal, the neighbor": "Faith or foolishness, and seventy years hadn't taught him the difference.",
  "Wren, who stayed one summer": "A cult of compost, maybe. Nobody made them stay.",
  "The unsigned letter": "Quietly dangerous: telling people the answer is in them.",
  "Walt, who farmed here before": "Listen to the person who wants to stay.",
}
def ask(who, prompt, opts, after=None):
    """What do you make of it? Three answers, none scored; kept for the year's end."""
    return {"choice": {"prompt": prompt, "options": [
        {"text": t, "echo": True, "then": [{"text": "", "do": [{"believe": {"who": who, "held": HELD[who], "stance": st, "you": t}}] + (after or [])}]} for st, t in opts]}}

E = [
  found('f_rooftop', 'garden', "Pinned inside the potting-shed door, a journal page, water-stained, about a garden on a Brooklyn roof."),
  found('f_denver', 'compost', "Tucked in a coffee can of seed packets by the bench, a folded journal page: \"A quarter acre.\""),
  found('f_aja', 'herbs', "Pressed between the pages of the herb book, like a flower, a journal page about Aja."),
  found('f_goats', 'dairy', "On a nail by the cooler, a journal page, curled from the damp: \"Goats in a snowstorm.\""),
  found('f_five', 'build', "Wrapped around a pencil stub in the jar of tools, a journal page: \"Five acres.\""),
  found('f_afraid', 'cellar', "In the lantern's light, a journal page tucked behind the oldest jar: \"I wasn't afraid.\""),
  found('f_question', 'underhill', "Low on the wall, under all the crayon, the last page of How It Began, in Yoshua's tall slanting hand."),
  found('m_hail', 'garden', "Rolled inside the hail cloth's hoops, a page in Yoshua's hand, a little sheepish.", {"flag": "hailDone"}),
  found('m_rule', 'range', "On the rules board, under one of the carved rules, a newer line scratched in a different hand."),
  found('m_talk', 'craft', "Pinned over the wool basket, a crayon drawing that makes you laugh out loud."),
]
LET = lambda who: "{Friend} walks up from the gate with something from the mailbox. "
E += [
  {"id": "vo_delia", "tag": TAG, "if": {"all": [{"flag": "barnAwake"}, {"friend": True}, {"elapsed": ["milkedAt", 1]}]},
   "text": LET('') + "A postcard, a picture of the Flatirons on the front, the stamp paid in eggs, by the look of the crayon egg drawn next to it. It's from the mail carrier, written long after her route stopped. <span class=\"found\">✦ A voice: Delia.</span>",
   "do": [{"skill": "v_delia"}, {"inc": "voices"}, ask("Delia, the mail carrier", "Hiding from the world, or hiding the world from a child. What do you make of it?", [
     ("trust", "They were protecting her. Anyone would."),
     ("doubt", "Cutting off the news is how people disappear from the world."),
     ("open", "Maybe both. Maybe it depends on the day.")])]},
  {"id": "vo_sky", "tag": TAG, "room": "barn", "if": {"all": [{"flag": "barnAwake"}, {"phase": "Early Summer"}]},
   "text": "Wedged in a crack of the barn wall, at a child's height, a folded sheet of paper covered in crayon. <span class=\"found\">✦ A voice: Sky.</span>",
   "do": [{"skill": "v_sky"}, {"inc": "voices"}, ask("Sky, Amiya's friend", "\"Not weird. Just early.\" What do you make of it?", [
     ("trust", "A child saw them more clearly than the grown-ups did."),
     ("doubt", "Kids will believe anything that comes with a cat."),
     ("open", "Weird and early might be the same thing.")])]},
  {"id": "vo_county", "tag": TAG, "if": {"all": [{"flag": "barnAwake"}, {"friend": True}, {"phase": "High Summer"}]},
   "text": LET('') + "A long envelope with a county seal, three notices folded inside. The last one has pencil on it. <span class=\"found\">✦ A voice: the county office.</span>",
   "do": [{"skill": "v_county"}, {"inc": "voices"}, ask("The county office", "Unpermitted, unlicensed, unanswered. What do you make of it?", [
     ("trust", "They built what worked and invited the inspector up for the jar test. That's honest."),
     ("doubt", "Rules exist for reasons. Ignoring three notices isn't nothing."),
     ("open", "The county saw paperwork. The family saw a home. Both are real.")])]},
  {"id": "vo_hal", "tag": TAG, "room": "hills", "if": {"all": [{"flag": "barnAwake"}, {"phase": "High Summer"}]},
   "text": "The wind drops. On the ridge above the spring, where nobody was a moment ago, an old man in a sweat-stained hat is leaning on a fence post that isn't there, looking down at the homestead. He doesn't seem surprised to see you. He talks as if you'd asked him something, and while he talks, the grass shows through him. <span class=\"found\">✦ A voice: Hal.</span>",
   "do": [{"set": "echo_hal"}, {"skill": "v_hal"}, {"inc": "voices"}, ask("Hal, the neighbor", "Faith or foolishness. What do you make of it?", [
     ("trust", "Faith. They'd prepared for exactly this."),
     ("doubt", "Foolishness. Staying up here with a child was a gamble."),
     ("open", "From the outside, faith and foolishness look the same.")], after=[{"unset": "echo_hal"}])]},
  {"id": "vo_wren", "tag": TAG, "room": "fire", "if": {"all": [{"flag": "barnAwake"}, {"phase": "Late Summer"}]},
   "text": "Dusk at the fire circle. Across the ring, on the log bench, someone young is sitting with their knees pulled up, poking the coals with a stick. The coals don't move. They look up at you the way you look at someone you used to be. <span class=\"found\">✦ A voice: Wren.</span>",
   "do": [{"set": "echo_wren"}, {"skill": "v_wren"}, {"inc": "voices"}, ask("Wren, who stayed one summer", "\"A cult of compost, maybe.\" What do you make of it?", [
     ("trust", "Nobody kept Wren there. That's not a cult; that's a home."),
     ("doubt", "Someone who talks for hours about the land speaking can pull people in."),
     ("open", "It was both, the way most families are.")], after=[{"unset": "echo_wren"}])]},
  {"id": "vo_martin", "tag": TAG, "if": {"all": [{"flag": "barnAwake"}, {"friend": True}, {"phase": "Late Summer"}]},
   "text": LET('') + "A plain envelope, no return address, the letter inside written hard enough to dent the paper. <span class=\"found\">✦ A voice: a letter, unsigned.</span>",
   "do": [{"skill": "v_martin"}, {"inc": "voices"}, ask("The unsigned letter", "\"What if the answer isn't in you?\" What do you make of it?", [
     ("trust", "They were honest that they didn't have his answers. That's rare."),
     ("doubt", "He has a point. \"The answer is in you\" can be a way to dodge responsibility."),
     ("open", "Some people need a shovel. Some need a map. Both are fair.")])]},
  {"id": "vo_walt", "tag": TAG, "room": "kitchen", "if": {"all": [{"flag": "barnAwake"}, {"phase": "Early Fall"}]},
   "text": "Late at night the stove ticks down, and there's a man at the long table who wasn't there when you came in: overalls, big hands folded, a cup of coffee he isn't drinking. The kitchen around him is a different kitchen, linoleum and a calendar from 1955, and then it isn't. <span class=\"found\">✦ A voice: Walt.</span>",
   "do": [{"set": "echo_walt"}, {"skill": "v_walt"}, {"inc": "voices"}, ask("Walt, who farmed here before", "\"Listen to the person who wants to stay.\" What do you make of it?", [
     ("trust", "The family stayed when it was hard. Maybe that's the whole thing."),
     ("doubt", "Staying isn't always wise. Walt might have saved his family by leaving."),
     ("open", "Everyone who's lived here has had to answer that for themselves.")], after=[{"unset": "echo_walt"}])]},
]
cfg = load('config.json')
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
q = {"title": "Who Were They?", "text": "Everyone who knew them believed something different.", "tag": TAG,
     "show": {"flag": "barnAwake"}, "done": {"all": [{"count": ["voices", ">=", 7]}, {"skill": list(k for k in P if k.startswith('f_'))}]},
     "doneText": "You've heard all of them, and read how it began. What's true is up to you now.",
     "steps": [{"t": "Read how it began (journal pages)", "done": {"skill": [k for k in P if k.startswith('f_')]}},
               {"t": "Hear what others believed of them", "done": {"count": ["voices", ">=", 7]}}]}
cfg['quests'] = [x for x in cfg['quests'] if x.get('tag') != TAG]
i = next(n for n, x in enumerate(cfg['quests']) if x['title'] == 'The Family on the Hill') + 1
cfg['quests'].insert(i, q)
save('config.json', cfg)

# ------------------------------------------------------------------ the faint figures
ECHO = {'hills': ('echo_hal', 1180, 610, 0.78, {"coat": "#7a6a50", "hat": "brim", "beard": True, "hair": "#c8c0b0"}),
        'fire': ('echo_wren', 1300, 720, 0.82, {"coat": "#6a7a6a", "hairStyle": "long", "hair": "#6a4a2a"}),
        'kitchen': ('echo_walt', 1060, 770, 0.9, {"coat": "#4a5a7a", "hat": "cap", "hair": "#8a8070"})}
for rid, (flag, x, y, s, look) in ECHO.items():
    p = os.path.join(C, 'rooms', f'{rid}.json'); r = json.load(open(p))
    r['art'] = [a for a in r['art'] if a.get('tag') != TAG] + [{"tag": TAG, "if": {"flag": flag}, "group": [
        {"brush": "glow", "x": x, "y": y - 140 * s, "r": 220 * s, "color": "#eef4ff", "o": 0.5, "id": "echo" + rid},
        {"group": [dict({"brush": "person", "x": x, "y": y, "s": s, "seed": 3}, **look)], "opacity": 0.5}]}]
    json.dump(r, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
print('voices:', len([k for k in P if k.startswith('v_')]), 'founding:', len([k for k in P if k.startswith('f_')]), 'mistakes:', len([k for k in P if k.startswith('m_')]))
