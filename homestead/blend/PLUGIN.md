# Homestead: The Hand Remembers. Region plugin API

The blend keeps the story game's look, sound, handwriting, dream layer, camera, stillness and visitors, and gives the
player the old point and click game's thinking and trying: things in the picture, two hands and a small pack, verbs on
a fan of petals, combining, puzzle state, worlds that change, and a lens into small worlds. The journal answers every
act in the hand. Printed choices (page mode) are rare.

`regions/a_opening.js` is the template slice: the dark, the road, the gate, the yard and the first fire, playable on a
phone by taps alone. Read it next to this file. Regions B, C and D are empty files that are already loaded and
registered: fill them in place.

## Files

| file | what |
|---|---|
| `index.html` | the shell (story CSS inline), DOM, and the loader list `BL_FILES` |
| `blend.css` | the blend layout: picture, journal sheet, dock, petals, page mode, the book |
| `kit.js` | the story's sound engine and art kit, copied verbatim (`HS`, `HS.art`, `HS.register`) |
| `story/*.js` | the ten story files, verbatim. They register their art, beds, hotspots, nodes and visitors |
| `harvest.js` | `BL.story`, `BL.q`, `BL.qs`, `BL.hot`, `BL.hotT`: read story text and positions |
| `engine.js` | the interaction core (everything below) and `window.__blend` |
| `worlds.js` | material worlds (`bl_mat`, depth 1 and 2) and the tiny homestead (`bl_tiny`, depth 3) |
| `regions/a_opening.js` | Region A, prefix `a_` (the template) |
| `regions/b_barn.js` | Region B, prefix `b_` (empty) |
| `regions/c_water.js` | Region C, prefix `c_` (empty) |
| `regions/d_garden.js` | Region D, prefix `d_` (empty) |

To add a second file for a region, put it in `regions/` and add it to `BL_FILES` in `index.html` after the engine.
Everything a region registers starts with its prefix (places, things, items, pages, flags). The engine warns in the
console when it doesn't. Public flags with no prefix: `lit`, `stove`, `butch`, `bow`, `stag`, `lamp`, `water`, `chap`,
`season`, `marks`, `pages` (one owner each, see BLEND.md 2.11).

## How the player plays

- **Tap a thing**: the hand notices it (a line in the journal) and a fan of at most 3 petals opens: verbs from
  `take open make ask listen stay soften release`, plus `go` when the thing leads somewhere and `give` when a held item
  is in its `accepts`.
- **Drag from a hand onto a thing**: use that item on it (`use[item]`). Drag hand onto hand: combine. Drag to the pack:
  stow. Drag onto empty ground: set it down in the picture (it stays there, and can be picked up again).
- **Tap-only path** (no drag needed): tap a slot to lift that item (it glows), then tap a thing to use it on it, tap
  another slot to combine or stow, tap the same slot again to turn it over in the hand (`item.turn`), or tap the ground
  to set it down.
- **Hold a thing** (0.5 s, then a 0.8 s ring): lean in, into its authored `world` or its material world `mat`.
  Hold inside to go deeper (depth 3 is the tiny homestead); tap inside to rise.
- **Hold the ground**, or the sit button: sit. Stillness brings small life, and visitors.
- **Rhythm**: some acts start a breath glow; tap with it (`BL.rhythm`).

## The guide (new players always know what to touch)

The engine draws a soft ring on the next thing to touch and prints a few words beside it (Alegreya, 16 px). Each gesture
is taught once, the first time it is needed, and the words stay until it is done: tap a glowing thing, tap a word,
take (it goes to a hand), use (tap it in the hand, then a thing), walk (exits), hold to look closer, sit. After that
the guide is quiet; when nothing useful happens for 25 s the next step glows with a pencilled hint. Nothing is written
in the journal. A region describes its next step:

```js
guide:(s,o)=>o.page?{choice:0}:            // on a printed page: ring a choice
  {t:'a_gate.bucket', v:'take',            // a thing, and the word to ring once its words are up
   item:'a_bucket',                        // or: use this held item on t (rings the hand, then the thing)
   turn:1,                                 // with item and no t: turn it over in the hand (tap it twice)
   to:'a_fire',                            // or: walk toward a place (the engine finds the exit)
   say:'First-time words', hint:'Pencil hint after a quiet spell'}
```

