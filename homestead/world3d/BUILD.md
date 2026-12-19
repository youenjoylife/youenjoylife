# BUILD.md: how five developers finish Homestead in 3D without touching each other's files

Read `STORY.md` (what happens, the rules) and `PLUGIN.md` (how a region is written), then `regions/a_woods.js`. This file fixes the map, the shared APIs, who owns what, every flag, and each chapter's beats. If this file and `STORY.md` disagree on story, `STORY.md` wins. If they disagree on a name, a coordinate or an API, this file wins. All user-facing text follows STORY.md section 2: first person, present tense, plain, no em or en dashes.

## 0. Tracks, files, merge order

| Track | Owns (nobody else edits these) |
|---|---|
| **S** systems | `core/*`, `ui/*`, `audio/*`, `world/*`, `main.js`, `index.html`, `PLUGIN.md`, `CREDITS.md`, `regions/a_woods.js` (only the small edits in 2.12), `tests/lib.js`, `tests/play.js`, `tests/desktop.js`, `tests/all.js` |
| **T1** | `regions/b_stream.js`, `regions/c_caves.js`, `regions/bc/*`, `tests/ch_bc.js`, `credits/T1.md` |
| **T2** | `regions/d_terraces.js`, `regions/e_gathering.js`, `regions/de/*`, `tests/ch_de.js`, `credits/T2.md` |
| **T3** | `regions/f_meadow.js`, `regions/visits.js` (second visits), `regions/f/*`, `tests/ch_f.js`, `credits/T3.md` |
| **T4** | `regions/g_shedding.js`, `regions/h_end.js`, `regions/gh/*`, `tests/ch_gh.js`, `credits/T4.md` |

- Merge order: **S, then T1, T2, T3, T4.** Tracks branch from S's merged work. A track that starts before S lands codes to section 2 exactly and never edits an S file; anything missing is asked of S, not patched locally.
- New sound files go in `snd/` with the track's letter first (`b_heron_1.mp3`, `e_oven_1.mp3`). Mono, small. Each track lists sources and licences in its own `credits/Tn.md`; S links those from `CREDITS.md`.
- Helpers a track needs (a creature maker, a jar, a wall of cob) live in its own `regions/<letters>/` folder. `quad()` and `handMark()` move from `a_woods.js` to `world/props.js` (S) because every track uses them.
- Step ids, thing ids, spot ids, emit ids and private flags take the chapter letter and an underscore (`b_ford`). Sign ids take `s_ c_ t_ g_ m_ r_ e_` (stream, caves, terraces, gathering, meadow, return, end). Chapter 1 keeps `w_`.
- Screenshots only in the scratchpad. No stray files. `homestead/blend/` is never edited.

## 1. The map: one land

North is `-z`. West is `-x`. `pathX(z)` is the deer trail, `streamX(z) = pathX(z) - 78 + 7 sin(0.045 z)` the stream. Ground height is `hgt(x, z)`. S exports every anchor below from `world/map.js` (`MAP.fire`, `ZONES.b`, `PATHS.slope`) so no region types a coordinate twice. Heights are approximate; always call `hgt`.

```
            x: -112        -76         0          45              150          215
 z  53  ...................................A woods (wake -2,44)....C east woods..........
    30                                     | trail               (cave mouth 64,6)
   -15                         ridge  fire (FX,-15)
   -52   far bank ~~stream~~   slope  pen (6.6,-52)                           F high meadow
   -85   B  lean-to  ford(-76,-85) <------/  |                     climb      (crown 150,-60)
  -100      weir  pool                       | trail     D terraces <-------- poles (162,-48)
  -135                                       v            (18..70, -125..-70)
  -155                          E gathering place (round house -6,-155) <-lane-/
  -185 ...................................................................................
```

| Zone | Chapter | Bounds `x0,x1,z0,z1` | Ground | Anchors (x, z) |
|---|---|---|---|---|
| `a` woods and ridge | 1, 7, 8 | -25, 27, -61, 53 | 0 on the ridge, -3 north of z -44 | wake (-2, 44); mushroom ring (-5.2, 42.6); fire (FX, -15); pen (pathX(-52)+5.5, -52) |
| `b` stream | 2 | -112, -20, -125, -45 | falls to -19 at the water | ford (streamX(-85), -85); fallen cottonwood (streamX(-72), -72); weir (streamX(-100), -100); heron pool (streamX(-108), -108); Orrin's lean-to (-98, -92); far-bank lookout (-104, -112) |
| `c` east woods | 3 | 20, 95, -40, 50 | rises to +5 | cave mouth (64, 6) facing west; hollow log (34, 22); root den (46, -12); ledge over the cave (70, 14); dry snag (52, 20) |
| `cave` (room) | 3 | built at x 300, z 0; `ear: [-236, 6]` | stone, level | spring box, salt shelf, crocks, the store, Ilse's lamp |
| `d` terraces | 4 | 18, 72, -128, -68 | S raises `hill(44, -130, 52, 9)`; four benches step down to the south | compost yard (26, -84); beds on benches at z -92, -100, -108, -116; hail frame (52, -96); seed shelf (60, -112) |
| `e` gathering place | 5, 7, 8 | -40, 22, -185, -125 | S flattens `flat(-4, -152, 22, 34)` at about -3 | round house (-6, -155) r 5.5; long table (5, -146); shared hearth (-1, -141); oven (11, -151); clay pit (-22, -150); peg rail and beam inside the door |
| `house` (room) | 5, 8 | built at x 300, z -155; `ear: [-306, 0]` | earth floor | the cob wall of handprints, Pim's drawings, the beam |
| `f` high meadow | 6 | 95, 215, -125, 10 | S raises `hill(150, -60, 92, 34)`; bald above +22 | hide frame (138, -70); practice butt (128, -58); pole ring (162, -48) r 6; herb rack (170, -56); elk hollow (176, -82) |

