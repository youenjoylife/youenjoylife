"""Round 12 integration fixes. Runs last in the chain (after r12stakes); everything is tagged 'r12fix'.

1. The opening's glance back (r12_lookback: someone at the gate with a rusty bucket, then nobody) and the
   white-out's "someone standing in the road with a rusty bucket" are the same moment from two sides:
   one arc_through line says so, only if you saw the first.
"""
from chainlib import *

T = 'r12fix'
K = Kit(T)
cfg = K.cfg
slots = cfg.setdefault('textSlots', {})
for k in list(slots):
    slots[k] = [x for x in slots[k] if x.get('tag') != T]

slots.setdefault('arc_through', []).insert(0, {
    "tag": T, "if": F('r12_lookback'),
    "text": "You've seen them before. In spring, on your first evening, you glanced back down the track and someone stood here with that bucket, looking up at the house. Then nobody. It was this."})

K.save()
