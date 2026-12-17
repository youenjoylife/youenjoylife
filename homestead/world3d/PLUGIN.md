# Homestead in 3D: how the parts fit, and how to add a place

Plain ES modules, no build step. `index.html` loads `main.js`; `main.js` loads everything else. Chapter one is two
region files. A later stage adds the barn, the water or the garden as more region files and one import line in
`main.js`. Nothing in `core/`, `world/`, `ui/` or `audio/` knows about any one place.

The 2D game in `homestead/blend/` is the design source and is not touched. Every journal line, need line and reason
here is taken from it word for word. Only short interface words (the words on the ring, the few teaching words) are
written for this version.

## The folders

| Folder | What lives there |
|---|---|
| `core/` | `base` (three.js, flags, small maths), `gfx` (renderer, shared uniforms, quality that scales itself), `state` (what is saved), `places`, `player` (walking, bumping, the walker), `camera` (first person, or from behind), `hands` (two hands and what they hold), `feedback` (ripple, buzz, puffs, soft lights), `cues` (the ring, and the glyph over an unread sign), `input` (finger, mouse, keys), `game` (the engine regions plug into) |
| `world/` | `land` (height, dirt, the ground), `paint` (the toon material, ink outlines, the builder), `sky` (dome, moon, ridges, clouds, mist, moods), `grass`, `fire`, `motes`, `props` (trees, cairns, the two baked meshes) |
| `ui/` | `journal` (the hand writing at the foot), `need` (the line at the head), `page` (choices), `book` (field notes), `glyphs` |
| `audio/` | the sound: recorded one-shots and loops placed in the world, a room's muffle and reverb, and a few made voices (hum, pad, chime, owl) |
| `regions/` | the story: `a_opening.js` (chapter one under the sky), `a_kitchen.js` (the room) |
| `tests/` | `play.js` (all of chapter one by touch on a phone), `desktop.js` (mouse, keys, save) |

## A region

```js
import { region } from '../core/game.js';

region('b_barn', {
  start:     { place, x, z, yaw },          // only the first region of the game needs this
  sounds:    ['goat_1', ...],               // files in snd/ this region plays, fetched at load
  lazy:      { barn: ['hay_1', ...] },      // files fetched only as I walk into that place
  signs:     { id: { glyph, note, at, place, when, far } },
  questions: { id: 'What is ...?' },
  build(api) { ... },                       // once, at load: shape the land, add forms, declare places and held things
  sync(f)    { ... },                       // set what is seen from the flags. Called after every act and after a load.
  things:    { id: { ... } },
  steps:     [ { ... }, ... ],
  spots:     [ { id, at: [x, z], r, when, say, ... } ],   // a few words for arriving somewhere, once
  update(dt, t, api) { ... }                // every frame: small movements, lights, creatures
});
```

Regions are read in import order and their steps run one after another, so a new chapter is a new file whose steps
follow the last. Import it in `main.js` after the others.

### Signs

`glyph` names a mark in `ui/glyphs.js` (add your own there). `note` is the line kept in the book. If `at` is given
(`[x, y, z]`, or a function of the camera for something far off with `far: true`), the glyph hangs there and shimmers
while `when(flags)` is true and the sign is unread. A step or a look teaches it with `sign: 'id'`: the note is written
under the journal line, the glyph flies to the book, and it is saved. Let a sign pay for itself: the wind sign in
chapter one decides where the match is struck, and the tracks lead to who made them.

### Things

A thing is a spot that can be tapped.

| Key | Meaning |
|---|---|
| `place` | the place it is in (default `'out'`) |
| `p` | `[x, y, z]`, y above the floor; or a function of the camera. With `far: 1`, y is absolute and it is used from where I stand |
| `stand` | where to stand to use it: `[x, z]`, or a distance toward me |
| `r`, `flat` | the size of the ring, and whether it lies on the ground |
| `show(f)` | false hides it |
| `look` | a rule (or a function of the flags giving one) for a curious tap when no step asks for it |
| `puff`, `wob` | what puffs out when touched (`dust petal spark pale ash`), and a mesh to wobble |
| `quiet` | never tapped directly (a place to walk to) |

### Steps: one verb at a time

Exactly one step is current. It owns the ring and the few words on it. Its kind is set by one key:

| Key | The step is done when |
|---|---|
| `t: 'thing'` | I tap the thing (or its words, or press Enter): I walk to it and use it |
| `t` and `near: 4` | I come within that many metres |
| `t` and `look: 0.4` | I turn to face it (radians) |
| `hands: 1` | I tap the words by my hands: turn a held thing over, or put two held things together |
| `still: 7` | I am sitting and have not moved or looked round for that many seconds |
| `page: { say, choices: [[words, rule], ...] }` | I choose. Never more than three |
| `auto: 1` | by itself, after that many seconds |

Every step may also carry `id` (saved), `label` (the words on the ring), `need: [need, why]` or just `why` (the line at
the head of the page), `teach` (a few words shown the first time only, a string or `{ touch, mouse }`), `if(f)` (skip
it when false), `wait: 1` (the next step begins only when the words are written), `delay`, `stand`, `enter(api)`,
`resume: 'stepId'` (after a reload, go on from that earlier step) and `back: { place, pos }`.

