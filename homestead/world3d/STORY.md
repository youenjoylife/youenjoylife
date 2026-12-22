# STORY.md: the bible for Homestead in 3D

Every later stage follows this file. It uses no em or en dashes, so lines can be copied into the game.
The owner's own words are quoted where they set the rule. Everything else is the plan built on them.

## 1. The whole thing in one breath

"It's a linear game where you just arrive on this big open expansive land. There's no gate."

I wake on the floor of a wood with my ears ringing. Something enormous has just ended, far away. I do not know what,
and nobody will ever tell me. I walk out onto a ridge and follow a deer trail. One at a time I meet the people who made
a life on this land together. They teach me what their hands know. They seem to know me. They are thin at the edges.

The truth, never said outright: I helped found this place. The people I meet are the ones I built it with, and they
are gone. Each of them is also a way of being that I still carry. Learning their skill, and choosing how I answer
them, is how I put that way down. At the end I see all of it one more time, whole, and let it go.

"You're not getting rewarded, you're getting rewilded."

## 2. The rules (hard)

1. **Voice.** First person, present tense, a journal read as it is written. Poetic, simple, never corny. Short
   sentences. A plain physical line, then a short one that turns it. Nobody lectures. Teachings live on things
   (carved, scratched, left under a stone), not in speeches.
2. **New writing is allowed.** But never invent words for the owner or the family from the books (Yoshua, Amiya,
   Aja). They may be mentioned only as the books mention them. The founders are new characters with new names.
3. **No real people's names.** No authors, no teachers. No state or nation names. No law or permit talk.
4. **The mystical is felt, never stated.** Nothing about quantum, manifestation or other dimensions as fact. Where
   the founders went is never explained. A player may believe they are ghosts, memories, or parts of one mind.
5. **The group** is a gentle intentional community with no leader. Never sinister. Never a lesson in following a
   guru. Some founders talk like gurus. The others tease them for it.
6. **No drugs,** with one exception the owner asked for: the mushroom (section 8). No best-friend character. No
   guardian dog.
7. **At most 3 choices** for anything. Use the books' numbers exactly, or use no number.
8. **No points, meters, loot or inventories of rewards.** Progress is seen in the body and the world (section 6).
9. **Never two prompts at once.** One ring, one line of words. A new verb is taught once, in a few words.
10. **Phones first, and smooth.** Reduced motion respected. No console errors. Night and interiors stay readable.
    The fire never fills the screen.
11. **One fixed arc.** Choices change small things (section 7). Everyone reaches the same ending.

## 3. The catastrophe

Kept vague and felt. It is a low sound at the very start (`api.memory`), a ringing in the ears that fades over the
first day, and a few sideways lines from the founders. The owner: "a humanity that has been lost, tortured with war
and disease and tech and greed." The game never shows it and never names a cause, a place or a date.

Allowed: "Far off, something very large is finishing." / "It was loud, and it is over." / an empty sky with no
roofs and no smoke. Not allowed: news, numbers, maps, weapons, bodies, blame.

Each founder carries one splinter of it as their own struggle (fear, grievance, grief, pride). That is the only way
the player learns what was lost.

## 4. The arc, in chapters

Each chapter is one day and one night on the land, one founder, one family of skills, and one widening of the world.
Each is a region file (`regions/a_woods.js`, `b_stream.js`, ...). Sign ids take the chapter's letter (`w_`, `s_`...).

