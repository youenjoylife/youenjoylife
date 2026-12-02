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
print('\n'.join(sorted(set(errs))) or 'NO ERRORS')
