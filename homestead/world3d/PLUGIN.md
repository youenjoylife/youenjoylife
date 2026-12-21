# Homestead in 3D: how the parts fit, and how to add a place

Plain ES modules, no build step. `index.html` loads `main.js`; `main.js` loads the engine and chapter one
(`regions/a_woods.js`). Each later chapter is one more region file, fetched when the chapter before it ends. Nothing in
`core/`, `world/`, `ui/` or `audio/` knows about any one place.

The story, its cast and its rules are in `STORY.md`: read it before writing a line. `BUILD.md` fixes the map, who owns
which file, every shared flag and each chapter's beats; this file says how to call what `BUILD.md` section 2 names.
The 2D game in `homestead/blend/` is not touched; its sounds may be copied from `homestead/blend/snd/`.

## The folders

| Folder | What lives there |
|---|---|
| `core/` | `base` (three.js, flags, small maths), `gfx` (renderer, shared uniforms, quality that scales itself), `state` (the save), `places`, `player` (walking, bumping, the walker and what it wears), `camera`, `hands` (and what work leaves on them), `feedback`, `cues` (the ring, the glyphs), `input`, `game` (regions, steps, rules, taps, loading), `chapters`, `clock`, `founders`, `vision`, `body`, `puzzle` |
| `world/` | `land` (height, dirt, the ground that follows me), `map` (every anchor, zone and path; where I may stand), `paint` (the toon material, ink, the builder), `sky` (dome, moon, stars, moods), `grass`, `fire`, `motes`, `water` (the stream), `weather` (rain, hail), `landmarks` (four far things), `gathering` (how whole the gathering place is), `props` (`tree pine willow cairn quad handMark jar crock lamp`) |
| `ui/` | `journal` (the hand writing at the foot), `need` (the line at the head), `page` (choices, and the one faint line of a quiet answer), `book` (field notes), `glyphs` |
| `audio/` | the sound: recorded one-shots and loops placed in the world, a room's muffle and reverb, a cave's long answer, and a few made voices (ringing ears, the memory, pad, chime, owl, bell, a founder's tone, Pim) |
| `regions/` | the story: `a_woods.js` (chapter one), then `b_stream c_caves d_terraces e_gathering f_meadow g_shedding h_end` and `visits.js`; `built.js` says which of them exist |
| `tests/` | `lib.js` (server, iPhone page, the touch driver), `play.js` (chapter one by touch), `desktop.js` (mouse, keys, save), `sys.js` and `sys_region.js` (every shared system on a small made-up chapter), `all.js` (every built chapter on one save) |

## A region

```js
import { region } from '../core/game.js';

region('b_stream', {
  chapter: 2, title: 'The stream', zone: 'b',   // which chapter, its name, and the zone of the map it is built in
  start:     { place, x, z, yaw, phase: 'afternoon' },   // where a debug start puts me, and the hour the chapter opens at
  canon:     ['b_ford', 'sleptWillow', 'sense_water'],   // the flags the plainest playthrough sets (a debug start of a later chapter sets them)
  glyphs:    { weir: '<path d="..."/>' },   // new marks: 40 x 40, stroke only, as ui/glyphs.js
  founders:  ['orrin'],                     // who is met here (a note for readers; the engine does not need it)
  sounds:    ['goat_1', ...],               // files in snd/ this region plays, fetched at load
  lazy:      { barn: ['hay_1', ...] },      // files fetched only as I walk into that place
  signs:     { id: { glyph, note, at, place, when, far } },
  questions: { id: 'What is ...?' },
  build(api) { ... },                       // when I come within 90 m: add forms, declare places and held things. Must be safe to run again
  sync(f, api) { ... },                     // set what is seen from the flags. Called after every act, after a build and after a load.
  things:    { id: { ... } },
  steps:     [ { ... }, ... ],
  spots:     [ { id, at: [x, z], r, when, say, ... } ],   // a few words for arriving somewhere, once
  update(dt, t, api) { ... }                // every frame: small movements, lights, creatures
});
```

Steps run one after another, chapter after chapter. A chapter is one file named in `core/chapters.js`
(`b_stream.js` is chapter 2, and so on). The engine only fetches a file that `regions/built.js` marks `1`, so turn your
own line on when your chapter plays; the lines are kept apart so two tracks never touch the same one. Never import a
region from `main.js`.

**What is built when.** A region's `things`, `steps`, `signs` and `spots` are taken in as soon as its file loads.
`build(api)` runs when I am within 90 m of its `zone` (in a quiet frame, never during a talk or a vision). Its meshes
are hidden beyond 150 m, and let go when the region is also two or more chapters behind (zones `a` and `e` never are).
So everything a region draws goes into one of three places the engine can free:

- `api.solid`, `api.leaf`: builders, baked into one mesh each when `build` returns (`api.solid.add(geometry, M(...), colour)`; `leaf` sways).
  `api.tree`, `api.pine`, `api.willow`, `api.cairn(x, z, s, skip)` add to them (`skip`: the index of a stone to leave out, 0 at the foot to 4 at the top).
- `api.group`: a `THREE.Group` for anything that moves or has its own material (`api.group.add(made(fill))`).
- `api.room()`: a group for a room's inside; pass it in a place's `groups`.

Use `api.place`, `api.founder`, `api.collider([x, z, r])`, `api.surf(fn)` and `api.wall(fn)` from the `api` handed to
`build`, so they are let go with the region too. Budget per region: 45 draw calls, 60k triangles, 12 loops.

### Signs

`glyph` names a mark in `ui/glyphs.js` (add your own there). `note` is the line kept in the book. If `at` is given
(`[x, y, z]`, or a function of the camera for something far off with `far: true`), the glyph hangs there and shimmers
while `when(flags)` is true and the sign is unread. A step or a look teaches it with `sign: 'id'`: the note is written
under the journal line, the glyph flies to the book, and it is saved. Let a sign pay for itself: the wind sign in
chapter one decides where I kneel to spin the ember, and the tracks lead to the fire pit. A sign with `when: f => f.sharp`
or `f.barefoot` is one I could not see before my senses changed: that is how rewilding shows. `tier: n` does the same by
sense tier (see the body, below): the sign is not there at all until `api.sense() >= n`.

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
| `mat` | what it is made of, for the sound and the buzz of a tap: `wood stone cloth water leaf clay` (default: read from its id) |
| `quiet` | never tapped directly (a place to walk to) |
| `use` | a rule run when I tap it while a puzzle step is current (see puzzles). `label` is the words on its ring if it becomes the hint; `way` names the puzzle way it belongs to (for the tests) |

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
| `talk: { who, say, answers, quiet }` | I answer a founder, or say nothing (see talk) |
| `solve: { way: f => bool, ... }` | any one of its ways comes true (see puzzles) |
| `sleep: { say, places }` | I have chosen where to lie down, slept, dreamed and woken (see sleep) |

Every step may also carry `id` (saved), `label` (the words on the ring), `need: [need, why]` or just `why` (the line at
the head of the page), `teach` (a few words shown the first time only, a string or `{ touch, mouse }`), `if(f)` (skip
it when false), `wait: 1` (the next step begins only when the words are written), `delay`, `stand`, `enter(api)`,
`resume: 'stepId'` (after a reload, go on from that earlier step), `back: { place, pos }`, `via: 'slope'` (walk there
along that path of the map) and `next: 1` (this step ends the chapter: `ch<N>` is set, the save is written, the next
chapter's file is fetched and its title is pencilled as one line; if there is no next chapter yet, the end card). An `auto` step may carry
`when(f)` and waits until it is true. The teaching words take the place of the words on the ring, so there is never
more than one prompt on the screen.

Chapter one introduces the verbs in this order, each once, then trusts me: look, walk, touch, look far, pick up and
carry, use a held thing on something, combine two held things, read a sign, a sign that decides what I do, sit and be
still, choose.

### Rules

A step is also a rule, and so is a `look`, a spot, and what a choice does. Any key may be left out:

```js
{ sfx: [['latch_1', 0.4], ['latch_1', 0.3, 0.9, 0.28]],   // name, or [name, volume, rate, delay]
  take: 'the old key', give: 'the tinder nest',        // hands: right first, then left; take: true empties both
  set: 'latched', unset: 'x',                          // flags (saved)
  mood: ['night', 22],                                 // ease the light to a mood over that many seconds (chapter one)
  phase: ['dusk', 30],                                 // move the day on (from chapter two the light follows the phase)
  talk: { who, say, answers, quiet },                  // a look that opens a talk
  sign: 'w_wind', ask: 'hearth',                      // keep a sign; raise a question
  say: ["a line", { l: 'words read off a page' }, { v: "the land's voice" }, { say: "a visitor's voice" }, "{note:a pencilled note}"],
  do(api) { ... }, then(api) { ... } }                 // now; and once the words are written
```

`say` may be a function of the flags. New lines follow the rules in `STORY.md`: first person, present tense, plain,
no dashes, and never an invented word in the mouth of anyone from the books.

### Places

```js
api.place('barn', { outdoor: false, fp: true, groups: [room], floor: (x, z) => 0, step: 'wood',
  bounds: { cx, cz, r } /* or { x0, x1, z0, z1 } */, colliders: [[x, z, r]], walls: [p => { ... }], room: 'cave', dark: 1, ear: [dx, dz],
  route(x0, z0, x1, z1) { return [[x, z], ...]; }, mood: f => 'room', light(t, flick) { return 0.4; },
  enter(api) {}, leave(api) {} });
api.enter('barn', { x, z, yaw });          // a short veil, then I am there
```

Only the place I am in is drawn: a room's `groups` are shown and the whole outdoors is switched off, and the other way
round. Build a room far from the land (say at x = 300). `light` puts the one warm light where the room's
fire is and returns how strong it is. Give a room `fp: true`: rooms are seen through my own eyes. `room: 'cave'` gives
the long stone reverb, `dark: 1` says night sight applies inside, and `update(dt, t, api)` runs while I am there. The open land
is the place `'out'`; it belongs to chapter one, has no bounds, and nobody else declares it.

### What `api` gives

`place enter sit rise lie veil goTo` · `hold drop has carry turn touch squash` · `f set read` · `run sync write finish` · `sfx sfxAt loop emit bed swell chime owl humTo warmHum birdChime voice pim` ·
`ringing memory bell` · `puff wobble wash buzz glowSlot light` · `eyesShut wakeEyes facing` · `setMood strike heldModel` ·
`after(sec, fn)` · `S G P cam U` · `MAP ZONES PATHS FX FZ hgt pathX streamX zoneAt water grow` · `founder talk faces` ·
`clock phase sleep vision drawnTrail` · `sense calm` · `solved zoneTest` · `rain hail starLine STARS` ·
`quad handMark jar crock lamp tree pine willow cairn` · and, inside `build`, `solid leaf group room collider surf wall`

`api.eyesShut()` and `api.wakeEyes(sec)` are the eyelids and the slow swim into focus. `api.facing([x, y, z])` is the
angle between my gaze and a point, for things that are only there while I look at them.

### Sound

Every source stands somewhere. The listener is the camera, so a sound can be turned toward and walked up to.

- `api.sfx(name, vol, rate, delay)`: a sound in my own hands (pick up, latch, match). Pitch and volume vary a little every time.
- `api.sfxAt(name, [x, y, z], vol, rate, delay, { ref, near, dull })`: a one-shot at a spot in the world. `ref` is how far it carries, `dull` a lowpass in Hz for a sound behind a door.
- `api.emit(id, name, [x, y, z], vol, fadeSec, { ref, rate, near })`: a loop at a spot (fire, crickets in one patch of grass, wind in one tree). Call it every frame with the volume you want; it fades. Volume 0 lets it go.
- `api.loop(name, vol, fadeSec)`: a bed with no place (the wide wind).
- `api.swell(peak, holdSec, riseSec)`: the low pad under a strange moment. Keep `peak` under 0.1.
- `api.chime()` plays when a sign is learned (the engine does this). `api.owl([x, y, z])`. `api.bell([x, y, z], vol, hz)` is one small bell.
- `api.warmHum(vol, holdSec)` is the land's low warm hum when something is right (a fire catching; the engine plays it when a puzzle is solved). `api.birdChime([x, y, z], vol)` is a chime that is almost a bird. The held tone under the wind is the engine's own (world/magic.js): it swells with stillness.
- Magic (STORY.md 20, world/magic.js), imported directly: `hidden({ id, kind: 'ring' | 'glyph' | 'path', at: () => [x, y, z], to, reach, when, sign, hum })` names one thing stillness shows near here (about twelve seconds with no input, outdoors, once; elsewhere the land offers a ring or a path by itself). `wave(x, z, k, speed)` sends the shimmer out over the land from a spot, and `stir(k)` swells the held tone: for a chapter's one impossible moment. Keep it to one strong moment a chapter, never explained.
- `api.ringing(vol, fadeSec)` is the ringing in my ears, and `api.memory(peak, holdSec, riseSec)` the low sound of what happened. Use both rarely.

Indoors the engine muffles the world and adds a small room reverb; pass `near: true` for a sound that is in the room
with me. A room built far from the meadow gives its place `ear: [dx, dz]` so my ears stand where the house stands and
the land is heard through the wall. A place's `step` (or `surf(x, z)` for one spot) picks the footstep: `grass`,
`dirt`, `leaf`, `stone`, `wood`, `water`, `mud`, `cob`, `scree`. Outdoors a region adds its own spots with
`api.surf((x, z) => 'wood' or null)`; the stream is `water` by itself. Bare feet (`P.bare`, set from the `barefoot` flag) step more quietly. Sound must wake inside the first tap on a phone: `soundStart` handles that, do not make
another AudioContext. Keep files mono, small, and listed in `CREDITS.md`.

`api.heldModel(name, fill, { pos, rot, ink, two })` gives a carried thing its shape in the hands; the name is the
thing's own name ("the small stone").

### Hands and objects (STORY.md 18)

All of this is in `core/hands.js` and `core/feedback.js`; a region only names things and says what they are made of.

- Up to three things are held: one in each hand and a third tucked against the left arm. `api.has(name)` is true for
  any of the three; `S.held` is `{ R, L, T }`. A fourth thing taken sets the tucked one down.
- `api.hold(name, { from: [x, y, z] })`: the hand reaches, the thing travels from where it lay into the hand (no
  pop), the fingers close, and the hand dips under the weight and settles. `from` defaults to the thing just touched
  (so a step with `give` needs nothing more); with neither, the thing comes up with the hand.
- `api.drop(name, { at: [x, y, z], gone, into })`: the thing travels to where it is set. `at` defaults to the thing just
  touched (a step with `take` on the cairn sets the stone on the cairn; the region's own mesh shows it from there on).
  With no place at all it is eased to the ground in front of me and stays there (the last two things set down are
  kept). `gone: true` is for a thing used up; `into: true` for a thing folded into what the hands hold next. In a rule,
  `used: 1` beside `take` means `gone`; a rule with `take` and `give` and no thing touched, or a `hands` step, means `into`.
- `api.heldModel(name, fill, opt)` also takes `grip` (0 an open palm .. 1 a closed fist; default 0.5, or 0.2 for a
  thing that wants two hands) and `mat` (what it sounds like when turned over). Every form given to `fill` is
  carved before it is painted: a `box` gets chamfered edges and a closed `cyl` a bevelled rim, the ink line is
  drawn with an uneven hand, and the paint has scuffs, scratches and grime low down. Model the thing whole: a tap on
  the hand turns it over (`api.turn('R' | 'L')`) so its other side is seen. A tap on the tucked thing brings it round
  into the right hand. On a `hands` step a tap on either hand folds the two things together, as before.
- Held things hang on a spring: they bob with each step, lag a turn of the head, and rise toward the eye when I look
  down. Reduced motion stills all of it (the thing still travels, quickly).
- A thing may say what it is made of: `mat: 'wood' | 'stone' | 'cloth' | 'water' | 'leaf' | 'clay'` in `things`.
  Without it the thing's id is read for a likely word (`stone`, `twig`, `seep`, `tuft`, `jar` ...), else it is cloth.
  Every tap on a thing is answered inside the tap itself, before I have walked a step: the thing gives a little
  (its `wob` mesh is pressed, if it has one), a ring of light closes on it and lets go, it makes the sound of its
  material, and the phone gives a small buzz that fits. `api.touch({ p, r, mat, mesh })` does the same from a
  region's own code; `api.squash(mesh)` is only the press. A tap on bare ground leaves the ring, a breath of dust
  and the sound of what is underfoot.
- The hands show the body. `core/body.js` passes `sleeves cracked ash soil clay wet`; the plain flags `hands_sun`,
  `hands_callus` and `hands_scratch` add sun-brown skin, pale calluses and scratches, and bare forearms brown by
  themselves as the days pass. All of it is painted in the hands' own shader: no extra meshes, no draw calls.
- Cost: each hand is one mesh and its ink (two draw calls, where it was four), each held thing two, the ring of
  light one while it lasts. `window.__w3d.api.handsInfo()` and `api.FB` are for `tests/hands.js`.

## The shared systems (BUILD.md section 2)

`tests/sys_region.js` is a small made-up chapter that calls every one of these once; read it beside this section.

### The land and the map (2.2)

There is one land. `world/map.js` names every anchor, zone and path of `BUILD.md` section 1 and shapes the ground for
all eight chapters before it is built; a region never calls `flat`, `clearing`, `path`, `hill` or `bench` itself.

- `api.MAP`: anchors as `[x, z]`: `wake mushrooms seep rock fire pen gate`, `ford cottonwood weir pool leanto lookout`,
  `cave log den ledge snag caveRoom caveEar`, `compost beds frame shelf`, `house houseR table hearth oven clay yardGate houseRoom houseEar`,
  `crown hide butt poles polesR herbs elk`. `MAP.beds` is four `[x, z, y]`. `api.FX`, `api.FZ` are the fire.
- `api.ZONES.b` is `{ x0, x1, z0, z1, ch }`; `api.PATHS.slope` is `{ pts: [[x, z], ...], ch }`. `api.zoneAt(x, z)` gives `'a'..'f'` or null.
- `api.hgt(x, z)` is the ground. Heights are never stored. `api.pathX(z)` is the deer trail, `api.streamX(z)` the stream.
- I may stand inside any zone whose chapter has been reached, or within 4 m of an open path. A tapped walk goes straight
  where that is allowed and along the best open path where it is not; a step with `via: 'slope'` always takes that path.
- Only the nearest 4 flats, 6 clearings, 6 path segments, 3 hills and 6 benches reach the ground shader, and the fine
  part of the ground mesh follows the walker, so every zone has small cells underfoot.
- The four terrace benches are at `MAP.beds`: z -92, -100, -108, -116, at heights 2.2, 3.8, 5.4 and 7.0. They climb
  toward the crown of their hill, which lies to the south: the lowest bench is the northern one, nearest the compost yard.
- `api.water('b')` is the stream: `{ x(z), y(z), bed(z), half(z), over(x, z), depth(x, z), low(k), clear, mesh }`.
  `over` is true where a spot is under water, `low(1)` drops it for the evening, and the `sense_water` flag clears the
  surface so the stones and fish show. Founders are never mirrored in it.
- One spare `flat` a zone: ask in your first commit message; S writes it into `SPARE` in `world/map.js`.
- Far landmarks (`world/landmarks.js`: the gathering place, the pole ring, the terrace lines, the cave's dark notch)
  show from chapter two and hide by themselves while a region with steps is drawn in their zone.

### Founders (2.3)

```js
const o = api.founder('orrin', { at: [x, z], face: [x, z], pose: 'stand' | 'sit' | 'kneel' | 'work',
  place: 'out', when: f => true, alt: [[x, z], ...], solid: null });
o.appear(sec = 3); o.fade(sec = 4); o.to([x, z], sec); o.pose(p); o.hide(); o.at; o.y; o.group; o.seen; o.solid; o.visible
```

The roster (`tamsin orrin ilse fenn marta cade sable oona pim`: build, colours, what they carry, the pitch of the voice)
is in `core/founders.js`. The ghost look is automatic: firm when I look straight at them, thin at the edge of my eye,
and after three seconds unlooked at a founder with `alt` is at the next of those spots when I turn back. `solid: 1` pins one
firm (chapter 8). Only one founder is drawn at a time, the nearest, unless `sense_many` is set; one who is speaking, or
whose `appear()` was just called, takes that place. `when(f)` false hides them. `o.seen` counts the seconds I have looked.
Pim is not drawn before chapter 8: `api.pim([x, y, z], 'laugh' | 'hum' | 'steps')` plays a sound there, or a little
farther off if I am within 9 m, and returns `{ pos, moved, stop() }`. `api.faces(true)` gives every founder in view my
own outline for a breath (the vision at the ring).

### Talk (2.4)

```js
{ id: 'b_ask', talk: { who: 'orrin', mood: 'ask', say: f => [{ say: "..." }, "what I notice"],
    answers: [["words I say", rule], ["other words", rule]], quiet: [9, rule] } }
```

A step kind, a rule key (`look: { talk: {...} }`), or `api.talk(def, done)`. At most three answers counting `quiet`;
a fourth throws when the region loads. `quiet: [sec, rule]` makes silence an answer, shown as the one faint line "or say
nothing". The founder turns to me and firms while the talk is open, and each `{ say }` line is led by their wordless tone
(`api.voice(who, mood)`, moods `ask warm low laugh`). A talk with no answers ends by itself.

### The clock (2.5)

Phases `afternoon dusk night first`; `api.clock.phase`, `api.clock.day`. Move it with the rule key `phase: ['dusk', 30]`
or `api.phase(name, sec)`. From chapter two the light outdoors is chosen from the phase and where I stand: by day the
moods `stream slope woods terraces yard meadow ridge`, then the shared `dusk night dawn`. Rooms name their own (`cave`,
`house`). Chapter one keeps its `mood` rules. Do not call `setMood` outdoors after chapter one; the clock would undo it.

### Sleep and dreams (2.6)

```js
{ id: 'b_sleep', sleep: { say: ["Where do I lie down?"], places: [
  { id: 'Willow', words: "Under the willow", at: [x, z], place: 'out', dream: ["{note:a dream} ..."], wake: { x, z, yaw, place }, notice: rule },
  { id: 'Leanto', ... } ] } }          // two or three places
```

The page asks, so there is still one prompt. The engine walks me there (through a door if `place` is a room), lies me
down, shuts my eyes, plays the dream, sets `slept<Id>`, adds a day, moves the phase to `first`, wakes me and runs
`notice`. `api.sleep(place, done)` does the same from code.

### Vision (2.7)

`api.vision(kind, { sec, say, scene(api, k), then(api) })`. `'dream'`: 4 to 8 seconds, eyes shut, pencil lines and a slow
wash, the lines written at once. `'mushroom'`: 60 to 90 seconds, eyes open, looking but no walking or tapping; `U.uVision`
runs 0 to 1, colours drift toward honey and moss, ink lines breathe, tall things lean toward one point, and the `say`
lines come one at a time through the whole of it. `scene` is called every frame with `k` from 0 to 1. `api.drawnTrail(true)`
inks the deer trail ahead as I look along it. Reduced motion: a still wash and the words. `G.vision` is the kind while one runs.

### Chapters, the save, the debug start (2.8)

The save is `homestead.world3d.v3`: `ch step f signs asked held place pos day phase` (and `seen`, `taught`). A v2 save is
read and carried on. After a chapter's last step the save stays, so the next chapter is offered when it exists.
Debug start: `?ch=N&flags=a,b,!c&step=id&phase=night`. It fetches chapter N's file whatever `built.js` says, sets every
earlier chapter's `canon` flags, signs and questions and `ch1..ch(N-1)`, then `flags` (`!` unsets), and starts at the
region's `start` or at `step`. It never reads or writes the stored save. `?mod=tests/sys_region.js` loads one more region file.
`?instant`, `?speed=N`, `?nosave`, `?q=0..3`, `?rm`, `?view=tp` are as before.

`window.__w3d` for tests: `stepId started ended restored view audio place asked signs flags holding fps q busy page sitting lying still player walking info target() thing(id) ground(x, z) cam`,
and now `ch phase day sense growth founders solved(id) vision visionK loaded talk quiet body cues weather lift steps api region(id, def) warp(x, z, place)`,
`gfx` (`{ scene, renderer, camera }`), `tilt` (`{ on, can, events, invite, button }`) and `feel` (`{ breath, rate, ex, buzzes, last, blinks, heart }`).

### The gathering place grows (2.9)

`api.grow.has('gate' | 'bench' | 'store' | 'rows' | 'wall' | 'roof' | 'hearth' | 'hides' | 'herbs' | 'whole')` and
`api.grow.count()` (0 to 10) read the `grow_*` flags; `gate` is there once chapter one is done, and `grow_whole` counts
for all of them. Set the flag (`set: 'grow_bench'`); the far landmark rebuilds itself, with a thread of smoke for `hearth`.

### The body and what it can read (2.10)

Set flags; the engine shows them. `barefoot` / `booted`, `bare_all` (quiet low steps), `sleeves`, `hands_cracked`,
`hands_ash`, `hands_soil`, `hands_clay` (the hands), `hands_wet` (cleared after two minutes), `coat_off`, `pack_off`
(the walker), `quiet_step` (no footstep on grass; `api.calm()` is true), `name_off` (the need line is gone; with
`bare_all` its pencilled reason goes, with `pack_off` too the words "I need to" go). `api.sense()` is 0 to 6:
`sharp`, `sense_water`, `sense_dark`, `sense_life`, `sense_many`, `sense_night`. Night and dark rooms lift with
`sense_dark` and more with `sense_night`; `sense_life` deepens colour and makes `paintMat({ alive: 1 })` things glow a little.

### Puzzles (2.11)

```js
{ id: 'b_cross', need: ['cross the stream', 'he is on the far bank'],
  solve: { ford: f => f.b_onFar && f.b_readWater, log: f => f.b_logSet, wait: f => f.b_lowWater },
  hint: { after: 50, ford: 'b_riffle', log: 'b_cottonwood', wait: 'b_bank' }, done: rule }
```

Checked after every act and once a second; each test gets `(flags, api)`. The first way that is true sets `<id>_<way>`,
`done` runs, and `api.solved('b_cross')` gives the way's name from then on. While it is current there is no ring, and
every shown thing with a `use` rule may be tapped (from up to 24 m). After `hint.after` seconds with nothing used, one
ring appears on the nearest thing the hint names. `api.zoneTest(id, [x, z], r)` is true while I stand there.

### Hints on request, and things to look closer at (STORY.md 16 and 17)

A tap on the need line (or the H key) asks for a hint: `askHint()` in `core/game.js`. It goes in three steps and is never
counted or saved. First a nudge in the world: the thing glints and one small bell rings where it is. Then a plain clue:
the step's `clue` (a line, or a function of the flags), else the need line's pencilled reason. Then what to do: the ring
and its words at once (in a puzzle, on the nearest way's next thing), and the step's `answer` line if it has one.

A "look closer" thing is only a thing with a `look` rule that no step asks for: one true plain thing, then one question
(`ask`), and a flag (`set`) so the place remembers I looked. The answer comes later as a `sign` (from another look, a
founder's line, a puzzle), or never. Let one of them open a way in a puzzle (`show: f => f.thatFlag` on a `use` thing).
Keep the forms still and bake them into `api.solid`/`api.leaf` after everything else in `build`, so they cost no draw
calls and move nothing that was scattered before them. `wonderGlow(slot, list, f, P, place, t, on)` in
`regions/bc/forms.js` keeps one faint mote over the nearest one not yet looked at; `mossOn` and `aim` are there too.

### Sound and small things (2.12, 2.13)

- `api.bed('b', [[loop, vol, rate], ...])`: a zone's bed, faded by how far I am from the zone; for a room, name the place
  (`api.bed('cave', ...)`). Use it instead of `api.loop`, so chapters never fight over one loop.
- `api.voice(who, mood, [x, y, z])`, `api.pim(...)`: above. `place.room: 'cave'`: the cave's reverb.
- `api.quad({ len, tall, girth, neck, col, legc, nose, ear, earOut, earc, horn, beard, tail(b) })`: a four-legged animal
  facing +z; `g.userData.head` and `.tail` are groups to turn. `api.handMark(b, s, col)`: the open hand, into a builder.
- `api.jar(label, { s, fill, lid })` and `api.crock({ s, col })` return small meshes (the label is drawn in the hand font);
  pass `{ into: api.solid, at: M(...) }` to bake one into the region's mesh instead (no label).
- `api.lamp(x, y, z)` returns a group; call `lamp.userData.set(level, t)` each frame, and `api.light(lamp.userData.p, level)`
  if it should warm what is near it. `api.light(p, level)` may be called by any region each frame; the nearest strongest wins.
- `api.carry(name, fill, { pos })` puts a two-handed load in my arms (the walk slows); `api.carry(null)` sets it down.
- `api.rain(on, strength)` and `api.hail(on)`: pooled, one draw call each, with their sound.
- `api.STARS` are the bright stars; `api.starLine([i, j, k])` draws a line through them and returns `{ clear() }`.
- `api.buzz(p)`: the phone's small buzz (Android; iPhones cannot, and reduced motion turns it off). `p` is milliseconds,
  a pattern `[on, off, on, ...]`, or a name from `BUZZES` in `core/feedback.js`: `'tap'` 8, `'soft'` 5, `'catch'` (the
  fire catching, a swell of small pulses), `'wood'` and `'stone'` (a footstep, barely there), `'heart'` (one soft double
  beat), `'hush'`. Footsteps on boards and rock and a fire catching (`world/fire.js`) already buzz by themselves; a fire
  that a region lights with its own `api.buzz` inside 2.5 s is not buzzed twice.
- The heartbeat: in the dark away from any fire (outdoors at night, or a `dark` room, with `uFire` low) a slow double
  pulse beats in the hand, eight beats and then a long rest. A region can ask for it anywhere with
  `heartbeat(true/false)` from `core/feedback.js`. `blink()` there closes the lids softly for a moment.

## The land, the light, the gone

`world/land.js` shapes one ridge running north along the deer trail (`pathX(z)`), a long fall to the valley and the
stream in the west, and woods (`woodsAt`) that thin the grass. The height is mirrored in GLSL, so change both together.
The moods in `world/sky.js` are `woods ridge dusk ember night dawn`, the day moods of the later zones, and the two
rooms; night is never black.

Hidden state: what I have shed is a plain flag (`shed_control` in chapter one). It is never shown as a number. It
changes a journal line, a body detail, or what a founder says. `BUILD.md` section 3 lists every shared flag.

## Keeping it light

Still forms go into `api.solid` and `api.leaf` (chapter one uses the two shared builders in `world/props.js`); they bake
into two meshes a region. A thing that moves is its own small mesh (`made(fill)`), added to `api.group` or to a room group. Lights
are slots in one pooled cloud of points (`api.glowSlot`), puffs are pooled, grass and flowers are instanced and wrap
round the walker. Reduced motion stills the sway, the bob, the breath and the handwriting.

What the frame does to stay light on a phone (aim: under 40 draw calls and well under 150k triangles outdoors):
- The shared still land (chapter one's `SOLID` and `LEAF`) is cut into cells (`world/props.js`): big 90 m cells hold the
  props and every tree's plain far form (no ink), small 30 m cells hold each tree's fine form and its ink and are drawn
  only near me. `tree` and `pine` add both forms by themselves; a cell out of sight is skipped.
- Every painted thing (`painted`, `made`) is skipped with its ink when out of sight; small ones far off are not drawn at
  all and lose their ink sooner (`cullPainted`, by layers: `visible` stays yours).
- Small painted things in `MAT` or `MAT2` that have stood still near me are drawn together, one draw a paint
  (`batchStill`). Moving, hiding or changing one takes it out of the batch the same frame; nothing to do in a region.
  Give a thing its own material (`paintMat({...})`) if it must never join.
- Grass blades out of the eye's wedge cost no work, and the wide far blades give way to the near ones close by; the three mist bands, the three
  ridges, and empty light and puff pools are one draw or none.
- Quality (`QL` in `core/gfx.js`, levels 0 to 3: pixel ratio, grass, flowers, motes, mist, light shafts, how near trees
  keep their fine form, how far small things are drawn) starts at 2 on a phone and 3 on a computer, and follows the
  frames: under 45 a second it steps down (fast in the first seconds), at 57 or more for about six seconds it steps back
  up, unless that level was found too slow in the last minute. `?q=0..3` pins it. `?fps` shows a small readout in the
  corner (frames a second and milliseconds, draw calls, triangles, level, pixel ratio) for reporting a real phone.

The body (first person): my breath lifts the eye and the hands a few millimetres, slow when I have been still and
quicker after walking (`breath` in `core/camera.js`); empty hands rest just in view at the bottom edge; the lids blink
softly once after waking and on a very fast turn of the head.

Looking by moving the phone (`core/input.js`): on a touch device that can tell how it is held, a small card offers it
once a few seconds into the walk ("Look around by moving your phone?"). Yes asks the phone's permission inside that tap
(iPhones need that), and the choice is kept (`homestead.tilt`); a button under the compass turns it off and on. The phone
is then a window: its turn and tip are filtered (a one-euro filter: steady under a resting hand, quick when it really
turns) and only their changes turn the view, so a drag still works and adds to it, and the guide waits while the phone
moves. Portrait, landscape and turning the screen are followed without a jump. A desktop never sees any of it.

## Visits and paths (VISION.md), kept for later

The story is the main game (STORY.md 19): "tap to begin" starts chapter one. The visit model is off the main flow and
reached only with `?paths`: a visit: `core/home.js` floats the choice of paths after "tap to begin" (at
most three paths and the leaf for "let the land choose"), drops into the chosen path's place, and at the end shows the
take-it-outside card (`#outside` in index.html) and the quiet close (`#rest`). A path is a region of `chapter: 0` with no
zone (built at boot), whose steps all carry `if: () => G.home`, so the old chapters never meet them. The first path is
`regions/p_fire.js`; its first step is `f_wonder` and its last `f_card` calls `G.homeCard()`. What a path leaves on the
land is a flag on the save (`woodpile`), drawn by the path's `sync`. `?hour=N` pins the hour the home light follows.
`?ch=N` is the debug start into the chapters. Chapter one also shows the same take-it-outside card at its quiet end,
put away with "Back to my fire" (regions/a_woods.js).

## The loud mind

`core/mind.js`: `mindTick(list, f, { gap, idle })` from a region's `update` shows one short thought (`{ s, when(f) }`)
when I am idle (no tap for `idle` seconds, or sitting) and nothing is being written; never the same twice in a row.
It is drawn by `think()` in ui/journal.js as a dim, small, unsteady line (`#jin p.mind`; it keeps still under reduced motion).

## Shedding: the game lets go as I do

`core/shed.js` (DESIGN.md's table). One level, `shedLevel()`, that only grows; each step takes one thing of the
interface away with a fade, and nothing on screen says so.

| Level | What goes | Set by |
|---|---|---|
| 0 | nothing: compass, the puzzle hint that glows by itself, need line, ring words, loud mind | chapter 1 |
| 1 | the compass needle starts to wander, more as the chapter goes on (`SH.wander`; under reduced motion it only sits a little off true) | chapter 2 (`S.ch >= 2`) |
| 2 | the compass fades out for good (3.5 s) | the step `b_needle` at chapter 2's end (`shed: 2`), or the flag `ch2` |
| 3 | a puzzle's `hint.after` no longer lights a ring by itself; hints come only when asked (the need line tap, H) | chapter 3 (`S.ch >= 3`) |

The level is the larger of the saved `S.shed` and what the chapter and its flags imply, so a save or a debug start
(`?ch=N`) always has the right one, and it is written back to the save. A later chapter only sets it: `shed: n` on a
step or any rule, or `api.shed(n)`; then reads it where its own thing is shown (`shedLevel() >= n`). Chapters 4 to 8
add their levels after 3 (the mind thins, the pack, the need line shortens, then goes, no ring). `__w3d.shed` gives
the tests `{ level, compass, wander, autoHints }` (the puzzle hints that lit by themselves, by chapter).

## Saving

`core/state.js` keeps one object in this browser (`homestead.world3d.v3` for the story, `homestead.world3d.home.v1` for `?paths` visits): the chapter, the step, the flags, the signs
read, the questions raised, what is held, the place, where I stand, the day, the phase and the shedding level (`shed`). It is written at every step.
The title card offers to go on; "Begin again" is there quietly, on the title card and at the foot of the book.
`?nosave` keeps nothing, and neither does a debug start.

## Tests

```
export NODE_PATH=/path/to/node_modules
node homestead/world3d/tests/home.js       # iPhone 13, touch: ?paths, a visit, the choice, the fire path, the woodpile after a reload
node homestead/world3d/tests/play.js       # iPhone 13, touch: chapter one, alone, to the card; Tamsin at the start of chapter two
node homestead/world3d/tests/desktop.js    # mouse look, W A S D, the book, the save
node homestead/world3d/tests/sys.js        # every shared system, on tests/sys_region.js
node homestead/world3d/tests/all.js        # every built chapter on one save
node homestead/world3d/tests/tilt.js       # iPhone 13: the invitation, then simulated deviceorientation: hold, turn, tip, drag, landscape, off
```

All fail on any console error. A chapter's own test uses `tests/lib.js`:

```js
const { launch, open, play, begin, state, shot, tap, drag, sleep, close } = require('./lib.js');
const browser = await launch();                              // chromium with the swiftshader arguments
const page = await open(browser, 'ch=2&flags=barefoot');     // an iPhone 13 page with touch, waiting at the title; page.errors is watched
await play(page, { until: 'b_sleep', choose: { b_ask: 1, b_fish: 'quiet' }, ways: { b_cross: 'log' }, pics: { b_ford: 2000 } });
```

`play` drives `__w3d.target()` by taps: it answers pages (`choose`, else the first answer), finishes puzzles by the way
asked (`ways`, else the first; give each `use` thing a `way`), turns the view for `look` steps, and throws on a console
error, two prompts at once, or a fourth choice. It returns `{ order, minFps, maxCalls, choices }`. `watch(page)` gives the
list of errors. Screenshots go to the scratchpad (`W3D_SHOTS`), never into the repo.