| # | Chapter | Place | Who | What I learn | What opens |
|---|---|---|---|---|---|
| 1 | **The woods and the ridge** (built) | Forest floor, the ridge, a deer trail, the old fire pit, a round pen | Tamsin | Look, walk, touch, carry, combine, read a sign, sit still. Tinder, the hand drill, wind and smoke. Shut the gate | The far view. First sense back: I hear the stream |
| 2 | **The stream** | Down the west slope, willows, a ford, a fish weir | Orrin | Reading water, crossing, willow and cottonwood, taking only what I will eat | The far bank. I can see under water |
| 3 | **Caves and secret places** | A cold cave under the east hill, a spring box, a child's hiding places | Ilse, and traces of Pim | Keeping food through winter: cold, salt, crocks, a store that mice cannot enter. Certainty with wild food | Darkness stops being empty. The mushroom ring |
| 4 | **The terraces** | South-facing beds gone wild, a compost yard, a hail-torn frame | Fenn | Compost that heats, seed, reading weeds as a map, what hail leaves | Colours deepen. I see what is alive in soil |
| 5 | **The gathering place** | A half-fallen round house, the long table, the shared hearth, the oven | Marta and Cade | Cob, a living roof, the jar test, bread, many hands on one wall | The place rebuilds as I work. Others begin to appear together |
| 6 | **The high meadow** | Above the tree line, a hide frame, a ring of standing poles | Sable and Oona | The ethical hunt, hides, practice until it is boring. The sky as a calendar, drying herbs | Night becomes readable. I move without sound |
| 7 | **Shedding** | Back along the ridge, the other way | All of them, one at a time, briefly | Nothing new. I give each skill back by doing it once, alone | Coat, pack and name come off. Barefoot for good |
| 8 | **The last letting go** | The old fire pit where I began | Everyone at the ring, then no one | How to leave a fire for whoever comes next | The gate that was never there |

The gathering place (chapter 5) is the heart of "building this society with these people as it happens": each
founder I have met adds a seat, a wall, a pot or a row to it, and it is visible from the ridge from chapter 2 on,
a little more whole each time. In chapter 8 it is whole for one evening.

## 5. The founders

They are people first: warm, funny, wrong about things. Each has a way of doing things, a skill rooted in the
books, a struggle, a belief about the self that is also a part of me, and a way of hinting that they are gone and
that they know me. None is a cartoon of a type.

All of them are drawn the same way: solid in the middle, thin at the edges, thinner when I look away
(`paintMat({ ghost: true })`, and `uSolid` driven by where my eyes are). Animals near them are fully real.

| Founder | The type they are | Their way, and the skill | Their struggle | The self they stand for | How they give themselves away |
|---|---|---|---|---|---|
| **Tamsin**, the goat keeper | The hard practical one | Everything shut, checked, done twice. Goats, gates, milking by asking and not by pulling | She kept control because once she did not, and lost something. A goat cannot be told | "I am the one who holds it all together" | Cannot grip the gate. "You always did latch it twice. That part was me." Leaves no prints in the dew |
| **Orrin**, by the stream | The one who came because the world is broken | Says little. Does one thing all day. Reading water, the ford, leaving the old fish | Grievance. He is still arguing with a world that is not there to hear it | "I am the one who was right about them" | Casts no reflection in still water. Knows which stone I slip on before I step |
| **Ilse**, of the cold cave | The anxious one who prepares for the worst | Counts jars. Stores for three winters. Cold, salt, crocks, a mouse-proof store | Fear. There is never enough, even with the cave full | "I am the one who will be ready" | Her lamp gives no heat. She has a jar labelled in my handwriting |
| **Fenn**, on the terraces | The gentle nature lover | Talks to the beds. Trusts everything green. Compost, seed, weeds as a map | Hail took a whole garden once and she called it a gift before she had cried about it | "I am the one who is in harmony" | Walks the rows without bending a stem. Says "you dug this bed" |
| **Marta**, the builder | The self-sufficient one | Does it alone and does it well. Cob, the jar test, a living roof | Pride. The wall she built alone leaned | "I am the one who needs nobody" | Her handprints in the old cob are a size too small for her hands now. Mine fit beside them |
| **Cade**, at the hearth | The guru-ish one whose sanity I question | Speaks in sayings, half of them good. Fire, bread, the oven | He needs to be the one who knows. The others loved him and laughed at him | "I am the teacher" | Contradicts himself and is delighted. Quotes things I have not said yet |
| **Sable**, on the high meadow | The one who carries the war | Few words, exact hands. The hunt, hides, practice | What his hands did before this place | "I am what I have done" | The arrow he looses is never found. He will not say my old name |
| **Oona**, of the sky poles | The dreamy impractical one | Never finishes a fence. Knows every star. The calendar, herbs, dye | She trusted her visions over a fever once | "I am the one who sees" | Points at stars that are not up yet. Calls me by a name that turns out to be mine |
| **Pim**, the child | Nobody's type | Stacks small cairns, paints pebbles, hides things for me to find | None. She is waiting for someone to come back | What is left when the rest is put down: play | Heard, not seen, until the end. Her cairns are always one stone short |