Also `hold:1` (with t: ring it and teach holding), `prio:'low'` (only when the engine has nothing better), `v:'read'`
(ring a sign to read) and `lead:1` (this step comes before the night and the engine's own lessons; A uses it for the
first evening: the sky, the prints, then sit). Inside a
small world the engine asks the guides with `o.world` true and takes a step whose thing is in that world; otherwise it
rings the way back up. When the step is a take and every hand and pack slot is full, the engine first rings the oldest
carried thing and then the ground, to set it down (never `item`, nor anything in the step's `keep` list). D's guide
also leads the end of the year in chapter six (the low door, the hollows, the centre, any missing mark, the doorframe,
the nail, the north field). `tests/int_play.js` follows only the guide from the first page to Begin again.

Return `null` when the region has nothing to suggest. After the first fire the engine teaches hold and sit itself,
then rings something untouched, then somewhere not yet been. `tests/cues.js` plays from the first page to the lit
fire by tapping only what is ringed.

Also on screen: the petals are printed verbs (`Take`, `Open`, `Use the key`, `Go to the gate`; a thing can rename a
verb with `vname:{take:s=>'Turn it over'}`); a `Use` petal appears when a carried item has its own rule on the thing;
exits carry an arrow and the destination's `where`; touchable things shimmer until first touched; the eye button rings
every touchable thing with its name; `?` opens a six line card. Colour: everyday places use the storybook's first
palette (`.pan` at `saturate(.66)`); the dream layer and hue breathing only show in small worlds, the material lens,
pages with `dream`, and briefly after a rule with `dream`.

## Registering a region

```js
BL.region({
  id:'a',                         // prefix is id + '_'
  start:{place:'a_dark',page:'a_start'},   // only Region A
  art:{a_gate:(s,n)=>'<svg markup>'},      // new painters (wrap story ones where you can)
  live:{a_gate:HS.LIVE.gate},              // moving layers for those painters
  outdoor:['a_gate'], beds:{}, oneshots:{}, sfx:{}, micro:[], soft:[],   // passed to HS.ext
  places:{...}, worlds:{...}, things:{...}, items:{...}, combos:[...],
  pages:{...}, links:[...], timers:{...}, hooks:{...}, mini:{...},
  season:{spring:[],summer:[],fall:[],winter:[]},
  visitors:[...]                  // HS.visitor shapes, where: place ids or arts
});
```

## Reusing the story (harvest)

```js
const {q,qs,hotT}=BL;
q('door',0)               // line 0 of story node 'door', verbatim (string, or {v},{l},{e} as written there)
q('drillslow',null,{rested:1})   // all lines, the node's t called with that state
qs('fire',0,1)            // the first sentence of a line (trim, never rewrite)
hotT('road','cairn')      // a story hotspot's text; hotT(art,id,true) for its second text
BL.hot('road','cairn').at // a story hotspot's position
```

Pass story text where it is shown, as a function, when it depends on state: `look:()=>hotT('fire','tinder')`.
Every story art key, bed and one-shot is already registered and usable by name (`art:'road'`, `bed:'gate'`, `HS.sfx('tin_1')`).

## Places

```js
places:{
  a_fire:{
    art:'fire',                 // story art or your own
    where:'The fire circle',    // the small label (tap it: the book)
    head:(s,first)=>first?'Dusk, the first day.':null,  // a head line on arrival (string: first time only)
    view:760,                   // art x the camera centres on
    kind:'out',                 // out | room | barn | cellar | micro: air, footsteps, set-down temperature
    temp:'cold',                // overrides kind for set-down items: warm | cold | wet | dry
    bed:s=>s.lit?'fire1':'fire0',  // sound bed (default from art)
    dream:s=>0, sit:true,
    enter:(s,first)=>first?[...]:null,   // lines written on arrival
    leave:(s,to)=>{},
    colored:s=>!!s.lit,         // earned colour: muted until true, then it blooms
    stillFirst:s=>18,           // seconds of stillness before the first moment
    onSit:[rule,...],           // a rule when the player sits here
    ground:[rule,...],          // a rule when the player taps empty ground
    life:s=>[...lines],         // small-life lines for stillness
    away:["The coals went grey while I was gone."],  // put-it-down return lines
    dot:[780,560]               // where this place sits in the tiny homestead
  }
}
```

## Things in the picture

```js
things:{
  'a_gate.bucket':{                 // place id + '.' + local id
    at:[1283,646,46,50],            // ellipse in art coordinates (1600 x 900). Keep y under about 820: the sheet overlaps the bottom
    label:'The rusty bucket',       // screen readers
    when:s=>!s.a_bucketTaken,       // present only while true
    draw:s=>'<svg markup>',         // painted over the place, for state you can see
    ringed:s=>!!s.a_waited,         // a soft ring that says: here
    mat:'metal',                    // material world when held: wood stone water earth metal fibre seed ash alive glass
    world:s=>lit(s)?'a_coal':null,  // an authored world instead
    glyph:'eye',                    // a scratched mark
    snd:['tin_1',{v:.12}],          // a one-shot when noticed
    look:"A rusty bucket hangs upside down on a nail on the post.",
    look2:s=>...,                   // what the hand writes on later notices (falls back to look)
    nudge:["{note:heavy, for an empty bucket}"],   // given out one at a time when the player is stuck (8 acts without progress)
    onLook:{if:...,set:...},        // a rule that runs quietly on notice
    go:'a_yard',                    // adds the go petal. An exit to a place nobody has built yet stays hidden
    verbs:{take:rule|[rules], open:..., listen:..., stay:...},
    use:{a_key:rule|[rules], '*':{say:"It doesn't want that."}},
    accepts:['a_key'],              // shows give on the fan while one is carried
    roam:{places:['c_pond'],when:s=>...}   // a roamer (owned here, shown there)
  }
}
```

Petals follow the grip: as the player lets go (sitting with empty hands, the drill after resting, the gate stood at),
`take` fades to a ghost then goes, and `stay`, `soften`, `release` appear. Write a rule for the being verbs too.

## Rules

A rule is an object; an array of rules fires the **first** whose `if` passes. Every act writes something: a verb with
no rule gets a line from the engine's small pool, in the hand.

```js
{
  if:s=>bool,
  say:"line" | ["lines"] | (s,ctx)=>[...],   // journal markup: ~~struck~~ {note:margin} {fast}..{/fast} {slow} {drift} {pause}
                                            // objects: {v:"..."} printed voice, {l:"..."} a found page, {e:"..."} essentials slip
  pen:'fast'|'slow'|'shake',
  set:'a_flag'|[...], unset:..., inc:'a_count',
  give:'a_item', take:'a_item', swap:['a_from','a_to'], setDown:'a_item',
  state:{item:'a_spindle',to:'raw'},
  clock:1,                        // ticks (0 to 5 dusk, 6 to 11 late, 12 and on night)
  letgo:'drill', grasp:true,      // the grip
  trace:'soot',                   // a mark at the page edge for the day
  dream:2, skilled:'a_fire',      // skilled: earned colour and, on the next walk, put-it-down
  essentials:'verbatim book text',
  sfx:'tin_1', act:'gatewait',    // act: a story one-shot or sound node (door, matches, drillslow ...)
  page:'a_beam', go:'a_yard', world:'a_coal',   // moves happen after the words
  ghost:'pencil line for the next act here',
  hint:true,                      // counts as progress (set/give/take do already)
  fx:(s,ctx)=>{}                  // escape hatch, keep rare
}
BL.R.once('a_flag',{say:"Only the first time."})
BL.R.has('a_key'), BL.R.flag('a_x'), BL.R.not('a_x'), BL.R.all(f,g), BL.R.any(f,g)
```

Shared rules can be written once and placed in several things (A does this for the gate: `SILT`, `OPEN`, `KEY`).

## Reading the land (signs)

The core act. The land leaves signs (wind, smoke, tracks, moisture, rust and rain, warmth, birds, the colour of the
sky); the player notices one, the journal sketches its glyph in the margin with a short pencil note, and the sign
is kept. Signs are the clues to puzzles: an act that needs a sign does not punish a wrong read, it stops gently, says
where to look in a margin note, and after a second try reads the sign for the player.

```js
BL.region({ id:'b',
  signs:{                                   // described once per region (key carries the prefix)
    b_smoke:{glyph:'smoke',                 // a glyph from BL.GLYPHS (or one of your own, below)
      verb:'Watch the smoke',               // the Read word on the thing (at most 3 words, a verb first)
      note:'smoke lies low: rain by night', // the pencil note beside the glyph (lower case, short, no dashes)
      read:{say:["..."]}}},                 // optional default read rule for every thing carrying it
  glyphs:{hoof:'<path d="..."/>'},          // optional new glyphs: pencil paths in a 40 x 40 box, stroke only
  things:{'b_yard.chimney':{at:[...], sign:'b_smoke',         // or sign:s=>s.b_lit?'b_smoke':null
    read:{say:["The smoke comes down off the roof and lies along the grass."]},  // the words before the glyph
    verbs:{...}}},
  hooks:{read:(s,id)=>{}}                   // runs when any sign is kept
});
```

- While a thing's sign is unread it offers a `read` petal first (after the way on), named by the sign's `verb`;
  holding the thing reads it too. The thing still has at most three petals: the read petal takes a slot.
- Reading runs the thing's `read` rule (or the sign's, or its look), then writes `{sign:id}` (the glyph and note in
  the margin). Once read, the petal goes and the thing is back to its usual words.
