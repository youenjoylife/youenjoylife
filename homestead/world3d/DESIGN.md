# Homestead: design pillars and beat chart

The one page every decision is checked against. STORY.md holds the world and people; VOICE.md the words; this holds
what the game is for, how it should feel minute by minute, and what gets cut.

## Three pillars

Every feature, scene and line must serve at least one. If it serves none, it is cut.

1. **Wonder.** The land is more alive than it should be. Looking closely is always rewarded.
2. **Hands.** I learn by doing, with my hands, before anyone explains. The why comes after the try.
3. **Letting go.** Fear, control, the need to know, the name, the boots, and finally the game itself are put down.

## The big idea: the game lets go as I do

Shedding is not told; it is played. The interface and my kit thin out chapter by chapter, so by the end there is
only me, the land and the fire.

| Ch | What I still have | What goes, quietly, during this chapter |
|---|---|---|
| 1 | Compass, hints, need line, the ring of words, the loud mind, boots, coat, pack, full journal lines | Nothing yet. The mind is loudest here |
| 2 | All of the above | The compass needle starts to drift, then fades at the chapter's end ("I know where the water is now") |
| 3 | No compass | Hints on request only; the automatic glow stops |
| 4 | No automatic hints | The mind's thoughts thin to one or two per chapter |
| 5 | Quieter mind | The pack is left at the gathering place; I can hold only what my hands can |
| 6 | Hands only for carrying | The need line shortens to a word or two, then a glyph |
| 7 | A glyph for a need line | Boots, coat and name put down; the need line stops; journal lines shorten |
| 8 | Nothing | No ring, no words on screen until the very end. I already know |

## The loop that is the twist

What I make late is what I found early. Nobody explains it; the player realizes.

| Found in chapter 1 | Made by me in chapter 8 |
|---|---|
| The open hand carved into the tree, the size of my palm | I carve it, the last thing I do before I let go |
| The child's cairn I set a stone back on | Pim's game; I stack the first stone of it |
| The old fire pit and its ring of stones | The fire I leave for whoever comes next |
| The hidden hand drill | I hide it where I will find it |
| Someone else's smoke far off at dawn | My own fire, seen from the ridge |

## Emotional beat chart (the whole game)

| Ch | Place, who | The feeling I should leave with | The one moment that carries it |
|---|---|---|---|
| 1 | The woods, alone | Fear softening into the first peace | Sitting by a fire I made, and the mind going quiet |
| 2 | The stream, Tamsin then Orrin | Not alone after all; strange, wary relief | A person at a gate, solid in the middle, thin at the edges |
| 3 | The caves, Ilse, traces of Pim | Safety, and the ache of something lost | A child's painted pebble left exactly where I will look |
| 4 | The terraces, Fenn | Grief allowed, then growth | Soil that steams in my hands after the hail |
| 5 | The gathering place, Marta and Cade | Belonging; building with many hands | The round house standing whole for one evening of work |
| 6 | The high meadow, Sable and Oona | Awe; night as readable as day | The stars as a calendar, and an arrow never found |
| 7 | Shedding, all of them briefly | Gratitude and loosening | Giving each skill back by doing it once, alone |
| 8 | The old fire pit | Peace, recognition, release | Carving the hand. Then "Let go, and go in." |

## Chapter 1, cut to its strongest ten minutes

Something new every minute or two. Anything without a reason to look is cut.

| Min | Beat | Pillar | Feeling |
|---|---|---|---|
| 0 to 1 | Wake in the dark; ringing ears; light comes back; the carved hand fits my palm | Wonder | Dread, then a strange pull |
| 1 to 2 | The child's cairn, a stone set back; the mind is loud | Letting go (not yet) | Fear, small comfort |
| 2 to 3 | Grass and fluff into a tinder nest; birds lift | Hands | Absorbed |
| 3 to 4 | Tracks, a snapped twig, the doe | Wonder | Held breath |
| 4 to 6 | The meadow and the old fire pit; the hidden drill; reading the wind; the ember | Hands | Effort, then a catch of hope |
| 6 to 7 | Three woods: sulks, flares, holds (the night-wood choice) | Hands, Wonder | Curiosity |
| 7 to 8 | Sit. The mind goes quiet. "I have not thought anything for a while." | Letting go | The first peace |
| 8 to 9 | Dusk, the fox, the fox choice, sleep | Wonder | Tender, a new fear |
| 9 to 10 | First light shows what I chose; someone else's smoke far off; no one comes | Letting go | Relief, and a question that pulls me on |

**Candidates to cut or fold from chapter 1** (decide after the first real playtest): the separate ridge walk, the
long twig gathering, any line that explains a feeling after showing it, optional looks beyond three, the closing
card (move to a menu).