A founder may help, may mislead by being wrong, may teach something that only half works. The player is allowed
to doubt them. One plain warning about unknown mushrooms is given early (Tamsin, chapter 1).

## 6. Rewilding: the only progression

Nothing is counted on screen. The player sees themselves and the world change.

| When | The body | The senses and the world |
|---|---|---|
| Ch 1 | Boots on, then a choice to leave them (`barefoot`). Bare feet step quieter and lower | The ringing in the ears fades. At first light the stream can be heard. Signs show from farther off (`sharp`) |
| Ch 2 | Sleeves pushed up. Hands wet, then cracked | I see through the surface of water. Fish, stones, the old ford |
| Ch 3 | Hands stained with ash and salt | The dark has shape. A lamp is optional |
| Ch 4 | Soil in the lines of the palms, for good | Colour deepens. Things that are alive glow a little |
| Ch 5 | Clay to the elbows. The coat left on a peg for the day | More than one founder visible at once |
| Ch 6 | No footstep sound on grass. Animals no longer bolt | Night is as readable as day. Stars are a calendar |
| Ch 7 | Barefoot whatever was chosen. Coat, pack, name put down | The need line at the top of the page grows shorter, then stops |
| Ch 8 | Hands only | No ring, no words. I already know |

Rules for it: a change is shown by a line in the journal, a change in the hands or the walker, a new sound, or
signs that were always there becoming visible. Some signs exist only for a changed body (`w_ground` needs bare feet).

### Shedding (hidden state)

Each founder's "way" is a part of me. A choice in their chapter can put a piece of it down. Kept as flags, never
shown as a number: `shed_control`, `shed_grievance`, `shed_fear`, `shed_harmony`, `shed_alone`, `shed_teacher`,
`shed_deeds`, `shed_seeing`. What it changes: one line in the journal at once, how that founder says goodbye, a
small visible thing in chapter 7, and how long that founder stays at the ring in chapter 8. Whatever is not shed
by choice is shed anyway in chapter 7, more slowly. Nobody is locked out of the ending.

Chapter 1 seed: answering Tamsin with silence sets `shed_control` ("You used to want it all written down.").

## 7. One arc, small branches

Choices never fork the story. They may change: where I sleep, which place I visit first within a chapter, what a
founder tells me, a small scene or a visual detail, and which of two skills I learn first.

- **Day and night.** Each chapter runs afternoon, dusk, night, first light. At night I choose where to lie down
  (two or three places). The place changes the dream, where I wake, and one thing I notice in the morning.
- **Dreams carry clues.** A dream is one or two pencilled lines, marked `{note:a dream}`. Chapter 1: by the fire
  I dream many hands round the ring, one pair mine. Under the pines I dream roots holding on to one another and
  someone latching gates. Later dreams show the gathering place whole, a seat kept empty, my own coat on a peg.
- **Animals answer stillness.** Each chapter has one animal that comes only if I sit still (fox, heron, a bat in
  the cave mouth, a toad, the swallows, an elk). How I meet it is a small choice.
- **Creative puzzles** use the skills and signs already learned, and several have more than one answer. Examples:
  cross the stream by the ford (read the water), by the fallen cottonwood (carry and place), or by waiting for
  the evening drop (sit still). Light a fire in the rain with what the cave keeps dry, or with what the snag
  keeps dry. Find Pim's hiding place by her cairns, or by her painted pebbles.

## 8. The mushroom (optional, the owner's request)

A ring of pale mushrooms is seen in the woods in chapter 1 ("I do not know them. I leave them where they are.").
In chapter 3 the same ring can be found again, and the player may choose to eat one. It is one of three choices
and the story goes on without it.

If eaten: night comes early, and a short vision plays. Surreal and beautiful, not funny, not frightening for long.
The trees are one tree. The trail is a line someone is drawing as I walk. The ring of logs is full, and every face
at the fire, turned to me, is briefly my own. Then first light, a dry mouth, and one clue kept: a seat at the ring
I know is mine.

