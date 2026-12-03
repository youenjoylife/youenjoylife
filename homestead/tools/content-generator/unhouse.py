"""Runs FIRST in the chain: puts back what house.py moved (see house.py), so every script
after it finds the fiddle, the radio, the lamp and the carved door in the kitchen where it
expects them. house.py, last in the chain, moves them into the front room again."""
from house import undo
print('unhouse: undone' if undo() else 'unhouse: nothing to undo')
