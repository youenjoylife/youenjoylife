# SCRIPT.md: Homestead, the scenes

The full game script for `homestead/scenes/`, a design document and not code. Chapter 1 is built (`ch1.js`,
`engine.js`, `ghosts.js`). This file says what every later chapter holds, what the player chooses, what those
choices change, and how the whole game slowly changes the one playing it.

Read it with `homestead/world3d/STORY.md`, `VOICE.md` and `DESIGN.md`. STORY.md wins a disagreement unless this
file names the owner direction that changed it. No em or en dashes appear here.

The owner's brief for this script, in short (their words): "you keep making choices, i like that, the fire, the
shoes, there are these small choices that change how the game goes for you." / "you could play the game 100 times
and have different outcomes." / "i want this thread of non dual slowly start to happen." / "as the game goes on,
naturally the character starts to trust more and more." / "the game is linear in that way but the story does
change, especially you change as you go through the game."

And the newest direction (owner, relayed): "the ghosts shouldn't be actual ghosts, but like mysterious creatures,
moments, you can't tell if real or not."

---

## 0. Ground rules this script adds

1. **The presences are not ghosts.** What `ghosts.js` draws is, from now on, a *presence*: a moment or a creature made
   of the world's own stuff (heat shimmer, water light, smoke, leaf, mote, frost, shadow, ash). It might be the people
   who lived here. It might be the light. It resolves into an ordinary thing when looked at straight (a heat haze over
   a stone, a heron's reflection, a coat on a peg, a curl of smoke). Nothing in the game ever says what it is. The
   player may believe it is a memory, a creature, a trick of the eye, or nothing. The code name `ghost` can stay; the
   word never appears on screen.
2. **The people are people.** The founders (STORY.md section 5) are met as living people from chapter 2 on, solid and
   ordinary, warm, funny, wrong about things. They are a little hard to hold in the eye at the edges, as STORY.md
   has it, and that is all; it is never remarked on by anyone but "I", and only as a passing oddity.
3. **People do not say invented words.** The owner: dialogue only from owner text; where none exists, they show rather
   than say. VOICE.md section 5 also keeps the owner's lines out of a founder's mouth. So a founder asks and answers
   with the body (a look, a held-out cup, a tap on a latch, a chin toward the water), and the owner's words live on the
   things they keep: carved, chalked, pencilled, burned. The founder lines invented in VOICE.md sections 6 and 8 and in
   `world3d/regions/b_stream.js` and `c_caves.js` are not used here; their beats are turned into gestures. Sounds are
   allowed: a laugh, a hum, a count under the breath with no words heard.
4. **The family from the books does not appear**, by name or otherwise.
5. **"I" is new writing** (STORY.md rule 2): first person, present tense, short lines, a plain physical line then a short
   turn. `{note:...}` is a pencilled aside. `~~...~~` is a struck word.
6. STORY.md section 2 and VOICE.md section 9 hold in full. Hunting and blood are allowed, done with respect, with no gore.
7. **The twist stays hidden** (STORY.md section 15): chapters 1 to 5 hold one deniable curiosity each, chapter 6 two or
   three, chapters 7 and 8 let it land.
8. **Nothing is counted on screen** (STORY.md rule 8). The meters below are hidden. The player sees them only as the
   world, the body and the lines.

---

## 1. The spine

Linear, eight chapters, each one day and one night (STORY.md section 4, DESIGN.md beat chart). Every player walks the
same road. What changes is how it looks, sounds and feels, and who walks it.

| Ch | Place, who | I leave with (DESIGN.md) | The one curiosity (twist budget) | What goes (DESIGN.md "the game lets go") |
|---|---|---|---|---|
| 1 | The woods and the ridge, alone (built) | Fear softening into the first peace | My palm fits the carved hand | Nothing yet. The mind is loudest |
| 2 | The pen and the stream, Tamsin then Orrin | Not alone after all; wary relief | The knot at the weir is tied before I look at it | The compass drifts, then fades |
| 3 | The cold cave, Ilse, traces of Pim | Safety, and an ache for something lost | A jar labelled PLUMS in a hand I nearly know | Hints on request only |
| 4 | The terraces, Fenn | Grief allowed, then growth | The spade fits my foot | Automatic hints; the mind thins |
| 5 | The gathering place, Marta and Cade | Belonging, many hands | Three sizes of handprint in the wall, one fits mine | The pack is left on a peg |
| 6 | The high meadow, Sable and Oona | Awe; the night readable | An arrow never found; a pause before a name; a star not up yet | The need line shortens to a glyph |
| 7 | Shedding, back along the ridge | Gratitude, loosening | It lands: the drawings, the jar, the seat | Boots, coat, name; the need line stops |
| 8 | The old fire pit | Peace, recognition, release | Everything at once, quietly | No ring, no words until the end |

Scene ids follow ch1.js (`hollow`, `wood`, `cairn` ...). Later chapters prefix the chapter letter.

- **Ch 1 (built):** hollow, wood, cairn, pine, seep, rock, hedge, ring, hearth, night, dawn.
- **Ch 2:** b_slope, b_pen, b_stand, b_west, b_ford, b_weir, b_basket, b_pool, b_night, b_dawn.
- **Ch 3:** c_ridge, c_east, c_trail, c_mouth, c_box, c_store, c_shelf, c_rain, c_ring, c_night, c_dawn.
- **Ch 4:** d_frame, d_heap, d_beds, d_seed, d_greens, d_hail, d_toad, d_night, d_dawn.
- **Ch 5:** e_approach, e_jar, e_cob, e_wall, e_oven, e_table, e_hens, e_night, e_dawn.
- **Ch 6:** f_climb, f_target, f_poles, f_stalk, f_moment, f_dress, f_frame, f_fire, f_night, f_dawn.
- **Ch 7:** g_meadow, g_round, g_terrace, g_cave, g_stream, g_pen, g_ridge.
- **Ch 8:** h_ring.

---

## 2. The state model

Small on purpose: four hidden meters, one band, one drift, and named flags. All live in `S.f` so the save already
carries them.

### 2.1 The four meters

| Meter | Key | Range, start | What it is | What raises it | What lowers it |
|---|---|---|---|---|---|
| Trust and fear | `S.f.m.t` | 0 to 10, starts 2 | How I see: the same world as a threat or as a company | Sitting still, asking, answering with my hands, letting an animal come | Choosing a wall: smoke to keep things off, agreeing with a grievance, turning away |
| Feet and body | `S.f.feet` + `S.f.m.sole` + `S.f.m.blis` | feet `'boots'` or `'bare'`; sole 0 to 3; blis 0 to 3 | Barefoot toughening against boots blistering | Bare: each hurt that heals adds sole. Boots: each long or wet stretch adds blis | Nothing lowers them; they turn into a moment (section 3.1) |
| Shared and kept | `S.f.m.sh` | -5 to +5, starts 0 | What I do with what I have | Giving food, leaving the second teat, leaving the old fish, a row for the crows | Keeping: the big fish, all the milk, the bread for the road. Keeping is never punished |
| Open and closed to food | `S.f.m.ta` | 0 to 6, starts 0 | How far I let food in: disgust, then curiosity, then benefit | Tasting what was offered: warm milk, the sour clabber, the bitter leaf, the heart | Nothing lowers it. Refusing leaves it where it is, and the food comes round again later |

Each move is plus or minus 1, never more. No single choice decides anything.

### 2.2 The band, and the drift that brings everyone home

`band(t)`: 0 to 3 is **fear**, 4 to 6 is **wary**, 7 to 10 is **open**. The band is what the rest of the game reads.

**The drift.** At the start of every chapter from 2 on, `t += 1` whatever I did. Fear is allowed, and it is never the
whole game: a player who chooses every wall still reaches open by chapter 7 (start 2, minus a few, plus 6 drifts).
A player who sits, asks and shares reaches it by chapter 3. `S.f.openAt` keeps the chapter in which the band first
became open; it is the main thing the ending reads (section 7).

Fear choices always give something real, so nobody is steered: the pine fire is bright, the smoke keeps the night off,
boots are fast, the kept fish feeds me for two chapters. Trust choices are slower and stranger. Neither is scored.

### 2.3 What the band changes

| Thing | Fear | Wary | Open |
|---|---|---|---|
| Colour (sky.js mood mix) | Mixed toward the cool `under` mood: lower saturation, longer blue shadows, edges inked darker | The chapter's own mood, unmixed | Mixed a little toward `ember`: warm rims on things, motes lean toward what is next (STORY.md section 20) |
| Sound | Wind and water up, the held tone off, birds stop when I look | As built | The held tone under the wind, chimes that are almost birds, the land's low hum when a thing is worked out |
| Presences (section 5.1) | At the very edge of the view, sharp outlines, quick; they read as something watching. They go the instant I look | As built in ghosts.js | Softer, slower, nearer; they may hold half a breath when I look, and they read as company or memory |
| People's edges | The edges flicker and I keep a thing between us (a gate, the water) | As built | The edges let the light through and I stop noticing |
| Animals | Approach distance doubled; the doe shows only her white rump | As built | Half the distance; the fox lies down; the goats come to the fence |
| The loud mind | A thought at every idle stretch (about 16 seconds), from the fear list | One in three idles, half of them questions | Rare, one word or a plain noticing ("Warm." "Still here.") |
| Lines | The fear line of a pair (section 4.2) | The fear line struck, then the open one: `~~She wants what I carry.~~ She is cold too.` | The open line |
| Hints | Step two is guarded: "{note:careful. look before I touch}" | As written | Step two is lighter: "{note:it is not hiding. look again}" |

### 2.4 The flags

Chapter 1 flags already set by `ch1.js` keep their names. New ones, by chapter:

- **Feet:** `barefoot`, `booted` (ch1); `b_wadeBoots`, `b_bootsCarried` (ch2); `d_thorn`, `d_thornOut` (ch4);
  `e_bootStuck`, `e_trodBare` (ch5); `f_ankle` (ch6); `g_bootsDown` (ch7).
- **Fox:** `foxStay`, `foxHand`, `foxFed` (ch1); `b_foxFish` (ch2); `c_foxDen` (ch3); `e_hensShut`, `e_hensNet`,
  `e_hensLeft` (ch5); `f_foxGut` (ch6).
- **Food:** `b_milkWarm`, `b_milkCold` (ch2); `b_bloodSelf`, `b_bloodWatched`, `b_fishWhole` (ch2); `c_clabberTasted`,
  `c_curdSet` (ch3); `d_leafRaw`, `d_leafCooked` (ch4); `e_breadSeats`, `e_breadHere`, `e_heelKept` (ch5);
  `f_heartFire`, `f_heartPan`, `f_heartGiven` (ch6).
- **Sharing:** `b_kidSide`, `b_bothSides` (ch2); `fishLeft`, `fishKept` (ch2, as in b_stream.js); `b_stoneFish` (ch2);
  `c_tinLeft`, `c_tinTaken`, `c_tinGift` (ch3); `d_crowRow`, `d_crowNet`, `d_crowChased` (ch4).
- **Answers to people:** `b_tamAsk`, `shed_control`, `b_goatsWatched` (ch2 Tamsin); `b_agreed`, `shed_grievance`,
  `b_wove` (ch2 Orrin); `c_enough`, `c_counted`, `shed_fear` (ch3); `d_smiled`, `shed_harmony`, `d_looked` (ch4);
  `e_martaLeft`, `shed_alone`, `e_clayHeld` (ch5); `e_finished`, `shed_teacher`, `e_swept` (ch5); `f_knife`,
  `f_legs`, `shed_deeds` (ch6); `f_lookedStar`, `f_corrected`, `shed_seeing` (ch6).
- **Ways through:** one flag per puzzle naming the answer used (`b_ford` = `stones` / `limb` / `wait`, `c_mouse`, `c_dry` ...), read in ch 7.
- **Dreams:** one flag per sleeping place, as ch1's `sleptFire` / `sleptPines`; `mushroom`, `mushroomLeft`, `mushroomAsked`.

### 2.5 Shape in code

A small `scenes/meters.js`, read by every chapter and by ghosts.js:

```
m(k, d)        add d to meter k, clamp, save; m('t', +1)
band()         'fear' | 'wary' | 'open' from S.f.m.t
drift(ch)      once per chapter start: t += 1; if band() == 'open' and !S.f.openAt, S.f.openAt = ch
two(f, o)      pick a line for the band: two('She wants what I carry.', 'She is cold too.')
feetK()        glide time multiplier: boots 0.85, bare 1.25 at sole 0, 1.1 at sole 1, 1.0 at sole 2 and up
presence()     { edge, hold, near, warm } numbers for ghosts.js (section 5.1)
```

A choice in `choose()` already takes `set`. Add `m: { t: 1, sh: 1 }` to an action and `run()` passes it to `m()`.
Debug flags in the address, like the others: `?t=8`, `?feet=bare`, `?sh=3`, `?ta=4`.

---

## 3. The choice threads

Every choice: where it happens, at most 3 options, what each sets, and what I see later.

### 3.1 Boots or barefoot (the whole game)

The owner: "when you decide to ditch your shoes, the game changes, you are barefoot, and you step on things that hurt
your feet, but also if you keep shoes/boots on, that also affects the game, like the boots start to blister, but you
can move faster, but you risk injury, and later get one with the boots, barefoot it's a different game experience."

The choice is made once in chapter 1 (`bootsPage` at first light: "Leave the boots here" / "Put the boots back on").
Booted players are offered it again only by the world: a ford, a clay pit, a scree. Chapter 7 takes the boots off for
everyone. The game is never better one way. It is a different game.

| Ch | Barefoot | Booted |
|---|---|---|
| 1 | "The ground is not quiet any more." The boots stay standing by the ring, empty, for the rest of the game (`bootsT`, already built) | "They are stiff, and smaller than I remember. Not yet. Soon, maybe." (built) |
| 2 slope | Thistles. Glides slower (`feetK` 1.25). "Every third step is a decision." A sign only bare feet get: the grass is warm where the sun has been, cold where it has not, and the warm line leads round the scree to the goat path | Glides quicker (0.85). "The boots take the slope for me." blis +1: "Something hot starts on my left heel, the size of a coin." |
| 2 ford | My toes find the rocking third stone before my weight does (a free clue on the stones answer). Cold to the bone, then nothing. sole +1 | Choice: wade in the boots (`b_wadeBoots`: quick across, blis +1, "They fill. Every step after this squelches.") or take them off and carry them (`b_bootsCarried`: slow, the stones hurt, sole +1, laced on again on the far bank) |
| 3 cave | The cold that comes out of the cave runs along the floor like water over my feet: a clue to the spring box that booted players must find by the leaning ferns. A sharp flake of stone in the rain: "I find it with my heel. I find it again with my other heel." | Rain soaks the boots through; blis +1 (now 2 or 3). "The left heel has opened. I walk on the outside of that foot." Booted players reach the cave before the rain gets heavy: the dry tinder is drier, one less step to the fire |
| 4 terraces | A thorn (`d_thorn`). It must come out before I can work: puzzle with three answers (Fenn's needle on her sleeve, sitting and working it out with a fingernail, the sap of a broken stem to soften it and squeeze). Then sole +1 (usually 2): "The soles have gone to something like leather. My feet found that out before I did." | The spade: "The spade goes in to the hilt under my boot." Digging is one step shorter. If blis is 3, the heel bursts here: one place played at half pace, and a line I cannot hurry: "I sit on the edge of the bed with the boot off and my heel in the air, and the bed gets dug by someone else's patience." |
| 5 cob | Treading the cob is a barefoot thing, as the book has it (`cob`: "Tread it 20-30 minutes a batch"). My prints go into the clay beside other prints, a child's, a broad one, a long narrow one (`e_trodBare`). The belonging moment | The clay takes a boot and keeps it (`e_bootStuck`). Choice: pull it out and tread on in boots (slow, heavy, comic), or take both off and tread (prints join the others, same moment as barefoot, one scene late) |
| 6 climb | sole 3: "No footstep sound on grass" (STORY.md section 6). The stalk can be walked straight in (section 6, ch 6) | Fast up the scree to catch the last light, and then the ankle (`f_ankle`): a stone turns. The injury the owner asked for. I cannot walk on for a while, so the stalk becomes sitting: the only way left is to be still, and the elk comes to the still one. Pain turned into the stillness answer |
| 7 | The soles carry me without a thought. The boots I left in ch1 are found by the ring with last year's nest in one of them | Boots off for good at the pen gate (`g_bootsDown`), set side by side. Soft feet on the ridge. "It hurts. It is only the ground arriving." The ridge does in a chapter what bare feet did in six |
| 8 | "North, barefoot, nothing in my hands. The ground is warm where it has always been warm." (VOICE.md section 8, new writing) | The same line, and one more: "My feet are new at this. So is everything." |

### 3.2 The fox

Set in chapter 1 (`foxPage`). The fox is fully solid, never a symbol, not tame. Feeding has costs as well as gifts.

| Ch | `foxFed` | `foxHand` | `foxStay` | None of these (smoky night) |
|---|---|---|---|---|
| 1 | Built: curled at the trees at dawn, follows at a distance | Built: reads the air above my hand | Built: lies down, two of us at the fire | She stays out past the smoke |
| 2 | Follows down to the pen. Tamsin looks from the fox to me and taps the bread-crumb pocket of my coat with one finger, then shakes her head once: one gesture, no words. Choice at the pool: give her a fish (`b_foxFish`, sh +1) | At the pen she sniffs my hand again, then the goats', and goes | Seen once on the far bank at dusk | Not seen |
| 3 | Sleeps in the den under the roots where Pim hid the tin (`c_foxDen`); I must reach past her: she lets me | Her prints over mine on the mud path | Her eyes at the cave mouth at night | Her bark, far off |
| 4 | Steals one seed potato and buries it. The crows tell on her | Watches the crows with me | | |
| 5 | Stalks the hens at dusk (the books: a fox was seen stalking the chickens, `book_check/animals.json` fox_raccoon_hawk). Puzzle with three answers (section 6, ch 5). The cost of being followed | Sits on the wall top and watches the hens and does nothing | | |
| 6 | Waits at the gut pile with the ravens; choice to leave her a share (`f_foxGut`) | | | Her bark on the high ridge |
| 8 | Curls by the ring. When I walk north she follows to the end of the trees, stops, and looks back toward the woods where something stirs | She stands at the edge of the trees and watches me go | She is on the ridge in the last light | Far off on the ridge, wild, watching the woods where something stirs |

### 3.3 Food: disgust, then curiosity, then benefit

The owner: "Maybe at first you are freaked out by the blood, but slowly you try it and see its benefits."

How the owner sees food, as the script uses it (all from VOICE.md section 2 and the books): food is intimate; it is
eaten after the work, slowly, with dirty hands, together; nothing is wasted ("life nourishing life, nothing wasted,
everything returned." VOICE.md section 5, from the site's animal processing page); the animals are kept close,
laughed with, fed every day, and eaten, with no contradiction felt; death is part of a circle that feeds itself; the
microbes are friends and I am their host. The line on the long table (chapter 5), carved: "Eating, is it not
incredibly intimate? And yet how often do we eat while doing a million other things?" (VOICE.md section 5, site,
private classes).

**Benefit is felt, never claimed.** No health claims, no medical lines. The benefit shows as the body and the world:
warm until noon, a night that is shorter, hands steadier on the drill, the goats coming to me because I smell of
milk and smoke, a sleep without the dream of the noise.

| Thread | Disgust (first offer) | Curiosity | Benefit |
|---|---|---|---|
| **Blood and meat** | Ch 2, the fish. "Blood to the wrist. I want it off me." Choice: clean them myself (`b_bloodSelf`, ta +1), watch the hands at the weir first and then do it (`b_bloodWatched`, t +1, ta +1), cook them whole (`b_fishWhole`, "Bitter at the middle. I eat round it.") | Ch 3, salt and brine at the spring box: "The brine itself is the protection." (VOICE.md, SK `kraut`) chalked on the crock. The fish go under the brine and stop being something that rots | Ch 6, the heart and liver eaten the day of the harvest (book: `book_check/animals.json` deer, B1 p.370-371). Choice: by the fire on a green stick (`f_heartFire`, ta +1), in the pan with fat (`f_heartPan`, ta +1), or given back to the land and the ravens (`f_heartGiven`, sh +1). Open line: "It is still warm. It was running this morning. I eat it slowly and nobody says anything, and the cold does not reach me all night." |
| **Goat milk and cheese** | Ch 2, milk warm from the doe. "Warm. It is still her temperature. I nearly put it down." Choice: drink it warm (`b_milkWarm`, ta +1) or cool it in the stream to carry (`b_milkCold`) | Ch 3, milk carried warm too long has soured: clabber. On the crock lid, chalked: "if something smells bad... it is bad." (VOICE.md, SK `food_safety`). It does not smell bad. It smells sour and clean. Taste it (`c_clabberTasted`, ta +1). Then the rennet in salt on the shelf, from the fourth stomach of a nursing kid (SK `rennet`): "I put it down. I pick it up again." The curd sets with a clean break (`c_curdSet`) | Ch 5, white butter and young cheese on the long table; ch 7, the wheel in the cave has a rind as if months had gone by (never explained); ch 8, a piece of it in the cloth under the stone |
| **Foraged** | Ch 1, the pale mushrooms, left (built). Ch 3, Ilse's slate: "Not pretty sure. Not it looks like. Certain." (VOICE.md, SK `forage_greens`) | Ch 4, a young dandelion leaf, the one plant I am certain of because Fenn shows it whole, root to flower. Bitter. Choice: raw (`d_leafRaw`, ta +1), wilted in the pan (`d_leafCooked`, ta +1), leave it | Ch 6, serviceberries on the high slope, the first fruit (SK `forage_berries`), sweet raw. Taste is open by now for most players; the line is plain joy |
| **Bread and fat** | Ch 1, the heel of bread in the coat pocket I do not remember (built) | Ch 5, the starter that was neglected comes back: scoop off the top, feed what is underneath (SK `micro_starter`) | Ch 5 the oven bread broken at the table; ch 6 fat rendered low and slow into tallow; ch 7 a tallow candle lights the cave; ch 8 a heel of bread goes into the coat pocket, deep |

Taste also colours the world. At ta 0 to 1, smells are named as warnings ("sour", "rank"). At ta 2 to 3, as
questions ("What is that, under the smoke?"). At ta 4 and up, as places: a finished heap "smells like a forest floor"
(SK `compost_finished`), the meat of iron and grass, the milk of the hill.

### 3.4 Sharing and keeping

Neither is better. Sharing makes the world crowd round me; keeping makes the store full and the ending a giving.

| Ch | Where | Share | Keep | What I see later |
|---|---|---|---|---|
| 1 | Fox at the fire | Share the bread (`foxFed`, sh +1) | Stay still, or a hand (built) | The fox's thread (3.2). A fed fox means no bread for me at dawn: "I am hungry. It is a clean, plain feeling." |
| 2 | The milking stand | Leave one side for the kid, as the books do before weaning: one teat for us, one for them (`b_kidSide`, sh +1; book_check animals.json dairy_goats, B1 p.248) | Milk both sides out (`b_bothSides`): more milk, a kid yelling | Kid side: in ch 7 the skittish doe steps onto the stand by herself. Both: more milk, so more cheese in ch 3 and ch 5 |
| 2 | The basket | Leave the old fish (`fishLeft`, sh +1) | Keep her (`fishKept`) | Left: in ch 7 the shallows at the weir are full of fry. Kept: Ilse salts her; she is on the long table in ch 5 and a piece of her is in the cloth in ch 8 |
| 2 | At the pool | Leave a fish on the flat stone by his place (`b_stoneFish`, sh +1); or the fox's (`b_foxFish`) | Eat both | Stone fish: at dawn it is gone and there are three-toed prints in the mud round the stone, a bird's, a heron's: or something else's |
| 3 | Pim's tin under the roots | Leave something of mine in it, the twine or a fishbone hook (`c_tinGift`, sh +1) | Take the painted pebble (`c_tinTaken`) | Gift: in ch 7 the tin holds my twine, wound neatly, and a pebble painted with very large feet. Taken: the pebble is in my strip all game; in ch 8 I set it on her cairn as the last stone |
| 4 | Crows on the seed row | Leave one row for them (`d_crowRow`, sh +1) | Cover it (`d_crowNet`, the book's way: net or cover seed rows, SK `crows`) or chase them (`d_crowChased`) | Crows remember faces for years (SK `crows`). Row: in ch 6 they go up off the scree where the fallen deer lies, showing me. Net: neutral. Chased: they scold me down the valley in ch 5 and 6, same words either way (section 4.2) |
| 5 | The long table | Break the loaf into a piece for every seat, and one more (`e_breadSeats`, sh +1) | Eat with whoever is here (`e_breadHere`); or keep the heel for the road (`e_heelKept`) | Seats: the empty one is the curiosity that ch 8 answers. Heel: it goes into the coat pocket in ch 8, closing the loop with ch 1 |
| 6 | The gut pile | Leave it for ravens, coyotes and the rest, as the book does (`book_check/animals.json` coyote, B1 p.370) | Carry it down for the heap | Ravens and coyotes at night either way; the open line in fear and open band differs (section 4.2) |

### 3.5 How I answer people

The owner: "when people speak with you you start to see the truth of things or you stay in the fear, in some
scenarios you trust the people or animals, others you fear." People here ask with their bodies. I answer with
three ways that recur through the game, so a player learns their own habit and can break it:

- **The wall:** agree, reassure, do it their way, finish their sentence. Keeps their grip and mine. t +0.
- **The question:** ask, with my words or my open hands. t +1.
- **The hands:** say nothing and do the chore beside them. Sets that founder's `shed_*` (STORY.md section 6). t +1.

| Ch | Who asks, and how | The wall | The question | The hands |
|---|---|---|---|---|
| 2 | **Tamsin** at the gate. I ask her: "What happened? Out there." She looks at the goats a long time. Then she tips her chin at them | Ask again, louder (`b_tamAsk`): she points at the goats again. The question goes on my Things I don't know page and the mind keeps it | Say nothing (`shed_control`, as STORY.md section 6 seeds it) | Lean on the gate and watch the goats with her (`b_goatsWatched`): the lead doe lips my sleeve. In ch 5 she has followed me down the valley and is on the living roof eating the yarrow |
| 2 | **Orrin** at the weir: his chin toward downstream, a hand chopping the air at the water, then he looks at me, waiting to be agreed with | Nod (`b_agreed`): he goes back to weaving and nothing is different. "Being right does not hold water." (new line, after b_stream.js) | Open my hands, palms up: who? (`shed_grievance`): his hands stop | Pick up a withy and weave beside him (`b_wove`): the curiosity of the chapter, the knot done before I look |
| 3 | **Ilse** holds a jar up to me and shakes it, eyebrows raised: is it enough? | Nod hard (`c_enough`): she breathes once, and counts again | Count with her, out loud (`c_counted`): we get the same number twice, and she starts a third time | Put my hand over hers on the jar (`shed_fear`) |
| 4 | **Fenn** holds out a hail-torn leaf and smiles too quickly | Smile back (`d_smiled`) | Turn the leaf over and look at it, stem and all (`d_looked`): the green under the tear | Sit down in the shredded bed beside her (`shed_harmony`): she stops smiling; she lets it be what it is |
| 5 | **Marta** waves off my help, and the wall leans | Leave her to it (`e_martaLeft`) | Hold up a fist of clay to her: this? (`e_clayHeld`) | Put my hands on the wall beside hers (`shed_alone`) |
| 5 | **Cade** starts a saying with his hands, rolls one hand at me: go on | Finish it for him (`e_finished`): he looks delighted, and a little smaller | Laugh (`shed_teacher`): he laughs harder | Pick up the broom and sweep the oven (`e_swept`). On the broom handle, cut: "Often the magic is in the mundane." (VOICE.md, site) |
| 6 | **Sable** holds the knife out to me handle first | Take it and do the work, calm, clean, quick (`f_knife`) | Shake my head and hold the legs while he works (`f_legs`) | Kneel and put a hand on the deer first, and then take the knife (`shed_deeds`) |
| 6 | **Oona** points at a star that is not up yet and looks at me | Point to where the stars really are (`f_corrected`) | Look where she points (`f_lookedStar`): nothing; an hour later it rises there | Look at her instead (`shed_seeing`) |

Chapter 7: whatever was not shed is shed anyway, more slowly (STORY.md section 6). The wall answers are where ch 7
spends its time.

---

## 4. Two ways of seeing: the non dual thread

### 4.1 How it works

Fear and trust are two ways of seeing one world. Nothing in the world changes between them. The colour does, the
sound does, the lines do, and what the presences seem to be. The script never says which way is true. It lets a
player who has been seeing it one way see it the other way, once, and then again, until the second way is just
how it looks.

Rules, from VOICE.md section 4 and STORY.md section 18:

1. No line says there is no self, no line names fear as a lesson, no line congratulates.
2. The shift is shown late and plain: "I notice late, as usual." The doer drops out sometimes: "The hands lay the fire."
3. Some pairs are **the same words** in both bands, with only the light changed. This is the strongest move. Use it
   once a chapter at most.
4. Every chapter holds at least one **turning moment** where the world shows both at once: a presence that reads
   as a threat resolves, under my look, into a plain kind thing (a coat on a peg, a heron, steam off the heap).
5. Food is a turning point: an act of eating moves t as well as ta, once per chapter, because what I let in changes
   how I see (the owner: "you have more and more experiences that make you see different, like eating a certain
   food").

### 4.2 Paired lines (fear / open; wary strikes the first and writes the second)

| Where | Fear | Open |
|---|---|---|
| Ch 1 dawn, the fox | "She is watching what I carry." | "She is watching the sun come up. So am I." |
| Ch 1 night | "The dark is so big. The fire is so small." (built, world3d mind list) | "The dark comes right up to the stones and stops there, like a guest." |
| Ch 2 the goats yelling | "They are shouting at me." | "They are shouting for me. I am late, apparently." |
| Ch 2 Tamsin's edges | "Her edges are wrong. I keep the gate between us." | "Where the morning comes round her, it comes a little way through. I lean on the gate too." |
| Ch 2 the stream | "The water is loud. It covers any other sound." | "The water is loud. Under it I can hear the stones." |
| Ch 2 blood | "Blood to the wrist. I want it off me." | "Blood to the wrist. It is warm. It was a fish a moment ago." |
| Ch 3 the cave | "The dark is a wall." | "The dark is not empty. It is just not showing off." (VOICE.md section 8, new writing) |
| Ch 3 rain | "Rain. Everything I have is getting wet." | "Rain. Whatever has had a roof over it is still dry." (after c_caves.js) |
| Ch 4 the crows (same words) | "They are watching me. They will remember." | "They are watching me. They will remember." |
| Ch 5 the long table | "Too many places. I count them twice." | "Too many places. Nobody minds." |
| Ch 6 the deer | "It looks at me. I am the thing it was afraid of." | "It looks at me. Then it goes back to the grass." |
| Ch 6 coyotes | "Something is out there, and it is many." | "Coyotes, up the hill, singing over what we left them." |
| Presence fading (every chapter) | "When I look, it goes. As if I did something." | "When I look, it goes. It was never for looking at." |

### 4.3 The loud mind

Port `world3d/core/mind.js` into the scenes (it is not there yet) and give each chapter three short lists: fear
(the ch1 list in `a_woods.js`: "What if no one is left." "Did I do something." "This is not safe."), wary (questions
from the Things I don't know page: "Who latched it the first time?" "Why do my hands know this?"), open (plain
noticing: "Warm." "Still here." "The ringing has stopped. I did not notice when."). Band picks the list; idle time
and busy hands work as built. By chapter 6 the fear list is empty for everyone; by chapter 8 the mind says nothing.

---

## 5. Characters

### 5.1 The presences (what `ghosts.js` draws)

Mysterious creatures and moments made of the world's own stuff. Each belongs to a place and a way of doing, and
appears before its person is met, and sometimes after. Each resolves into an ordinary thing when looked at straight
or reached for. Never named, never explained. In fear they read as something watching, sharp and quick; in trust as
company or a memory, slow and soft. What they do is always a chore, done over and over, and the chore is the clue.

The ch1 figures in `ch1.js` (the cairn child, the pail at the seep, the gate, the near log, the circle, the grass
carrier, the stick carrier) become these. Their colours are kept as each presence's tint so the art stays joined.

| Presence | Made of | Shape language | Tint (from ch1.js) | How its light moves | Appears | Resolves into, when looked at | Fear / trust |
|---|---|---|---|---|---|---|---|
| **The latcher** (Tamsin's) | Heat shimmer over a gatepost, and the dust a goat raises | Upright, angular, a straight back and a hat brim; all straight lines | sage `#5f7058` to `#9aa67a`, rust shawl `#b5683a`, straw hat | A narrow rim that ticks twice, like a double latch | At a gate or post, from the top down, like a hat set on a post | A goat hair caught in the twine, swinging in no wind | Fear: a figure blocking the gate. Trust: someone resting an arm on it |
| **The stream walker** (Orrin's) | Water light thrown up on a bank, broken by ripples | Long, a stoop, vertical lines that waver; casts no reflection | grey blue `#4f5a62` to `#8796a0` | Horizontal ripple bands, never still | Rises out of the glitter where the water breaks | The heron's reflection, or glare on a wet stone | Fear: someone standing in the water too long, not turning. Trust: someone at work, back to me, at ease |
| **The counter** (Ilse's) | Lamp-glow with no heat, and the condensation on a cold jar | Small, round, many little curves like a cluster of jars | earth brown `#7a4a30` to `#b98a62`, a scarf | A cold blue white core whose edge flickers in threes | The lamp brightens first, then the shape | A lamp on a shelf burning on its own, which it should not, and the jars a finger's width off | Fear: a shape moving jars in the dark, quicker and quicker. Trust: a hand touching jars, slower |
| **The green one** (Fenn's) | Steam off the compost, seed fluff, dew lifting | Soft, curved, leaning, long hair; no edges, only a drift | green `#4C6A33` to `#9aa65a`, gold hair `#C98A2B` | Rises like sap, small motes lift off it | Out of the steaming heap, as warmth | Steam off the heap, or fluff on the wind | Fear: something bent over the beds, too still. Trust: someone kneeling in a row. If hail is near, its light breaks into cold flecks |
| **The wall warmth** (Marta's) | The heat left in a cob wall after a fire; the shimmer over sun-warmed clay | Broad, square, low, wide stance | brown `#6a5040` to `#a08262`, green scarf `#5f7058` | A low shimmer that hardly moves, like heat leaving a wall | Out of the wall's face | Warmth under my palm on the wall; nothing to see | Fear: a shape with its back to me, building fast, shutting me out. Trust: a shape that leaves room on the wall |
| **The flame talker** (Cade's) | Sparks and flour dust over the oven mouth | Round, too big, expansive gestures that overrun | gold `#9a6a2a` to `#E3B44A`, shawl `#C98A2B` | Flickers like flame. Unlike the others it **brightens** for a beat when I look, then thins (it likes being looked at) | A puff of flour or a gust of sparks | Flour settling on the peel | Fear: a shape that will not stop gesturing. Trust: a shape that makes me laugh, I do not know why |
| **The still one** (Sable's) | Frost on grass, the shadow of a standing pole | Narrow, few lines, a vertical like a drawn string | dark `#3a2e28` to `#6E5638` | Almost none, a thin silver line at the edge, like frost catching low sun | Only when I am still and looking away | A pole's shadow on frost | Fear: something standing behind me. Trust: someone keeping watch with me |
| **The star point** (Oona's) | Star glints, dye-water light, moth dust | Drifting spirals, an outline never closed (she never finishes a fence) | purple `#4a3550` to `#8a6a8a`, cream shawl `#eadfc8` | Points of light that run ahead of it, as if early | At dusk, before the stars | A star low over the ridge, or a moth | Fear: lights where there should be none. Trust: someone pointing something out |
| **The small one** (Pim's) | Orange paint, quick feet in leaves, a pebble's wet shine | Small, round, quick; heard far more than seen | orange `#b85a22` to `#e08a3a` | Pops like wet paint catching light | Sound first: a stone set on stone, running feet, a held breath of a laugh | A painted pebble exactly where I will look | Fear: running in the leaves just behind me. Trust: someone playing a game with me. Seen whole only in ch 8 |

Notes for ghosts.js (the other track owns it; these are wants, not code): a `kind` per presence that sets edge noise,
pulse rhythm (`tick2`, `ripple`, `three`, `sap`, `still`, `flame`, `frost`, `early`, `pop`), an `appear` style (top
down, from glitter, lamp first, from steam, from the wall, from sparks, only when unwatched, at dusk, by sound), a
`resolve` thing (the ordinary object it leaves in the view as it thins), and `presence()` from meters.js scaling
max solid, how long it holds when looked at (fear 0, open about half a breath), and its warmth.

### 5.2 The people

Met as living people, from chapter 2 on (STORY.md section 19). Solid, ordinary, a little hard to hold at the edges.
They do not speak invented words (section 0). Each keeps a thing with the owner's words on it, has a way of moving,
a trouble, a skill from `skills.json`, and one gesture-question (section 3.5). Their stories come out through what
they do and what they keep (STORY.md section 18).

| Person | Look | Moves like | Keeps (owner's words on it) | Teaches (skills.json) | Trouble, shown | Fear / trust |
|---|---|---|---|---|---|---|
| **Tamsin**, goats | Tall, straight, plait, straw hat, sage dress, rust shawl; hands rough | Counts under her breath; checks every latch twice; never hurries a goat | The gate's top bar: "The land doesn't respond to control. It responds to relationship." (VOICE.md, SK `t_relationship`); the milking stand: "Cleanliness is the practice that makes raw milk safe." (SK `raw_milk`) | `goats`, `milking`, `raw_milk` | Once a kid got out through one latch: shown by a small collar on a nail, and the way her hand goes to the low latch | Fear: keeps the gate shut between us. Trust: leaves it open while she milks |
| **Orrin**, stream | Long, stooped, grey cap, grey blue coat, wet to the knee | Does one thing all day; long stillness; his hand chops at the water now and then | The weir's oldest post: "It's not the amount of inches you've got, it's how you use them." (SK `ditch`) | `read_land`, `riparian`, `old_fish` | Grievance: a notched stick of flood heights, years of it, that nobody read | Fear: back to me, chopping. Trust: lifts one hand, the way you do to someone you will see at supper |
| **Ilse**, cave | Small, round, a brown scarf, a slate on a cord; a lamp | Touches jars, labels everything, counts in threes | Ilse's slate: "Not pretty sure. Not it looks like. Certain." (SK `forage_greens`); by the mushroom ring: "with total, boring, unexciting certainty." (SK `mushroom_rule`); the crock: "The brine itself is the protection." (SK `kraut`); the cheese shelf: "It's not us vs them, we are all as one." (SK `micro_all`); over the cave door: "May we be malleable, malleable with our ideas, our ideals, our beliefs, our bodies, our minds, our relationships." (SK `t_malleable`) | `coldbox`, `pantry`, `kraut`, `cheese`, `rennet`, `food_safety`, `mushroom_rule` | Fear: the store is full and she still counts | Fear: she counts faster when I come in. Trust: she sets the lamp down |
| **Fenn**, terraces | Soft, long golden hair, green dress, soil to the wrist | Talks to the beds with her lips moving, thanks things, goes still when the sky darkens | The stake: "Observation is the highest skill on a homestead." (SK `t_observation`); the compost board: "The thing we seek is not a perfect homestead but a place where every output is someone else's input." (SK `t_loop`); the hail-torn frame: "We made most of the mistakes there are to make. That's how we learned, and it's how you'll learn too." (VOICE.md, site about) | `compost_ratio`, `compost_smell`, `compost_finished`, `hail`, `hail_recovery`, `crows`, `forage_greens` | Hail took a garden; she smiled the same afternoon | Fear: she smiles and turns away. Trust: she sits in the mess with me |
| **Marta**, builder | Broad, square, clay to the elbows, brown with a green scarf | Works fast and alone, waves off help, glad of it after | The foundation stone: "A perfect cob wall on a poor foundation will fail." (SK `cob`); the leaning wall: "It's not about doing it all yourself. It's about creating community around what you do." (SK `best_friend`) | `jar_test`, `cob`, `living_roof` | Pride: the wall she built alone leans | Fear: her back to me. Trust: she shifts along to make room |
| **Cade**, hearth | Round, gold shirt, a shawl, flour to the brows, laughs first | Big gestures, contradicts himself with his hands and is delighted | The oven: "Don't let the heat leave until it's given you everything it has." (SK `winter_fire`); the peel: "I don't recommend you do as I do." (SK `herbs`); the back of his stool: "It's not this top-down thing. I'm always a student of life. I'm always learning." (VOICE.md, site fellowship); the plank over the woodpile: "The most productive thing you can do in winter is rest." (SK `t_rest`) | `sourdough`, `winter_fire`, `fire_plough`, `cast_iron`, `beans` | He needs to be listened to; the others loved him and laughed at him | Fear: he performs at me. Trust: he hands me the broom |
| **Sable**, high meadow | Narrow, dark, still, exact hands, few lines to him | Names the next action with a hand and nothing else | The target: "Thousands of arrows, shot slowly enough to notice what each one taught." (SK `archery`); the bow grip: "The skill matters, but the relationship matters more." (SK `hunt`); the hide frame door: "Death is not avoidable at any scale... life and death are not opposites, one isn't good and one isn't bad, they are part of a circle, and feed one another." (SK `t_death`); the gambrel beam: "Grief, nerves, reverence and curiosity are all welcome here." (VOICE.md, site); the knife sheath: "calm, clean and quick." (VOICE.md, site); the bone cairn: "life nourishing life, nothing wasted, everything returned." (VOICE.md, site) | `archery`, `hunt`, `gambrel`, `hide`, `tallow` | What his hands did before this place: never shown, only how gently they work now | Fear: I do not see him until he is right there. Trust: he lets me hear him coming |
| **Oona**, sky poles | Purple, a cream shawl, hair full of drying herbs, ink on her fingers | Starts three things, finishes the fourth; points at the sky constantly | The tallest pole: "Read it as a rhythm, not a rulebook." (SK `calendar`); the seed jar: "We're always shedding. We're always changing. The seed that you water will grow. What seed are you watering?" (VOICE.md, site) | `calendar`, `herbs`, `dye`, `drying`, `forage_berries` | She trusted a vision over a fever once: a dried bundle she never uses, tied with black thread | Fear: she seems to see through me. Trust: she seems to see me |
| **Pim**, the child | Small, orange smock, very large feet in her own drawings | Heard, not seen: stones set, running, a held laugh | Nothing written. Cairns one stone short, painted pebbles, drawings | No skill. Play | She is waiting for someone to come back | Fear: running just behind me. Trust: a game. Seen only in ch 8 |

Never: a founder who is simply right, sinister, a leader, or a guru who is not teased (STORY.md section 5).

### 5.3 The animals

Fully solid. Never symbols, never sweet, never talking (VOICE.md section 2). Their light is the plain light on them:
eyeshine, sun on a coat, wet on a feather. Each teaches by what it does.

| Animal | Look (for the art) | Teaches | Fear / trust |
|---|---|---|---|
| **The doe** (ch 1, 6, 8) | A deer of the foothills (the books name mule deer): big ears, grey brown coat, pale rump, dark tipped tail; tracks that glow faintly before I can read them (STORY.md section 20) | Tracking (built); in ch 6, which way she would not go | Fear: only her pale rump, going. Trust: she looks back once, and waits |
| **The fox** (all) | Red, black stockings, a white tail tip, ember eyeshine at night; thin, alert, never fluffy | Stillness (`p_still`, built) | Section 3.2 |
| **The goats** (ch 2, 5, 7) | The books' long-eared dairy goats: ears that hang past the jaw, horns on, loud, dramatic, "intelligent, opinionated, social, and deeply individual" (book_check animals.json, B1 p.240); one lead doe who works a latch with her lips (blend/story/animals.js); one young skittish doe; kids that favour one teat; a hornless buck who sprays his own front legs and looks very pleased (B1 p.242) | `goats`, `milking`: close every gate; a stressed goat won't let her milk down; squeeze, don't pull | Fear: they yell, dance off the stand, kick the pail. Trust: the young doe stands; in ch 7 she steps on the stand by herself, as the books' young doe did by her third week (B1 p.249-250) |
| **The heron** (ch 2) | Grey as the water, tall as a child, a neck drawn back like a bow (b_stream.js). Not in the books (book_check notes): kept generic, nothing claimed | Stillness by water | Fear: she lifts off at my first move. Trust: two of us look at the pool, "and she is much better at it" |
| **Caddis** (ch 2 look closer) | Small tubes of sand grains under a stone (b_stream.js) | Look closer, put it back as it lay | |
| **Bats** (ch 3 dusk) | Unheard, the air full of the sound they are not making (c_caves.js) | Sit, and they part round me | Fear: I duck. Trust: I stay as I am |
| **The mouse** (ch 3) | Only the gnawed corner and droppings; once, at trust, a whisker in the lamp light | `pantry`: sacks don't stop mice | |
| **Crows** (ch 4 to 6) | Glossy, heavy beaked, walk like they own the row | `crows`: they eat grasshoppers and cutworms; they remember faces for years and teach other crows | Section 3.4, same words both bands |
| **The toad** (ch 4 dusk) | Warty, the colour of the bed, gold eye | Stillness among the beds | Comes to the still one |
| **Skunk holes** (ch 4 look closer) | Small cone holes overnight (SK `night_digger`); the skunk itself only as a smell and a stamp in the dark | Back away slowly | |
| **Hens** (ch 5) | Red brown, home-crossed, scratching through bedding for larvae (book_check animals.json laying_hens) | "Night is predator time": lock-up at dusk (B1 p.508) | Fear: they scatter. Trust: they file in one by one and hop up to roost |
| **Swallows** (ch 5) | Fork tailed, mud nests under the round house eaves | They build with mud too | They come when the wall is being worked |
| **Ravens and coyotes** (ch 6) | Ravens heavy and black at the gut pile; coyotes only heard, singing up the hill | The circle: guts left for ravens, coyotes and the ecosystem (B1 p.370); "They are not villains." (B1 p.508) | Section 4.2 |
| **The elk** (ch 6 night) | Huge, pale rump, a dark mane, breath in the cold | Only comes to the still one (STORY.md section 7) | Comes near the hurt booted player, and the barefoot one alike |

---

## 6. Chapters, scene by scene, with puzzles

Every puzzle: two or three real solutions, a soft failure that teaches, hints in three steps (nudge in the world,
a pencilled clue, the plain answer), and a skill (DESIGN.md "Puzzle first", STORY.md section 16). Guidance fades as
STORY.md section 13 says: ch 2 and 3, the ring after a hesitation; ch 4 and 5, world hints and a wordless glow; ch 6
on, vaguer needs and a fallback by tapping the need line.

### Chapter 1 retrofit (built; add the meters)

| ch1 moment | Flag (built) | Add |
|---|---|---|
| Night wood: apple | `banked` | t +1 (I trusted the slow) |
| Night wood: pine | `out_`, `pineNight` | t +0; it is bright, and it is courage of a kind |
| Night wood: punky | `smoky` | t -1 (a wall of smoke) |
| Sitting until the fox comes (`p_still`) | `foxSeen` | t +1 |
| Fox: stay / hand / bread | `foxStay` / `foxHand` / `foxFed` | t +1 each; bread also sh +1 |
| Bed: fire / pines | `sleptFire` / `sleptPines` | fire t +1 (open sky); pines t +0 (dry, and the doe at dawn) |
| Boots | `barefoot` / `booted` | `S.f.feet`, sole 0 or blis 0 |
| The cairn top: painted pebble | `a_pebTop` | (no meter) Pim's trail in ch 3 shows one extra pebble |

Also in ch1: band lines at dawn (the fox, the mist, the bells), the band colour mix, and presence numbers for the
seven figures. A fear-led first night and a trust-led one must look different at dawn already.

### Chapter 2: the pen and the stream (build next, in full)

Mood: afternoon, dusk, night, first light. The first person. Then water. Body: sleeves pushed up, hands wet, then
cracked. Sense: I see under water. Kit: the compass drifts and fades ("I know where the water is now", b_stream.js).
Drift: t +1 on entering.

**b_slope. Down the ridge, toward the bells.**
- Puzzle: which way down. Answers: follow the pale hairs on the thorns (look); follow the bell (listen); bare feet
  only, follow the warm line in the grass. Soft fail: straight down the scree: stones slide, I sit down hard, "My feet
  decide that one for me." Back up.
- Hints: a bell rings once / "{note:goats do not take the steep way. they take the easy one, every time}" / "Follow
  the pale hairs on the thorns." Skill: reading sign (STORY.md section 17).
- Feet: section 3.1. Fox: "Behind me, at her own distance, the fox comes too." (b_stream.js) if `foxFed`.

**b_pen. A woman at the gate.**
- The goats see me first and yell. Band line (section 4.2). The latcher presence has been on this gatepost in ch 1;
  now there is a person leaning where it leaned: Tamsin, in a straw hat, watching me come "the way she would watch
  weather" (b_stream.js, as an "I" line).
- My question and her gesture: section 3.5. Then a chore: the goats are out and must go in for milking.
- Puzzle: get the herd through the gate. Answers: shake grain in the pan (they come to the sound); walk slowly behind
  them, wide (they go ahead of me); lead the lead doe by her collar, and the rest follow her. Soft fail: chase them:
  they scatter in five directions, yelling. "A goat cannot be told." (STORY.md section 5) Tamsin does not move to help;
  she laughs without a sound.
- Then the gate. Drop the top latch: the lead doe lips it open within a breath. Tamsin taps the low latch. Both:
  it holds. (`latched`). The top bar has the owner's words cut where a hand would rest (section 5.2).
- Hints: the lead doe looks back at the others / "{note:the herd follows somebody. which one}" / "Take the lead doe
  by the collar." Skills: `goats`.

**b_stand. The milking stand.**
- The young doe will not stand. She clamps her tail, squeezes her legs, dances off (book_check animals.json,
  B1 p.249-250). Tamsin milks the lead doe on the next stand, forehead to flank, and does not look over.
- Puzzle: let her milk down. Answers: grain on the stand and a warm damp cloth on the udder (combine: the cloth and
  the kettle on Tamsin's fire); a hand flat on her flank, and wait as if I have all day; let the kid nurse first,
  then milk the other side. Soft fail: pull. She kicks the pail. "The moment I want it, she holds it back." (VOICE.md
  section 4)
- First squirts into the dark cup to check (SK `milking`). Then squeeze, don't pull, until the udder is soft.
- Choice, sharing (3.4): leave one side for the kid / milk both out.
- Choice, food (3.3): drink it warm / cool it in the stream and carry it.
- Look closer: the buck, his front legs, his pride. One kid nursing always on the same side.
- When I look up, the pen is latched and the goats are chewing, and no one is at the gate. The bell on the post is
  still swinging, in no wind at all (b_stream.js). The latcher presence ticks twice on the post and is a goat hair.
- Hints: Tamsin's hand on her own doe's flank / "{note:she is not holding milk. she is holding her breath}" / "Put a
  hand on her flank. Wait." Skill: `milking`, `raw_milk`.

**b_west. The west slope.** No puzzle; a wonder. The round house far down the valley, a round wall and half a roof
(b_stream.js). The cottonwood as wide as a door; dead dry cottonwood at its foot (a hearth board, SK `riparian`).
My face in the slack water, "older than I thought. or younger" (b_stream.js). Sleeves pushed up "I had not decided
to." (b_stream.js)

**b_ford. Three ways over.**
- Answers (STORY.md section 7, b_stream.js): the stones where the water breaks white (white water is thin water; the
  third stone rocks); the dry cottonwood limb laid over the narrows (carry and place); sit on the flat stone until the
  evening drop, when the snowmelt stream is lower. Soft fail: the smooth green water: in to the knee, cold, back out.
- Feet: section 3.1. On the last stone, under a skin of water, the open hand again (clue 1 of STORY.md section 9,
  already allowed).
- Hints: a dark line on the rock a hand above the water / "{note:white water is thin water. a narrow place is a short
  place. and a stream fed by snow is lower by evening}" (b_stream.js) / "Cross where it breaks white." Skill:
  `read_land`. Flag `b_ford`.

**b_weir. A man at the weir.**
- Orrin in the shallows with his back to me, pushing a withy between stakes. The stream walker presence was here
  first: water light on the bank that becomes, when I look, a heron's reflection. Then a man is standing where it was.
- Puzzle: there is a hole in the near arm of the weir. Answers: weave willow withies through the stakes (in front of
  one, behind the next); set stones in the gap and chink them. Soft fail: one thick stick across: the water goes
  round it.
- His gesture-question: section 3.5. If I weave: "I tie off the last withy round the stake. The knot is done before I
  look at it." (b_stream.js) The chapter's one curiosity.
- Hints: the water leans on the gap / "{note:willow bends and weaves. stone only has to sit there}" (b_stream.js) /
  "Weave the withies through the stakes." Skill: `riparian`.

**b_basket. The basket below the weir.**
- Puzzle first: where the fish hold. Answers: on the seam where fast water runs beside slow (look); where the heron's
  prints go in at the edge (look closer); sitting until the shapes show. Soft fail: in the fast water, nothing.
- Lift it: small fish bright as tin, and one old fish, dark and thick and slow (b_stream.js). On the post: the inches
  line. Choice, sharing: leave the old fish / keep her. Book: the old females carry far more eggs (SK `old_fish`).
- Choice, food, the blood: section 3.3. "I take two for tonight and two to carry. There were more. My hands stop on
  their own, and I let them." (VOICE.md section 8, new writing) for every player who leaves the rest.
- Skill: `old_fish`.

**b_pool. Dusk, the heron.**
- A flat rock. Sit, and the heron comes. Stand, and she lifts off rough as a gate going north toward the round house.
- Fish on two green sticks over his coals, the fat spitting. We eat with our fingers. Nobody says anything wise. A
  memory flicker: "fish on a stick. somebody burned theirs once, and everybody laughed. I cannot see who" (b_stream.js)
- Choice, sharing: leave one on the stone by his place / give one to the fox (if fed) / eat both.

**b_night.** Choice: under the willow / in his lean-to (b_stream.js dreams: a whole table of voices; the round house
whole with smoke going straight up). Fear band adds one fear thought before sleep; open band adds none.

**b_dawn.** "I can see the bottom." (b_stream.js) The bench by the round house door. Hands cracked like a creek bed,
not hurting. Orrin, upstream, lifts a hand if `shed_grievance` or open band; otherwise I hear him, still telling it.
The compass fades. If `b_stoneFish`: the stone is bare, with three-toed prints round it. If milk was carried warm,
the jar has thickened: "It has gone sour. It does not smell bad. It smells like something starting."

### Chapter 3: the cold cave (Ilse, traces of Pim)

Body: hands stained with ash and salt. Sense: the dark has shape. Kit: hints on request only. Drift t +1.

| Scene | Puzzle and answers | Soft fail | Hints (nudge / clue / answer) | Skill |
|---|---|---|---|---|
| c_ridge | Carry the fish so they keep: wrap in dock leaves and keep moving; cool them in the seep on the way | Lay them in the sun: "Fish do not keep. That is the whole trouble with fish." (c_caves.js) | flies / "{note:cold, or soon}" / "Wrap them and keep walking." | carrying |
| c_east | Find the way: moss thick on one side of every trunk; ants carrying their eggs in before rain; the bare circle under the old fir | Walk the open slope: rain begins and nothing is dry | ants / "{note:the ants know something}" / "Follow the moss side." | `read_land`, observation |
| c_trail | Pim's hiding place: the cairn that is an arrow, or the painted pebbles in a line (STORY.md section 7) | Search the open floor: "You walked right past it." (heard only, as a laugh, no words) | a stone set on stone, somewhere / "{note:a child hides things where a child would look}" (c_caves.js) / "Follow the pebbles." | play |
| c_mouth | The ferns lean away; cold air runs along the floor (bare feet feel it) to the spring box | Go in looking up: I bark a shin on the box | the ferns / "{note:the cold is coming from somewhere}" / "Follow the cold along the floor." | `coldbox` |
| c_box | Keep the fish: cold first, then salt, a plate and a clean stone on top so everything stays under the brine | Salt without the stone: fish float, the top goes grey | Ilse's hand pressing down on air / "{note:everything under}" / "Weight it under the brine." | `kraut`, salting |
| c_store | Tell the mouse no: a flat stone heeled into the gnawed corner; the grain into a crock with a ground lid; the sack in a basket on the roof hook, a stride from any wall (c_caves.js) | Leave the sack on the floor: by morning a hole the size of a thumb | droppings / "{note:sacks don't stop mice}" (SK `pantry`) / "Into the crock, lid on." | `pantry` |
| c_shelf | Clabber or rot: read it with the nose; the rennet in salt; set the curd until a clean break | Throw out the clabber: the chalked lid stops my hand; I smell it first | the lid / "if something smells bad... it is bad." (on the lid) / "Smell it. Sour is not bad." | `raw_milk`, `cheese`, `rennet` |
| c_rain | Fire in the rain from what stayed dry: the niche in the cave mouth; the split dead snag, dry a thumb in; the dead low twigs under the fir (c_caves.js, STORY.md section 7) | Wet tinder: smoke and no flame | rain falling straight / "{note:whatever has had a roof over it is still dry}" / "Under the lip of the rock." | `fire_plough`, `firewood` |
| c_ring | The pale ring. Choice: leave it / ask (read Ilse's slate) / eat one (STORY.md section 8). The vision as written there, no more | | | `mushroom_rule` |
| c_night | Bats at dusk (sit or duck). Sleep: the cave mouth / the ring | | | |
| c_dawn | The dark has shape. The ochre hands on the wall, warm while my palm is near (the impossible moment, STORY.md section 20) | | | |

Ilse's gesture-question: section 3.5. Pim's tin: section 3.4. The curiosity: the jar labelled PLUMS "in tall
leaning letters" (c_caves.js), in a hand I nearly know; nobody remarks on it. Ilse's lamp: take it / leave it
(c_caves.js `lampTaken`, `lampLeft`); taken, it lights ch 4's night with no heat. At open band, the counter presence
sets the lamp down on the shelf and is only a lamp.

### Chapter 4: the terraces (Fenn)

Body: soil in the lines of the palms for good. Sense: colours deepen; living things glow a little. Kit: no
automatic hints; the mind thins. Drift t +1.

| Scene | Puzzle and answers | Soft fail | Hints | Skill |
|---|---|---|---|---|
| d_frame | The hail-torn frame: what is dead? Wait some days before deciding (SK `hail_recovery`); cut only what is clearly finished; resow bush beans in the gap. Choice of the three, each leaves a different bed for ch 7 | Pull everything: in ch 7 that bed is bare and weedy | a green crown under a torn leaf / "{note:half of what looks dead}" / "Wait. Look again in a few days." | `hail`, `hail_recovery` |
| d_heap | Make it heat: about two to three browns to one green (SK `compost_ratio`); read it with the nose (ammonia, add straw; rotten egg, turn it) | All greens: slime and a smell | the green presence's steam is missing / "{note:the nose reads the pile}" / "More straw. Turn it." | `compost_ratio`, `compost_smell`, `compost_finished` |
| d_beds | Read the weeds as a map: curly dock for compacted ground; dandelion where it is opening up (SK `read_land`). Where to dig the new bed | Dig in the dock: the spade jars | a weed pulled and put back / "{note:the weeds are telling me}" / "Dig where the dandelions are." | `read_land` |
| d_seed | Crows on the seed row: choice of three (3.4) | | | `crows` |
| d_greens | The one leaf I am certain of: Fenn shows it whole, root to flower. Choice: raw / wilted / leave (3.3) | Pick a leaf I cannot name: Ilse's slate words come back as a pencilled note | | `forage_greens` |
| d_hail | Late afternoon thunderheads build (SK `hail`). Cover what I can: hail cloth over hoops; boards; the cold frame lid. Each answer saves a different bed | Do nothing: the hail comes, the beds are torn, and Fenn's gesture-question happens here instead of at d_frame | cumulus building / "{note:the sky is building something}" / "Cover the beans." | `hail` |
| d_toad | Dusk: sit, and the toad comes | | | |
| d_night | Sleep: in the lee of the warm heap / under the frame | | | |
| d_dawn | Colours deeper. Cone holes in the bed overnight (SK `night_digger`) | | | |

Feet: the thorn or the spade (3.1). The curiosity: "She says I dug this bed. The spade does fit my foot." (VOICE.md
section 8) becomes, with no words from Fenn: she points at the oldest bed, then at the spade, then at my foot. I put
it on the tread. It fits. Nobody remarks on it.

### Chapter 5: the gathering place (Marta and Cade)

Body: clay to the elbows; the coat left on a peg for the day. Sense: more than one person visible at once. Kit: the
pack is left on a peg. Drift t +1.

| Scene | Puzzle and answers | Soft fail | Hints | Skill |
|---|---|---|---|---|
| e_approach | The round house, half fallen; swallows under the eaves. If `b_goatsWatched`, the lead doe is on the living roof eating the yarrow: get her down (grain, the collar, or wait until she comes down on her own) | Climb after her: she goes higher | | `goats` |
| e_jar | Is this soil good for cob: shake it in a jar and let it settle (sand, then silt, then clay on top); or the squeeze test (holds its shape, has clay) (SK `jar_test`) | Use it untested: the first batch crumbles | Marta shakes a jar and walks away / "{note:the earth sorts itself}" / "Shake it and wait." | `jar_test` |
| e_cob | Mix and tread: clay soil, sharp sand, straw, until a twisted rope of it holds (SK `cob`) | Too little straw: the rope breaks | | `cob` |
| e_wall | The wall's feet: raise the foundation stones above the wet (SK `cob`, "Foundation at least 6 inches above grade"); then Marta's question (3.5) | Build on the wet ground: the course slumps by evening | the dark wet line at the foot / "A perfect cob wall on a poor foundation will fail." (on the stone) / "Lift it on stones." | `cob` |
| e_oven | Is it ready: hold a hand over the floor (SK `sourdough`, "6 inches over the floor for 3-4 seconds"); or a pinch of flour browning; or wait until the black on the dome goes white. Bread goes in first. The starter: scoop off the top, feed what is underneath | Bread in too soon: pale, heavy, eaten anyway, and laughed at | | `sourdough`, `winter_fire` |
| e_table | The long table. Choice, sharing: a piece for every seat and one more / whoever is here / keep the heel (3.4). On the table edge: "Eating, is it not incredibly intimate? And yet how often do we eat while doing a million other things?" Butter, white; young cheese if made; Ilse's salted fish if kept | | | |
| e_hens | Dusk. If `foxFed`, the fox at the hens. Answers: lock them in at dusk (book: "Night is predator time"); net the run; leave them and sit up watching. Each has a cost: shut, the fox goes hungry and leaves; net, she paces all night; left, one hen is gone at dawn and the fox is fat and asleep by the wall, and nobody is angry | | | |
| e_night | Sleep: on the bench by the door / inside under the half roof | | | |
| e_dawn | More than one person at once: Marta and Cade in the same view for the first time, at the oven together | | | |

Cade's gesture-question (3.5). Feet: the cob (3.1). The curiosity: handprints in the old cob, a large one, a small
one, and one that my palm fits (STORY.md section 9, clue 9). Pim's drawings stay hidden until ch 7.

### Chapter 6: the high meadow (Sable and Oona)

Body: no footstep on grass; animals no longer bolt. Sense: night as readable as day. Kit: the need line shortens to
a word, then a glyph. Two or three curiosities allowed. Drift t +1.

| Scene | Puzzle and answers | Soft fail | Hints | Skill |
|---|---|---|---|---|
| f_climb | Up above the trees before the light goes: the long switchback (slow, safe), the scree (fast; booted players risk the ankle, 3.1), the stream bed | | | |
| f_target | Practice until it is boring: breath, stance, draw, anchor, focus; a miss is information (SK `archery`). Change one thing at a time, and the next arrow shows whether it helped | Change everything at once: arrows everywhere. "I miss. The arrow shows me exactly how." (VOICE.md section 8) | | `archery` |
| f_poles | The calendar on the sky poles; herbs hung in bundles to dry, upside down, warm, airy, dark (SK `herbs`); onion skins for colour. Oona's question (3.5) | | | `calendar`, `herbs`, `dye` |
| f_stalk | Come to the deer without being smelled: from downwind (the wind read in ch 1); along the hedge of scrub; or wait at the water where the trail goes down. Bare feet at sole 3 walk straight in | Upwind: the doe's head comes up and they go | the grass leaning / "{note:I learned the wind on the first day}" / "Go round. Keep the wind in my face." | `hunt` |
| f_moment | Three: draw and take the clean shot, only if it is clean (SK `hunt`, "Only what you'll use, only a clean shot."); wait, and let it go; lower the bow. Never the doe from ch 1: she is there, and she is not the one. If I wait or lower the bow, and `d_crowRow`, crows go up off the scree: a deer that fell in the night, still warm, lived wild its whole life (after B1 p.367, book_check). If neither, Sable's last bow lowering and supper is from the store | | | `hunt` |
| f_dress | Bleed it; open it without cutting the gut; the heart and liver kept for today; skin it soon; hang it from the gambrel clear of the ground (SK `hunt`, `gambrel`). Sable's question (3.5). Kneeling first: "It is warm when I kneel by it. I say something. I do not know to whom. Then there is work, and I do the work." (VOICE.md section 8, new writing) | | | `gambrel` |
| f_frame | The hide on the frame, scraped from the centre out (SK `hide`); fat rendered low and slow until it runs clear (SK `tallow`) | Scrape from the edge in: it tears | | `hide`, `tallow` |
| f_fire | The heart: choice of three (3.3) | | | |
| f_night | The elk comes to the still one. Coyotes up the hill. Stars as a calendar | | | `calendar` |
| f_dawn | Night was readable. Oona points west at a star not up yet. It rises there the next night | | | |

The curiosities: Sable's arrow is never found; Oona pauses before saying anything, then points at me and at the
pole with my height cut on it (deniable: everyone's height is cut on it); I miss with the first arrow in exactly the
way the old scars on the target show someone always missed.

### Chapter 7: shedding

Back along the ridge, the other way. Each person once, briefly. I give each skill back by doing it once, alone
(STORY.md section 4). The realization lands quietly here (section 9 of STORY.md, clues 7 to 12). Choices thin: there
is one, the name.

| Scene | I do it once, alone | What my earlier choices show here |
|---|---|---|
| g_meadow | Unstring the bow, lay it on the frame | If I took the shot: the hide is soft leather now, as if weeks went by |
| g_round | Sweep the oven; press a hand into the wall beside the others. The pack stays on its peg. Pim's drawings on the inner wall: everyone, and a tall figure in my grey blue coat and my boots (clue 10) | `e_breadSeats`: there is still one seat more. The lead doe, if she followed, is asleep on the roof |
| g_terrace | Turn the heap once | The bed I waited on is green again; the one I pulled is weeds; my own bed is the oldest |
| g_cave | Put a jar back; the jar in my handwriting turned to the wall now faces out (clue 8). The cheese wheel has a rind, months of it. Ilse's lamp, if left, burns with no one in its light | `c_tinGift`: my twine in the tin, wound neat. A tallow candle if I rendered fat |
| g_stream | Cross by the way I did not take in ch 2 | `fishLeft`: fry in the shallows like rain on the water. `fishKept`: quiet. Orrin's withy has rooted and leafed |
| g_pen | Latch the gate once and walk on: "I latch the gate once and walk on. Nothing follows me out." (VOICE.md section 8) Booted players set the boots down here | `b_kidSide`: the young doe steps onto the stand by herself |
| g_ridge | The coat on a peg; the name. Choice: say my name aloud / leave it unsaid / scratch it on the log. Any of them: "It sounds like something borrowed." (after VOICE.md section 8) On the last log at the ring, carved small: "There is no me, there is no you, what are we to do, but see right through?" (VOICE.md section 5) | Whatever `shed_*` is still unset is set here, one person at a time, each a sentence shorter than I expect |

The need line stops. Journal lines shorten to a few words.

### Chapter 8: the last letting go

As STORY.md section 10. No ring, no words until the end. I lay the fire the way the hands lay it. They come up the
deer trail and sit, more solid than ever. Cade starts a saying with his hands and leaves it there. Tamsin has latched
every gate. Pim, seen at last, sets the last stone on her cairn. They thin, each at the moment I look at someone
else, until there are only logs and my own shadow. I wrap the spindle and board in the oiled cloth and put them under
the flat stone, dry, for whoever. I put my palm into the carved hand on the ring stone; with the knife point I go once
round the old cut, and the blade finds the groove as if it had been made by these strokes. (STORY.md says I cut
nothing new; DESIGN.md says I carve it. This does both: nothing new, and the hand mine.) On the old fire circle stone:
"It is in being with the seasons, the cycles, the changes, that we find out who we actually are (which ironically is
no one)." (SK `t_noone`) On the round house beam, as in the books: "Let go, and go in." North, barefoot, nothing in my
hands. Behind me, in the woods where I woke, something stirs on the forest floor. Begin again is offered, quietly.

---

## 7. Endings and replays

### 7.1 The end-states

Everyone reaches the same last scene. How it feels is set by two things: **when** the band first became open
(`S.f.openAt`: early is ch 1 to 3, middle ch 4 to 5, late ch 6 to 8) and whether **sh** ended above zero. Six
end-states, none good or bad:

| | Shared (sh above 0) | Kept (sh 0 or below) |
|---|---|---|
| **Early** | **The long table.** They come up the trail together. Every log has a bowl. The ring is full of a laughing I cannot hear. Warm amber. They thin slowly, the longest of any ending | **The quiet ring.** They come one at a time and sit apart. I lay out what I kept between the logs, the salted fish, the cheese, the heel. Each looks at it. They thin as I set the last thing down. Blue silver turning gold |
| **Middle** | **Many hands.** Each brings something we made together: the bench, a pot, a wheel, a bundle of herbs. The fire is laid by several pairs of hands, one pair mine | **The last stone.** Pim's cairn waits. She sets the last stone only when I put down the thing I kept longest |
| **Late** | **Already there.** When I look up from the fire they are already sitting, as if they had been there all along. The colour comes into the whole scene in one breath | **Already there, at the edges.** The same, but only from the corner of my eye; each becomes solid as I put something down (the boots, the coat, the pebble, the heel), and thins as soon as I look |

### 7.2 Overlays on top

- **Feet:** barefoot all game: the boots I left in ch 1 stand by the ring with last year's nest in one. Booted: the boots
  I set down in ch 7 are already here when I arrive; I do not remember carrying them. Ankle: I sit for the whole
  scene and they come to me.
- **Fox:** section 3.2, last row.
- **Taste:** what goes into the cloth under the stone with the tinder: ta 0 to 2, a heel of bread (what I found in
  ch 1); ta 3 to 4, bread and salt; ta 5 to 6, bread, salt and a piece of hard cheese. If `e_heelKept`, the heel goes
  instead into the coat pocket, deep, where it will not be found at once.
- **Shedding:** each person stays at the ring as long as their `shed_*` was set early (STORY.md section 6).
- **Mushroom:** if eaten, I sit on the log I already know is mine without looking for it.
- **The loud mind:** if `openAt` is late, it says one last fear thought as night rises ("What if no one is left."), and
  then something stirs in the woods. Nothing answers it. It does not need answering.

### 7.3 How replays differ (what a player will notice)

1. **The colour of the whole game.** A fearful first play is grey blue, warming late; a trusting one is gold from ch 3.
2. **Barefoot or booted:** thistles, a thorn, cold rock and a silent stalk; or speed, blisters, a burst heel and a
   turned ankle that makes the elk come.
3. **The fox:** a red shadow who costs a hen, or a fox seen only far off, wild, watching the woods at the end.
4. **The fish:** fry in the shallows in ch 7, or a salted fish on the long table and in the cloth.
5. **Milk to cheese:** drunk warm on the stand, or carried, soured, set into curd, and a wheel with a rind in ch 7.
6. **The lead doe on the roof** in ch 5, only if I watched the goats with Tamsin.
7. **The crows:** they scold me down the valley, or they show me the fallen deer.
8. **The deer:** a clean shot, a deer the land gave, or no deer and the store.
9. **The nights:** two places to sleep each chapter, each with its own dream and its own first light.
10. **The mushroom vision,** or not; the same clue arrives either way.

---

## 8. Build order

1. **`scenes/meters.js`** (section 2.5) and its save keys; `run()` reads `m:` on an action. Debug address flags. A unit
   test that the drift brings t = 0 at ch 2 to open by ch 8.
2. **Retrofit chapter 1** (section 6, table): the deltas on `nightPage`, `foxPage`, `bedPage`, `bootsPage`, `p_still`;
   band lines at dawn (fox, mist, bells); the band colour mix through `setMood`; `presence()` numbers handed to
   ghosts.js (coordinate with the ghosts.js track; do not edit their file from this track). Extend
   `tests/play.js` to play the two ch1 runs and check t and feet at dawn.
3. **Port the loud mind** from world3d/core/mind.js, with three lists per band.
4. **Chapter 2, `scenes/ch2.js`**, in the order of section 6: b_slope (feet), b_pen (Tamsin as a person, her
   question, the herd and the two latches), b_stand (milking, two choices), b_west, b_ford (three answers, feet),
   b_weir (Orrin, the weave, the knot), b_basket (the seam, the old fish, the blood), b_pool, b_night, b_dawn. Reuse
   the world3d chapter 2 land (`streamX`, the gate, the weir) as ch1 reuses the woods. Tests: both feet, all three
   ford answers, both fish choices.
5. **The people** as solid figures (founders.js's figure, not the presence paint), with gesture animations: a chin
   tip, a tapped latch, a held-out thing, a chopping hand, a shaken jar. Their owner-words-on-things as readable
   signs.
6. **The food items:** milk (warm, cooled, soured), fish (raw, clean, salted), with the taste lines by ta.
7. **Chapter 3,** then 4, 5, 6 in order, each with its retrofit of the meters as it is built.
8. **Chapter 7** reads every flag; **chapter 8** reads the end-state table. Begin again wipes the save but keeps
   nothing: a replay starts at t 2, boots on.

---

## 9. Sources drawn on, and gaps

Most used: `world3d/STORY.md`, `VOICE.md`, `DESIGN.md`, `content/skills.json` (book and teaching entries),
`tools/content-generator/book_check/animals.json` (the books' animals and butchery, paraphrased with page refs),
`scenes/ch1.js`, `ghosts.js`, `engine.js`, `world3d/regions/b_stream.js`, `c_caves.js`, `a_woods.js`,
`blend/story/animals.js`.

Gaps: no cooking writing from the owner beyond skills.json and book_check (no dishes for meat, heart or liver; the
recipe ideas in book_check out_C.json are ferments). The books themselves are not in the repo. Herons, the goats'
colours and the deer's look are not in the books. Zen and non duality appear only as VOICE.md's quote bank.