Rules: no species, no features to identify it by, no amounts, no method, no claim that it is wise or safe. The
warning stands in the game ("Do not eat anything in these woods you cannot name."). Ilse's rule from the books
applies to all wild food and is said plainly in her chapter. The vision is a dream sequence, not a reward, and the
same clue arrives later without it.

## 9. The slow clues that I founded it

In order. Never more than a nudge. No founder says it.

1. An open hand is cut into a tree. My palm fits it. The same hand is on the fire ring and on the gatepost.
2. A child's cairn is one stone short, and the stone sits for me the first time.
3. My hands make a tinder nest, find the notch with a spindle, and drop a second latch I had not seen.
4. Fire tools were left under a flat stone "for whoever came next". The cloth is tied with my own knot.
5. One log at the ring is worn to the shape of someone sitting, and it fits me.
6. "You came down the top way. You always do." Every founder has one line like it.
7. I have slept here before. I do not know how I know.
8. A jar in the cave is labelled in my handwriting. A bed on the terraces is one I dug.
9. Handprints in the cob wall of the round house: theirs, a child's, and mine.
10. Pim's drawings on the wall show everyone, and a tall figure in my coat and my boots.
11. The founders are never seen by each other, only by me, until the last evening.
12. Around the ring there is a seat for each of them and one more.

## 10. The final scene

Evening at the old fire pit where the game began. I lay a fire the way my hands knew on the first day. One by one
they come up the deer trail and sit, each on their own log, each more solid than they have ever been. Nobody
explains anything. Cade starts a saying and does not finish it. Tamsin has latched every gate. Pim sets the last
stone on her cairn.

As night rises out of the valley they thin, without fuss, each at the moment I look at someone else. When I look
round the ring there are only logs, and my own shadow from the fire, alone, as it has been every night.

Then the turn, told only by what I do: I wrap the spindle and the board in the oiled cloth and put them under the
flat stone. I leave a twist of tinder dry in the cloth. I stand my boots by the ring, or they are already there
from the first morning. I cut nothing new into any tree. The hand was already mine.

I walk north along the deer trail, barefoot, with nothing in my hands. The need line is empty. Behind me, in the
woods where I woke, something stirs on the forest floor. Carved on the old beam of the round house, as in the
books: "Let go, and go in." The page turns. Begin again is offered, quietly.

Where they went, and where I am going, is not said.

## 11. What is in chapter 1 now (so later stages match it; reworked to section 19)

- **Puzzle first (DESIGN.md).** Every beat is a small puzzle with two or three answers, a soft failure and a small
  wonder: out of the hollow under the roots where I wake (toward the light, or toward the bird; the earth roof does not
  give), the cairn's top stone (the flat one, or the painted pebble; the round one rolls), something dry after rain
  (the lee of a pine, or last year's nest; the long grass is wet), where the doe went on past the rock (a snapped twig,
  or grass still getting up), a gate latched twice (latch and twine, over the sagging hedge, or round its end), dry wood
  (the dead tree standing, or the dead low twigs under the pines; the wood on the ground thuds), the hidden drill (the
  hand on a ring stone points, a path is worn from a log; the old ash holds only a burnt scrap), the wind, three woods.
- **The people, before I meet them,** learned from what they left: the carved hand, the cairn and the painted pebble,
  a gate latched twice with pale hairs in its twine, a scrap of a note burnt in the ash, a jar labelled DRY in two hands.
- **No people.** I wake in a world gone dark, alone. The doe, small birds, the fox, loose goats far off. At first light
  someone else's smoke goes up far down the ridge, and nobody comes. Tamsin is met at the start of chapter 2.
- **The loud mind** (`core/mind.js`): twelve short thoughts of fear, shown dim and unsteady in the journal's place when
  I am idle or sitting, quiet while my hands are busy, never the same twice in a row, fewer by morning.
- **Verbs taught, once each:** look, walk, touch, pick up and carry, use a held thing, combine two held things,
  read a sign, sit still. After that the ring and its few words are trusted.