**Cut and folded (first pass, before the playtest):** the look out to the west is part of arriving at the edge of the
trees; the walk to the bare rock is gone (the tracks say where they stop, the twig is the next thing); the twigs and
the dry wood come off the dead tree together and go on the fire in one laying; fewer words after waking, at the fire
pit, at the ember, at dusk ("Night does not fall. It rises." is gone), at the bed and at first light; the sitting ends
on "I have not thought anything for a while." instead of saying the peace; three optional looks remain (the moss, the
combed pine, the rubbed sapling; the pen post, the dew line and a second valley view are cut). Every shared flag is
still set. The closing card stays until there is a menu to move it to. `W3D_REAL=1 node tests/play.js` prints the
chapter's length as a player who does not dawdle has it.

## The playtest that decides what is next

Hand a phone to five people who have not seen the game. Say only "play this." Watch, say nothing, note:
1. Where they hesitate for more than five seconds.
2. Where they smile, lean in or go quiet.
3. Where they look away or put it down.
4. What they say when it ends, unprompted.

Their hesitations are the fix list; their smiles are what to protect.

## Puzzle first (owner direction, supersedes earlier pacing notes where they clash)

The owner: "More mysterious. You wake, not sure where you are, and you solve a little puzzle at first, guided, then slowly the game unfolds. Always using the stories and information I've already written, tweaked so it starts to make sense. A person uncovering a wild magical world where these people once lived, learning about them by experiencing, curious, uncertain, slowly won over, meeting mysterious characters. Really puzzle based; you just happen to learn skills through the puzzles."

- **The core verb is solving.** Every beat is a small puzzle; the skill is what solving it teaches. Nothing is a chore of tapping the highlighted thing.
- **The first minute is a puzzle.** I wake somewhere I do not know (dark, close, half-buried in leaves or in a hollow). Getting out and getting my bearings is the first puzzle, guided gently by light, sound and one or two thoughts, never by instructions.
- **Guided, then less so.** Chapter 1's puzzles have one clear clue each in the world. By chapter 3, clues are spread out and combine. Hints on request always exist.
- **Puzzles come from the owner's writing.** Mine homestead/blend/story/*.js, homestead/content/rooms/*.json, homestead/content/skills.json and the earlier 2D game's skill mechanics for puzzles, objects, and lines; tweak them so they make sense in this world. No invented facts.
- **Learning the people through what they left.** Before I meet anyone, I learn them from their things: a gate latched twice, a jar labelled in two hands, a pebble painted by a child, a note half burnt. Each find is a clue in a puzzle and a piece of who they were.
- **Uncertain, then won over.** The mind doubts ("Someone lived here. Where did they go." "This is not safe."). Each solved puzzle answers a little and opens a little more of the world; the doubts thin as the place wins me over.
- **A good puzzle here:** uses what I have observed, can be solved two or three ways, fails softly and teaches, needs a thought not a tap, and ends with a small wonder (the world responds).

**Chapter 1, puzzle first (built).** Each beat is a puzzle; the skill is what it teaches.

| Min | Puzzle | Answers | Teaches | From |
|---|---|---|---|---|
| 0 to 1 | Out of the hollow under the roots, in the dark, muffled | toward the light through the dead branch; toward the bird past the leaves (the earth roof does not give) | reading light and sound; a hollow under roots stays dry | STORY.md 17 |
| 1 to 2 | The child's cairn, its top stone fallen | the flat stone; the painted pebble (the round one rolls) | flat ones low, small ones high | blend/story/ch1.js (the cairns) |
| 2 to 3 | Something dry after rain | the lee of a pine; last year's nest (the long grass is wet); then cattail fluff at its heart | where the dry is; the tinder bundle | skills.json `fire_plough`, blend/story/ch1.js |
| 3 to 4 | Where the doe went on past bare rock | a snapped twig; grass still getting up | tracking | the doe |
| 4 to 5 | A gate latched twice | latch and twine; over where the hedge sags; round its end | how the people thought; pale hairs: a goat that works latches | blend/story/animals.js (a goat works the latch with her lips) |
| 5 to 6 | Dry wood | the dead tree still standing; dead low twigs under pines (wood on the ground thuds) | dead standing wood is dry; dry wood rings | skills.json `firewood` |
| 6 to 7 | The hidden drill | the hand on a ring stone points; a path worn from a log; or just lift (the ash holds a burnt scrap) | the kit left for whoever comes next | skills.json `page_fire` (tone), `fire_plough` |
| 7 to 8 | The wind takes the smoke; three woods | grass or the combed pine; weigh, knock, burn | reading wind; choosing wood | as before |

The mind's thoughts come further apart with each puzzle solved. `node tests/wake.js` solves the first puzzle both ways.
