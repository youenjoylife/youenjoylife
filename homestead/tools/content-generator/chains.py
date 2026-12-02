"""Puzzle chains, the headline five, and the dry pile as the first puzzle.

One puzzle on your mind at a time; a few open at once (config.puzzleCap); each opens as the
year allows and the last is solved. Every wrong try gives a clue, never a dead end.
Practical work first; the holographic shows itself inside the work, never as a claim.
Safe to re-run. Run after polish.py, before chains_a..d.py.
"""
from chainlib import *
K = Kit('chains')
K.cfg['puzzleCap'] = 3

# ---- 10. The dry pile (puzzles.py wrote the steps) ----
K.puzzle(id='drypile', order=10, title='The Quiet Pile', line='The new pile should be steaming. It isn\'t.',
         opens=F('pileDry'), done=F('dryLearned'), where='compost',
         nudge=['"A pile is alive. What does everything alive need, that dust doesn\'t have?"', '"Squeeze a fistful. Then find water."'],
         hints={'compost': 'The hot bay sits quiet. Push a hand in.'})

K.save()
print('chains: puzzles registered')
