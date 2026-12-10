# Story files: how to add to the homestead

`index.html` is the engine (art kit, sound, render, put-it-down moments). Everything else lives in `story/*.js` files that call `HS.register({...})`. Five builders can work at once because each owns one file and one id prefix.

## Loading

Near the top of `index.html`:

```js
window.STORY_FILES=[
 'story/ch1.js',
 'story/micro.js',
 'story/hearth.js',
 ...
];
```

Adding a file takes one line. Files run in order once the engine kit exists, and the game starts after all of them have run. A file that fails to load is skipped with a console warning.

## Ownership and prefixes

| file | owns | prefix |
|---|---|---|
| `hearth.js` | house, stove, kitchen, fire, fermenting | `hearth_` |
| `animals.js` | barn, goats, birds, bees, the stag | `animals_` |
| `waters.js` | pond, creek, ditch, rain | `waters_` |
| `garden.js` | soil, seeds, compost, fruit, cellar | `garden_` |
| `arc.js` | chapters, days, seasons, how it chains | `arc_` |
| `deep.js` | small-world journeys added later: inside an egg, the grain of a log, a jar of settling earth | `deep_` |
| `visitors.js` | who comes when you sit a while: the visitor cast, their talk, journeys with them | `vis_` |
| `secrets.js` | the hidden layer: pressed pages, stillness, the breathing night, inside the ink, inside the stag's breath, the little door, the cairn of your own | `sec_` |

Prefix every new node id, art key, bed key, sfx name and top-level state field (`s.hearth_bread`, not `s.bread`). Wrap the whole file in `(()=>{ ... })();` so your helpers never collide with another file (a duplicate top-level `const` breaks the whole page). Do not edit `ch1.js`, `micro.js` or another builder's file. Reach into them only through hooks.

## The call

```js
HS.register({
  id:'hearth',
  nodes:{hearth_bread:{art:'inside',where:'The house',t:[...],c:[...]}},
  art:{hearth_oven:s=>'<svg markup>'},      // scene painters, keyed by art name
  live:{hearth_oven:s=>A.LDEF+A.glow(800,600,120)},  // moving layer drawn over the art
  hotspots:{hearth_oven:[...],inside:[...]}, // added to any scene, new or existing
  beds:{hearth_oven:k=>{k.loop('loop_fire_1',.2);k.crackle(6,.012)}},
  oneshots:{hearth_bread:k=>k.play('jar_1',{v:.12})},
  sfx:{hearth_knead:k=>k.play('cloth_1',{v:.1})},   // named sounds for hotspot snd
  micro:['hearth_mcrumb'],     // zoom-in arts: iris zoom, swoop sound
  quiet:['hearth_sit'],        // nodes the put-it-down counter skips
  skilled:['hearth_bread'],    // finishing a real skill: the next yard visit may offer a pause
  places:[['The bread oven','hearth_oven0',s=>s.lit]],
  outdoor:['hearth_yardoven'], soft:[],  // footstep rules: outdoor arts, grassy arts
  hooks:{yard,yardText,nightfall,choices},
  chapter:{id,order,title,start,enter}
});
```

Any key may be left out. You may call `register` several times.

### Nodes
`{art, where?, t, c, fx?, hid?, bed?}`. `t` is an array (or `s=>array`) of strings, `{v:"voice"}`, `{l:"letter or carving"}`, `{e:"essentials"}`. `c` holds 1 to 3 choices `[label, nodeId, fx?]` (or `s=>[...]`). Helpers on `HS`: `way('watch'|'try'|'ask'|'sit'|'feel')`, `both(f,g)`, `back(label?, fx?)`. `fx` runs on arrival. Use `art:'inside'` and the other existing arts freely. Paint new ones under your prefix.

### Art
Painters get `(s, n)` (state, node view with `n.k` = node id) and return SVG markup in a 1600 by 900 viewBox. Shared kit at `HS.art` (`const A=HS.art`): `W H PAL pk rng mix f defs skyL land cob stars milky ridge mist grass trees spruces cattails shimmer cairn glyph stag goat fire house barn LDEF glow ffly motes rips breathAt point` and for small worlds `IRIS mdefs mbase mlens anim cells bubs rods hyph ring glowAt`. Atmosphere (need `A.defs` first; `CUR` is the palette being painted): `clouds halo moon rays haze snow steam sparks leaves meteor`. Pattern: `A.defs(p)+A.skyL(p)+A.stars(...)+A.ridge(...)+...` with `p=A.PAL[A.pk(s)]` (dusk, late or night as visits pass). Motion uses existing classes only (`sway drift flick pulse mote rip ffly breath grow wind`, `tsw` for a slow lean like a tree in wind, `brth` for an animal breathing, `etw` for an ear twitch, and `mbob mbreathe mrise mdr mpulse mspin` for small worlds). They animate transform and opacity and switch off under reduced motion. A CSS class on an element replaces its `transform` attribute, so put the class on a wrapper `<g>`.