**Paths** (S wears them to dirt and routes tap-to-walk along them; a step with `via: 'slope'` walks the path):

| Id | From, through, to | Opens when |
|---|---|---|
| `trail` | `pathX(z)` from z 53 to z -135 (S extends `uRoad` north from -58 to -135) | -58 to -135 opens with `ch >= 2` |
| `slope` | pen gate, (-6, -56), (-28, -66), (-52, -78), ford | `ch >= 2` |
| `eastwoods` | fire, (14, -12), (30, -8), (50, 2), cave mouth | `ch >= 3` |
| `hillfoot` | cave mouth, (58, -30), (40, -62), compost yard | `ch >= 4` |
| `lane` | compost yard, (16, -108), (10, -130), long table | `ch >= 5` |
| `climb` | seed shelf, (84, -112), (104, -96), (124, -76), hide frame, pole ring | `ch >= 6` |

A walker may stand anywhere inside an open zone or within 4 m of an open path. Zones stay open once opened. The long walks between chapters (far bank to the cave is the longest) are beats, not dead time: each has one or two `spots` and a view of the gathering place.

**What is seen from where.** S draws four far landmarks (`world/landmarks.js`, under 600 triangles in all, no shadows, fogged): the **gathering place** (its shape follows section 2.9), the **pole ring** on the bald crown, the **terrace lines**, the **dark notch** of the cave. The gathering place is in view from: the ridge north of z -20 looking down the trail (from chapter 2), the west slope, the far-bank lookout, the terraces (close, across the lane), and all of it from the high meadow. From the ridge it is small and broken first, with one more part each chapter, and a thread of hearth smoke once `grow_hearth` is set. Landmarks hide when their own region is drawn.

**Loading.** `a_woods.js` and `visits.js` load at boot. A chapter's file is imported when the chapter before it reaches its sleep step (or at boot for a save or `?ch`). `build()` runs when the walker is within **90 m** of the zone, in slices during a walk, never during a talk or a vision. A region's meshes are hidden beyond **150 m** and freed when it is also two or more chapters behind; `a` and `e` are never freed. `build()` must be safe to run again. Everything a region builds goes into `api.solid`, `api.leaf` (baked per region) or `api.group` so S can free it. Budget per region: 45 draw calls, 60k triangles, 12 loops, 1.2 MB of new sound.

## 2. Shared systems (S builds these; regions call exactly this)

**2.1 Region header.** New keys beside those in PLUGIN.md:
```js
region('b_stream', { chapter: 2, title: 'The stream', zone: 'b', start: { x, z, yaw, phase: 'afternoon' },
  canon: ['b_ford', 'sleptWillow', 'sense_water', ...],   // flags the plainest playthrough of this chapter sets
  glyphs: { weir: '<path d="..."/>' },                      // 40 x 40, stroke only, as ui/glyphs.js
  founders: ['orrin'], ... });
```
**2.2 Land.** Called in `world/map.js` by S only, from section 1: `flat`, `clearing`, `path` (limits raised: only the nearest 4 flats, 6 clearings and 6 segments are sent to the shader), `hill(x, z, r, h)`, `bench(cx, cz, w, d, y)`. The fine part of the ground follows the walker so every zone has small cells underfoot. `api.water(zone)` gives the stream surface; `sense_water` makes it clear. A region needing one more flat spot asks S (see 2.13).

**2.3 Founders** (`core/founders.js`). The roster (build, colours, prop, voice pitch) is S's, from STORY.md section 5: `tamsin orrin ilse fenn marta cade sable oona pim`.
```js
const o = api.founder('orrin', { at: [x, z], face: [x, z], pose: 'stand' | 'sit' | 'kneel' | 'work',
  place: 'out', when: f => true, alt: [[x, z], ...], solid: null });
o.appear(sec = 3); o.fade(sec = 4); o.to([x, z], sec); o.pose(p); o.at; o.group; o.seen   // seconds looked at
```
The ghost look is automatic: firm in the middle and thin at the edges; `uSolid` eases to 1 while my gaze is within 0.5 rad and down to 0.3 beyond 1.2 rad; after 3 s unlooked at a founder with `alt` is somewhere else when I turn back. No prints, no shadow, no reflection in `api.water`. `solid: 1` pins them firm (chapter 8 only). Only one founder is visible at a time unless `sense_many` is set; the engine enforces it. Pim is `when: () => false` until chapter 8: use `api.pim([x, y, z], 'laugh' | 'hum' | 'steps')` for a sound that moves off when approached. Animals are ordinary meshes and fully real.

