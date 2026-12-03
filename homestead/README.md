# Homestead Gate

A Shadowgate-style point-and-click adventure set on a foothill homestead after the lights go out. Every skill comes from *Doing It With Your Best Friend* by Yoshua Greenfield (You Enjoy Life Homestead, Boulder County foothills, zone 5b, about 5,300 ft).

## Play

**As an app:** `python3 build.py --app` builds `app/www/`, an installable, offline web app. `app/` also holds the iPhone/iPad and Android projects (Capacitor). See `app/README.md` for adding it to a home screen, Google Play and the App Store.

- From this folder: `python3 -m http.server`, then open http://localhost:8000.
- Or `python3 build.py` and open `homestead-gate.html` directly.

## The story

The lights went out and the town emptied. You followed a trail of stone cairns up into the foothills, and the game begins where they end: at a locked gate, in the evening, in front of a homestead a family left behind for whoever came next: Yoshua, Aja and their daughter Amiya. Their journals, her notes and the child's drawings are hidden all over the place. The twist, late in the game: the homestead was never a hideout. It was a school.

## The people

**The family who lived here**, found only through what they left: **Yoshua** (journal pages in a quick, slanting hand: does a million things at once, laughs at himself, and keeps bringing it back to God), **Aja** (notes in a round, looping hand: the medicine maker, tinctures, hydrosols, oxymels, herbs drying in the rafters, Earthsilk tallow butter) and their daughter **Amiya** (crayon drawings that stop you in your tracks: "Why are you walking so fast? The ants aren't late."). Some pages are hidden: look twice at the starter, the compost fork, the barn bell, the herb jars, the herb bed, the ditch bank, the garden beds and the fire-circle benches.

**Neighbours you meet**, from early summer on: **Trevor** in the barn (the first apprentice; tends the animals), **Emma** at the fire circle (sleeps outside, salvages roadkill, knows whose bone whistle that is, and brings you an elk backstrap), and from high summer **Farmer John Clay** in the butchery (longtime farmer and trained whole-animal butcher: slaughter, the gambrel, aging). What they teach comes from *Doing It With Your Best Friend*. The family's pages are drafts waiting for their own words.

## The Ascent (five Acts)

A hidden Evolution value (0–100) rises from skills learned, care taken, pages understood, time spent present, and soft rather than forceful choices. Only your title shows, quietly, in the Notebook margin and under the game's name.

1. **Survivor** (skills): light the stove, fill a cellar shelf. Hints of magic: the warm lamp, the patient goat, the humming pile, a radio with no batteries saying three words.
2. **Tender** (relationship): a long-coated figure raises a hand at the north field. Forcing the goat fails; asking works. Close the loop: goat, pile, garden, kitchen, pigs, and back.
3. **Observer** (presence): **Listen** and **Stay** appear. Aphids are solved by watching, not spraying. Sit a whole night at the fire circle, and something answers. Spirit becomes Presence; hoarding lowers it.
4. **Unfolder** (malleability): **Soften** and **Release** appear. The radio says its fourth word. The figure walks beside you. A low door in the earth opens only to an empty hand. The season clock stops holding you; frost no longer ends the game.
5. **Transcendent**: the map folds into a circle of every place you've tended. Let go, and go in, or stay and tend for whoever comes next, which starts a new cycle with your own note at the gate.

Journal fragments in this build are drafts from the design bible, waiting for Yoshua's real words. The eight Teachings are verbatim from Part One.

## The animals

Every animal is drawn true to form and has a glimpse of its life and its uses, from the books: **Juniper and Bramble**, Nubian does with their horns on and long ears hanging past the jaw (Nubians are the most vocal dairy goats: they yell at the house at milking time); the **buckling**; a **flock** of Yoshua's fifth-generation home-bred cross plus one Barred Rock (they count the daylight; lock the coop at dusk); **Turnip**, a red-gold Tamworth, and **Fig**, a black Berkshire with white feet and snout (a pig needs a buddy, a mud puddle to cool off, and turns scraps and whey into the richest manure on the place); **Khaki Campbell ducks** on the pond (280-340 eggs a year, slug patrol, muddy water); **Moth** the tabby, who keeps the real family cat Bigu's habits (out all day hunting, home before dark); **mule deer** in the foothills (a doe in summer, a forked-antler buck in early fall) and at the river; **coyotes** after dark; a **heron**; **beaver** sign. Try Stay and Listen with them.

## Discovery

Places stay off the map until you notice them. On the Land you start with only the house, the barn and the gate; looking at the hillside shows the deer trail to the foraging hills, the pond shows the fire circle across it, the woodpile leads your nose to the compost, and so on. Indoors, Moth the cat leads you to the craft room, sweeping by the table uncovers the cellar trapdoor, and the pantry is behind a door you have to notice. A dashed chip counts the paths you haven't found yet. (Exits carry `hidden: {by: [hotspot ids], text, if}` in the room JSON.)

Some things hide secrets you only find by looking twice (hotspot `secret`), and three **mystery items** keep their names and powers to themselves until you use them: a hollow bone in the fire circle's ashes (the Elk-Bone Whistle: blown on open ground, the land shows you every hidden path), a veined stone in the spring box (the Hearthstone: gives back warmth, then needs time to gather more), and a humming seed under the windfalls (the Grandmother Seed: planted in the garden, it gives more than it takes). Items carry `mystery: {name, look, reveal}`; the `reveal` effect names them.

**Arrival hints.** Every place opens with a card over the painting: the season, the place's name, and one line that sets the scene. While something is still hidden there, the line is often a small clue toward it ("The rug has been swept clean along one edge, as if it's been lifted"); once you've found it, that clue drops away, and the card alternates clues with ordinary scene-setting lines and seasonal ones. The line also appears in the story text, and tapping the place name under the painting shows the card again. Rooms carry `hint: [text | {text, if, clue}]`, written by `tools/content-generator/hints.py`; the conditions `unfound: <room>` and `secretLeft: <hotspot>` drive the clues.