- Any rule can hand over a sign with `sign:'b_smoke'` (A's second wrong strike reads the wind for the player).
  A sign line can also be written by hand with `{sign:'b_smoke'}` in a `say` array.
- Ask in rules with `if:BL.R.read('b_smoke')` / `BL.R.unread('b_smoke')`; in code `BL.read(id)`, `BL.signs()`.
- Glyphs available: `draft wind lichen rust rain tracks dusk smoke dew warmth birds moon eye`.
- The ribbon on the journal shows the glyphs kept; tapping it opens the book at "Signs I can read".
- The guide rings a sign like any step: `{t:'b_yard.chimney',v:'read',say:'Where is the smoke going?'}`. By the end
  of A it prefers to ring the sign over the answer. Do the same: ring the thing to read, let the read reveal the act.

Pattern for a puzzle (A's match in the wind):

```js
use:{a_matches:[
  {if:s=>!BL.read('a_wind')&&!s.a_windStop, set:'a_windStop', say:["...the flame dies...", "{note:which way is the wind?}"]},
  {if:s=>!BL.read('a_wind'), sign:'a_wind', say:["...", ...], act:'matches'},   // second try: read for them, then succeed
  {act:'matches', say:[...]}]}
```

## Items and combos

```js
items:{
  a_spindle:{name:'the spindle', mat:'wood', states:['raw','glazed'],
    icon:st=>'<svg markup in a -50..50 box>',      // drawn in the dock and, set down, in the picture
    look:st=>st=='glazed'?"The tip is shiny, like it was varnished.":"A straight dry stalk.",
    turn:{if:...,state:{item:'a_stone',to:'flat'},say:"..."}}   // tapping it twice in the hand
},
combos:[
  {a:'a_fluff',b:'a_grass',make:'a_tinder',say:"I fold the fluff into the grass, a nest with a soft heart."},
  {a:'a_coal',b:'a_tinder',make:'a_flame',say:[q('drillslow',2)]}   // any rule keys work; a and b are used up
]
```

Two hands (`L`, `R`) and a 4-slot pack (`P0` to `P3`). `BL.give(id,st)` fills the right hand, then the left, then the
pack, and returns false when everything is full. `BL.has`, `BL.held`, `BL.carried`, `BL.st(id)`, `BL.drop(id)`,
`BL.setDown(id,place,x,y)`, `BL.itemsHere(place)`. State: `s.items[id]={st,at}`, `at` a slot or `[place,x,y]`.

## Small worlds (the lens)

```js
worlds:{
  a_coal:{art:'hearth_mflame', where:'Inside the coal', dream:2,
    enter:(s,first)=>first?[q('hearth_mf0',0)]:["Back inside the coal."],
    things:{'a_coal.flame':{at:[800,380,200,160],look:...,verbs:{stay:{say:...,letgo:'coal'}}}},
    rise:['Rise out of the coal','a_fire']}       // the exit thing at the top edge
}
```

A thing with `world` leans into it on hold (or on `rule.world`). A thing with only `mat` leans into a material world
(`worlds.js`: three lines per material per depth; hold again to go deeper; depth 3 is the tiny homestead drawn from
every region's `mini`). `BL.enterWorld(id)`, `BL.rise()`.

## Page mode (rare)

```js
pages:{
  a_beam:{art:'@here', t:[q('gate',1),{v:"Let go, and go in."}],
    c:[["Go in","a_yard"],["Stand here a while","a_gatewait"]],   // at most 3; target: a place, a page, '@close', '@part'
    fx:s=>{}}
}
```

Open with `rule.page` or `BL.page(id)`. Budget: about one per 8 acts. Use it for consent, a threshold, a first time.
Story nodes with a speaker are pageable too (`BL.page('vis_crow0')`).

## Rhythm

```js
BL.rhythm({at:[650,740], per:5.5, idle:9,
  beat:(s,b)=>{ /* b: {dt, phase, good, fast, n} */ if(b.good){...} return 'end' /* to stop */ },
  stop:(s,why)=>{}})
```

While on, a soft glow breathes at `at`; every tap on the picture is a beat. Tapping with the glow is `good`, tapping
fast is `fast`. A's drill: the coal only comes on the attempt after the player rests (stillness at the ring, or walking
away and coming back), as in the story.

## Hooks, timers, links, mini

```js
hooks:{
  still:(s,place)=>s.place=='a_dark'&&!s.a_waited?(s.a_waited=1,[q('wait',0)]):false,  // a stillness moment
  act:(s,ctx)=>{},  enter:(s,place)=>{}, leave:(s,from,to)=>{},
  away:(s,place,ms)=>"line", night:s=>{}, nightfall:s=>"one line for the day's end"
},
timers:{b_milk:{item:'b_milk',each:'night',step:(st,where)=>where.temp=='warm'&&st=='fresh'?'clabber':st}},
links:[{at:'c_low',if:s=>s.water,line:"The low field is wet to the knees.",do:s=>{}}],   // at most 6
mini:{fire:s=>!!s.lit, smoke:s=>!!s.lit}
```

`BL.night()` runs timers and nightfall and opens the day's end page. `BL.write(lines,{kind:'notice',pen})`,
`BL.note(text)` (margin), `BL.ghost(line)`, `BL.act(soundNode)`, `BL.sound()`, `BL.paint()`, `BL.doAct(rule)`.

## Visitors

The story's `HS.visitor({...})` shape (story PLUGIN.md, "Visitors"), with `where` as blend place ids or arts. The white
crow from `story/visitors.js` comes to `a_fire` once it is lit and, on the first evening, once the sky has been read. Add `teach:{flag,after}` to set a flag when
a talk node is finished (A: `a_crowTaught` shortens the drill rest from 18 s to 8 s). `eager:s=>bool` lets a visitor
come at the first still moment instead of after small life (A: the crow, the first time the player sits by the lit
fire after reading the sky). `talk` may name a region page instead of a story node (A's `a_crow0`, verbatim story text).
`BL.paint({slow:1})` crossfades a place's picture slowly (A's nightfall after reading the sky).

## Test API

```js
await __blend.ready
__blend.reset(); __blend.go('a_fire'); __blend.tap('a_fire.basket'); __blend.verb('a_fire.basket','take');
__blend.combine('a_fluff','a_grass'); __blend.drag('a_tinder','a_fire.ring'); __blend.hold('a_fire.flame');
__blend.read('a_fire.grass'); __blend.signs;   // read a thing's sign; the signs kept
__blend.wait(20); __blend.sitDown(); __blend.night(); __blend.ticks(3); __blend.beat({good:true});
__blend.petals(id); __blend.things(); __blend.hands(); __blend.lines(); __blend.lastLine();
__blend.page; __blend.choose(0); __blend.pageText(); __blend.acts; __blend.pages; __blend.allText();
__blend.instant=true   // skip the handwriting
```

## Content rules (strict)

No em or en dashes in user-facing text. Never "step into the light". No state or nation names, no real people, no best
friend character, no guardian dog, no law or permit talk. No drugs, quantum or manifestation stated as fact. Book numbers
exactly, or none. Owner quotes only verbatim ("Let go, and go in." and "There is no me, there is no you, what are we to
do, but see right through?"), never invented. Family members never speak invented lines (only verbatim book text). The
stag is taken only after the butchery (`butch`), and the verbs fade toward stay, soften, release. Old stag lines
verbatim if reused. Poetic, simple, never corny.

Performance: animate only transform and opacity; particles are capped by the engine; everything pauses when hidden;
reduced motion is respected. Paint state with `draw`, never per frame.
