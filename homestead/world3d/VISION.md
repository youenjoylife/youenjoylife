# Homestead: the intention, and the shape it gives the game

A draft for the owner to react to. Step 1 of "How we build it" is built: the choice of paths, the fire path, the take-it-outside card and the woodpile (core/home.js, regions/p_fire.js, tests/home.js).

## The intention (the owner, in their own words, lightly cleaned)

"We create a space where people can come into this digital world and be inspired, be curious, use it instead of social media. If you're feeling you need that fix, to use your phone, come in, step into this world, learn some kind of skill... get some sense of inspiration. Like watching a video where you think, I kind of want to know how to do this, and you get the basics, and then you actually go out and do it in the real world."

"The game is the book." "A blend between an educational video and an interactive game." "Simple, like the computer games we played as kids that connect basic dots, but more in depth: lots of information, things to ponder." "Not a chore of tending animals every morning. You interact with the goat, and the very first thing, you learn something fascinating."

## What that means for the design

1. **A visit, not a campaign.** You come in for 5 to 15 minutes, the way you would open a feed. Each visit is complete in itself: you arrive, you learn one real thing with your hands, you leave a little more curious. Nothing punishes you for leaving or for not coming back. No streaks, no notifications, no points.
2. **You choose what you are curious about.** At the fire pit (the home of every visit) you see a few paths: "Are you curious about fire? goats? keeping food?" Or you let the land choose: a random path, a small surprise.
3. **Every skill follows one rhythm**, the same as a good short video but with your hands in it:
   - **Wonder first.** One fascinating true thing that makes you stop. ("Goats have rectangular pupils; they see almost all the way around without turning their heads.")
   - **Meet someone.** A person who does this, with their own story, habit of mind and trouble. They show, they do not lecture.
   - **Try it.** Simple, hands-on, a little puzzle: choose woods and watch how each burns; feel the difference between squeezing and pulling on a teat; mix browns and greens for the pile.
   - **Learn why.** The principle under it, plainly (why fluffy tinder first, why dry wood only, why milk sours into cheese).
   - **Ponder.** One question or one line of the owner's words to carry out.
   - **Take it outside.** A short card: "To try this for real: what you need, the first step, what to watch for." The game invites you to put the phone down.
4. **The land grows with what you learn.** Each skill you try leaves a mark on the land: a woodpile sorted by kind, a cheese hanging in the cold store, a compost pile steaming. Coming back, you see your own learning around you. This replaces "levels".
5. **The story is a quiet thread, not the main road.** The founders, the shedding, the barefoot body and the final letting go stay, but they unfold slowly across many visits, in the people you meet and the small strange things you notice. Someone who only ever comes to learn about fire still has a whole, good experience.

## The skill paths (all from the books' 195 skills; first set)

| Path | Example skills already in the books | The person |
|---|---|---|
| Fire and wood | the hand drill and tinder bundle, dry wood only, small fire long heat, reading woods by how they burn | Tamsin, or a new wood-keeper |
| Goats and milk | gates and goats, milking: squeeze don't pull, cultured butter, rennet, wild cheese for winter | Tamsin and her goats |
| Keeping food | water-glassing eggs, fermented vegetables, drying fruit in dry country, a mouse-proof pantry, a cold box without power | Ilse, in the cold store |
| Water | read slope, water and sun, secure water for winter, priming a pitcher pump | Orrin, by the stream |
| Soil and the pile | browns to greens 2-3 to 1, size and heat 3 x 3 x 3, read the pile with your nose | Fenn, on the terraces |
| Building | the jar test, cob, the living roof | Marta and Cade |
| The wild | wild greens, serviceberries, cattail fluff, "mushrooms: certainty or nothing" (never identification for eating) | Sable and Oona |

Permaculture principles run underneath every path (observe and interact, catch and store energy, produce no waste, use edges, small and slow solutions) and are named when you see them at work.

## What we keep from what is built

- The whole look and sound: the painterly woods, the stream, the caves, the fire, the founders, the spatial audio.
- Chapters 1 to 3 become the first visits and the paths for fire, goats, water and keeping food. Most of their content is already a skill path in waiting.
- The engine: walking, looking, hands that pick things up and hold up to three, puzzles with more than one answer, hints on request, wonder looks, the signs book, day and night.
- Chapters 7 and 8 (the letting go) stay as the far end of the quiet story thread.

## What changes

- A **home at the fire pit** where each visit starts and ends, with the path choice and a "surprise me".
- Each skill becomes a **self-contained path** of 5 to 15 minutes with the six-beat rhythm above.
- A **"take it outside" card** at the end of each path, and a gentle closing moment that invites you to put the phone down.
- The land **remembers what you learned** and shows it.
- Chapters 4 to 6 are not built as long chapters; their founders and skills become paths.

## How we build it, cheaply

1. One small pass to add the home, the path choice and the take-it-outside card, then refit the fire path from chapter 1 as the first complete example. The owner plays it and reacts.
2. Then one path at a time, one developer each, each tested only on its own path.

## Questions for the owner, and the owner's answers

- *Should a visit always start at the fire pit, or drop you straight into the path you chose?* **Straight into the path.** The choice comes as the visit opens, right after "tap to begin": a few things floating in a soft painted space (a bundle of kindling, a goat bell, a crock, a cup of stream water, and a leaf for "let the land choose"), at most three paths and the leaf at once. Choosing drops you into that path's place; the fire path begins in the woods, at the wood and the old fire pit. The fire pit is still where a path ends and where the land remembers (the woodpile). The very first visit has a short wake-up by the ring of stones before the choice.
- *How much story should a first-time visitor feel?* **A hint of mystery from the first minute**: one small, deniable strangeness early (the open hand cut into a stone of the ring, a founder who seems thin at the edges), never explained.
- *Is the take-it-outside card welcome?* **Yes, with words.** What you need, the first step, what to watch for, and keeping it safe.