Dream kit (no defs needed, the engine puts `A.DDEFS` in every scene): `dream bloom biolum aurora lightLines kaleido mandala phyllo fractal breathe`, colour sets `DCOL DNIGHT DWARM`, and `A.DL` (the dream level of the scene being painted). See **Dream layer** below.

The engine adds the rest of the life on its own: a slow push-in, a breathing pan with a hair of tilt, and a slow drift of coloured light across every place (sky from `skyL`, `stars`, `moon` and `milky` drifts against the pan), a crossfade with a slight zoom between places, an air layer chosen by the kind of space (far birds and wind over the grass outside, firelight and leaning shadows inside, soft near motes everywhere but small worlds), and a ring of light where a hotspot is touched. Trees and goats from the kit sway and breathe. Story text is handwritten into a journal page as you read (see **The journal hand**); tap it or press a key to show it all.

### The journal hand

All story text (node `t`, hotspot `t`/`t2`, voice, letters, the put-it-down moments and chapter screens) is written out in a calm hand (Caveat, falling back to a system script) on a journal page tinted by the scene. Each letter wipes on as a small stroke, sits a little off the line with its own weight, lands wet and bright and dries; a quill rides the line, lifts between some words, waits at commas and stops, and now and then leaves a blot. With sound on, a very quiet pen scratch follows the words. `{e:...}` essentials stay in print, like a slip tucked into the book. Choices are not in the journal: they are printed, below a thin line of light, and appear when the page is finished.

Tap the page or the choices, or press any key, to finish the page at once (that first key never picks a choice). Reduced motion shows the page at once. A screen reader gets a plain copy of each line (struck words left out, margin notes in brackets).

Markup for writers, inside any text string (plain `{v:}` and `{l:}` too):

| markup | what the reader sees |
|---|---|
| `~~word~~` | written, then a quick unsteady line is drawn through it, and the pen waits a beat |
| `{fast}...{/fast}` | hurried: quicker, lighter, slanted, looser on the line |
| `{slow}...{/slow}` | slow: pressed hard, heavier, wider, half speed |
| `{note:a few words}` | a small note in the margin, in pencil grey, leaning |
| `{drift}...{/drift}` | after it is written the letters come loose and drift a little, then gather again (small worlds, dreams) |
| `{pause}` | the pen stops for a breath |

```js
t:["I meant to ~~leave~~ stay until the light went. {note:the fourth day}",
   "{fast}The goats ran and the gate swung and I ran after them,{/fast} {slow}and then nothing moved.{/slow}",
   {v:"{drift}Let go, and go in.{/drift}"}]
```

Keep markup light: one or two marks on a page, never on every line. Do not nest the same mark. `HS.plain(str)` returns a line with its markup taken out (for counts, summaries, checks); `HS.mark(html)` turns escaped text into the written markup.

## Dream layer

Every scene has a dream level from 0 (ordinary) to 3 (deep). The engine picks it in this order: `n.dream` (a number or `s=>number`), then `register({dream:{art:level}})` (number or `(s,n)=>number`), then defaults: small worlds 2 (3 on `d:2` becoming nodes), the chapter screen 2, outdoors at night 1, everything else 0. A short lift can raise it for a few nodes: `HS.lift(level, nodes)` returns an fx, e.g. `["Go in","garden_mroot",HS.lift(3,2)]`; it fades one step per node and never lowers a higher level.

At each level the engine lays `A.dream(level)` over the art (under the live layer), and the whole picture's colour breathes: level 1 a slow hue drift and a little more saturation, 2 a wider hue swing and glow, 3 a slow kaleidoscopic swell. The fresh ink in the journal turns from gold to sea green at 2 and violet at 3. Set `n.dreamLayer:false` to keep the level (colour, ink) but draw your own layer instead.

| level | layer |
|---|---|
| 1 | a soft bloom where the light is, a few bioluminescent specks, one thread of light |
| 2 | plus aurora outdoors (warm at dusk, cool at night) or a turning seed head in small worlds, breathing rings, more threads |
| 3 | plus a slow nature mandala, branching light from both lower corners, more specks |