- **Signs:** the dry lee (under roots and low boughs), deer tracks, a broken twig, wind in the grass, three woods (punky sulks, pine flares, apple holds), dusk
  rising from the valley, smoke direction, stillness, the sound of water. Two more only for sharper senses: lichen,
  warm ground (bare feet only).
- **Choices seen later:** the night's wood (apple: a coal bed at dawn, `banked`; pine: a cold grey ring, `out_`
  `pineNight`; punky: smoke all night and the fox stays out past it, `smoky`); the fox (`foxStay`, `foxHand`, or
  `foxFed`: she follows at a distance into chapter 2 and Tamsin remarks on her); where I sleep (`sleptFire`, or
  `sleptPines`: dry, and the doe crosses the meadow at first light).
- **Seeds planted:** the open hand (tree, ring stone; the gatepost in chapter 2), my palm fitting it (the one
  curiosity), the child's cairn and painted pebble, the tools left under the stone, the bread in my pocket, the
  stream as a sound, someone else's smoke.
- **The quiet end:** my own fire again, the loud thoughts gone quiet, and the take-it-outside card (dismissable).
- **Open questions in the book:** what happened before the woods, who cut the hand, who stacked the cairn, why my
  hands know, who latched the gate the first time, who sat round the fire, whose fire that is down the ridge.

## 12. For stage 2

Build chapter 2 as `regions/b_stream.js`: the walk down the west slope from the pen (the land already falls to the
stream at `streamX(z)`), Orrin, the ford puzzle with three answers, a night with two sleeping places, and the heron.
Move the save to carry `shed_*` forward. Give the hands their first visible change. Let the round house be seen,
small and broken, from the far bank.

## 13. Owner direction added during the build (every chapter must follow)

**The inner life of "I".** The person I play has their own stories, memories, questions and confusions, and works
through them while walking. This is not backstory dumped in text. It surfaces in small ways:
- Memory flickers, set off by things in the world: a smell of smoke, a goat bell, a child's cairn. One or two
  journal lines, sometimes cut off mid-thought, sometimes contradicting an earlier one.
- Questions I ask myself, kept on the "Things I don't know yet" page. Some are about the land, and some are about
  me: why my hands know this, who I was before the loud thing, why I am afraid of being alone.
- Confusions I carry and work through: a belief I hold early that a founder later makes me doubt, and something I
  remember wrongly until a place shows me otherwise.
- Each chapter resolves one confusion, leaves one open and adds one new, so the inner arc moves with the outer one.
- The shed_* choices colour these thoughts. A memory reads differently depending on what I have let go of.
- The memories are slow clues toward the twist (section 9): fragments of building this place, seen from the inside
  without knowing it yet.
- Never put invented words in the mouths of the owner or the family from the books.

**The hand-holding fades.** The game starts by holding my hand, then lets go a little at a time:
- Chapter 1: the full ring, a few words, and the need line with its why. Every new verb is taught once.
- Chapters 2 and 3: the ring appears only after I hesitate (about 8 to 12 seconds with no progress), and its words are
  shorter. The need line still shows, but the why becomes a thought rather than an instruction.
- Chapters 4 and 5: no ring by default. Hints come from the world instead: a sound, a glint, a founder's glance, a
  sign I already learned. After a long hesitation (about 25 seconds), a soft glow appears, with no words.
- Chapters 6 to 8: the need line turns into my own vaguer intentions ("I want to see the meadow at night"). I am
  trusted to work things out and puzzles have more than one answer. A gentle fallback hint stays available so no
  one gets stuck: a tap on the need line, or sitting still.
- Build this as one shared "guidance level" setting read by the ring, the teach text and the need line, so the
  fading is consistent everywhere.

