# Homestead Gate

A Shadowgate-style point-and-click adventure set on a foothill homestead after the lights go out. Every skill comes from *Doing It With Your Best Friend* by Yoshua Greenfield (You Enjoy Life Homestead, Boulder County foothills, zone 5b, about 5,300 ft).

**This build is the vertical slice:** the Gate and Dirt Road, the Compost Yard, and the Garden.

## Play

- From this folder: `python3 -m http.server`, then open http://localhost:8000.
- Or `python3 build.py` and open `homestead-gate.html` directly.

## What's in the slice

- Eight verbs (Look, Take, Use, Open, Close, Speak, Eat, Make) and item-on-object use.
- A 12-slot inventory where heavy things (a full bucket, the pitchfork) take two slots.
- The Season Clock: Late Spring to First Frost, moved by travel, waiting, building and working.
- Four meters: Food Stores, Water, Warmth, Spirit.
- A best friend you name, who hands you things and makes two-person jobs possible.
- Autosave on entering a room, manual save from the Menu, and death screens that send you back to your last save.
- A Notebook that records each skill in the book's method.
- **Gate**: the note, the bucket, the key.
- **Compost**: the 2-3:1 carbon-to-nitrogen layers, the 3x3x3-ft size rule, 130-160°F heat checked with a thermometer, turning every 5-7 days with your friend, fixing ammonia (straw and turn) and rotten-egg (turn now) smells, the finished-compost test, and raw manure as a soft fail.
- **Garden**: start, bump up, harden off, transplant after late May (planting earlier is death by frost); garlic in mid-October below 60°F, 2-3 in deep, 6 in apart; potato curing (washing them is death by mush); squash and onions in before the hard freeze.

## Layout

- `content/`: all writing and puzzles as JSON (see `content/README.md`)
- `js/engine.js`: rules, conditions, effects, clock, save
- `js/ui.js`: watercolor rendering, panels, input
- `css/style.css`: the look
- `build.py`: single-file bundle