Helpers (all return SVG in the 1600 by 900 box, all animate transform and opacity only, except threads of light which move a dash, all go still under reduced motion):

- `A.dream(level,{seed,space,night,sx,sy,cols})` the whole layer. `space`: `'out'`, `'micro'` or a room kind; `sx,sy` where the light is.
- `A.bloom(x,y,r,col?,opacity?)` a glow that swells and settles.
- `A.biolum(seed,n,x0,x1,y0,y1,cols?,size?)` rising, pulsing specks of living light (max 40).
- `A.aurora(seed,y?,opacity?,cols?)` three curtains of light that lean and breathe.
- `A.lightLines(seed,n?,y0?,y1?,cols?,opacity?,width?)` threads of light travelling along slow curves (max 6).
- `A.kaleido(markup,n,cx?,cy?,mirror?)` n rotated copies of any markup, alternate ones mirrored (no ids inside).
- `A.mandala(cx,cy,R,n?,cols?,seed?,opacity?)` petals, seeds and veins in rings, turning very slowly, breathing.
- `A.phyllo(cx,cy,R,n?,cols?,opacity?)` a seed head on the golden angle (max 260 dots).
- `A.fractal(seed,x,y,len,angle?,depth?,col?,width?,opacity?,spread?)` branching light: a tree, a root, frost, a vein (max 360 strokes).
- `A.breathe(cx,cy,r,col?,n?,opacity?)` rings that open outward like a breath let go.
- Colours: `A.DCOL` (sea green, leaf green, violet, rose, gold, sky), `A.DNIGHT`, `A.DWARM`. Any `#rrggbb` works.

```js
art:{deep_mgrain:s=>A.mdefs(['#3a2414','#1a0f08','#070403'],'#ffcf7a')+A.mbase([[800,450,420,.5]])
   +A.fractal(4,800,880,190,-90,7,'#ffd27a',3,.5)+A.kaleido('<circle cx="800" cy="200" r="6" fill="#9dff9a"/>',12)
   +(A.DL>=2?A.mandala(800,450,320,16,A.DWARM,3,.25):'')+A.mlens}
nodes:{deep_grain3:{art:'deep_mgrain',dream:3,t:[...],c:[...]}}
```

Use depth with care: ordinary moments stay at 0 so the strange ones land. Words never name what the pictures are doing; the pictures stay nature (light, seeds, roots, water, breath).

## Hotspots
`{id, label, at:[x,y,rx,ry], t, t2?, when?(s,n), snd?, mark?, fx?, opens?:[label,nodeId]}`. Keep 3 to 6 per scene, no visible labels. `opens` adds a one-time button to a hidden node and sets the zoom origin. Leave `mark` alone: ch1 owns the four thread pieces.

### Sound
A node's bed key is `n.bed` if it is a string or function, else its art name. A bed function gets a kit bound to that bed: `wind crick birds frogs owls goatFar loop noise crackle every hum hush pad crk play bub chime frog owl bugle breath pop pulse R P nt dusk season S n`, and may return a fade time in seconds. One-shots fire on arrival at that node id and get `play steps breath friction bow whoosh surge swoop portal bowl milk bub chime owl frog bugle pulse tick pop R`. Recorded files are in `snd/` (more in `homestead/music/sfx`, credit them in `snd/CREDITS.md`).

The engine does the rest, so beds stay short: every loop is played as overlapping windows from random places in the file and every layer drifts slowly, so nothing repeats on a cycle; each art gets a space (house room, barn, cellar, open air, small world) that picks the reverb, adds quiet generic layers under the bed (gusts and leaf rustle outside, settling creaks in the house, a chord in a small world) and picks footsteps and doors between places. `crick`, `frogs` and `birds` follow the season of the arc chapter (`k.season`: no crickets in winter). Set `k.noAir=1` in a bed to skip the generic layers, `k.still=1` to skip gusts. Glints, bowls and swells are tuned to one pentatonic scale. Bed levels are balanced by a measured `TRIM` table in `index.html`; a new bed needs no trim to work.

## The yard hub

- `places`: `[label, nodeId, when?]`. They join the yard list, are marked done on first arrival, and drop out once done.
- `hooks.yard(s)` returns one choice (or none). One hook choice shows per yard visit, rotating among builders, ahead of the places. Return nothing once it is spent, or the night can stay out of reach.
- `hooks.yardText(s)` returns a short line (or none) placed before the voice's question.
- Leave a place with `HS.back()`: it returns to the yard and advances the dusk (`s.visits++`). Every place should end there.

