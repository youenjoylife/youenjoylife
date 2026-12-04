import json, glob, os
import os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','content')+'/'
items=json.load(open(D+'items.json'))['items']; deaths=json.load(open(D+'deaths.json')); skills=json.load(open(D+'skills.json')); cfg=json.load(open(D+'config.json'))
idx=json.load(open(D+'index.json'))['rooms']; rooms={}
for f in idx: r=json.load(open(D+'rooms/'+f)); rooms[r['id']]=r
errs=[]
def chk_item(i,ctx):
    if isinstance(i,(dict,list)): return walk(i,ctx)
    if i not in items and i!='*': errs.append(f'item {i} @ {ctx}')
def walk(o,ctx):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in ('give','take','has','hasAny','notHas'):
                for x in (v if isinstance(v,list) else [v]): chk_item(x,ctx)
            elif k in ('swap','swapIf'): [chk_item(x,ctx) for x in v]
            elif k=='with': chk_item(v,ctx)
            elif k=='skill' and isinstance(v,(str,list)):
                for x in (v if isinstance(v,list) else [v]):
                    if x not in skills: errs.append(f'skill {x} @ {ctx}')
            elif k=='die' and v not in deaths: errs.append(f'death {v} @ {ctx}')
            elif k=='go' and v not in rooms: errs.append(f'go {v} @ {ctx}')
            elif k in ('phase','before','phaseIs'):
                for x in (v if isinstance(v,list) else [v]):
                    if x not in cfg['phases']: errs.append(f'phase {x} @ {ctx}')
            walk(v,ctx)
    elif isinstance(o,list):
        for x in o: walk(x,ctx)
for rid,r in rooms.items():
    walk(r,rid)
    for e in r.get('exits',[]):
        if e['to'] not in rooms: errs.append(f'exit {e["to"]} from {rid}')
    ids=[h['id'] for h in r['hotspots']]
    if len(ids)!=len(set(ids)): errs.append(f'dup hotspot ids in {rid}')
walk(cfg,'config'); walk(json.load(open(D+'items.json')),'items')
for d in deaths.values():
    if d.get('skill') and d['skill'] not in skills: errs.append('death skill '+d['skill'])
# skills never taught
taught=set(json.dumps([rooms,cfg,json.load(open(D+'items.json')),deaths]).split('"skill": ')[1:] and [])
print('rooms',len(rooms),'items',len(items),'skills',len(skills),'deaths',len(deaths))
# puzzles: every id referenced exists; every flag a puzzle waits for is set somewhere
pz_ids={p['id'] for p in cfg.get('puzzles',[])}
blob=json.dumps([rooms,cfg,json.load(open(D+'items.json'))])
import re as _re
for k in ('pz','pzDone','focus'):
    for m in _re.findall(r'"%s": "([^"]+)"'%k, blob):
        if m not in pz_ids: errs.append(f'puzzle {m} referenced by {k}')
setf=set(_re.findall(r'"set": "([^"]+)"', blob))
for lst in _re.findall(r'"set": \[([^\]]*)\]', blob): setf.update(_re.findall(r'"([^"]+)"', lst))
def flags_in(c):
    out=[]
    if isinstance(c,dict):
        for k,v in c.items():
            if k=='flag': out+= v if isinstance(v,list) else [v]
            else: out+=flags_in(v)
    elif isinstance(c,list):
        for x in c: out+=flags_in(x)
    return out
for p in cfg.get('puzzles',[]):
    for f in flags_in(p.get('done'))+flags_in(p.get('opens'))+flags_in(p.get('steps')):
        if f not in setf: errs.append(f'puzzle {p["id"]} waits on flag {f}, never set')
    for k in ('id','title','opens','done','order'):
        if k not in p: errs.append(f'puzzle {p.get("id")} missing {k}')
print('puzzles', len(pz_ids))
# The Grip: verbs, glyphs, hiddenTo; and (best effort) required steps that only a fading verb can do
GRIP_VERBS={'take','use','open','make','close','clock','look'}; GLYPHS={'hand','circle','eye','palm','ring','fist','bare'}
verb_ids={v['id'] for v in cfg['verbs']}
for g in cfg.get('grip',[]):
    if g.get('verb') not in GRIP_VERBS: errs.append(f'grip verb {g.get("verb")}')
for g in cfg.get('verbsGrow',[]):
    if g.get('verb') not in verb_ids: errs.append(f'verbsGrow verb {g.get("verb")} not in verbs')
pids=[p['id'] for p in cfg.get('patterns',[])]
if len(pids)!=len(set(pids)): errs.append('dup pattern ids')
for p in cfg.get('patterns',[]):
    if p.get('glyph') not in GLYPHS: errs.append(f'pattern {p.get("id")} glyph {p.get("glyph")}')
for rid,r in rooms.items():
    for h in r['hotspots']:
        if h.get('hiddenTo') and h['hiddenTo'] not in GRIP_VERBS: errs.append(f'hiddenTo {h["hiddenTo"]} @ {rid}:{h["id"]}')
def acts_of(c):
    out=[]
    if isinstance(c,dict):
        for k,v in c.items():
            if k=='act' and isinstance(v,int): out.append(v)
            else: out+=acts_of(v)
    elif isinstance(c,list):
        for x in c: out+=acts_of(x)
    return out
wanted=set()
for p in cfg.get('puzzles',[]): wanted.update(flags_in(p.get('done'))+flags_in(p.get('steps')))
for q in cfg.get('quests',[]):
    if q.get('tag')=='thread': wanted.update(flags_in(q.get('steps')))
risks=[]
for g in cfg.get('grip',[]):
    v=g['verb']
    if g.get('heir') and any(x['id']==g['heir'] for x in cfg.get('verbs',[])): continue  # its heir carries its rules (js/grip.js carriedBy)
    if v in ('clock','look') or (acts_of(g.get('loosen')) and max(acts_of(g.get('loosen')))>=5 and 'any' not in json.dumps(g.get('loosen'))[:8]): continue
    own=set(flags_in(g.get('loosen')))
    need=set()
    for rid,r in rooms.items():
        for h in r['hotspots']:
            for ru in (h.get('actions',{}).get(v) or []) if isinstance(h.get('actions',{}).get(v),list) else []:
                s=json.dumps(ru.get('do',[]) if isinstance(ru,dict) else [])
                for f in _re.findall(r'"set": "([^"]+)"', s)+sum([_re.findall(r'"([^"]+)"', l) for l in _re.findall(r'"set": \[([^\]]*)\]', s)],[]):
                    if f in wanted and f not in own: need.add(f'{f} ({rid}:{h["id"]})')
    if need: risks.append(f'GRIP RISK {v}: loosens on {json.dumps(g.get("loosen"))}; steps still needing {v}: '+', '.join(sorted(need)[:8])+(' ...' if len(need)>8 else ''))
if risks: print('\n'.join(risks))
print('\n'.join(sorted(set(errs))) or 'NO ERRORS')
