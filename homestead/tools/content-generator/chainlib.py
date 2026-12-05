"""Helpers for puzzle chains (chains_*.py).

A chain script opens the content with `K = Kit('mytag')`, which strips everything that
tag wrote last time (so every script is safe to re-run), adds its puzzles, hotspots, art,
rules, items and events, then calls `K.save()`.

A puzzle (config.puzzles) is one focused problem:
  {"id", "order", "title", "line", "opens", "done", "fades"?, "fadeText"?, "doneText"?,
   "nudge": [riddle, plainer], "hints": {room: text}, "steps": [{"t", "show"?, "done"}]?}
Only `config.puzzleCap` are open at once; they open in `order` as their `opens` comes true.
Conditions for content: {"pz": id} while it's open, {"pzDone": id}, {"focus": id}.
Effect: {"focus": id} turns your mind to it (put it on the first step you take).
"""
import json, os
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')
def _load(p): return json.load(open(os.path.join(C, p)))
def _save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
def _rfile(rid): return f"rooms/{'compost-yard' if rid == 'compost' else rid}.json"


class Kit:
    def __init__(self, tag):
        self.tag = tag
        self.cfg = _load('config.json')
        self.items = _load('items.json')
        self.rooms = {}
        ix = _load('index.json')
        for f in ix['rooms'] + ix.get('parked', []):  # parked rooms: kept on disk and written to, not built
            r = _load('rooms/' + f); self.rooms[r['id']] = r
        self._clean()

    # ---- strip what this tag wrote last time ----
    def _strip_rules(self, v):
        if isinstance(v, list): return [x for x in v if not (isinstance(x, dict) and x.get('tag') == self.tag)]
        return v
    def _clean(self):
        t = self.tag
        for r in self.rooms.values():
            r['hotspots'] = [h for h in r['hotspots'] if h.get('tag') != t]
            r['art'] = [a for a in r.get('art', []) if a.get('tag') != t]
            if 'hint' in r: r['hint'] = [h for h in r['hint'] if not (isinstance(h, dict) and h.get('tag') == t)]
            for h in r['hotspots']:
                for verb in list(h.get('actions', {})):
                    v = h['actions'][verb]
                    if isinstance(v, list): h['actions'][verb] = self._strip_rules(v)
                for k in [k for k in h if k == '_verbs_' + t]:
                    for verb in h[k]:
                        if not h['actions'].get(verb): h['actions'].pop(verb, None)
                    del h[k]
        self.cfg['puzzles'] = [p for p in self.cfg.get('puzzles', []) if p.get('tag') != t]
        self.cfg['events'] = [e for e in self.cfg['events'] if e.get('tag') != t]
        for k in [k for k, v in self.items['items'].items() if v.get('tag') == t]: del self.items['items'][k]
        self.items['combos'] = [c for c in self.items.get('combos', []) if c.get('tag') != t]
        self.items['recipes'] = [c for c in self.items.get('recipes', []) if c.get('tag') != t]
        for it in self.items['items'].values():
            for verb, v in list((it.get('actions') or {}).items()):
                if isinstance(v, list): it['actions'][verb] = self._strip_rules(v)
            on = it.get('on') or {}
            for hid, v in list(on.items()):
                if isinstance(v, list): on[hid] = self._strip_rules(v)
                if on[hid] == []: del on[hid]

    # ---- adding ----
    def room(self, rid): return self.rooms[rid]
    def hs(self, rid, hid): return next(h for h in self.rooms[rid]['hotspots'] if h['id'] == hid)
    def puzzle(self, **p):
        p['tag'] = self.tag
        self.cfg['puzzles'] = [x for x in self.cfg['puzzles'] if x['id'] != p['id']] + [p]
        return p
    def hotspot(self, rid, h):
        h = dict(h, tag=self.tag)
        r = self.rooms[rid]
        assert not any(x['id'] == h['id'] for x in r['hotspots']), f"hotspot {h['id']} already in {rid}"
        r['hotspots'].append(h)
        return h
    def art(self, rid, *shapes):
        for a in shapes: self.rooms[rid]['art'].append(dict(a, tag=self.tag))
    def hint(self, rid, text, cond=None, urgent=False):
        h = {"tag": self.tag, "text": text}
        if cond: h['if'] = cond
        if urgent: h['urgent'] = 1
        self.rooms[rid].setdefault('hint', []).insert(0, h)
    def rules(self, rid, hid, verb, *rules, last=False):
        """Put tagged rules on an existing hotspot's verb, ahead of what's there (or after, last=True)."""
        h = self.hs(rid, hid)
        acts = h.setdefault('actions', {})
        cur = acts.get(verb, [])
        if isinstance(cur, str): cur = [{"text": cur}]
        elif isinstance(cur, dict): cur = [cur]
        if verb not in acts: h.setdefault('_verbs_' + self.tag, []).append(verb)
        new = [dict(r, tag=self.tag) for r in rules]
        acts[verb] = cur + new if last else new + cur
    def item(self, iid, d):
        assert iid not in self.items['items'], f"item {iid} exists"
        self.items['items'][iid] = dict(d, tag=self.tag)
    def item_rules(self, iid, verb, *rules):
        it = self.items['items'][iid]; a = it.setdefault('actions', {})
        cur = a.get(verb, [])
        if isinstance(cur, str): cur = [{"text": cur}]
        elif isinstance(cur, dict): cur = [cur]
        a[verb] = [dict(r, tag=self.tag) for r in rules] + cur
    def combo(self, a, b, text, do, cond=None):
        c = {"tag": self.tag, "items": [a, b], "text": text, "do": do}
        if cond: c['if'] = cond
        self.items['combos'].insert(0, c)
    def event(self, ev):
        ev = dict(ev, tag=self.tag)
        self.cfg['events'] = [e for e in self.cfg['events'] if e['id'] != ev['id']] + [ev]
    def save(self):
        for r in self.rooms.values(): _save(_rfile(r['id']), r)
        _save('config.json', self.cfg); _save('items.json', self.items)


# small DSL helpers
def R(text=None, *do, i=None, w=None):
    r = {}
    if w: r['with'] = w
    if i: r['if'] = i
    if text is not None: r['text'] = text
    if do: r['do'] = list(do)
    return r
F = lambda *f: {"flag": list(f) if len(f) > 1 else f[0]}
NF = lambda *f: {"notFlag": list(f) if len(f) > 1 else f[0]}
ALL = lambda *c: {"all": list(c)}
ANY = lambda *c: {"any": list(c)}
PZ = lambda p: {"pz": p}
sset = lambda *x: {"set": list(x) if len(x) > 1 else x[0]}
unset = lambda *x: {"unset": list(x) if len(x) > 1 else x[0]}
give = lambda x: {"give": x}
take = lambda x: {"take": x}
swap = lambda a, b: {"swap": [a, b]}
skill = lambda x: {"skill": x}
evo = lambda n: {"evo": n}
clock = lambda n: {"clock": n}
meter = lambda **k: {"meter": k}
mark = lambda m: {"mark": m}
focus = lambda p: {"focus": p}
ripple = lambda text, thread: {"ripple": {"text": text, "thread": thread}}
