# AFTERGLOW: Design Notes

An 8-bit, first-person, verb-driven adventure in the spirit of the NES "MacVenture" games (Shadowgate and friends). It's playful, and every puzzle is real survival science.

## Premise
A Carrington-class solar storm knocks out the power grid for months. You, your kids Junie (8) and Theo (15), Grandma Rosa (72, a Hurricane Maria survivor), and Pepper the dog have to get through it with what's in the house and on the street.

## The world shifts
Each act is the same neighborhood, changed by time, season, and your earlier choices:

| Act | Title | When | Core lessons |
|---|---|---|---|
| I | The Dark Morning | Day 1, August, 5 AM | Light, gas leaks, storing water, the fridge rule, family plans, CO safety |
| II | The Long Hot Week | Day 12, heat wave | Filtering and disinfecting water, heat stroke, sanitation, ORS, barter, ham radio |
| III | First Frost | Day 74, 18°F | Layering, heating one room, fireplace safety, frozen pipes, hypothermia, stars |
| IV | Afterglow | Day 203, spring | Restoring power safely, backfeed, food and water after an outage, community |

Choices carry forward. Water stored in Act I sets how Act II starts. Planting the garden feeds Act III. Hollis's radio puts your street on the water-truck route.

## Many paths
Most problems have several solutions. Light: flashlight plus batteries from the TV remote, Junie's glow stick, solar garden lights, a crank flashlight, or a candle (risky). Water: the tap before pressure fails, the bathtub, the water heater, the toilet tank, or the rain barrel. Disinfecting: boiling, bleach, or SODIS. Fire: matches or a 9V battery with steel wool.

## Deaths teach
In true Shadowgate style you can die: a gas explosion, a generator in the garage, a car in the garage, a camp stove indoors, a grill indoors, a death-cap mushroom. Every death screen explains what really happens, adds a Field Guide page, and lets you rewind one move.

## Field Guide
There are 54 sourced pages (CDC, FEMA/Ready.gov, NOAA, WHO, USDA, and others), and they carry over between playthroughs. The final town-meeting quiz draws on the pages you've learned. The three endings (The Lighthouse, Home Fires, The Long Way Round) depend on community, knowledge, and health.

## Code layout
- `index.html`, `style.css`: the shell and the look
- `js/engine.js`: state, verbs, events, save/rewind
- `js/art.js`: procedural pixel-art SVG scenes
- `js/ui.js`: rendering and input
- `js/guide.js`: the Field Guide
- `js/items.js`, `js/act1.js` through `js/act4.js`: content
- `build.py`: bundles everything into one HTML file

## Ideas for expansion
- A "Leave or Stay" branch at the end of Act I (head to a relative's farm), with a separate Act II map
- Different disaster types per playthrough: flood, wildfire smoke, earthquake
- A barter economy across acts, and neighbor relationship arcs
- Chiptune music and a printable "family plan" sheet generated from your in-game choices
