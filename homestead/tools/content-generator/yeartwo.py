"""Year two: you become them.

When a year ends, what you did and believed is written down (engine `archiveYear`).
Start a new year and a stranger walks up Gate Road. It's you, or someone very like you.
The homestead is pencil again, and the notes waiting on the hill are in handwriting
that's almost familiar: last year's choices, in the first person. Delia writes about
"the ones last year". At the end, your beliefs sit beside last year's.

Placeholders filled from last year: {lastFriend}, {lastDeed}.
Safe to re-run.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'yeartwo'

cfg = load('config.json')
cfg['introYearTwo'] = [
  "A year has gone around. The town below is still empty, and the cairns are still there beside Gate Road. Someone has added new ones since last spring, balanced with the same care.",
  "You follow them all day. You don't remember stacking any stones. You're almost sure you didn't.",
  "Evening. The cairns end at a gate. Past it, the homestead is drawn in pencil again, every line of it, as if no one had ever colored it in.",
  "It's late spring. Tomorrow is the first day of your season. Whoever was here before you left things for whoever came next.",
]
def ask(who, held, prompt, opts):
    return {"choice": {"prompt": prompt, "options": [
        {"text": t, "then": [{"text": "", "do": [{"believe": {"who": who, "held": held, "stance": st, "you": t}}]}]} for st, t in opts]}}
E = [
  {"id": "y2_dawn", "tag": TAG, "if": {"all": [{"flag": "yearTwo"}, {"flag": "dawnDone"}, {"notFlag": "y2Journal"}]},
   "text": "<span class=\"found\">✦</span> Beside Amiya's drawing on the table there's a newer notebook, its cover soft from handling. The handwriting inside is almost familiar. It's about last year, and the hail, and the goats, and someone called {lastFriend}. <span class=\"dim\">(Notebook: A journal from last year)</span>",
   "do": [{"set": "y2Journal"}]},
  {"id": "y2_delia", "tag": TAG, "if": {"all": [{"flag": "yearTwo"}, {"flag": "barnAwake"}, {"friend": True}, {"phase": "Early Summer"}]},
   "text": "{Friend} brings up another postcard from the mailbox, the Flatirons on the front again. It's from Delia. <i>\"Dear whoever's up there now. Last year there were two of them on the hill, one called {lastFriend}. I heard {lastDeed}. Some folks in town say it was the family come back. I don't believe that. Mostly. Write if you need eggs.\"</i> <span class=\"found\">✦ A voice: Delia, about last year.</span>",
   "do": [{"inc": "voices"}, ask("Delia, about last year", "It might have been the family come back. She doesn't believe that. Mostly.", "\"Last year there were two of them.\" Who were they?", [
     ("trust", "It was me. I remember now."),
     ("open", "Someone like me. Maybe there's always someone like me."),
     ("doubt", "I've never been here before. I'm almost sure.")])]},
]
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids] + E
save('config.json', cfg)

def room(rid): return load(f'rooms/{rid}.json')
def put(r): save(f"rooms/{r['id']}.json", r)
def prepend(h, verb, rule):
    a = h['actions'].get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    a = [x for x in a if not (isinstance(x, dict) and x.get('tag') == TAG)]
    h['actions'][verb] = [dict(rule, tag=TAG)] + a

k = room('kitchen')
m = next(h for h in k['hotspots'] if h['id'] == 'matches')
note = "A tin matchbox. Empty. A note inside, in handwriting you almost recognize: \"Last match. Learn the plough. You'll be all right, the way we were. — {lastFriend} and me.\""
prepend(m, 'look', {"if": {"flag": "yearTwo"}, "text": note, "do": [{"set": "readMatches"}]})
prepend(m, 'open', {"if": {"flag": "yearTwo"}, "text": note, "do": [{"set": "readMatches"}]})
cat = next(h for h in k['hotspots'] if h['id'] == 'cat')
prepend(cat, 'look', {"if": {"all": [{"flag": "yearTwo"}, {"notFlag": "y2Cat"}]}, "text": "Moth opens one eye, looks at you for a long moment, and closes it again, the way you'd look at someone who's been gone a while.", "do": [{"set": "y2Cat"}]})
put(k)

g = room('gate')
g['hint'] = [h for h in g.get('hint', []) if not (isinstance(h, dict) and h.get('tag') == TAG)]
g['hint'] = [{"text": "Someone has added new stones to the cairns since last year. You don't remember doing it.", "if": {"all": [{"flag": "yearTwo"}, {"notFlag": "unlocked"}]}, "urgent": 1, "tag": TAG}] + g['hint']
put(g)
print('yeartwo: intro, events', len(E), 'kitchen notes, gate hint')
