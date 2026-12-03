"""Undo loops.py's id renames (and strip its tagged rules) before the chain runs again (loops.py runs last and renames at the end)."""
import json, os
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content')
P = os.path.join(C, 'loops_undo.json')
if os.path.exists(P):
    for f, pairs in json.load(open(P)).items():
        fp = os.path.join(C, f); s = open(fp).read()
        for new, old in pairs: s = s.replace(f'"id": "{new}"', f'"id": "{old}"')
        r = json.loads(s); back_ids = {new: old for new, old in pairs}
        for k, v in r.items():
            if isinstance(v, list) and all(isinstance(x, str) for x in v): r[k] = [back_ids.get(x, x) for x in v]
        open(fp, 'w').write(json.dumps(r, indent=2, ensure_ascii=False) + '\n')
    os.remove(P)
# and take loops.py's tagged rules out too, so the scripts before it see what they saw the first time
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chainlib import Kit
K = Kit('loops')
from loops_swaps import SWAP
def back(o):
    if isinstance(o, dict): return {k: back(v) for k, v in o.items()}
    if isinstance(o, list):  # (the milking loops.py adds to Juniper's refusal comes out too)
        return [back(v) for v in o if not (isinstance(v, dict) and list(v) == ['rules'] and 'loops_asked_milk' in json.dumps(v))]
    if isinstance(o, str):
        for a, b in SWAP:
            if b in o: o = o.replace(b, a)
    return o
for rid in list(K.rooms): K.rooms[rid] = back(K.rooms[rid])
K.cfg = back(K.cfg); K.items = back(K.items)
K.save()
print('unloops ok')
