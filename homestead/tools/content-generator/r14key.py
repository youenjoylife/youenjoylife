"""r14key: the gate opens with the key in one step.
The owner asked to keep the key opening simple. The mud in the keyhole is still there, but clearing it is
part of the same move: the key grates, you tip the padlock and knock the silt out, and it turns."""
from chainlib import *
K = Kit('r14key')
LOCKED = NF('unlocked')
ONE = ("You reach through the bars and fit the key. It grates to a stop a finger's width in: the keyhole is tipped up at the sky, "
       "packed with years of dried mud. You turn the padlock keyhole-down and knock it on the post, once, twice, three times. "
       "Dry silt runs out in a thin stream, like an hourglass. Then the key slides all the way in, turns stiffly, then all at once, "
       "and the shackle springs. You unwind the chain from the yard side, three turns, the way it was wound. "
       "Whoever locked this gate locked it from inside. You leave the key in the lock. The gate swings wide with a long, dry creak.")
DO = [take('key'), sset('r12_lockSeen', 'r12_lockTurned', 'r12_lockClear', 'unlocked', 'gateOpen', 'r12_gateDone')]
# if the padlock is already hanging keyhole-down, the same move starts from there
TURNED = ("You reach through the bars and fit the key. It grates to a stop a finger's width in: the keyhole hangs downward now, "
          "still packed with dried mud. You knock the padlock on the post, once, twice, three times. "
          "Dry silt runs out in a thin stream, like an hourglass. Then the key slides all the way in" + ONE.split("Then the key slides all the way in", 1)[1])
CLEARED = "You reach through the bars. The key slides all the way in" + ONE.split("Then the key slides all the way in", 1)[1]
for hid in ('gate', 'r12_padlock'):
    for verb, extra in (('open', {"has": "key"}), ('use', None)):
        conds = [c for c in (extra, LOCKED) if c]
        rules = [R(CLEARED, *DO, i=ALL(*conds, F('r12_lockClear'))),
                 R(TURNED, *DO, i=ALL(*conds, F('r12_lockTurned'))),
                 R(ONE, *DO, i=ALL(*conds))]
        if verb == 'use': rules = [dict(r, **{"with": "key"}) for r in rules]
        K.rules('gate', hid, verb, *rules)
K.save()
