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

The engine adds the rest of the life on its own: a slow push-in and pan on every place (sky from `skyL`, `stars`, `moon` and `milky` drifts against the pan), a crossfade with a slight zoom between places, an air layer chosen by the kind of space (far birds and wind over the grass outside, firelight and leaning shadows inside, soft near motes everywhere but small worlds), and a ring of light where a hotspot is touched. Trees and goats from the kit sway and breathe. Story text writes itself out; tap it or press a key to show it all.

### Hotspots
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
1 to 3 choices. No em dashes. Owner quotes verbatim from `homestead/content/skills.json` only. Numbers from the books or none. The stag is taken only after the butchery (`s.butch`). Test at 400px wide.

## Checking
`window.__story` exposes `N ART HOT HOOKS CHAPTERS PLACES QUIET view go render choicesFor hotsFor reset S`, and `ready` once all files have loaded.