## How the game unfolds

Like Shadowgate, it starts with very little: a gate, a note, an upturned bucket. Every new place offers a few things to touch and one question, and answering it opens the next.

- **Pencil and color.** Past the gate, the homestead is drawn in pencil. A place stays pencil until you've learned what it first asks of you, and only what you can touch right now is in color. When you learn it, color floods across the scene. Amiya's drawing on the kitchen table explains the rule: WHEN YOU LEARN IT IT GETS COLORS.
- **The first fire is a hand drill,** as in the book's "Learning the Hand Drill": a cottonwood hearth board with a notch, and a dry mullein stalk spun between flat palms while pressing down. The fire ring explains what a fire needs and names whatever's missing. Carrying dry grass and cattail fluff, making fire folds them into a tinder bundle for you. (`handdrill.py`; internal ids still say `fire_plough`.)
- **You spend the first evening alone.** Your friend comes up Gate Road at first light, having followed the cairns all night, just as the goats start calling for two people to milk them.
- **Go** (Shadowgate's MOVE): choose Go and tap the gate, a door or a path in the picture to walk through it (`move.py`; exits carry `via` hotspots).
- **Typed text:** new story text writes itself out letter by letter at a reading pace, pausing at full stops. Tap the text to show it all. Switch it off in the Menu; it's off automatically with reduced motion.
- **The first evening.**
  1. The key is under the bucket.
  2. The house is cold, and the matchbox is empty except for a note: "Learn the drill."
  3. Looking at the pond shows a path to the fire circle.
  4. The hand drill needs a tinder bundle, so you go up to the hills for dry grass and cattail fluff.
  5. You make fire, carry embers home in the clay pot and fetch dry wood from the woodpile.
  6. You light the stove.
- **Dawn.** The season clock starts at your first dawn. The kitchen and the land fill in with color, and the goats are calling. The first milking wakes the barn, and from there the land opens by discovery.
- **The Notebook** is something you find: it's in the mailbox under Yoshua's letter, with a pencil tied to it by string and a first page in Amiya's capitals saying what it's for. If you walk past the mailbox, it's waiting on the kitchen table. The Notebook button appears only once you have it, shows a count of unread pages, and any "Learned:" line opens it at that page (`tools/content-generator/notebook.py`).
- **Verbs** arrive as you need them: Use when you first carry something, Close when you open the gate, Speak when your friend arrives, Make at the fire circle, Eat once you can cook. The game says so when each one appears.
- **Quests** appear when they become relevant, and the opening quests show their steps one at a time. Selecting an item asks, "What do you want to use the key on?"

Authored in `tools/content-generator/unfold.py`, which sets room `wake`, `early`, `earlyExits` and `colorHoles`, verb `if`/`learn`, the wake events and quest visibility. Run it after `hints.py`, which rewrites hint lists. The pencil effect is `pencilWrap()` in `js/paint.js`.

**Things move.** Doors, gates and the old refrigerator swing open on their hinges. Lids flip up, flaps drop, drawers slide out, and the pantry curtain draws aside, revealing darkness, daylight or a warm glow behind. The moving piece is cut from the painting itself. Opening into another place holds the old scene while the door swings, then fades through. A locked door rattles and stays shut. Whatever you take lifts out of the scene and flies to your pack. Hotspots carry `anim: {type, hinge, inside}`, written by `tools/content-generator/anims.py`; see `actAnimate()` in `js/ui.js`.

## Puzzles: one on your mind

The year is made of puzzles you focus on. Only four are open at once, and one is on your mind: it shows under the scene and at the top of The Thread, and the people you talk to answer it with a riddle first, then something plainer. Stuck? Walk away from it and turn to another; it waits. Some steps need time (a pile heating, clay drying, a swarm settling at dusk): the puzzle says it's waiting, stops holding a place, and the Wait button lets a day go by. Solve one and the land offers the next. A puzzle that belongs to a season fades without blame if the year moves past it (the swarm flies off, the creek drops).

Each puzzle is one real skill, worked out with your hands across a place or two: a thing to find or make, a clue for every wrong try, and something underneath it that's stranger than it looks. The quizzes are gone: the tempting quick way gives you a consequence and a clue, and the right way is done.

Thirty, in roughly the order they open: breath on glass, the quiet pile, priming the pump, the smoke that won't draw, green wood, mice in the grain, the oldest bean, the swarm, lace (the ducks and the slugs), the cracked wall, the sun clock, the starter's line, a pot of your own, the trout line, our turn at the headgate, gifts on the stone (the crows), the sour crock, cheese that won't set, following Bigu, the heron, the mycelium map, Bramble's bad day, the pigs who till, the soap that won't trace, the radio, the echo in the cistern, the hide won't wait, the stones in the grass, who is missing, and the chord. The calendar cards, the icebox, the kraut, the rushlights and the rag rug are still there to do; they just aren't puzzles. What you tended comes with you into the Fold.

Engine: `puzzleTick`, `focusPuzzle`, conditions `pz`, `pzDone`, `focus`, effect `focus`; content in `config.puzzles` and `config.puzzleCap`. Scripts: `chainlib.py` (helpers, safe to re-run), `chains.py`, `chains_a.py` to `chains_g.py`, then `fixes2.py` (text fixes), `fixes3.py` (your first try is your own: the book's way works the first time, wrong tries come only from real wrong choices; the obvious pairings work) and `deepen.py` (the Fold carries your year, the plug and the switch, second looks as you change, a Listen and Stay for every place).

## The Thread: what to do next

The family left a trail for whoever came next (`tools/content-generator/thread.py`). Each lesson you finish turns up a short note in one of their hands, pointing at the next place. It's a clue, not an instruction, and a little eerie, as if they knew what you'd need and in what order. The Thread starts at the gate: the opening steps (open the gate, find out why the house is cold, make fire, carry it to the stove, milk, chill the milk) come before the first note. Each step has a one-line why, tied to the year's one goal: be warm, watered and fed by First Frost. When a step is done, the story prints "Next: ..." with its why, and the line under the scene always shows the current step. Side mysteries don't open until the stove is lit, and while a Thread step is current they arrive as "something else catches your eye", not as the thing on your mind.
1. Milk the goats. The note says warm milk thickens by tomorrow and the dairy trough runs cold: go to the dairy.
2. Chill the milk. "Start with the compost": the compost yard.
3. Build the pile. Dig in the old finished heap: the cellar key.
4. Open the cellar. The beds come first: the garden.
5. Feed the beds. Follow the water down: the river.
6. The river leads to the orchard, the orchard to the range, the range to the build site, and the build site to the back of the cellar.

The land's paths open in that order, with the season as a fallback so the year never stalls. The Quest screen leads with the newest note in handwriting; everything else sits under "Also on the homestead".

## The Grip: your verb bar is your mind

Engine: `js/grip.js` (with hooks in `engine.js` and `ui.js`). Defaults: `tools/content-generator/grip.py`, which runs after `mind.py`. Then `story.py` runs last: it sets the story's own fades (Take, Use and Make loosen once the winter fire is laid, Clock after the night vigil, Open and Close at the low door), the set pieces, hiddenTo finds and Patterns. `unstory.py`, first in the chain, undoes it. Content uses this interface:

- **`config.grip`**: a list of `{verb, loosen, ghostText, goneText}`. `verb` is one of `take use open make close clock look`. When the `loosen` condition becomes true, the verb turns **ghost**: it is drawn as an outline, still works, and every few uses it prints a soft line ("Your hand remembers how."). After the next puzzle solved, or 3 actions, it is **gone** for good. If no text is given, a default line prints.
  - `clock`: when ghost, the Wait button and day counters dim. When gone, they leave the screen.
  - `look`: when ghost, it is labelled **See** and works the same. It goes away only in Act 5.
  - The first time Take turns ghost, a crayon line prints once: "YOU DONT NEED THAT ONE ANYMORE."
- **`config.verbsGrow`**: a list of `{verb, when}`. Sets when a being verb (listen, stay, ask, soften, release, be) arrives, overriding that verb's own `act`/`if`. **Ask** is new: asking a person runs their Speak. Asking anything else gives an innerVerb answer unless a hotspot has its own `ask` rule. **Be** is new, appears at the circle only, and works on places (`room.be` rule) and hotspots.
- **Conditions:** `{"gripGone": verb|[verbs]}`, `{"gripGhost": ...}`, `{"gripHeld": ...}`, `{"verbsLeft": ["<=", n]}`. `verbsLeft` counts the doing verbs (take use open make close) that are unlocked and not gone. Use it for doors that open only for empty hands.
- **Effects:** `{"grip": verb}` brings a gone or ghost verb back to held. After that it never loosens on its own. `{"tighten": verb}` (forcing it) turns a ghost verb back to held, and the room's color recedes one notch for that turn. It can loosen again after 5 actions.
- **`hiddenTo: verb` on a hotspot:** the hotspot exists only once that verb is gone. When it first appears, the story says "Now that you aren't reaching for anything, you notice {name}, {where}." It pulses as a new find.
- **Pencil edge:** a second color axis, separate from the season. The more doing verbs you still hold, the more grey pencil creeps in from the scene's corners (0 held: full color, 1-2: light, 3: more, 4+: heavy). The verb bar letters get heavier with grip (uppercase and bold when more than 3 are held). Ghost verbs are drawn dashed.
- **`config.patterns`**: a list of `{id, glyph, title, when}`, where `glyph` is one of `hand circle eye palm ring`. When `when` first holds, the pattern is stamped on the **Patterns** page in the Notebook, with its glyph and a count per glyph. From Act 3, the newest pattern line replaces the "Next:" line under the scene.
- **Heirs (round 8, `r8grip.py`, runs after `story.py`):** a grip entry may have `heir` and `heirText`. Once the verb is gone, its heir carries its rules: tapping a thing with the heir fires the heir's own rule first, then the gone verb's (a rule that changes something wins over a plain answer). Take and Open pass to Ask, Make to Use (with empty hands). `config.heirLead.from_<verb>` is a short dim line printed the first few times. Text in the world that names a gone verb ("Use Make on the chart", "Try Take.") is rewritten to name the heir (`gripWords`).
- **`config.verbMerge`**: `{verb: host}`. A merged verb never appears on the bar; its host carries its rules: Speak lives in Ask, Eat in Use (tap food twice), Close in Open (Open on something already open closes it, when its open rule only says "already").
- **Visible letting go:** loosening shivers the verb into an outline (`.verb.loosening`); going, it crumbles off the bar letter by letter (`.verb.crumble`) and its heir glows. Sound cues `sfx('loosen')`, `sfx('crumble')`, `sfx('grow')` (new verb) play when audio.js defines them, else fall back to `tick`, `shrink`, `skill`.
- **`config.beingLines`**: `{room: {verb: [lines]}}`, plus `'*'`. The answer to Listen, Stay, Soften, Release, Ask or Be on a thing with no rule of its own; `{the}`/`{The}` is the thing. The same thing always gets the same line.
- **validate.py** checks the verbs, glyphs and hiddenTo values. It also prints a best-effort `GRIP RISK` for any fade that could leave a puzzle or Thread step needing a verb you no longer have. If the route breaks, move the `loosen`, not the route.

## Locks, the mystery spine, and the key

**Every place teaches one thing before it opens up** (`tools/content-generator/locks.py`). The land's paths appear in order: the barn at dawn; the compost and garden once the barn wakes; then the orchard, river, build site and range as your work and the season bring them in. The kitchen's side doors work the same way. Each place arrives asleep, with a few things in color and one thing to figure out:
- compost: get the brown-to-green ratio right
- garden: harden off the seedlings
- dairy: chill the milk
- orchard: dry the berries
- river: wait by the tracks
- range: read the rules board first
- build site: do the jar test
- butchery: read the door
- herbs: hang something to dry
- craft room: bring tallow or a hide
- pantry: read the tally
- cellar: light the lantern (live embers work)
- icebox: clean it out

Learn it and the place floods with color. Places stay learned, and every lock has a seasonal fallback and a clue, so the year always stays winnable.

**The mystery spine** (`spine.py`): the family seems strange, then you realize they were onto something, then that they went somewhere.
- The gate note is dated next April.
- Amiya asks where the colors go when we leave.
- A crayon door shows in the compost on her map before the pile goes hot.
- Bare footprints stop in the middle of the north field.
- Delia's second letter tells of three people walking uphill into a light like noon at dusk, and her dead radio saying *everywhere*.
- After your night vigil, a doorway of light appears on the map over the hills.
- Under the hill, the walls show your own year, drawn the spring before you came.
- The calendar's last page now reads: "We built it so we could learn to leave… the lessons are the door."
- In year two, Hal may have seen last year's pair walk into the light.

**The key** is five hollows over the low door, one per lesson learned the slow way: ask, don't take; close the loop; sit with something all night; open with an empty hand; notice who is noticing. They fill in on Amiya's map page, and The Way quest gives them as riddles, not instructions.

**Survival braided in.** From late summer your friend counts the stores at dusk and names what's short, so the frost never comes as a surprise. Light opens the cellar's dark corner, where the mystery waits.

## Deeper layers

- **Amiya's drawing.** The Notebook opens on a child's map of the homestead. Places you've learned are crayon, places you've only seen are pencil, and places you've heard about are a faint question mark. You and your friend are drawn where you're standing. As the year goes on, crayon appears for things that haven't happened yet: a pale stag at the range, a big fish by the river, a bear by the orchard, hail over the garden, a stranger walking up to the gate. Once they happen, the crayon darkens. A notice says when something new appears.
- **The web of your year.** A second Notebook page draws your ripples like threads in soil: each turning point branches from you, with the gold choice you made and the green consequences it set moving, and the full list below.
- **Night, and the real moon.** The first evening darkens as you work: golden at the gate, starlit by the time you carry fire home. Wren and Walt come after dark and bring it with them. Any night sky shows the moon as it really is on the day you play, worked out from the date (`moonPhase()`).
- **The verbs let go.** In the last Act your verbs fade one by one, the doing ones first, into faint ghosts that still work if you reach for them. At the circle, only Stay is left.
- **Year two: you become them.** When a year ends, what you did and believed is written down. Start a new year and a stranger walks up Gate Road. The homestead is pencil again, and someone has added stones to the cairns. The matchbox note reads "You'll be all right, the way we were. — [last year's friend] and me." At dawn, a journal from last year sits beside Amiya's drawing, holding your own choices in the first person. Moth looks at you like you've been gone a while. Delia writes about "the ones last year" and asks who they were. At the end, each belief sits beside what you said last year, and the game notes when you've changed your mind. Engine: `archiveYear`, `pastYears`, `firstPerson`, and the placeholders `{lastFriend}` and `{lastDeed}`. Content: `tools/content-generator/yeartwo.py`.

Script order matters, because some scripts replace what others wrote: `unhouse.py` (always first), `hints.py`, `voices.py`, `ripples.py`, `unfold.py`, `yeartwo.py`, `locks.py`, `spine.py`, `notebook.py`, `move.py`, `pickups.py`, `pickups2.py`, `handdrill.py`, `milking.py`, `thread.py`, then `fixes.py`, `friend.py`, `hands.py`, `pacing.py`, `outside.py`, `community.py`, `moments.py`, `portal.py`, `puzzles.py`, `visions.py`, `yoshua.py`, `glimmers.py`, then `polish.py`, then the puzzle chains: `chains.py`, `chains_a.py`, `chains_b.py`, `chains_c.py`, `chains_d.py`, `chains_e.py`, `chains_f.py`, `chains_g.py`, then `fixes2.py`, `fixes3.py`, `deepen.py`, and `house.py` (always last).

The house: `house.py` adds the front room (window seat, fiddle, lamp, radio, the carved door to the calendar room), Amiya's room and Aja and Yoshua's room, and moves the fiddle, radio, lamp and carved door out of the kitchen into the front room. The scripts before it expect those in the kitchen, so `unhouse.py` puts them back first, from `content/house_undo.json`. To run one script on its own, run `unhouse.py` first and `house.py` after. `artaudit.py` lists anything you can notice that has little or nothing drawn where it is.

Noticing: a place shows a few things at first. Each time you Look, Listen or Stay there, or come back to it, you notice one more, and the line says where ("Right beside the sourdough starter, you notice the matchbox tin."). The spot glows, then keeps a small spark until you touch it. Taking and using don't reveal anything.

## One year, a little at a time

The game is one year, from the gate in late spring to the first frost, and every playthrough is that first year.

**The season follows your work, not a clock** (`checkSeason` in engine.js, `seasonGates` in `pacing.py`). Each season turns when its work is done, and that opens the next season's work:
- Late Spring to Early Summer: fire in the stove, the barn awake, the beds fed with compost.
- Early Summer to High Summer: the tomatoes planted (after the last frost).
- High Summer to Late Summer: the hail weathered, and you've met the river.
- Late Summer to Early Fall: the tomatoes picked.
- Early Fall to First Frost: the winter fire laid and the stores in (6 food, 4 water, 4 warmth).

Days still pass with what you do (piles heat, seedlings harden), and the clock shows the day, but nothing runs out. The Acts arrive with the seasons if you haven't reached them sooner (Act 2 by Early Summer, Act 3 by High Summer, Act 4 by Late Summer, Act 5 in Early Fall). First Frost isn't a season you live in; it's the end of the year.

**The end.** At the first frost there's a light on the hill and the circle opens. Everything you learned was the code. You can let go, and go in, or stay and tend. Going in shows the gate from the other side: four hands writing the April 3rd note, one of them yours. It never says what happened to you.

Places show themselves a little at a time (`paced` and `noticeMore` in engine.js): a few things at first, then one or two more with each thing you do there ("You notice the flour bin and the hand mill."), useful things before scenery. Things that appear because of the story show at once. Automated tests skip this (as they skip typing and hands-on skills) unless `window.HG_PACE` is set.

## The journey: Yoshua's journal, visions, perception

Yoshua's journal (`yoshua.py`) is drawn from the author's books (Conversations, Cooking and The End Of Your Best Friend): 27 short pages found through the year in his wry first-person voice, plus his older pages rewritten. Five are a "Me" and "You" conversation that slowly turns out to be addressed to whoever finds it: the player. Seven visions (`visions.py`, `vision` effect, full-screen with moving color) open at turning points: the first fire, asking the goat, the compost's small kingdom, the hail, the first life taken, the night with the coyote, the first frost. From Act 2 Amiya's crayon appears in the scenes; from Act 3 a slow iridescent shimmer turns over every place. Puzzles connect (`puzzles.py`): the first pile goes in dry, and fixing it means finding water. A crisis-line note sits in the Menu, outside the story.

## You can't lose: setbacks, and the death portal

Everyday mistakes are setbacks (`portal.py`, deaths.json `setback`): tomatoes planted too soon go black and come back slowly, uncured potatoes rot, green wood smokes you out of the house, the goats get into the garden, a lye splash costs a stinging day, old milk two days in bed, a too-heavy roof comes down with nobody under it. Something is lost, and the land's lesson is told. Things that would truly kill you (the wrong mushroom, walking downrange, a bulging jar) open the death portal instead: out of your body, looking down at yourself; a passage of light and faces you've loved, with Bigu washing a paw; your own year reviewed from the inside (your ripples and what you came to believe); then the choice: go back, there's more to learn, or stay a little longer first. You wake a moment before it happened, with the lesson.

## Life and death, in the work

Practical first; the deeper moment comes inside the work (`moments.py`). Before the first life you take, the buckling or the pale stag, whichever comes first, the game stops for a slow breath: a breathing circle and "Close your eyes. Breathe in slowly, and out. Three times. Think about what it means to take a life, and to be fed by one." Things go wrong: in high summer a coyote takes a hen unless you've been latching the coop (trap it, latch the coop from now on, or sit at dusk and watch, and see her pups); in late summer Bramble goes off her feed and there's no fix but being there. In early fall a deer lies by the road: take what can be used if you've learned the butchery, leave it for the crows and coyotes, or bury it. After the coyote, her tracks at the field edge reward Listen and Stay at dusk.

## Put the phone down

The point of the game is to get you outside. After about 25 minutes of play, or when you choose "Stop for now" in the Menu, a quiet card offers the newest skill you learned (the hand drill, reading the land, browns and greens, a sourdough starter, milking, hardening off, the river tracks, dry wood) as one small, safe, real thing to try (`outside.py`, config `outside`). "I'll go try it" saves the game and shows a calm screen ("Go on. The homestead will be right here.") until you tap "I'm back"; "Not now" is always there. When Listen and Stay arrive in Act 3, the game invites the real practice: five minutes outside, no phone, three sounds. After about 25 minutes of play it suggests a break outside (`outsideBreak`). Each skill's Notebook page keeps its "Try it for real" note and marks the ones you've tried. The Menu can turn the prompts off. Coming back to a saved game opens with where you are and what the season asks.

## Hands-on skills

The four signature skills are done with your hands (`js/minigame.js`, wired by `tools/content-generator/hands.py`): the hand drill at the fire ring, milking at the stand, mixing a compost layer, and folding the dough. Each starts with a few ways to go about it, in shuffled order. A poor way plays out and gently explains why (fast and light makes dust but no coal; pulling on a teat upsets the goat; mostly greens smells of ammonia), and you try again. Nothing fails you. The game remembers how well you did, and later tries say when it's starting to live in your hands. "Do it the quick way" always works, and the Menu can switch hands-on skills off.

## The people who come

You arrive alone. There's no best friend at the gate or at dawn: you learn each skill yourself, and as you learn, people find their way up Gate Road, stay, and take the work on (`community.py`). Wendall comes in an old van once you've learned about seven land skills and keeps the woodpile and the walls. Jeda and her son Oli come at the gate around twelve (turn them away and they may come back once): Jeda takes the kitchen, Oli the hens and the water. Berry walks in along the ditch with a seed bag around seventeen and keeps the garden. At most six of you on the land. Each season turn, what they did while you were learning is told and counted. The first to arrive works beside you: lines about a companion fall away before anyone has come, and from then on they give hints in their own voice. Some heavy jobs (treading cob, roofing, the cistern, hoisting) wait for more hands.

Aja, you learn slowly, was expecting a second child: a newborn's cap in a drawer, a note about the baby watching the squash climb, Amiya's PAPA MAMA ME AND BABY on a bench. Bigu, the family's gray cat, the enlightened one, sits in the sun on the path, watches from the woodpile, and is already at the edge of the fold at the end.

## Light stakes

A few risks, each from the book's own pages, each with a right answer, none able to end the year: a chinook carrying sparks from the ring toward the woodpile, a goat in the beans through a gate left on the latch, a bear in the orchard if the fruit isn't picked as it ripens, and winter beginning to draw on the cellar in Early Fall.

## Who were they?

The game never says. You hear about the family three ways, and you decide what's true.

- **How It Began.** Seven journal pages found as you explore, about how the homestead came to be, adapted from the opening of *Doing It With Your Best Friend*: the rooftop garden in Brooklyn that fried over the Fourth of July, a quarter acre in Denver, not being afraid when the world shut down, meeting Aja, the goats in a snowstorm born the same week as Amiya, the five acres, and the last page, "Don't take my word… question everything." Drafts awaiting the family's own words.
- **Their mistakes.** Yoshua's page about the year he wouldn't put up the hail cloth, a carved rule that Aja corrected, and Amiya's crayon drawing PAPA TALKING ABOUT THE LAND, with everyone asleep.
- **Voices.** Outsiders, all fictional, reach you by letter (your friend brings them up from the mailbox) or appear as faint figures who talk and fade: Delia the mail carrier, Amiya's friend Sky, the county office, Hal from the next place over, Wren who stayed one summer, an unsigned letter from a man who left a workshop frustrated, and Walt who farmed here in the 1950s. Each believes something different. None of it suggests harm; the doubts are about strangeness, certainty, rules and withdrawal.

After each voice you're asked what you make of it. Your answers aren't scored. The year's end shows **What you came to believe**: each person's view beside your answer, a closing line that reflects your leaning back to you, and Yoshua's own words: question everything. The quest **Who Were They?** tracks the pages and the voices. Authored in `tools/content-generator/voices.py`; the engine adds the `believe` effect.

## Ripples: choices that move other things

Seven turning points across the year, each with real costs and gifts and no right answer. What you choose sets things moving that come back weeks later, and many outcomes also depend on the year's own fate: each playthrough gets a random seed, and a `roll` comes out the same all year but differently next year. So the same choice can play out differently from one year to the next.

- **The hail (High Summer).** A July hailstorm shreds the garden. Pull the beds and resow quick crops, cut back only the dead, or leave it and wait. Left alone, chard, kale, squash and potatoes come back and the beans don't, and the hail may scatter dill and cilantro seed. Resown beans may or may not beat an early frost.
- **The night-digger (Early Summer).** A moss-backed, frost-striped creature digs holes in the beds at night. Chase it, shoot it, or watch it. It's eating cutworms. Without it, cutworms clip the young cabbages.
- **The crows (Early Summer).** One has a white feather. Shoot one and hang it on the fence, put up a scarecrow, or share a sunflower head. Shot, they leave, the grasshoppers boom, and the crows remember your face. Fed, they eat the grasshoppers and leave you a blue bead, but they may get bold.
- **The pale stag (Late Summer, archery range).** Draw, lower the bow, or drive it off. An arrow may take an old buck for winter meat, or fly on into a wild hive behind it (KNOW WHAT'S BEHIND IT). Lowering the bow shows you a new trail, and the deer come back.
- **The old one (Late Summer, river).** Fish the new deep pool lightly and an old hen trout full of eggs appears. Take her, or let her spawn in the fall gravel. Fish the pool hard and it goes quiet, and she never comes.
- **Winter hay (Early Fall, barn).** There isn't hay enough. Keep both does in milk and trade stores for hay, dry Bramble off early, or have Farmer John help you butcher her. If she's gone, Juniper is alone in the barn.
- **The apples (Early Fall, orchard).** Strip the trees, leave the high fruit for the birds, or haul seconds to the deer. A bear may come for the high apples and break limbs, or waxwings may. Fed deer crowd in and draw a mountain lion. A bare orchard can mean bark-stripped young trees.

Each consequence leaves a line in **Ripples so far** (in the Journal) and in **What you set moving** at the year's end. Six new general-practice Notebook pages back the real skills: after the hail, cone-shaped holes, crows remember, the old fish, winter hay math, and fruit, bears and deer. Authored in `tools/content-generator/ripples.py`; the engine adds the `roll` condition, the `ripple` effect and a `rules` effect for conditional consequences.

## The world (25 rooms, plus 5 microscopic ones)

The Gate opens onto **The Land**, the hub: pond, ditch and headgate, pasture, cistern and woodpile. From there you reach every place on the homestead.

| Room | What you learn by doing |
|---|---|
| Your Apartment, Main Street, The Edge of Town | Reachable later, back down Gate Road once the barn is awake: the silent morning, the radio's looping message, the notice board, the cairns and the first journal page |
| Gate and Dirt Road | The note, the bucket, the key, and your best friend arrives |
| The Land | Reading slope, water and sun; ditch turns; cleaning the cistern; seasoned vs. green wood |
| Compost Yard | 2-3:1 browns to greens, 3x3x3 ft, 130-160°F, turning every 5-7 days, ammonia vs. rotten-egg fixes, the finished-compost test |
| Garden | Start, bump up, harden off, transplant after late May; hail cloth; garlic below 60°F at 2-3 in deep and 6 in apart; potato curing; squash and onions before the hard freeze; cabbage; herbs |
| Orchard and Berry Rows | Picking keepers, serviceberries, drying fruit in dry air |
| Foraging Hills | Wild greens, tinder, cattail fluff, the spring box, the clay bank, the mushroom rule, the deer trail |
| Goat Barn and Milking Stand | Milking morning and evening with the stanchion (two people), hygiene, eggs, the pasture gate, the buckling |
| Dairy Room | Cooling milk, cream rising in 48-72 h, the cream separator, butter, cultured butter at 60°F, rennet and the cheese press |
| Root Cellar and Pantry | Bins, shelves, hooks and crocks; water-glassing eggs at about 1 oz lime per quart (unwashed only); kraut; drinking-water crocks |
| Butchery Shed | Hanging by the hind legs on a gambrel, clear of the ground (two people); rennet from the fourth stomach; dry curing that takes weeks; rendering tallow |
| Pantry | Mice in the oats (tins, not sacks), beans, honey, vinegar, chile strings, single-use canning lids, the chalk tally of your stores |
| The Old Refrigerator | The dead fridge: when in doubt, throw it out; cleaning it out; turning it into a cold box with spring water |
| Kitchen and Cob Oven | Lighting the cookstove from carried embers, the sourdough starter, the hand test (6 in, 3-4 s), nixtamal with wood-ash lye, laying the winter fire, the fiddle, priming the pitcher pump, the kettle, cast iron, the recipe box, Moth the cat |
| Herb and Medicine Cabinet | Drying herbs, jars, salve |
| Craft Room | Hide rug, tallow candles, onion-skin dye, ash-and-tallow soap, knitting |
| Cob and Timber Build Site | The jar test, treading cob together, a living roof built for 25-40 lb/sq ft with an EPDM membrane |
| Fire Circle | The fire plough and a dry tinder bundle (wet tinder fails), the ember pot |
| Trapping and Archery Range | Range safety, practicing until it's boring, the ethical shot |
| Calendar Room | The final puzzle: pin the whole year on the wall |
| The River | Cottonwood (Balm of Gilead buds, hearth-board wood), willow (willow water, basket whips), stinging nettles (nettle rennet: the plant path to cheese), wild plum and chokecherry (never the pits), a heron, beaver sign and tracks, and making river water safe to drink |

**The Small Kingdom:** the old keeper's brass loupe (in the herb cabinet drawer) shrinks you and your friend into five microscopic worlds: inside the hot compost, the kraut brine, the sourdough starter, the raw milk and the living soil. You talk to the microbes (heat-loving bacteria, Leuconostoc and Lactobacillus, wild yeasts, casein micelles, mycorrhizal fungi), learn what they're really doing, and fix something down there that pays off up here: a faster pile, a saved batch of kraut, a starter ready to bake, sweeter cheese milk, a heavier tomato harvest. Finish all five for the Living Ground vision.

**The quest and its choices:** nine chapters in the Quest log. Three events branch the story: the Rivera family at the gate in High Summer, your friend's sister Lena in Late Summer, and the old keeper's return in Early Fall. Each choice costs or gives food, time, help and Spirit, and changes the ending.

**Seven endings:** The Living Ground · The Village on the Hill · The Keeper's Heir · Full Cellar, Empty Table · The First Snow · A Lean Winter, Together · Frost, Too Soon. There's an epilogue for everyone you met.

**Wild and natural:** raw milk throughout, cultured raw butter, raw-milk cheese with wild cultures, salt-only kraut, house vinegar from windfall apples (with its mother), a wild chile ferment, no-nitrite dry cures, wild-yeast sourdough. Nothing bought, nothing added.

**Winning:** reach First Frost with Food Stores 7, Water 5 and Warmth 5, a winter fire laid in the cookstove, and your friend. Bonus titles: Forager, Cheesemaker, Builder, Keeper of the Calendar, Keeper of the Pile.

**Deaths (each with a joke and a lesson):** planting tomatoes before late May, storing uncured potatoes, green wood in the cookstove, leaving the goat gate open, the wrong mushroom, a living roof on light rafters, walking downrange, and lye water to the face.

**Sound:** sound effects are real recordings, all public domain (CC0): 250 recordings (10 of them seamless loops) in `music/sfx/` (about 1.7 MB of mono 24 kHz mp3), listed file by file with source, author and license in `music/sfx/CREDITS.md` (Kenney, Ben Burnes, Wyzowl, garsipal, Fugue State Audio and the numbered CC0 packs, all taken from the license-checked free-sfx-library collection). `build.py` inlines them into the single page as base64; the app loads them from `music/sfx/`. Nothing is fetched or decoded before the first tap. Each sound has several takes, and a play picks one (never the same twice running) with a little pitch and level variation. Footsteps on wood, grass, snow and frost, stone and dirt; doors, the barn door, the trapdoor, the gate's chain and iron hinge; latches, keys and locks; pails, tin, pot lids, glass, jars, clay, stone, cloth, leather, paper, books and page turns; the axe, wood knocks and falling wood, hammer, saw and knife; splashes, plops, drips, a real pour through the vessel's rising note, boiling, the fire catching, thunder, the cat; and beds of wind, rain, creek, river, cellar drips and the stove fire. A few things still have no CC0 recording we could reach (goat, hens, crows, ducks, heron, songbirds, swifts, bees, crickets, hail) and stay synthesized, and every recorded sound falls back to its synthesized version if it isn't decoded yet. Music is a plucked-string folk accompaniment whose chords shift with the season; foley pushes it back a touch while it plays. The synthesized foley is built from physical models rather than tones: modal resonators for struck wood, metal, glass, clay and stone (each partial with its own decay); stick-slip friction for hinges, the gate, floorboards and the hand drill; granular clusters for gravel, straw, leaves, frost, soil and paper; bubble resonances for water, milk and the brook. Every sound plays in a space with its own generated reverb (a small wooden room in the house, the barn, the stone cellar and dairy, open air), is placed left or right by where you tapped, and is drawn from a pool of variants so nothing repeats exactly. Walking plays footsteps on the surfaces you leave and arrive on (wood floor, straw, stone, gravel, pebbles, dirt, grass, fall leaves, frost), with the door, barn door, cellar trapdoor or the chained gate between. Picking up or setting down a thing sounds like what it is made of. The result of an action is read for what the hands did (splitting, pouring, filling, pumping, milking, digging, forking the pile, grinding, kneading, knocking, sweeping, lighting the stove, a match, the lamp, a jar lid, the radio, rain, hail, thunder, frost) and animals answer when they're named or listened to (goat, hens, crows, ducks, the heron, bees, swifts, the cat). The hand drill rasps faster and higher as it heats, then breath on the coal and the fire catching; milk rings on the bare pail and goes frothy as it fills. Ambience comes from each room's `ambient` list, filled out by place and season: a wind-up clock in the kitchen, straw shifting in the barn, the river's low flow and ducks, bees in the summer orchard and garden, swifts over the land until Early Fall, crickets on summer and first-evening air, leaves skittering in fall, crows and a colder wind at frost. Foley and ambience follow the "Sounds of the land" switch; a limiter keeps stacked sounds from clipping. The music fades whenever a choice or reading screen is open, and the kitchen fiddle plays a tune.

**Recorded themes** (in `music/`): "Waking at the Gate" plays from the opening story through the whole first evening, looping until the first dawn. "Empty Gate at Dawn" plays once when you wake by the stove, and again whenever you come back to the gate. "Streamside Quiet" plays whenever you're at the river. While a recording plays, the fingerpicked music rests, and choices and reading screens duck it low. The Music button turns both off. See `recTick()` in `js/audio.js`.

**Full screen and the action wheel:** the Full screen button fills the screen with the farm and floats the controls over it as a translucent heads-up display (season and meters on top, verbs, story text and Go to chips over the picture, the pack as a slide-out drawer). Drag to look around, pinch or Ctrl+scroll to zoom. Double-tap or double-click anything for an action wheel: on an object it offers every verb you have plus Use item…; on bare ground it changes your verb, opens the pack, travels, hides the panels, or leaves full screen. Press and hold anything does the same on a phone. A single tap still does your current verb, and a tap that just misses something still counts. Escape closes the wheel, then leaves full screen. The wheel works in the normal layout too.

**On phones:** glowing markers show everything you can touch (Show/Hide markers in the wheel; names appear when the picture is big enough), a little flash names what you tapped, and "Things here…" lists every object in the room. A phone held sideways goes straight into the full-screen farm. On a phone held upright (or with rotation locked), full screen draws the whole game turned sideways, so you turn the phone and get the wide view (Upright / Sideways switches it). In full screen on a touch screen only your current verb shows (tap it to choose another) and the story text folds to a slim strip after a few seconds (tap it to read).

**The light pass:** every scene is relit before it's painted. Solid things get soft volume shading from the sun's or window's side and a contact shadow where they meet the ground; outdoors, grass grows around their feet, distant ridges sink into haze, the ground gets sun-dappled washes, and clouds have sunlit tops and shaded undersides. Indoors, shadow gathers under the ceiling, in the corners and where walls meet the floor. A broad wash of warm sun and cool shade sits over everything, more golden as the season turns.

**The living layer:** clouds drift across outdoor skies, pollen floats in summer and leaves fall in autumn, dust hangs in indoor light, firelight flickers where there's a fire, sparks gather in the later Acts, and bubbles rise in the microscopic rooms.

**Zoom:** pinch on touch screens, Ctrl+scroll or trackpad pinch on desktop, or the + / − / reset buttons. Hotspots stay tappable while zoomed.

**Systems:** eight verbs, a 16-slot pack (heavy things take two slots; Take on a pack item, tapped twice, sets it down in the room), the Season Clock, four meters, a named best friend for two-person jobs, timed processes (compost, curing, chilling, drying, aging, dry curing), seasonal events (hail, chinook), autosave on entering a room, save anytime, and a Notebook of skills.

## Where the facts come from

Every practical Notebook page has been checked against Yoshua's two books, *Doing It With Your Best Friend* and *Fermenting With Your Best Friend*, and rewritten to their numbers; each page names the book, Part and page it comes from. A few pages cover things the books don't (the pitcher pump, firewood stacking, laying a winter fire, range safety, nixtamal, cast iron, beans, the cold box); those are marked as general practice. Room text that contradicted the books was corrected (frost dates and elevation, goat cream needing a separator, cultured butter chilled to 34-38°F before churning and coming out white, clabber-started cheese pressed 12 + 12 hours, onions cured in shade, squash cured warm, compost laid on top not tilled in, cob raised in lifts of a foot or less, dry cures starting with the cold, and more). The review and its notes live in `tools/content-generator/book_check/`; `book_pages.py` and `book_fixes.py` apply them.

## Layout

- `content/`: all writing and puzzles as JSON (see `content/README.md`)
- `js/engine.js`: rules, conditions, effects, clock, events, save
- `js/paint.js`: the watercolor painter and its procedural brushes (skies, ranges, Flatirons, pines, trees, grass, planks, plaster, buildings, fences, rocks, water, light, microbes)
- `js/ui.js`: panels, zoom, input
- `js/audio.js`: music, ambience and foley (recorded CC0 samples from `music/sfx/`, synthesis as fallback)
- `music/sfx/`: the sound-effect recordings, `index.json` (takes per sound, loop periods) and `CREDITS.md`
- `tools/content-generator/`: the scripts that generated `content/`, plus `validate.py` and `audit.py` checks
- `css/style.css`: the look
- `build.py`: single-file bundle