## Nightfall
`hooks.nightfall(s)` returns one short sentence about what the player did in your part today, or nothing if they never went there. Lines join the night summary after its first line. At most two hook lines show on a given night, taking turns by visit, so keep yours able to stand alone.

## Extra choices on someone else's node
`hooks.choices:{soil:s=>[["Go down into it","garden_mroot"]]}` appends to that node's choices. Return `[]` once used. Keep the total at 3 or fewer.

## Entering and leaving
- A place: a yard choice or `places` entry to your first node, then nodes, then `HS.back()`.
- A hidden node (`hid:1`) remembers where it came from. Use `["Go on","@from"]` to return.
- A small world: list the art in `micro`, open it from a hotspot `opens` or a choice whose fx sets `s.zo=[x,y]` (zoom origin), and rise back with a choice to the node you came from.

## Chapters
`chapter:{id:'arc_ch2',order:2,title:'Chapter Two: ...',start:'arc_wake',enter:s=>{...}}`. ch1 registers `{id:'ch1',order:1}`. Its last node (`chapter`) offers "Wake" into the next registered chapter by `order`. That calls `enter(s)` (reset per-day state there) and sets `s.chap`. Read the current chapter with `HS.chapterOf(s)`. Gate places and hooks by chapter with `when:s=>HS.chapterOf(s)=='arc_ch2'`. A chapter's own ending node chains on the same way: `[["Wake",nx.start,HS.enterChapter(nx.id)]]` with `nx=HS.nextChapter('arc_ch2')`.

## Rules that the engine cannot enforce
1 to 3 choices. No em dashes or en dashes. Journal markup only as listed above. Owner quotes verbatim from `homestead/content/skills.json` only. Numbers from the books or none. The stag is taken only after the butchery (`s.butch`). Test at 400px wide.

## Secrets (secrets.js)
Nothing in this layer is announced; the hotspots are invisible until touched. Keep it that way: do not add hints that name them.

