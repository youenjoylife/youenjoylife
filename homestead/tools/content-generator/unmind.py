"""Undo mind.py before the chain runs again (mind.py runs last): strip everything tagged mind, at any
depth, so the scripts before it see what they saw the first time (some copy stanchion rules)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chainlib import Kit
K = Kit('mind')
def mine(v): return isinstance(v, dict) and (v.get('tag') == 'mind' or (list(v) == ['rules'] and all(isinstance(x, dict) and x.get('tag') == 'mind' for x in v['rules'])))
def strip(o):
    if isinstance(o, dict): return {k: strip(v) for k, v in o.items()}
    if isinstance(o, list): return [strip(v) for v in o if not mine(v)]
    return o
for rid in list(K.rooms): K.rooms[rid] = strip(K.rooms[rid])
K.cfg = strip(K.cfg); K.items = strip(K.items)
K.save()
print('unmind ok')
