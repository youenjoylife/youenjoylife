"""Runs FIRST in the chain: puts back the whole files story.py (last in the chain) edited in place,
from content/story_undo.json, so every script after it finds the content as it expects."""
import json, os
from chainlib import C, _save
U = os.path.join(C, 'story_undo.json')
if os.path.exists(U):
    for f, d in json.load(open(U))['whole'].items(): _save(f, d)
    os.remove(U); print('unstory: undone')
else: print('unstory: nothing to undo')
