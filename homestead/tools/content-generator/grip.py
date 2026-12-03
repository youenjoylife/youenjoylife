"""The Grip: default content for the engine's verb-fading system (js/grip.js, README "The Grip").
Doing verbs loosen as the land teaches you that you don't need them; being verbs grow in the gaps;
the Patterns page stamps each way the land keeps answering. These are safe defaults keyed to the five
hollows over the low door; the story pass refines them. Runs at the very end of the chain. Idempotent.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'grip'
cfg = load('config.json')

# Each doing verb and what loosens it. Ghost first (an outline, still works), gone after the next solve.
# Kept late by default so nothing a required step needs can leave before it's done.
cfg['grip'] = [
  {"verb": "take", "loosen": {"all": [{"flag": "goatAsked"}, {"act": 5}]},
   "ghostText": "You notice you haven't taken anything in a while. Things come to you instead.",
   "goneText": "Take is gone from your hands. Nobody misses it."},
  {"verb": "use", "loosen": {"all": [{"any": [{"flag": "loopClosed"}, {"flag": "winterFireLaid"}]}, {"act": 5}]},
   "ghostText": "The loop runs by itself now. You reach for Use less.",
   "goneText": "Use is gone. The things go on using each other."},
  {"verb": "make", "loosen": {"all": [{"flag": "winterFireLaid"}, {"act": 5}]},
   "ghostText": "The pile makes itself. The bread rises without you. Make loosens.",
   "goneText": "Make is gone. Things go on becoming."},
  {"verb": "close", "loosen": {"all": [{"flag": "unlocked"}, {"act": 5}]},
   "ghostText": "You stop closing things behind you. Nothing is chasing you.",
   "goneText": "Close is gone. The gate can stand open."},
  {"verb": "open", "loosen": {"all": [{"act": 5}, {"any": [{"flag": "deepOpen"}, {"room": "circle"}]}]},
   "ghostText": "The low door opened for nothing in your hands. Open loosens.",
   "goneText": "Open is gone. Everything already is."},
  {"verb": "clock", "loosen": {"any": [{"flag": "nightVigil"}, {"act": 5}]},
   "ghostText": "You sat with it all night and didn't fix it. You stop counting the days.",
   "goneText": "The days stop needing to be counted."},
  {"verb": "look", "loosen": {"any": [{"flag": "noticedFine"}, {"act": 5}]},
   "ghostText": "You stop looking at things and start seeing them.",
   "goneText": "Even See goes quiet. There is only this."},
]

# Being verbs: when each grows into your hands (overrides the verb's own act/if).
cfg['verbsGrow'] = [
  {"verb": "listen", "when": {"act": 3}},
  {"verb": "stay", "when": {"act": 3}},
  {"verb": "ask", "when": {"any": [{"act": 3}, {"flag": "goatAsked"}]}},
  {"verb": "soften", "when": {"act": 4}},
  {"verb": "release", "when": {"act": 4}},
  {"verb": "be", "when": {"all": [{"act": 5}, {"room": "circle"}]}},
]
NEW_VERBS = [
  {"id": "ask", "label": "Ask", "tag": TAG, "learn": "Ask, instead of taking. People, animals, things. They answer in their own way."},
  {"id": "be", "label": "Be", "tag": TAG, "learn": "Nothing to do. Nobody doing it."},
]
cfg['verbs'] = [v for v in cfg['verbs'] if v.get('tag') != TAG and v['id'] not in {n['id'] for n in NEW_VERBS}]
# Ask sits with the being verbs, before Soften; Be goes last
i = next((k for k, v in enumerate(cfg['verbs']) if v['id'] == 'soften'), len(cfg['verbs']))
cfg['verbs'][i:i] = [NEW_VERBS[0]]
cfg['verbs'].append(NEW_VERBS[1])

# Patterns: each way the land keeps answering, stamped once with its glyph
cfg['patterns'] = [
  {"id": "p_ask", "glyph": "hand", "title": "Ask. Don't take.", "when": {"flag": "goatAsked"}},
  {"id": "p_loop", "glyph": "circle", "title": "What leaves comes back.", "when": {"flag": "loopClosed"}},
  {"id": "p_vigil", "glyph": "eye", "title": "Sit with it. Don't fix it.", "when": {"flag": "nightVigil"}},
  {"id": "p_empty", "glyph": "palm", "title": "Some doors open only for empty hands.", "when": {"flag": "deepOpen"}},
  {"id": "p_notice", "glyph": "ring", "title": "Notice who is noticing.", "when": {"flag": "noticedFine"}},
  {"id": "p_trout", "glyph": "hand", "title": "Let it go, and it comes back.", "when": {"pzDone": "trout"}},
  {"id": "p_heron", "glyph": "eye", "title": "Stillness catches what chasing can't.", "when": {"pzDone": "heron"}},
  {"id": "p_starter", "glyph": "eye", "title": "It rose while nobody was watching.", "when": {"pzDone": "starter"}},
  {"id": "p_pile", "glyph": "circle", "title": "The pile feeds the garden feeds the pile.", "when": {"pzDone": "drypile"}},
]
save('config.json', cfg)
print('grip:', len(cfg['grip']), 'verbs,', len(cfg['patterns']), 'patterns')