**2.4 Talk** (a step kind, and a rule key for a `look`):
```js
{ id: 'b_ask', talk: { who: 'orrin', say: f => [{ say: "..." }, "what I notice"],
    answers: [["words I say", rule], ["other words", rule]], quiet: [9, rule] } }
```
At most 3 answers counting `quiet`; S throws on a fourth. `quiet: [sec, rule]` means saying nothing for that long is an answer, shown as one faint line ("or say nothing"). The founder turns to me and firms while the talk is open. Lines are hand-written at the foot as now; answers use `ui/page.js`. A talk with no answers ends by itself.

**2.5 Clock** (`core/clock.js`). Phases `afternoon dusk night first`; `S.day` counts days. Rule key `phase: ['dusk', 30]` (ease over seconds) or `api.phase(name, sec)`; `api.clock.phase`. From chapter 2 the outdoor mood comes from the phase and the zone (`stream slope cave terraces yard meadow` day moods are S's; dusk, night, ember and dawn are shared). Night is never black; `sense_night` lifts it further. Chapter 1's own mood flags keep working.

**2.6 Sleep and dreams** (a step kind; the page asks, so there is still one prompt):
```js
{ id: 'b_sleep', sleep: { say: ["Where do I lie down?"], places: [
  { id: 'Willow', words: "Under the willow", at: [x, z], dream: ["{note:a dream} ..."], wake: { x, z, yaw }, notice: rule },
  { id: 'Leanto', ... } ] } }                               // two or three places
```
The engine walks me there, lies me down, shuts my eyes, plays the dream as `api.vision('dream')`, sets `slept<Id>`, moves the phase to `first`, adds a day, wakes me, then runs `notice` (the one thing I see in the morning).

**2.7 Vision** (`core/vision.js`). `api.vision(kind, { sec, say, scene(api, k), then })`, kinds `'dream'` (4 to 8 s, eyes shut, pencil lines only, a slow wash) and `'mushroom'` (60 to 90 s, eyes open, I may look but not walk). `U.uVision` runs 0 to 1: colours drift toward honey and moss, ink lines breathe, tree trunks lean to one point, `api.drawnTrail(on)` inks the trail ahead as I look along it, `api.faces(on)` gives every founder at the ring my own outline for a breath. Reduced motion: a still wash and the words. Never frightening for long, never funny, nothing that reads as advice.

**2.8 Chapters, save, debug** (`core/chapters.js`, `core/state.js`). A step with `next: 1` ends its chapter: sets `ch<N>`, saves, shows the next title as one pencilled line, loads the next region. The save key becomes `homestead.world3d.v3` and carries `ch, step, f, signs, asked, held, place, pos, day, phase`; a v2 save is read and kept. Debug start: `?ch=N&flags=a,b&step=id&phase=night`. The engine imports regions 1 to N (definitions only), sets every earlier `canon` flag and `ch1..ch(N-1)`, then `flags` (a leading `!` unsets one), and starts at that region's `start` or at `step`. `?instant`, `?speed`, `?nosave`, `?q`, `?rm`, `?view=tp` stay. `window.__w3d` gains `ch`, `phase`, `sense`, `growth`, `founders` (id, solid, visible), `solved(id)`, `vision`, `loaded` (region ids built).

**2.9 Gathering growth** (`world/gathering.js`). One flag per part; the far landmark and T2's near build both read them through `api.grow.has(part)`, and `api.grow.count()` is 0 to 10.

| Flag | Part | Set by |
|---|---|---|
| `grow_gate` | a hurdle gate and a latch on the yard | S, derived from chapter 1 done |
| `grow_bench` | a bench at the door and a drying rack | T1 at `b` end |
| `grow_store` | a shelf of crocks under the eave | T1 at `c` end |
| `grow_rows` | rows by the south wall, green starting on the roof | T2 at `d` end |
| `grow_wall` `grow_roof` | the fallen third of the wall, then the living roof | T2 in `e` |
| `grow_hearth` | the shared hearth and the oven lit, smoke seen from far | T2 in `e` |
| `grow_hides` `grow_herbs` | a hide door, herbs hung on the poles | T3 at `f` end |
| `grow_whole` | all of it, lamps in the windows, for one evening | T4 in `h` |

**2.10 Body and perception** (`core/body.js`). Tracks only set flags; S turns them into what is seen and heard.

| Flag | Set in | What S shows |
|---|---|---|
| `barefoot` / `booted` | ch 1 | quieter, lower steps; boots stay by the ring |
| `sharp` | ch 1 | sense tier 1: signs show from farther off |
| `sleeves`, `hands_cracked` | ch 2 | forearms bare; fine lines on the knuckles |
| `sense_water` | ch 2 | tier 2: the surface of water clears; fish, stones |
| `hands_ash` | ch 3 | grey in the creases |
| `sense_dark` | ch 3 | tier 3: cave and night shadows gain shape; the lamp is optional |
| `hands_soil` | ch 4 | dark lines in the palms, for good |
| `sense_life` | ch 4 | tier 4: colour deepens; `paintMat({ alive: 1 })` things glow a little |
| `hands_clay`, `coat_off` | ch 5 | pale clay to the elbows; walker without the coat |
| `sense_many` | ch 5 | tier 5: more than one founder visible at once |
| `quiet_step` | ch 6 | no footstep on grass; animals stop bolting (`api.calm()` is true) |
| `sense_night` | ch 6 | tier 6: night as readable as day; star lines can be drawn |
| `bare_all`, `pack_off`, `name_off` | ch 7 | barefoot whatever was chosen; lighter walker; the need line shortens, then is gone |

`api.sense()` returns 0 to 6. A sign takes `tier: n` (visible only at that tier or above) beside `when`. `hands_wet` is the one passing flag (S clears it after two minutes).

**2.11 Puzzles** (`core/puzzle.js`). A step that several things can finish, with no ring until I am stuck:
```js
{ id: 'b_cross', need: ['cross the stream', 'he is on the far bank'],
  solve: { ford: f => f.b_onFar && f.b_readWater, log: f => f.b_logSet, wait: f => f.b_lowWater },
  hint: { after: 50, ford: 'b_riffle', log: 'b_cottonwood', wait: 'b_bank' }, done: rule }
```
Checked after every act and once a second. The first way that is true sets `<id>_<way>` and `api.solved('b_cross')` returns its name. While a `solve` step is current, every thing with a `use` rule may be tapped; after `hint.after` seconds with no progress one ring appears on the nearest way. `api.zoneTest(id, [x, z], r)` is true while I stand there.

**2.12 Sound and small things.** `soundStart` and `soundWake` stay as they are. S adds: `api.bed(zone, [[loop, vol], ...])` (a zone's bed, cross-faded by distance, so regions never fight over `api.loop`), `api.voice(who, mood)` (a short wordless made tone for a founder's line, one pitch each, very quiet), `api.pim`, a cave reverb for `place.room: 'cave'`, and `surf` kinds `water mud wood cob scree`. S's edits to `a_woods.js`: read anchors from `MAP`, build Tamsin through `api.founder`, set `ch1` at the last step with `next: 1`, and nothing about its words or beats.

**2.13 Asked of S now** (so no track waits): `quad`, `handMark`, `cairn` with a missing-stone option, a `jar(label)` and a `crock()` prop, `willow(x, z, s)`, `api.water`, a pooled `rain(on, strength)` and `hail(on)`, star points with `api.starLine([a, b, ...])`, a `lamp(x, y, z)` glow, `api.carry` for a two-handed load (log, bucket, hod of cob), the flats and hills in section 1, and one spare `flat` per zone placed where the track asks in its first commit message.

**2.14 Tests** (`tests/lib.js`). `open(browser, query)` gives an iPhone 13 page with touch and the swiftshader arguments; `play(page, { until: 'stepId', choose: { stepId: 0 }, ways: { b_cross: 'log' } })` drives `__w3d.target()` by taps; `watch(page)` fails on any console error. `tests/all.js` plays chapter 1 to the end of 8 on one save.

## 3. The flag contract

Shared flags are unprefixed and listed here; everything else is private to its chapter and prefixed.

| Flag(s) | Set by | Read by |
|---|---|---|
| `barefoot` `booted` `sharp` `sleptFire` `sleptPines` `foxStay` `foxHand` `foxFed` `banked` `out_` `pineNight` `smoky` `relit` `cairnFixed` `hand` | ch 1 | all; `h` (boots by the ring, how the fire is laid); T3 visits. `foxFed`: the fox follows at a distance in ch 2 (a_woods draws her) |
| `latched` `goatsIn` `gone` | ch 2 opening (Tamsin at the pen, moved from ch 1 by STORY.md 19) | `e`, `g`, visits |
| `ch1` .. `ch8` | engine | paths, landmarks, visits |
| `shed_control` (Tamsin) | ch 2 opening (silence), T3 visit, or `g` | `g`, `h`, visits |
| `shed_grievance` (Orrin) | `b` | `g`, `h`, visits |
| `shed_fear` (Ilse) | `c` | `g`, `h`, visits |
| `shed_harmony` (Fenn) | `d` | `g`, `h`, visits |
| `shed_alone` (Marta), `shed_teacher` (Cade) | `e` | `g`, `h`, visits |
| `shed_deeds` (Sable), `shed_seeing` (Oona) | `f` | `g`, `h` |
| `shedLate_<way>` | `g`, for each way not shed by choice | `h` (that founder leaves the ring sooner) |
| `sleptWillow` `sleptLeanto` | `b` | `c` (where I wake, wet or dry), dreams |
| `sleptMouth` `sleptStore` `sleptLedge` | `c` | `d` |
| `sleptCompost` `sleptFrame` | `d` | `e` |
| `sleptLoft` `sleptHearth` `sleptTable` | `e` | `f`, `h` |
| `sleptPoles` `sleptHide` | `f` | `g` |
| `sleptRidge` | `g` (one place only, the old bed) | `h` |
| `mushroom` (eaten), `mushroomLeft`, `mushroomAsked` | `c` | `e` (one line of Cade's), `g`, `h` (the seat I already know) |
| `fordWay` = `b_cross_ford` / `_log` / `_wait` | `b` | visits (Orrin's line), `g` |
| `fishKept` / `fishLeft` | `b` | `c` (what Ilse salts), `g` |
| `lampTaken` / `lampLeft` | `c` | `g` |
| `hailGrief` / `hailGift` | `d` | `e`, `g` |
| `wallTogether` / `wallAlone` | `e` | `g`, `h` |
| `breadShared` / `breadKept` | `e` | `h` (what is on the table) |
| `arrowLoosed` / `arrowHeld` | `f` | `g` |
| `name_known` | `f` (Oona says it; the game never prints it) | `g` (`name_off`) |
| animals: `heronStay` `batStay` `toadStay` `swallowsStay` `elkStay` | each chapter | `h` (which animals stand at the edge of the firelight) |
| `grow_*`, `sense_*`, `hands_*`, `sleeves` `coat_off` `quiet_step` `bare_all` `pack_off` `name_off` | as 2.9, 2.10 | engine, all |
| `clue_1` .. `clue_12` | below | `h` (the last page lists none of them; it only picks which objects are at the ring) |

**The clues toward "it was you"** (STORY.md section 9). Each is set once, by the chapter named, as a thing seen or a line a founder lets slip. No one says it.

| # | Clue | Chapter and where |
|---|---|---|
| 1 | the open hand fits my palm (tree, ring stone, gatepost) | 1; one more hand in every chapter: a ford stone, the cave lintel, the compost bay post, the door frame, a sky pole |
| 2 | the cairn one stone short | 1; Pim's cairns in `c`, `f`; the last stone in `h` |
| 3 | my hands know the work | 1; again once per chapter ("my hands tie the weir knot before I have looked at it") |
| 4 | tools left for whoever came next, in my own knot | 1; the same knot on the weir (`b`), the crock lids (`c`), the seed packets (`d`) |
| 5 | the log worn to my shape | 1; the worn seat at the long table (`e`) |
| 6 | "You always do." one line per founder | every chapter's first talk |
| 7 | I have slept here before | 1; said again at one sleep place in `b`, `d`, `f` |
| 8 | a jar in my handwriting; a bed I dug | `c` (Ilse), `d` (Fenn) |
| 9 | handprints in the cob: theirs, a child's, mine | `e` |
| 10 | Pim's drawings: everyone, and a tall figure in my coat and boots | `e` (inside the house), seen first as one pebble in `c` |
| 11 | the founders never see each other | `e` (Marta and Cade talk past each other), `f` (Sable and Oona), ends in `h` |
| 12 | a seat for each and one more | `c` only in the mushroom vision; `g` at the gathering place; `h` |

## 4. The chapters

Each chapter is about 10 minutes: afternoon, dusk, night, first light. "Books" means take the numbers and the method from the owner's files exactly (`homestead/blend/story/*.js`, `homestead/blend/regions/*.js`, `homestead/content/skills.json`) or use no number. Each chapter ends with `next: 1` and the founder's goodbye, which has two forms: shed or not shed.

### Chapter 2, the stream (T1, `b_stream.js`, signs `s_`)
- **Founder:** Orrin, who came because the world is broken. Belief: "I am the one who was right about them." Slip: no reflection; knows the stone I slip on.
- **Skill at its essence:** water tells me where it is shallow; take only what I will eat (books: `waters.js`, `c_water.js`).
- **Beats.** 0-1 leave the pen, the west slope, the gathering place seen small and broken. 1-3 the willows; sleeves pushed up (`sleeves`); I learn riffle and pool. 3-5 `b_cross`. 5-7 Orrin at the weir, one thing all day; I mend one gap with willow; the talk. 7-8 the old fish: keep or leave. 8-9 dusk, the heron if I sit still. 9-10 sleep, dream, first light: I see under the water (`sense_water`), hands cracked, he is gone and the bench is at the door.
- **Signs:** `s_riffle` (broken water is shallow, tier 0), `s_seam` (the line where fast meets slow, 1), `s_willow` (willow means water near the top, 0), `s_cotton` (cottonwood fluff, 1), `s_heron` (where a heron stands, fish are, 1), `s_under` (the bed of the stream, tier 2, next morning).
- **Puzzle `b_cross`:** ford (read the riffle, step stone to stone), log (carry and set the fallen cottonwood limb), wait (sit until the evening drop). Second small one, `b_gap`: close the weir with woven willow or with stones.
- **Choices:** the talk (agree with his grievance; ask what he misses, sets `shed_grievance`; say nothing): changes his goodbye and one journal line. Fish (`fishKept` / `fishLeft`). Heron (stay still, `heronStay`; or stand).
- **Sleep:** under the willow (dream: water carrying many voices, one mine; I wake damp) or Orrin's lean-to (dream: the round house whole, a bench kept empty; I wake to his fire cold for years).
- **Sound bed:** `loop_creek_1` near and wide, wind in willows, a wet step, heron wings, a far goat bell from the ridge.
- **Body:** `sleeves`, `hands_wet`, then `hands_cracked`. **Clues:** 1, 3, 4, 6, 7.
- **Accept:** all three ways finish `b_cross` under test; Orrin never shows in the water; after sleep the stream is clear to the bed; the landmark shows `grow_bench`; phone frame rate holds with the water in view.

### Chapter 3, caves and secret places (T1, `c_caves.js`, signs `c_`)
- **Founder:** Ilse, the anxious one who prepares for the worst. Belief: "I am the one who will be ready." Slip: her lamp gives no heat; a jar in my handwriting. Pim is heard, never seen.
- **Skill:** keeping food through winter with cold, salt and a store no mouse can enter; and never eating a wild thing I cannot name with certainty (books: `hearth.js`, `secrets.js`, `m_mystery.js`). Ilse's rule is said plainly.
- **Beats.** 0-2 the climb back, the ridge, the east woods; a painted pebble, then a cairn one stone short. 2-3 the cave mouth, cold on the face. 3-6 inside: Ilse counting; the spring box, the salt, a crock packed and weighted, the store door; the jar. 6-7 the talk. 7-8 rain; `c_fire`. 8-9 Pim's hiding place; back through the woods the mushroom ring is there again: the three choices. 9-10 sleep (or the vision, then first light). The dark has shape (`sense_dark`).
- **Signs:** `c_cold` (where the air falls, tier 0), `c_drip` (the spring's line on stone, 1), `c_mouse` (gnawed edge, 1), `c_salt` (the white bloom on a crock, 2), `c_bat` (the bat leaves at dusk, 2), `c_shape` (the cave's far wall, tier 3).
- **Puzzles:** `c_fire` in the rain: dry tinder from the cave shelf, or from the heart of the snag. `c_hide`: find Pim's place by her cairns, or by her painted pebbles. `c_store`: stop the mice with a stone, a lid, or a hung basket.
- **Choices:** the talk (promise there will be enough; ask what enough is, sets `shed_fear`; quiet). The lamp (`lampTaken` / `lampLeft`). The ring: eat one (`mushroom`), leave it (`mushroomLeft`), ask Ilse (`mushroomAsked`, she gives the rule and the plain warning). No species, features, amounts or method anywhere.
- **The vision** (only with `mushroom`): night comes early, `api.vision('mushroom')` exactly as STORY.md section 8, ends at first light with a dry mouth and clue 12. Without it the same seat is found in chapter 7.
- **Sleep:** the cave mouth (dream: jars with every name on them), the store (dream: my own coat on a peg), the ledge above (dream: small feet running; a pebble by my hand at first light).
- **Sound bed:** cave reverb, drips placed in space, Ilse's counting as `api.voice`, rain outside through the mouth, bat wings, `api.pim` laughter that moves.
- **Body:** `hands_ash` (salt and ash). **Clues:** 1, 2, 4, 6, 8, 10 (the pebble), 12 (vision only).
- **Accept:** the cave reads on a phone with the lamp left; the chapter completes with each of the three ring choices; a text search of the file finds no species or amount; the vision respects reduced motion; no prompt during it.

### Chapter 4, the terraces (T2, `d_terraces.js`, signs `t_`)
- **Founder:** Fenn, the gentle nature lover. Belief: "I am the one who is in harmony." Slip: bends no stem; "you dug this bed."
- **Skill:** compost that heats, saving seed, weeds as a map of the soil, what hail leaves (books: `garden.js`, `d_garden.js`, numbers exact).
- **Beats.** 0-1 along the hill foot; the gathering place close across the lane. 1-3 the compost yard: turn a bay, feel it warm. 3-5 the beds gone wild: read three weeds, choose which bed to clear first. 5-6 seed from the shelf, my knot on the packets; the bed I dug. 6-7 the hail frame; the talk. 7-8 `d_frame` before the evening cloud. 8-9 the toad if I sit still by the damp stones. 9-10 sleep; morning: colour deepens (`sense_life`), soil in the palms.
- **Signs:** `t_heat` (steam off a pile at dawn, tier 0), `t_weed1` `t_weed2` `t_weed3` (three weeds and what each says of the soil, 1), `t_seed` (a seed head ready, 1), `t_hail` (torn leaves all on one side, 2), `t_worm` (castings, 3), `t_alive` (what glows in the soil, tier 4).
- **Puzzles:** `d_frame`: cover the seedlings with the mended frame, with cut brush, or by moving the trays under the eave of the seed shelf. `d_heat`: wake the cold pile with green, with water, or by turning it.
- **Choices:** the talk about the hail (call it a gift with her, `hailGift`; let it be a loss, `hailGrief`, sets `shed_harmony`; quiet). Which bed first (changes what is up in chapter 5 and 7). The toad (`toadStay`).
- **Sleep:** by the warm compost (dream: roots, and a spade handle worn by my grip) or under the hail frame (dream: the long table laid, a place set for me).
- **Sound bed:** bees (`garden_bee_1`), hand in soil, hail on the frame (`garden_hail_1`) once, wind over open beds, hens far off at the gathering place.
- **Body:** `hands_soil`. **Clues:** 1, 3, 4, 6, 7, 8.
- **Accept:** all ways of both puzzles pass; hail is pooled and short; Fenn's feet never bend the instanced plants; `sense_life` visibly deepens colour in before and after screenshots; landmark shows `grow_rows`.

### Chapter 5, the gathering place (T2, `e_gathering.js`, signs `g_`)
- **Founders:** Marta, the self-sufficient builder ("I am the one who needs nobody"; her old handprints are a size too small), and Cade at the hearth, guru-ish, half his sayings good ("I am the teacher"; quotes what I have not said yet). The others tease him in lines he reports himself. They never look at each other.
- **Skill:** cob from clay, sand and straw by the jar test; a living roof; bread in the oven; many hands on one wall (books: `hearth.js`, `arc.js`, numbers exact).
- **Beats.** 0-1 down the lane into the yard, the half-fallen round house. 1-3 Marta: the jar test at the clay pit, treading cob (`hands_clay`, `coat_off` onto the peg). 3-5 `e_wall`: the wall rises as I work (`grow_wall`). 5-6 the handprints. 6-8 Cade: the hearth lit, the oven, bread; his talk (`grow_hearth`). 8-9 inside: Pim's drawings, the beam; the roof (`grow_roof`); swallows come to the eaves if I am still. 9-10 sleep; at first light two founders are in the yard at once (`sense_many`).
- **Signs:** `g_jar` (the bands in a settled jar, tier 0), `g_crack` (how drying cob cracks, 1), `g_lean` (a wall out of true, 1), `g_ovenheat` (the oven ready by the colour of the brick, 2), `g_draw` (smoke that draws, 2), `g_prints` (the wall of hands, 3), `g_swallow` (mud nests mean good clay near, tier 4).
- **Puzzles:** `e_wall`: raise the fallen third alone, slowly (`wallAlone`), or by laying what the others left ready, a heap for each founder I have met (`wallTogether`, sets `shed_alone`). `e_bread`: judge the oven by the brick, by a thrown pinch of flour, or by Cade's saying, which is wrong half the time.
- **Choices:** Marta's talk (praise the wall she built alone; tell her it leans; quiet). Cade's talk (ask him to teach; laugh with him, sets `shed_teacher`; quiet). The bread (`breadShared` on the long table / `breadKept`).
- **Sleep:** the loft of the round house (dream: every seat full, mine warm), by the shared hearth (dream: Cade finishing a sentence in my voice), under the long table (dream: Pim's feet, and chalk).
- **Sound bed:** the hearth, slap of cob, swallows, a creak of roof poles, many quiet voices as `api.voice` at dusk.
- **Body:** `hands_clay`, `coat_off`. **Clues:** 3, 5, 6, 9, 10, 11.
- **Accept:** the place visibly rebuilds in three stages near and far; the house interior is readable; two founders on screen only after `sense_many`; `e_wall` both ways; never two prompts with both founders present.

### Chapter 6, the high meadow (T3, `f_meadow.js`, signs `m_`)
- **Founders:** Sable, who carries the war ("I am what I have done"; his arrow is never found; will not say my old name), and Oona of the sky poles, dreamy and impractical ("I am the one who sees"; points at stars not yet up).
- **Skill:** the ethical hunt and using all of it, hides, practice until it is boring; the sky as a calendar; drying herbs (books: `animals.js`, `deep.js`, numbers exact). No kill is shown; the hunt is the waiting and the choice.
- **Beats.** 0-2 the climb above the trees; the whole land below, the gathering place with smoke. 2-4 Sable at the butt: the same draw again and again until the words stop coming. 4-5 the hide frame: scrape, stretch. 5-6 the elk hollow: `f_stalk`, then loose or hold. 6-7 Oona at the pole ring; herbs hung. 7-9 night: `f_poles`; her talk. 9-10 sleep; morning: no sound from my steps (`quiet_step`), night readable (`sense_night`).
- **Signs:** `m_wind2` (scent goes where the grass leans, tier 1), `m_bed` (a pressed bed in the grass, 2), `m_rub` (a rubbed sapling, 2), `m_hide` (a hide ready by its sound, 3), `m_herb` (dry when the stem snaps, 3), `m_pole` (the pole the sun sets on today, 5), `m_star` (the star that rises over the notch, tier 6).
- **Puzzles:** `f_stalk`: reach the elk from downwind, by the dry creek bed, or by sitting until it comes to me. `f_poles`: find tonight's pole by the sunset shadow, by the rising star, or by Oona's unfinished fence that points at it by accident.
- **Choices:** the arrow (`arrowLoosed`, never found; `arrowHeld`). Sable's talk (ask what he did; tell him what his hands do now, sets `shed_deeds`; quiet). Oona's talk (ask what she sees for me; tell her about the fever gently, sets `shed_seeing`; quiet), in which she says a name (`name_known`): the journal writes only "She says a name. It is mine."
- **Sleep:** inside the pole ring (dream: the ring of logs from above, one seat more than the people) or under the hide frame (dream: boots standing by a fire, empty).
- **Sound bed:** high thin wind, grass, the bow's creak and release, scrape of hide, far elk, crickets thinning with height.
- **Body:** `quiet_step`. **Clues:** 1, 2, 6, 7, 11. Sets `grow_hides`, `grow_herbs`.
- **Accept:** both puzzles all ways; star lines draw at night on a phone; footsteps silent on grass after sleep; the elk does not bolt after `quiet_step`; the view down shows the landmark with every `grow_` so far.

### Second visits (T3, `regions/visits.js`, no steps)
Earlier founders are met again, briefly, in later places. They are `things` with a `look` talk and a `when`, never a ring, never a step, so the chapter's own prompt is untouched. One per founder, each two or three lines and at most one question. Fixed anchors so no track collides:

| Who | Where (x, z) | When | What it carries |
|---|---|---|---|
| Tamsin | the yard gate of the gathering place (-14, -132) | `ch4` | she checks the new latch; last chance for `shed_control` |
| Orrin | far-bank lookout seen from the lane (9, -128) looking west | `ch3`, at dusk | his `fordWay` line; softer if `shed_grievance` |
| Ilse | the store shelf under the eave (-11, -151) | `ch4` | counts once and stops, if `shed_fear` |
| Fenn | the rows by the south wall (-3, -148) | `ch5` | names the bed I cleared first |
| Marta | the terrace wall (30, -92) | `ch5` | asks for a hand with one stone, if `shed_alone` |
| Cade | the old fire pit (FX - 2, -13) | `ch6` | half a saying; teases himself if `shed_teacher` |

### Chapter 7, shedding (T4, `g_shedding.js`, signs `r_`)
- **Founders:** all eight, one at a time, briefly, at stations walking **south** from the gathering place up the trail to the ridge: yard gate (Tamsin), trail z -118 (Orrin, a bowl of water), z -104 (Ilse, one jar), z -90 (Fenn, a seedling), z -76 (Marta, a handful of cob), z -64 (Cade, a coal), pen (Sable, the bow unstrung), z -36 (Oona, a pole's shadow).
- **Skill:** nothing new. At each station I do their skill once, alone, in one or two acts, and hand it back.
- **Beats.** 0-1 morning at the gathering place: a seat for each and one more (clue 12). 1-8 the eight stations, under a minute each. A way already shed is one act and a warm goodbye; a way not shed takes the longer form and sets `shedLate_<way>`. Along the way: the coat stays on the peg, the pack is left at the pen (`pack_off`), the boots are passed without stopping (`bare_all`), the name is given back to Oona (`name_off`). 8-9 dusk on the ridge. 9-10 the old bed (`sleptRidge`), one dream that holds every earlier dream in a line each.
- **Signs:** none new at first. Three old signs are read again from the other side (`r_tracks`: my own prints going north, old; `r_smoke`; `r_still`), all tier 6.
- **Puzzle `g_give`:** each skill may be given back in the way I learned it or in the other way I did not choose (ford or log, lamp or dark, alone or together). Either counts. Nothing can fail.
- **Choices:** only one, at the pen: what I do with the pack (set it down, hang it on the post, give it to the goats to nose through). The need line loses words at each station and is empty at the last.
- **Sound bed:** the whole land's beds heard thin and far in turn; each founder's `api.voice` once; then only wind.
- **Body:** `bare_all`, `pack_off`, `name_off`; hands carry every earlier mark.
- **Accept:** playable from `?ch=7` with no shed flags and with all eight; every founder's two forms appear under test; the need line is empty at the end; nothing is counted on screen.

### Chapter 8, the last letting go (T4, `h_end.js`, signs `e_`)
- **Founders:** everyone at the ring, `solid: 1`, visible to each other for the first time; Pim seen at last.
- **Skill:** how to leave a fire for whoever comes next.
- **Beats** (STORY.md section 10, exactly). 0-2 I lay the fire as on the first day, with no teaching words. 2-5 they come up the deer trail one by one and sit; the gathering place below is whole and lit (`grow_whole`). 5-6 Cade's unfinished saying, Tamsin's gates, Pim's last stone. 6-7 night rises; each thins when I look at another, sooner if `shedLate_`; then logs, and my one shadow. 7-9 no ring, no words: I wrap the spindle and board, leave the tinder, stand the boots (or they are there), cut nothing. 9-10 I walk north with empty hands; something stirs where I woke; the beam: "Let go, and go in." The page turns. Begin again, quietly.
- **Signs:** one, `e_shadow` (one shadow from the fire), needing no tier. It is not added to the book.
- **Puzzle:** none. The last acts have no prompt: any of the right things, touched in any order, is accepted.
- **Choices:** none. Earlier flags decide which animals stand at the edge of the light, what is on the table below, where the boots are, how long each founder stays.
- **Sleep:** none. **Sound bed:** the fire, eight voices thinning to one breath, then `api.memory` very low and far, the same sound as the first second of the game, and birds.
- **Body:** hands only. **Clues:** 2, 11, 12 close.
- **Accept:** reachable from `?ch=8` with any flags; the fire never fills the screen; nine founders hold frame rate on a phone; the last minute has no ring and no words; "Begin again" starts chapter 1 with a clean save.

## 5. Done means

1. `tests/all.js` plays chapters 1 to 8 on an emulated iPhone 13 by touch with no console error, and each `tests/ch_*.js` plays its chapters from `?ch=N` along every puzzle way and every sleep place.
2. A text search of `regions/` finds no em or en dash in strings, no fourth choice, no number that is not in the books, no real name, no place name of a state or nation, no species of mushroom.
3. Mid phone: 30 frames a second or better in every zone at automatic quality; under 120 draw calls anywhere.
4. Night and both rooms are readable in screenshots. Reduced motion plays every chapter. Never two prompts.
5. The 2D game is untouched, `PLUGIN.md` describes every API in section 2, and credits list every new sound.