Chapter one introduces the verbs in this order, each once, then trusts me: look, walk, touch (and so read a first
sign), hold and carry, use a held thing on something, turn a held thing over, combine two held things, a sign that
decides what I do, sit and be still, choose.

### Rules

A step is also a rule, and so is a `look`, a spot, and what a choice does. Any key may be left out:

```js
{ sfx: [['tin_1', 0.4], ['tin_1', 0.3, 0.9, 0.28]],   // name, or [name, volume, rate, delay]
  take: 'the old key', give: 'the tinder nest',        // hands: right first, then left; take: true empties both
  set: 'gateOpen', unset: 'x',                         // flags (saved)
  mood: ['night', 22],                                 // ease the light to a mood over that many seconds
  sign: 'a_rust', ask: 'gate',                         // keep a sign; raise a question
  say: ["a line", { l: 'words read off a page' }, { v: "the land's voice" }, { say: "a visitor's voice" }, "{note:a pencilled note}"],
  do(api) { ... }, then(api) { ... } }                 // now; and once the words are written
```

`say` may be a function of the flags. Lines must come from the 2D game.

### Places

```js
api.place('barn', { outdoor: false, fp: true, groups: [room], floor: (x, z) => 0, step: 'wood',
  bounds: { cx, cz, r } /* or { x0, x1, z0, z1 } */, colliders: [[x, z, r]], walls: [p => { ... }],
  route(x0, z0, x1, z1) { return [[x, z], ...]; }, mood: f => 'room', light(t, flick) { return 0.4; },
  enter(api) {}, leave(api) {} });
api.enter('barn', { x, z, yaw });          // a short veil, then I am there
```

Only the place I am in is drawn: a room's `groups` are shown and the whole outdoors is switched off, and the other way
round. Build a room far from the meadow (the kitchen is at x = 300). `light` puts the one warm light where the room's
fire is and returns how strong it is. Give a room `fp: true`: rooms are seen through my own eyes.

### What `api` gives

`place enter sit rise lie veil` · `hold drop has` · `f set read` · `run sync write` · `sfx sfxAt loop emit swell chime owl humTo` ·
`puff wobble wash buzz glowSlot` · `setMood strike heldModel` · `after(sec, fn)` · `S G P cam U`

### Sound

Every source stands somewhere. The listener is the camera, so a sound can be turned toward and walked up to.

- `api.sfx(name, vol, rate, delay)`: a sound in my own hands (pick up, latch, match). Pitch and volume vary a little every time.
- `api.sfxAt(name, [x, y, z], vol, rate, delay, { ref, near, dull })`: a one-shot at a spot in the world. `ref` is how far it carries, `dull` a lowpass in Hz for a sound behind a door.
- `api.emit(id, name, [x, y, z], vol, fadeSec, { ref, rate, near })`: a loop at a spot (fire, crickets in one patch of grass, wind in one tree). Call it every frame with the volume you want; it fades. Volume 0 lets it go.
- `api.loop(name, vol, fadeSec)`: a bed with no place (the wide wind).
- `api.swell(peak, holdSec, riseSec)`: the low pad under a strange moment. Keep `peak` under 0.1.
- `api.chime()` plays when a sign is learned (the engine does this). `api.owl([x, y, z])`. `api.humTo(vol, [x, y, z])` is the cairn hum.

Indoors the engine muffles the world and adds a small room reverb; pass `near: true` for a sound that is in the room
with me. A room built far from the meadow gives its place `ear: [dx, dz]` so my ears stand where the house stands and
the meadow is heard through the wall. A place's `step` (or `surf(x, z)` for one spot) picks the footstep: `grass`,
`dirt`, `wood`, `stone`. Sound must wake inside the first tap on a phone: `soundStart` handles that, do not make
another AudioContext. Keep files mono, small, and listed in `CREDITS.md`.

`api.heldModel(name, fill, { pos, rot, ink, two })` gives a carried thing its shape in the hands; the name is the
thing's own name from the 2D game ("the loose stone").

## Keeping it light

Still forms go into the two shared builders in `world/props.js` (`SOLID`, and `LEAF` for what sways); they bake into
two meshes. A thing that moves is its own small mesh (`made(fill)`), added to `outdoors` or to a room group. Lights
are slots in one pooled cloud of points (`api.glowSlot`), puffs are pooled, grass and flowers are instanced and wrap
round the walker. Quality starts by device and steps down by itself when frames run slow. Reduced motion stills the
sway, the bob and the handwriting.

## Saving

`core/state.js` keeps one object in this browser (`homestead.world3d.v1`): the step, the flags, the signs read, the
questions raised, what is held, the place and where I stand. It is written at every step. The title card offers to go
on; "Begin again" is there quietly, on the title card and at the foot of the book. `?nosave` keeps nothing.

## Tests

```
NODE_PATH=/path/to/node_modules node homestead/world3d/tests/play.js       # iPhone 13, touch, title card to barn door
NODE_PATH=/path/to/node_modules node homestead/world3d/tests/desktop.js    # mouse look, W A S D, the book, the save
```

Both fail on any console error. `?instant` drops the handwriting and `?speed=3` runs the clock faster; `window.__w3d`
is a small window onto the game for them (`target()` says what the current step wants and where it is on the screen).
