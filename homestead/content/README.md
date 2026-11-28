# Writing content for Homestead Gate

Everything in the game lives in this folder. You can add rooms, objects, items, deaths and skills by editing text. No code required.

```
content/
  config.json      title, seasons, meters, verbs, win conditions, endings, friend setup
  index.json       which room files to load, in order
  rooms/*.json     one file per room
  items.json       everything you can carry, plus Make recipes
  deaths.json      death screens: title, joke, lesson
  skills.json      the Notebook: one entry per skill, in the book's own method
```

After editing, reload the page. (Run `python3 -m http.server` in the `homestead` folder and open http://localhost:8000. Or run `python3 build.py` to make a single file, `homestead-gate.html`, that opens straight from disk.)

## A room

```json
{
  "id": "garden",
  "name": "The Garden",
  "first": "Shown the first time you walk in.",
  "desc": [ { "if": {"phase": "First Frost"}, "text": "Frost on everything." },
            { "text": "Shown on later visits (first matching line wins)." } ],
  "art": [ ...shapes... ],
  "image": "art/garden.png",
  "hotspots": [ ... ],
  "exits": [ { "to": "compost", "label": "Up to the compost yard", "if": {...}, "blocked": "Why you can't go yet", "time": 0.5 } ],
  "friend": [ { "text": "Something your friend says here." } ]
}
```

- **image**: once you have the watercolor paintings (1536 x 1024), put them in an `art/` folder and set `"image"`. The painting replaces the placeholder `art` shapes. Hotspot rectangles use the same 1536 x 1024 coordinates.
- **friend**: your friend's lines in this room, cycled each time you Speak to them. The first chat per room each season raises Spirit. A line can hand you something: `"do": [{"give": "thermometer"}]`.

## A hotspot (a clickable thing)

```json
{
  "id": "barrow", "name": "Manure Barrow",
  "rect": [480, 790, 320, 150],
  "if": { "notFlag": "barrowGone" },
  "art": [ ...shapes drawn only while this hotspot exists... ],
  "actions": {
    "look": "Plain text works for simple things.",
    "take": [ { "if": {"has": "bucket"}, "text": "...", "do": [ ... ] },
              { "text": "Fallback when nothing above matched." } ],
    "use":  [ { "with": "bucket", "text": "You shovel a bucketful.", "do": [ {"swap": ["bucket", "manure_bucket"]} ] },
              { "with": "*", "text": "Any other item used on this." } ]
  }
}
```

The verbs are `look, take, use, open, close, speak, eat, make`. For each verb, the **first rule whose `if` passes** fires. With `use`, the rule also needs a matching `with` (an item id, or `*` for any item).

## Conditions (`if`)

| Condition | Meaning |
|---|---|
| `{"flag": "gateOpen"}` / `{"notFlag": "x"}` | a story flag is set or not set |
| `{"has": "bucket"}` / `{"hasAny": ["a","b"]}` / `{"notHas": "x"}` | inventory |
| `{"friend": true}` | your best friend has joined (use for two-person jobs) |
| `{"phase": "Early Summer"}` | it's this season **or later** |
| `{"before": "Early Summer"}` | it's earlier than this season |
| `{"phaseIs": "High Summer"}` | exactly this season |
| `{"count": ["layers", ">=", 3]}` | a counter |
| `{"meter": ["food", ">=", 5]}` | a meter |
| `{"elapsed": ["hotStart", 3]}` / `{"notElapsed": [...]}` | at least (or less than) N clock ticks since a `mark` |
| `{"skill": "garlic"}` | a skill has been learned |
| `{"not": {...}}`, `{"any": [...]}`, `{"all": [...]}` | combine conditions |

Several keys in one object must **all** be true.

## Effects (`do`)

| Effect | Does |
|---|---|
| `{"give": "item"}` / `{"take": "item"}` / `{"swap": ["a","b"]}` / `{"swapIf": ["a","b"]}` | inventory |
| `{"set": "flag"}` / `{"unset": "flag"}` | story flags |
| `{"inc": "counter"}` / `{"reset": "counter"}` | counters |
| `{"mark": "name"}` | remember the current time, for `elapsed` |
| `{"clock": 1}` | move the Season Clock (fractions are fine) |
| `{"meter": {"food": 2, "spirit": -1}}` | change meters |
| `{"skill": "id"}` | add a Notebook entry |
| `{"die": "deathId"}` | show a death screen; the player retries from the last save |
| `{"choice": {"prompt": "...", "options": [ {"text": "...", "then": [rules]} ]}}` | ask the player a question |
| `{"go": "room"}` | move the player |
| `{"text": "..."}` | print a line |

`{friend}` and `{Friend}` in any text become your friend's name.

## Rooms can react when you leave, and the world has events

- `"onLeave": [rules]` on a room runs every matching rule as you walk out. That's how leaving the goat gate open kills you, or how a forgotten headgate floods the lane.
- `"events"` in `config.json` fire once when their `if` is true (optionally only in a given `room`), such as the hail storm in High Summer or the chinook in Early Fall.

## Brushes (procedural painting)

Besides plain shapes, any art entry can be a brush that paints hundreds of strokes from a few numbers: `sky`, `range`, `flatirons`, `forest`, `pine`, `tree`, `grass`, `flowers`, `planks`, `plaster`, `stones`, `water`, `rays`, `motes`, `shadow`, `speckle`, `hay`, `soil`, `building`, `fence`, `path`, `rocks`, `bush`, `yucca`, `cactus`, `birds`, and the microscopic ones: `bg`, `glow`, `rods`, `cocci`, `yeast`, `hyphae`, `globules`, `bubbles`, `crystals`, `micelles`, `critter`. Parameters are listed at the top of `js/paint.js`. Brushes follow the season automatically (leaf color, snow on the peaks, frost on the grass).

## Micro rooms, quests, branching and endings

- A room with `"micro": true` is a microscopic world (shimmering frame, no music, a micro sound pad). Send the player there with the effect `{"shrink": "micro_soil"}`. An exit with `"to": "_return"` takes them back to wherever they shrank from.
- `config.json` `quests`: chapters shown in the Quest log, each with `title`, `text`, `show`, `done` and `steps`.
- `config.json` `events` can carry a `choice`, which is how the branching story beats work.
- `config.json` `endingList`: checked top to bottom; the first whose `if` matches (and whose `won` matches whether the winter stores were met) is the ending. `epilogue` lines show when their `if` is true.

## Sound

Each room can list `"ambient"` sounds: `wind`, `birds`, `creek`, `fire`, `goats`, `hens`, `crickets`, `drip`, `wood` (creaks), `room` (a quiet indoor hum). An entry can be conditional: `{"sound": "fire", "if": {"flag": "stoveLit"}}`. Set `"music": false` on a room that should stay quiet for reading. An effect `{"sound": "fiddle"}` plays the fiddle tune.

Text can show live meter values with `{food}`, `{water}`, `{warmth}` and `{spirit}`.

## Fact sources

Add `"source": "general"` to a skill in `skills.json` when it isn't from the book yet. The Notebook marks it with a dot and a note, so you can see which pages still need the book's words.

## Setting things down

Players set an item down with Take on it in their pack. It goes into a "Things you set down" pile in that room. This is built in; no content needed.

## Time

`config.json` sets `ticksPerPhase` (14) and `daysPerTick` (2). Five phases of 28 days gives about 140 days from Late Spring to First Frost, inside the 130-145 growing days for zone 5b. Walking between rooms costs `travelTime` (half a tick, about a day). So "turn every 5-7 days" is about every 2.5-3.5 ticks.

## Shapes (placeholder watercolor)

`{"rect": [x,y,w,h], "fill": "#c9a86a"}`, `{"ellipse": [cx,cy,rx,ry]}`, `{"circle": [cx,cy,r]}`, `{"poly": "x,y x,y ..."}`, `{"path": "M..."}`, `{"line": [x1,y1,x2,y2], "stroke": "#..", "width": 6}`, `{"group": [shapes]}`. Any shape can take `"if"` to appear only when its condition is true, plus `"opacity"`. The engine runs everything through a paper-and-wash filter, and tints the whole scene by season.

## Facts

Numbers and methods come from *Doing It With Your Best Friend*. When a room needs a skill the brief doesn't cover, paste the book section and it gets converted into hotspots, rules and Notebook entries.