| secret | how it is found |
|---|---|
| The pressed pages (6) | gate: the far gatepost, low, while standing a while (`gatewait`) or after stillness at the gate; pond: in the cattails, once the frogs have started again; spring orchard: a crack in the middle tree; summer river: a flat stone on the far bank; fall: a gold leaf in the grass between house and barn; winter window seat: a corner of the cushion. Each page tells where the next is. With 3 or more, `arc_wrote` offers "Take out the loose pages": you write them. |
| Stillness answers | (via the engine's stillness moments, `hooks.still`) touch nothing for about 18 s on the gate, pond, yard (late), fire (lit), barn, range or north field (stag), window seat, orchard, river: one margin note writes itself, once per place (`s.sec_still`). |
| The night everything breathes | first night's yard, late: stillness, or having sat twice; opens `sec_nb0`. |
| Inside the stag's breath | touch the breath above the stag (pond, range, north field). Become verb by season: stay, soften, release. |
| Inside the ink | on any found page, the blot of ink. |
| A cairn of your own | `endmarks` with all four pieces: scratch a fifth cairn and a mark (`s.sec_cairn`). |
| The little door | next morning (`arc_dawn`, chapter two), low in the house wall where you scratched it. Through it, last night. |
| The top stone | `arc_cairn`, if you scratched a cairn: turn the top stone over. |
| A page in a different hand | second round (`s.arc_round>0`), a stone at the road's edge. |
| The homestead answers | ch1 yard, visits 2 and 4: one line about how you treated things (asked the goat, stayed with the stag, knocked, walked away from the drill, hurried). |

## Stillness and visitors

### Stillness
The engine keeps a stillness clock. A second counts when the page has finished writing, the tab is showing, nothing has been touched for 4 s, and the page allows sitting (outdoor, room, barn or cellar arts; not small worlds, `hid` nodes, `start`, `wait`, `pause`, `chapter`, visitor pages; force with `n.sit:true|false`). While sitting it counts double.

- **Sitting**: a faint "sit a while" mark low on the picture (it appears when the page is written; not a choice, so the 3 choice limit holds). Tapping it writes one quiet line, adds 20 at once, counts `way('sit')`, dims the edges of the picture. Any choice whose fx raises `s.ways.sit` (e.g. `["Just stay","x",HS.way('sit')]`) makes the next page a sitting page too.
- **State**: `s.stl={p:{art:seconds},t:total,sm:[arts whose small life has spoken],gl:[],sits}`. `HS.stillOf(s,art)` = seconds at that art + a quarter of all stillness anywhere. This is the number visitor thresholds compare against.
- **Moments**: first after 18 s still (6 s sitting), then every 40 s (26 s sitting) of fresh stillness, at most 3 per page. Each moment, in order:
  1. `hooks.still(s,n)` functions (secrets.js lives here: its once-per-place margin notes). Return true if you wrote something.
  2. Otherwise, once per place, an engine line about the place's small life (ants, a moth, a spider, a mouse; by kind of space and night).
  3. Otherwise one visitor, if any is eligible (weighted random). Nothing comes while a visitor is already here.
- Suggested thresholds: small creatures 25 to 60, larger animals 60 to 120, a person of the land 150 or more and a `when` that needs earlier meetings (`HS.met(s,'vis_hare')`).

### Visitors
```js
HS.visitor({            // or register({visitors:[...]})
  id:'vis_crow', name:'The white crow',        // name: screen readers only
  where:['fire'],                               // arts or node ids, or (s,n)=>bool
  when:s=>!!s.lit, stillness:30, weight:1,
  tries:3, again:false,                         // arrivals allowed before you talk; come back after a talk?
  at:{fire:[1032,742,1.9,1]},                   // [x,y,scale,flip,pose] per art (or .default, or (s,n)=>[...])
  arrive:'fly', leave:'fly',                    // 'mist' 'trees' 'walk' 'water' 'glow' 'fly', or (phase,markup,at,s)=>markup
  ink:'#d8e6ff', glow:[6,-34,62],               // their words' colour; the light on the figure [cx,cy,r] (local units)
  figure:(s,o)=>HS.art.crow(0,0,1,{pose:o.pose}),// feet at 0,0, facing right; o.pose is 'fly' during a fly arrival
  sound:'vis_caw',                              // a register({sfx}) name or a built-in (chime, owl, frog, breath)
  notice:[...lines],                            // the journal noticing them (string, array or (s,n)=>...)
  invite:'Stay still and let her look', talk:'vis_crow0',  // margin link (and tapping the figure) opens the talk
  go:'Go with her',                             // default label for a journey choice
  parting:s=>[...lines], onArrive:(s,n)=>{}
});
```
A visitor arrives into the picture without a repaint, breathes and idles while you stay, and leaves with its leave style. `s.vis={id,art,node,ph}` while it is here; `s.met[id]` counts talks; `s.vseen[id]` arrivals.

**Talk pages** are normal nodes with `art:'@here'` (the place where you sat) and `speaker:'vis_crow'`. Hotspots and the pause counter stay quiet on them. Speech is a text item: `{say:"You stayed."}` (or `{say,who}`). It is not ink: a rounder, lit italic in the visitor's `ink`, written with no pen, while the figure glows. Plain strings stay the journal hand. Choices: 1 to 3 as always. End a visit with a choice to `'@part'`: the engine's `parting` page shows the place where you sat, the visitor leaving, its `parting` lines, and the choices that place offered. Any other choice simply ends the visit.

**Journeys**: on a talk page, `journey:{guide:'vis_crow',into:'vis_crowj0',label?}` adds one choice (count it in the 3). Taking it dives into the visitor with a flash of light; journey pages are any nodes (paint your own art) and the dream level is at least 2 on the first page, 3 after. `figure:[x,y,s,flip,pose]` on any page draws the guide there. Return with `'@part'`: it zooms back out to where you sat, with the visitor leaving.

**Figures** (`HS.art`, each `(x,y,s,o)`, feet at x,y facing right; o: flip, op, col, rim, pose, seed): `crow` (white unless `white:false`; `pose:'fly'`), `hare`, `fox`, `owl`, `heron`, `bee` (centred, draw at s about 3), `trout` (centred), `deer`, `moth` (centred), `toad`, `landFigure` (alias `person`: a nameless soft human shape, light at the edges, going to mist at the feet; `rim`, `col`, `seed`).

Other helpers: `HS.note(lines,[label,nodeId]?)` writes into the margin page, `HS.sit(on?)`, `HS.sitting`, `HS.met(s,id)`. Tests: `__story.still.wait(sec)`, `.moment()`, `.score(art)`, `.STL`.

The full example is `story/visitors.js` (the white crow at the fire circle: arrival, four talk pages, one copied teaching, a two-page journey, parting, a nightfall line).

## Checking
`window.__story` exposes `N ART HOT HOOKS CHAPTERS PLACES QUIET view go render choicesFor hotsFor reset S typeFinish typing plain MARK dream`, and `ready` once all files have loaded. Set `__story.instant=true` to skip the writing in tests. Sound: `HS.scratch(letters, level?)` is the pen.
