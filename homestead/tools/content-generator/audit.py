import json, re, collections
import os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','content')+'/'
cfg=json.load(open(D+'config.json')); items=json.load(open(D+'items.json')); skills=json.load(open(D+'skills.json')); deaths=json.load(open(D+'deaths.json'))
rooms={}
for f in json.load(open(D+'index.json'))['rooms']:
    r=json.load(open(D+'rooms/'+f)); rooms[r['id']]=r
setF,usedF,marked,usedM,incC,usedC,given,usedI,taught=set(),set(),set(),set(),set(),set(),set(),set(),set()
silent=[]
def L(v): return v if isinstance(v,list) else [v]
def walk(o,ctx,in_actions=False):
    if isinstance(o,dict):
        if ('text' in o or 'do' in o or 'if' in o) and not o.get('text') and not o.get('do') and 'then' not in o and 'options' not in o and 'prompt' not in o:
            if 'if' in o and set(o)<= {'if','with','text','do'}: silent.append(ctx+' '+json.dumps(o)[:100])
        for k,v in o.items():
            if k=='set': setF.update(L(v))
            elif k=='unset': pass
            elif k in('flag','notFlag'): usedF.update(L(v))
            elif k=='mark': marked.update(L(v))
            elif k in('elapsed','notElapsed'): usedM.add(v[0])
            elif k=='inc': incC.update(L(v))
            elif k=='reset': pass
            elif k=='count': usedC.add(v[0])
            elif k=='give' and isinstance(v,(str,list)) and not any(isinstance(x,dict) for x in L(v)): given.update(L(v))
            elif k=='swap' or k=='swapIf': given.add(v[1]); usedI.add(v[0])
            elif k in('has','hasAny','notHas') : usedI.update(L(v))
            elif k=='with' and v!='*': usedI.add(v)
            elif k=='skill' and isinstance(v,(str,list)): taught.update(L(v))
            elif k=='items' and isinstance(v,list) and all(isinstance(x,str) for x in v): usedI.update(v)
            elif k=='needs': usedI.update(v)
            walk(v,ctx+'.'+k)
    elif isinstance(o,list):
        for i,x in enumerate(o): walk(x,ctx)
for rid,r in rooms.items(): walk(r,rid)
walk(cfg,'config'); walk(items,'items')
for d in deaths.values():
    if d.get('skill'): taught.add(d['skill'])
engine_flags={'friendJoined','_never'}
print('FLAGS checked but never set:', sorted(usedF-setF-engine_flags))
print('MARKS used but never marked:', sorted(usedM-marked))
print('COUNTS used but never incremented:', sorted(usedC-incC-{'practice'} if 'practice' in incC else usedC-incC))
print('ITEMS never obtainable:', sorted(set(items['items'])-given))
print('ITEMS obtainable but never used anywhere:', sorted(given-usedI-{'note','letter','tomatoes','tea','bread','berries','greens','honey','ketchup','charcuterie','mushroom'}))
print('SKILLS never taught:', sorted(set(skills)-taught))
print('SILENT rules:', silent[:10])
# hotspot geometry
for rid,r in rooms.items():
    hs=r['hotspots']
    for h in hs:
        x,y,w,hh=h['rect']
        if w<=0 or hh<=0 or x<0 or y<0 or x+w>1536 or y+hh>1024: print('RECT', rid, h['id'], h['rect'])
    # later hotspots sit on top: check if an earlier one is fully covered by a later always-visible one
    for i,a in enumerate(hs):
        for b2 in hs[i+1:]:
            ax,ay,aw,ah=a['rect']; bx,by,bw,bh=b2['rect']
            if bx<=ax and by<=ay and bx+bw>=ax+aw and by+bh>=ay+ah and 'if' not in b2: print('COVERED', rid, a['id'], 'under', b2['id'])

    for h in hs:
        if 'look' not in h.get('actions',{}): print('NO LOOK', rid, h['id'])
