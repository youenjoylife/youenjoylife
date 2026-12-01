"""The spine of the mystery: they were onto something, and they went somewhere.

The family seems strange at first. Slowly the evidence gathers that they weren't
just odd: they were learning something, and at the end of their year they went
through. The player assembles the same key from five lessons learned the slow way.

Beats, in the order a player meets them:
  1. The gate note is dated April 3rd of a year that hasn't come yet.
  2. Amiya's drawing asks: where do the colors go when we leave? (unfold.py)
  3. Amiya's map: a crayon door in the compost before the pile ever goes hot (ui.js omens).
  4. After the figure in the north field: bare footprints that stop in the middle of it.
  5. Delia's last Tuesday: three of them walking uphill into a light like noon at dusk.
  6. The radio's words arrive with the Acts ("we are not leaving... we are arriving").
  7. A crayon doorway of light on the hill appears on the map after the night vigil.
  8. Under the hill, the walls show your own year, drawn the spring before you came.
  9. The calendar's last page: they built a school so they could learn to leave.
 10. The circle: step through, or stay and tend for whoever comes next.
The key: five hollows over the door under the hill, filled one per lesson. The Way
quest now gives riddles, not instructions.

Story, not claims. Family pages stay drafts awaiting the family's own words.
Safe to re-run. Run after voices.py and yeartwo.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def room(rid): return load(f'rooms/{rid}.json')
def put(r): save(f"rooms/{r['id']}.json", r)
TAG = 'spine'

def prepend(h, verb, rule):
    a = h['actions'].get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    a = [x for x in a if not (isinstance(x, dict) and x.get('tag') == TAG)]
    h['actions'][verb] = [dict(rule, tag=TAG)] + a

# 1. the date that hasn't come yet
g = room('gate')
note = next(h for h in g['hotspots'] if h['id'] == 'note')
base = note['actions']['look'] if isinstance(note['actions']['look'], str) else None
prepend(note, 'look', {"text": "A note nailed to the post, the paper soft from weather. You read it: \"If you're reading this, the lights went out for you too. The land will feed you if you feed it first. Start with the compost. The key is where the rain would go, if it ever rained enough.\" It's dated at the bottom, in the same tall hand: <b>April 3rd</b>. Next April. A day that hasn't happened yet."})
put(g)

# 4. footprints that stop
l = room('land')
l['hotspots'] = [h for h in l['hotspots'] if h.get('tag') != TAG]
l['hotspots'].append({"tag": TAG, "id": "prints", "name": "Footprints in the Dew", "rect": [1230, 600, 170, 90], "if": {"act": 2},
  "art": [{"raw": "".join(f'<ellipse cx="{1250 + i * 26}" cy="{680 - i * 12}" rx="5" ry="9" fill="#e8f0f0" opacity=".7" transform="rotate(-30 {1250 + i * 26} {680 - i * 12})"/>' for i in range(6))}],
  "actions": {"look": {"text": "Bare footprints in the dew, long and narrow, walking out across the north field where the figure stood. In the middle of the field they stop. Not at a fence, not at a tree, not at the ditch. They just stop, as if whoever made them stepped up onto something that wasn't there.", "do": [{"set": "sawPrints"}, {"evo": 2}]},
    "stay": {"text": "You stand where the prints stop. Nothing happens. The air is a little warmer here than it should be, and it smells faintly like bread.", "do": [{"evo": 1}]}}})
put(l)

# 5. Delia's last Tuesday: a voice that saw something
sk = load('skills.json')
sk = {k: v for k, v in sk.items() if v.get('tag') != TAG}
sk['v_delia2'] = {"tag": TAG, "part": "Voices", "source": "voice", "title": "Delia's last Tuesday", "hand": "One person's account of the family. Not the truth; theirs.", "text": [
  "I never told anybody this. The last Tuesday I drove the route, it was getting dark, but up the hill above their place it was bright as noon. Not fire. Not headlights. Just noon, in one place, at dusk.",
  "Three of them were walking up into it, the little one in the middle holding both their hands, and that gray cat trotting along behind like it had somewhere to be. The cat came back down. They didn't.",
  "My truck radio had been dead since the outage. It said one word, clear as church: <i>everywhere</i>. Then it was dusk again and I drove home and I didn't tell my husband. Make of it what you want. I've been making something of it for a year."]}
# 9. the calendar's last page, rewritten toward the door (a draft, like every family page)
sk['page_last']['text'] = [
  "\"This was never a hideout. It's a school. We built it so we could learn to leave.",
  "The lessons are on the wall, and in the soil, the goats, the weather and each other. When you have learned the year, you'll understand that the lessons are the door. We're not gone. We're through.",
  "Leave it unlocked for whoever comes next.\""]
sk['page_last']['hand'] = "The last page, in the cedar drawer. A draft awaiting the family's own words."
save('skills.json', sk)

cfg = load('config.json')
HELD = "She saw three of them walk up into a light at dusk, and her dead radio said one word."
def ask(who, prompt, opts):
    return {"choice": {"prompt": prompt, "options": [{"text": t, "then": [{"text": "", "do": [{"believe": {"who": who, "held": HELD, "stance": st, "you": t}}]}]} for st, t in opts]}}
E = [
  {"id": "vo_delia2", "tag": TAG, "if": {"all": [{"flag": "barnAwake"}, {"friend": True}, {"act": 2}, {"phase": "High Summer"}]},
   "text": "{Friend} comes up from the gate slowly, reading as they walk, and hands you a second letter from Delia without a word. It's longer than the first. <span class=\"found\">✦ A voice: Delia, again.</span>",
   "do": [{"skill": "v_delia2"}, {"inc": "voices"}, ask("Delia, about the light", "\"They didn't come back down.\" What do you make of it?", [
     ("trust", "They found a way through. She saw it."),
     ("doubt", "Tired eyes at dusk, and a dead radio. Grief tells stories."),
     ("open", "She saw something. What it was is the whole question.")])]},
  # late summer: the household counts what's put by
  {"id": "storesWarn", "tag": TAG, "if": {"all": [{"flag": "barnAwake"}, {"friend": True}, {"phase": "Late Summer"}]}, "do": [{"storesCheck": True}]},
  {"id": "storesWarn2", "tag": TAG, "if": {"all": [{"flag": "barnAwake"}, {"friend": True}, {"phase": "Early Fall"}]}, "do": [{"storesCheck": True}]},
  # year two: someone saw last year's pair walk into the light
  {"id": "y2_hal", "tag": TAG, "room": "hills", "if": {"all": [{"flag": "yearTwo"}, {"pastEnding": "through"}, {"phase": "High Summer"}]},
   "text": "The wind drops, and old Hal is on the ridge again, leaning on a post that isn't there. \"Last fall,\" he says, without turning around, \"I saw two of 'em walk up into that light. Same as the family. You'd think I'd stop being surprised.\" He looks at you then, for a long time. \"Huh,\" he says. And he's gone.",
   "do": [{"evo": 2}]},
]
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
# the key: the Way quest speaks in riddles until each lesson is learned
way = next(q for q in cfg['quests'] if q['title'] == 'The Way')
way['text'] = "Five hollows over a door. Five lessons, learned the slow way."
way['steps'] = [
  {"t": "✋ Ask. Don't take.", "done": {"flag": "goatAsked"}},
  {"t": "◯ What leaves the barn must come back to it.", "done": {"flag": "loopClosed"}, "show": {"act": 2}},
  {"t": "👁 Sit with something all night, and don't fix it.", "done": {"flag": "nightVigil"}, "show": {"act": 3}},
  {"t": "🖐 Some doors open only for empty hands.", "done": {"flag": "deepOpen"}, "show": {"act": 4}},
  {"t": "⊙ Notice who is noticing.", "done": {"flag": "noticedFine"}, "show": {"act": 4}},
  {"t": "Be.", "done": {"flag": "ascended"}, "show": {"act": 5}}]
fam = next(q for q in cfg['quests'] if q['title'] == 'The Family on the Hill')
fam['doneText'] = "They built a school so they could learn to leave. The lessons were the door. Whether they went through, or only believed they did, is yours to decide."
save('config.json', cfg)

# 8. under the hill: your own year, drawn before you came; the five hollows over the door
u = room('underhill')
walls = next(h for h in u['hotspots'] if h['id'] == 'walls')
prepend(walls, 'look', {"text": "Drawings of goats, the pile with a door in it, the fire circle, the tall man in the long coat. Scrawled between them, lines in his hand. And then, lower down, newer crayon in the same child's hand: {wallYou}. In the corner she's written the date she drew them. The spring before you came.", "do": [{"skill": "page_noone"}, {"set": "sawYourself"}, {"evo": 3}]})
lintel = next(h for h in u['hotspots'] if h['id'] == 'lintel')
prepend(lintel, 'look', {"text": "Over the low door, five hollows pressed into the clay, each the size of a thumb, each with a crayon mark beside it: a hand, a circle, an eye, an open palm, a dot inside a ring. The ones you've learned are warm to the touch. Underneath, scratched with a nail, his hand again.", "do": [{"skill": "page_wave"}, {"set": "sawHollows"}]})
put(u)
print('spine: beats placed, Delia again, stores warnings, the five hollows')
