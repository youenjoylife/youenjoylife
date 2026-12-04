"""Round 10 follow-ups from the owner's own play (runs last in the chain). Tagged, idempotent."""
from chainlib import *

K = Kit('r10fix')

# The gate: rattling the locked gate gives a fair nudge toward the bucket (the key is caked in its silt).
g = K.hs('gate', 'gate')
op = [r for r in g['actions']['open'] if r.get('tag') != 'r10fix']
i = next(n for n, r in enumerate(op) if 'padlock holds' in r.get('text', '') and 'if' not in r)
op[i:i] = [
    {"tag": "r10fix", "if": ALL(NF('unlocked'), NF('tookKey'), {"has": "bucket"}),
     "text": "The padlock holds. As you rattle the chain, the bucket in your hand knocks the post, and something packed in its bottom thuds."},
    {"tag": "r10fix", "if": ALL(NF('unlocked'), NF('bucketLifted')),
     "text": "The padlock holds. It has had years of practice. On the other post, the upturned bucket has bled long tears of rust down the wood."},
]
g['actions']['open'] = op

K.save()