**Feel and controls (from the owner's play):**
- The desktop cursor stays free. There is no automatic pointer lock, so the hand and the buttons can always be clicked.
- Moving the mouse turns the view everywhere except over real buttons.
- My own look always wins: the camera only guides my eyes when I stop moving it, and never fights me while I sit.
- Keep the small compass under the right-hand buttons.
- Clicking things must feel smooth:
  - a quick, soft, eased walk to the thing, with no stop-start
  - a clean reach of the hand
  - an instant small reaction from the thing (motion, sound, buzz)
  - no camera snaps
  - never two prompts at once

## 14. The owner's voice (read VOICE.md before writing any line)

The owner asked: "really be creative in pulling from all my words and books to use my language, way of relating,
thinking, no self path, characters etc". homestead/world3d/VOICE.md is the voice guide. It covers the owner's own
language and phrasing, how they relate to land, animals, people and family, how they think, the no-self path as they
walk it, a bank of verbatim quotes with their sources, and character seeds drawn from the books. Every founder, every
memory and every journal line is written in that voice. Use quotes only verbatim, and only where VOICE.md lists them.
If VOICE.md is not there yet when you start, git pull again before writing dialogue.

## 15. Keep the twist hidden (owner direction)

The owner: "don't make it so obvious that I've been here before, occasional curiosities but mostly you don't realize that until later."

- Chapters 1 to 5: no founder says or implies that I have been here before. No "you always", "this time", "you used to", "again", "you came back". Founders treat me as a newcomer they are oddly at ease with.
- What is allowed: at most ONE small curiosity per chapter that a player could easily miss and explain away (my hands know a knot a little too well, a mark the size of my palm, a goat that is not afraid of me). Never explained, never commented on by anyone.
- Chapter 6: two or three curiosities, still deniable; a founder may pause before answering a question.
- Chapters 7 and 8: the realization lands, quietly, as written in sections 9 and 10.
- One journal line at a time is shown. A founder's words appear in quotes and italics; "I" lines are plain.

## 16. Hands, puzzles and reading (owner direction)

The owner: "the text in general should be fixed, more readable. I like that you can interact with things, puzzles, pick things up, maybe even hold a few things at once. You are led but also have to figure things out; though the game feels linear you arrive at places and solve puzzles while learning."

- Every chapter: more things to pick up and look at; I can hold up to three at once (`api.hold/carry`), shown in the hands, and some puzzles need two held things together.
- Each place I arrive at has a puzzle I work out myself from what the founder taught and the signs, with more than one answer. The path leads me there; the solving is mine.
- Text is short and readable: one line at a time, large, high contrast, never over a busy part of the screen without its dark band.
- Hints on request: I can always ask for a hint when stuck (tap the need line, or ask the nearest founder or the land). Hints come in three steps: a nudge in the world (a glint, a sound), then a plain clue in the voice, then what to do. Asking is never punished and never counted.

## 17. Wonder: learning the land by looking (owner direction)

The owner: "I'd like more things that make you wonder, really learning about this environment and things in it, makes you look at the way the forest or water is, ask questions, teaches you through observation, through puzzles, through learning."

- Every place holds three to five small "look closer" things that reward attention: how moss grows thicker on one side of a trunk, how water slows and drops silt on the inside of a bend, which way the wind has bent the grass, ants carrying seeds before rain, where frost lingers, a hollow under roots that stays dry, bark rubbed by deer, how smoke leans before weather.
- Looking is its own action: tap a thing to look; "I" notices one true thing, then asks one question ("Why only this side?"). The answer is not given right away; it comes later from a founder, a sign, or from seeing the same thing elsewhere. Answered questions go into the signs book.
- Observations are used: at least one puzzle per place is solved by something I could only know from looking (the dry side, the slow water, the wind's direction).
- Real, plain natural facts only, gently put; no species identification for eating, no invented science. Wonder stays wonder: some questions never get answered.

## 18. Deeper: puzzles, people, hands (owner direction)

The owner: "puzzles should make you think, and be creative, think with your mind, there may be various ways to solve. Go deeper on the story, on my words, depth to characters, deeper on the graphics; I like the atmosphere but the hands and objects could be a lot better and more interactive feeling, like when you pick something up or click it. Go deep into zen wisdom but mix it with people, real people's stories, their characters, their conditioning, their troubles."

- Puzzles: each needs a thought, not a tap. Combine held things, use what I observed, read the land, try things that fail softly and teach. Two or three real solutions, each with its own small consequence. No pixel hunts, no guessing which word the game wants.
- People: every founder has a past life before the group (a job, a loss, a habit of mind), a conditioning they are still loosening (fear, control, grievance, needing to be right, needing to be liked), a trouble they have not solved, and a contradiction (they teach what they struggle with). Their stories come out in pieces, over chapters, and through what they do as much as what they say. They are ordinary and a little strange, never mouthpieces.
- Zen in plain clothes: the no-self path shows up in ordinary acts (carrying water, mending, waiting, failing), in the owner's words from VOICE.md used verbatim and sparingly, and in short exchanges where a question is answered with something to do. Never a lecture; never jargon; one turn of thought at a time.
- Hands and objects: picking up has weight (hands reach, close, lift with a small lag and settle); held things sway with walking; turning a thing over shows its other side; putting it down places it, it does not vanish. Every tap gets an instant response: a small press, a sound that fits the material, a soft buzz on phones. Objects are carved and painted with care: bevelled, hand-inked edges, warm rim light, wear marks. Hands show the body changing (dirt, scratches, calluses, sun).

## 19. Back to the story (owner decision, supersedes VISION.md's visit model)

The owner: "Because it's a game, it has to have a good story attached to it." The game is the story of waking and uncovering, with real learning inside it. VISION.md's skill-path ideas (wonder first, try it, learn why, take it outside) live on inside the chapters, not as a menu.

- **Alone for a long while.** Chapter 1 has no people at all. I wake; the world has gone dark and I do not know what happened. I find a meadow, a fire pit, I am drawn to it, I make the fire, I sit. Animals come (the doe, the fox, birds, loose goats far off) before any person does.
- **The mind is loud at first.** "I" has thoughts of fear and concern, short and real ("What if no one is left." "Did I do something."). They come when I am idle and go quiet when my hands are busy. Over the chapters they thin out; this is the shedding, felt, never explained.
- **The first person comes late** (start of chapter 2, or the very end of chapter 1 at a distance only: smoke, a figure who does not come closer). Then the world uncovers slowly: people, spaces, the old community that lived together.
- **The twist:** it was me all along. I started it; I am going through starting it again, learning to build, finding the spaces and the people. Hidden until chapters 7 and 8 (section 15 still holds).
- **Choices with consequences I can see:** at most 3 ways, each changes something visible later (the fire I built well keeps a bed of coals at dawn; the wood I wasted leaves me cold; the animal I fed follows me; the path I took leaves a different view).
- **Fun and engaging:** something new every minute or two (a sound, an animal, a discovery, a choice); small surprises; nothing long without a reason to look.
- Learning stays: the three woods burning differently, the wonder facts, the why, and an optional take-it-outside card at a chapter's quiet end.

## 20. More magical, more mystical (owner direction)

The owner: "more magical, mystical."

- The world glows a little more than it should: light that pools and breathes, motes that drift toward what matters, a soft halo on things touched by attention, colours that deepen when I am still.
- Small impossible moments, never explained and never threatening: the fire answers my breath; a ring of mushrooms hums when I stand in it; water runs uphill for one breath; leaves fall upward at dusk; the doe's tracks glow faintly before I have learned to read them; birdsong that seems to finish my thought.
- Stillness is rewarded with wonder: sitting long enough makes the world shimmer and reveal one hidden thing.
- Sound carries the magic: a held tone under the wind, chimes that are almost birds, the land's low hum when something is right.
- Restraint: it stays felt and ambiguous; the game never says magic is real. One strong moment beats ten small ones.

What is in, chapters 1 to 3 (world/magic.js): light that pools and breathes, shafts through the canopy, motes that lean toward the next thing, a soft halo on what I look at, colours that deepen when I am still, a shimmer at the edges of my eyes at dusk and first light, a slow haze across the night sky, a held tone under the wind, chimes that are almost birds, and the land's low hum when a fire catches or a thing is worked out. Stillness (about twelve seconds, outdoors, once per place) shows one hidden thing: the ring round the pale mushrooms in the first woods, the willow's ring by the stream, the pale ring by the cave, or elsewhere a ring in the grass or a faint path toward what is next. The one impossible moment of each chapter, never explained: the new fire breathes back, once (chapter 1); the weir, mended, runs uphill for one breath (chapter 2); the ochre hands are warm while my palm is near them (chapter 3).
