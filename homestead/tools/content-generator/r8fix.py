"""Round 8 follow-ups from the round 8 playtest (runs last in the chain). Tagged, idempotent."""
from chainlib import *

K = Kit('r8fix')

# The winter fire: holding a tinder bundle, kindling or dry wood and using it on the stove lays the
# whole fire when you carry all three (players try this before they think of empty hands).
stove = K.hs('kitchen', 'stove')
lay = next(r for r in stove['actions']['make'] if 'winterFireLaid' in str(r.get('do', [])))
use = [r for r in stove['actions']['use'] if r.get('tag') != 'r8fix']
add = []
for it in ['tinder_bundle', 'kindling', 'dry_wood']:
    add.append({"tag": "r8fix", "with": it, "if": ALL({"not": {"before": "Late Summer"}}, NF('winterFireLaid'), {"has": ["tinder_bundle", "kindling", "dry_wood"]}),
                "text": lay['text'], "do": lay['do']})
    add.append({"tag": "r8fix", "with": it, "if": ALL({"not": {"before": "Late Summer"}}, NF('winterFireLaid')),
                "text": "Not one piece at a time. The winter fire goes in all together: a tinder bundle, kindling, dry wood."})
stove['actions']['use'] = add + use

K.save()
