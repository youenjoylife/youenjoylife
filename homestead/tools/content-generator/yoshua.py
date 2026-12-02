"""Yoshua's journal: the heart of the year.

About thirty pages in Yoshua's own voice (short, first person, wry, deep lightly), placed
across the year from the first night to the Fold. Early pages read like a man who just
arrived and is scared of everything; later ones let slip that the lights went out years
ago, and that the family were never hiding: they were learning to let go. Five of them are
written as a conversation between "Me" and "You", his old trick for arguing with himself,
and slowly it turns out the "You" is whoever finds the journal.

Each page is found in a place (config event with tag 'yoshua', room, if, a short found
line, and do: skill). At most one new page per place per season.
Also rewrites the text and hand (only) of the family's older Yoshua pages (page_*, f_*) so
they sound like the same man, keeping their ids, titles and facts.

Philosophy is the character's view, never stated as fact. No medical claims. Short
fragments of the owner's books only; the rest is new. The "(Draft fragment ...)" note in
each hand stays in the source and is cut on screen (undraft() in ui.js).
Safe to re-run. Run last, after portal.py.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
TAG = 'yoshua'
PART = "Yoshua's Journal"
DRAFT = " (Draft fragment, after Yoshua's books.)"
F = lambda *x: {"flag": list(x) if len(x) > 1 else x[0]}
PH = lambda p: {"phase": p}
ALL = lambda *x: {"all": list(x)}
ANY = lambda *x: {"any": list(x)}
def me(*lines):
    """A Me/You exchange in one paragraph: ('Me', '...'), ('You', '...')."""
    return '<br>'.join(f'<b>{who}:</b> {t}' for who, t in lines)
CONVO = "Written as a conversation, Me and You, the way he argued with himself."

# (id, title, hand, text, room, if, found line)
PAGES = [
  # ------------------------------------------------------------ Late Spring: alone, afraid, the first skills
  ('y_firstnight', "The first night", "On the inside cover of a seed catalog, in pencil, the letters shaky.", [
    "First night up here. Every sound is a story I'm telling myself. The stove ticks: bear. Wind in the stovepipe: something worse than a bear. Bigu sleeps through all of it, which is either wisdom or bad hearing.",
    "I used to think fear was a wall. Tonight it feels more like a doorway nobody put a door in. I don't go through. I just sit near it with a cat who thinks I'm ridiculous.",
    "Aja says nobody is ever actually alone. We just think it in different rooms. Fine. I'll think it in this one."],
   'kitchen', F('stoveLit'), "In the drawer under the stove, a seed catalog. Inside the cover, a page in Yoshua's hand."),
  ('y_handdrill', "Smoke, and then not", "On a scrap of brown paper, smudged with charcoal and something like blood from a blister.", [
    "Day nine with the hand drill. Blisters on the blisters. I keep pretending nobody in history ever made fire before me, which is a great way to feel very special and very cold.",
    "Today I stopped trying to make it happen. Mullein spindle, cottonwood board, palms flat, down and down. Smoke. Brown dust in the notch, then a coal, glowing like it had been in there the whole time, waiting for me to quit.",
    "Maybe it was. Fire burns. So did a little of whatever I carried up here and thought was me."],
   'fire', F('fireMade'), "Wedged between two stones of the ring, a charcoal-smudged page."),
  ('y_asking', "Asking, not taking", "On the back of a feed-store receipt, smelling of goat.", [
    "Juniper won't let down if my hands are scared. Twenty minutes of milking and a sad inch in the pail. So today I asked her. Out loud. Like an idiot.",
    "Then I said what I was feeling, also out loud: cold fingers, tight chest, in a hurry for no reason. She swung those long ears around and looked at me like, finally.",
    "The pail filled. I don't know what happened and I'm not going to explain it to myself, because every time I explain something up here it stops working."],
   'dairy', F('barnAwake'), "Tucked behind the cooler's latch, a folded receipt with writing on the back."),
  ('y_pile', "Nothing is lost", "In a coffee can by the bays, the paper soft and wavy from the steam.", [
    "Pile hit 150 today. I stood with my hand in the steam like it was a campfire somebody else built. Peels, ash, straw, the goats' opinions. Everything we threw away is coming back as dirt.",
    "Nothing leaves this place. It just changes clothes. Last month's squash is this month's soil is next year's squash. I keep looking for the part where something actually ends, and I can't find it.",
    "Amiya asked if the pile is alive. I said yes. She asked if it's a person. I said I'm honestly not sure anymore."],
   'compost', F('hotPile'), "The coffee can by the bays is warm from the pile. Inside, a page gone soft with steam."),
  ('y_me1', "Me and You", CONVO + " Pencil, on the back of a feed tag.", [
    me(('Me', "Okay, journal. New rule. I write, and then I write what you'd say back."), ('You', "I'm a notebook.")),
    me(('Me', "Humor me. Everything up here wants something. The goats want milking. The stove wants wood. The pile wants turning."), ('You', "And what do you want?")),
    me(('Me', "To not be scared of all of it."), ('You', "That's a want too. Put it on the list. Under goats."))],
   'hills', F('barnAwake'), "Snagged on a juniper at the top of the path, a feed tag with two voices written on the back."),

  # ------------------------------------------------------------ Early Summer: unlearning, old memories, the wink
  ('y_unlearn', "Unlearning", "On the back of a seed packet, pressed hard enough to dent the paper.", [
    "Came up here thinking I had to learn everything. Soil, sky, seed, goat. Hauled nine books up the hill. Read four. One is propping the cold frame open.",
    "Turns out the garden mostly wants me to stop knowing things about it. The bed I was sure was dead is full of volunteers. The one I babied is sulking. Every time I'm certain, I'm wrong in a new and educational way.",
    "Maybe that's the whole thing: not learning more, but unlearning what isn't true. Or something like that. I'll know next year, which means I won't."],
   'garden', PH('Early Summer'), "Slid into the cold frame's hinge, a seed packet with a page's worth of writing on the back."),
  ('y_quake', "Panic, curiosity, trust", "Folded small behind the oldest crock, in a hand steadier than the others.", [
    "Couldn't sleep, so I came down here with a candle to count jars, which is what I do instead of praying when I forget how.",
    "Years ago I was in a little hut, far from anywhere, when an earthquake came in the dark. The whole bed rocked. First panic. Then, I don't know how, curiosity: what is this, really? Then something under both of them that felt like trust. I rode it out like a boat.",
    "The lights went out the same way, I think. Panic, then curiosity. I'm still waiting on the third one. Some nights it's down here with the potatoes."],
   'cellar', PH('Early Summer'), "Behind the oldest crock, folded small, a page in a steady hand."),
  ('y_outage', "No book", "In the flour-dusted margin of a recipe card that only says BREAD?", [
    "Funny thing. Years ago, before all this, I made a little cooking show about how to cook when the power goes out. Candles, a camp stove, a lot of jokes. Maybe forty people watched it. Now it's the only kind of cooking there is, and nobody can watch it.",
    "I was going to write a book about this place, too. Then the lights went out for good. If nobody can read it, my plan of having no book sort of worked out perfectly. Sweet.",
    "So it's this instead. Pages in drawers. Whoever finds one: the bread wants longer than you think. It always does."],
   'kitchen', PH('Early Summer'), "In the recipe box, between BEANS and BUTTER, a card that only says BREAD? and a page of writing in the margin."),
  ('y_me2', "Which one", CONVO + " On a page torn from a goat-kidding log.", [
    me(('Me', "Aja asked who I'm talking to out here. I said myself. She said, which one?"), ('You', "Fair question.")),
    me(('Me', "You're not helping."), ('You', "I'm not here to help. I'm just reading.")),
    me(('Me', "Reading what?"), ('You', "This."), ('Me', "Huh.")),
    "Under it, scratched out and written again: <i>Note to self. Stop scaring yourself with your own notebook.</i>"],
   'barn', PH('Early Summer'), "Pinned to the kidding board with a bent nail, a page with two voices on it."),
  ('y_bigu', "Master Bigu", "On a page with a torn corner and what might be a tooth mark.", [
    "I was going to write a long, beautiful page tonight about presence. Deep stuff. I had three metaphors lined up.",
    "Bigu bit my ankle. Gently, but also annoyingly, and then again, until I put the pencil down and played string with her for half an hour.",
    "So that's the page. Greatest teacher on this homestead, and she has never once read a book. Thank you, Master Bigu. I'll finish the metaphors never."],
   'craft', PH('Early Summer'), "Under the wool basket, where a cat would sleep, a page with a bite out of the corner."),

  # ------------------------------------------------------------ High Summer: hail, coyote, a small tree, the first life
  ('y_hail', "The raft", "Rolled tight inside a canning ring, the paper rippled as if it got wet and dried.", [
    "Ten minutes of hail and the beans are gone. I stood at the window holding on to that garden so hard my hands hurt. Like holding on would put the leaves back.",
    "Then I let go. Not wisely. More like dropping something hot. We waited a few days, and the chard came back from the crown, and the squash found a new tip, and the beans didn't, and that's fine.",
    "Use a teaching like a raft, the old story goes: cross the river, then set it down. Don't carry it up the hill on your back. I've been carrying this garden on my back since April. Setting it down. We replant tomorrow."],
   'garden', ALL(F('hailDone'), {"elapsed": ["hailDay", 3]}), "Days after the hail, rolled inside a canning ring by the beds, a page you'd swear wasn't there before."),
  ('y_coyote', "Everybody eats", "On the back of the coop's feed tally, the pencil gone soft with handling.", [
    "A coyote took the red hen. I wanted to hate her for about an hour. I had a whole speech.",
    "Then I saw her at dusk along the fence, ribs like a washboard, pups behind her in the grass. Everybody here is hungry for something. The hens are. So am I.",
    "So, no villains. We fixed the latch. I left a gate open somewhere in my chest that I didn't know was shut."],
   'barn', ANY(F('coyoteSeen'), F('coyoteMet'), F('coyoteTrap')), "Tacked inside the coop door, over the feed tally, a page in Yoshua's hand."),
  ('y_plum', "A small tree", "On a page folded around a plum pit.", [
    "Aja told me this morning, out by the old apple. She said it the way you'd say the beans are up. I sat down in the grass and didn't get up for a while.",
    "So we planted a plum. A small one, because the small ones root deep and outgrow the big ones that were in a hurry. Amiya asked why trees grow so slow. I said so they can watch us. She accepted this.",
    "I keep catching myself making plans for a person who isn't here yet. Then I notice the plan is just a way of being here now, with all three of them. Four. Five, counting Bigu."],
   'orchard', ALL(F('ajaClue2'), PH('High Summer')), "At the foot of a young plum by the old apple, a page folded around a pit."),
  ('y_me3', "Somebody is", CONVO + " The page has been folded into quarters and opened many times.", [
    me(('Me', "I keep writing like somebody's going to find these."), ('You', "Somebody is.")),
    me(('Me', "Who?"), ('You', "Whoever comes up the road next. Whoever follows the stones.")),
    me(('Me', "Then I should say something useful. Milk at the same time every day. Close every gate behind you. Don't trust a pile that won't warm up."), ('You', "Noted. What else?")),
    me(('Me', "Don't be in a hurry to understand any of this. I was, and look how that went."), ('You', "I'm sitting by the river reading this right now."), ('Me', "I know. Look at the tracks. Then look up."))],
   'river', ALL(F('tracksRead'), PH('High Summer')), "In a jar wedged among the cottonwood roots, a page folded into quarters."),
  ('y_hands', "Passing through my hands", "Stuck to the inside of the bread bin with a smear of old dough.", [
    "I used to think this kitchen was mine. My knife, my starter, my way of doing the onions. I'd hover. Aja calls it my chef face.",
    "Then a neighbor came up one winter and cooked for a week because I was sick of my own cooking. She didn't measure anything. She tasted and hummed and added, and it was better than mine, every night.",
    "So it was never mine. It was just passing through my hands for a while. Whoever cooks here after us: don't hover. Taste, hum, add."],
   'kitchen', ALL(PH('High Summer'), ANY(F('riverasStay'), PH('Late Summer'))), "Stuck to the inside of the bread bin, a page with dough on it."),
  ('y_feel', "How good it is to feel", "On the back of the butchery's knife list, pinned under the whetstone.", [
    "The first one. I stood there a long minute with the knife, because whatever we eat out here we eat in relationship, and I wanted to be in it, not around it.",
    "My hands shook. I didn't try to stop them. Afterward I sat on the step and cried, and then laughed at myself for crying, and then cried at that. How good it is to feel anything at all.",
    "Supper was quiet. Nobody's phone. Nobody has a phone. He's in all of us now, which is a strange thing to write down, and a stranger thing to feel."],
   'butchery', F('carcassBuckling'), "Under the whetstone, on the back of the knife list, a page in Yoshua's hand."),

  # ------------------------------------------------------------ Late Summer: enough for everyone, the people, the light
  ('y_bear', "Enough for everyone", "Weighted under a windfall apple, written in a hurry.", [
    "Bear in the orchard last night. Claw marks higher than my head on the old tree. I spent the morning composing a strongly worded letter to the bear.",
    "Then I picked everything that was ripe and cleaned up the windfalls by the house, which is what you're supposed to do anyway. If something eats the fruit, it was meant to be eaten. The point was never to guard my share. It's to plant enough for everyone.",
    "Everyone includes the bear. I don't love it. I'm learning to love not loving it."],
   'orchard', ALL(F('bearSign'), PH('Late Summer')), "Under a windfall apple, a page, weighted down and written in a hurry."),
  ('y_me4', "Your fire", CONVO + " The paper smells of woodsmoke.", [
    me(('Me', "You there?"), ('You', "Reading by the fire. Your fire, actually. I made it with the hand drill.")),
    me(('Me', "Did you swear?"), ('You', "Some."), ('Me', "Good. That's the right amount.")),
    me(('Me', "Strange question. When you read this, does it feel like I'm talking to you, or you're talking to me?"), ('You', "I can't tell anymore.")),
    me(('Me', "Me neither. Aja says that isn't a problem to solve. She says it's a friendship."))],
   'fire', ALL({"act": 3}, PH('Late Summer')), "In the woodbox by the benches, under the kindling, a page that smells of smoke."),
  ('y_kick', "Someone knocking", "On a seed-saving envelope, filed between the yarrow and the mint.", [
    "Felt the baby kick tonight. Aja grabbed my hand, put it there, and said, wait. I waited. Something knocked, very politely, from the other side of everything.",
    "Amiya put her ear on Mama's belly and announced that the baby says hello and also wants pickles. Aja said that last part was Amiya. Amiya has never seen a light switch do anything. She thinks they're decorations.",
    "I don't want to hand this one my old fears. I want to hand them a garden, a cat, and two goats who yell at the house. The fears can stay with me. I'll keep them busy."],
   'herbs', ALL(F('ajaClue3'), PH('Late Summer')), "Filed between the yarrow and the mint, an envelope with no seeds in it, only a page."),
  ('y_common', "Common unity", "Nailed inside the lid of the tool chest, the nail rusted through the paper.", [
    "I used to want to do all of it myself. Grow every bite, build every wall, be the guy. I tried the wall alone. It leaned.",
    "Then people started coming up the road. Not many. A woman who knew bread. An old man who could fix anything with a roof. A kid who liked the goats more than he liked us. Twelve at the table, one pot, and nobody asked what anybody used to be.",
    "Community. Common unity. I thought that was a pun for years. Turns out it's just what the word says."],
   'land', ALL(PH('Late Summer'), ANY(F('wendallHere'), F('riverasStay'), F('berryHere'))), "Inside the lid of the tool chest by the barn, a page nailed up long ago."),
  ('y_crash', "Not where I'd been", "On the back of an old county map, in a careful hand.", [
    "When I was eleven, a truck slid on the ice and hit me at the bus stop. I remember standing there frozen, watching it come. Then black.",
    "Then I was spinning on the ground, and everything was extremely bright: the snow, the light, all of it. I felt like I was coming back, but not necessarily to where I had just been. I said I was fine and walked home. I was, mostly. I've wondered ever since which home.",
    "Up on this ridge the light gets like that sometimes. Snow light in August. I stand very still and let it, in case it's the same light, coming around again."],
   'hills', PH('Late Summer'), "Under a flat stone on the ridge, a county map folded small, with writing on the back."),
  ('y_portal', "Coming back", "On a page that was folded into a paper boat, still a little damp.", [
    "Went under at the crossing in high water. Then I was above it, looking down at a man in a river. Nothing hurt. It was the quietest I have ever been.",
    "A long soft light, and faces: people I've loved, and some I haven't met yet. Bigu was there, washing a paw, which explains a lot about Bigu.",
    "Then something asked if I wanted to go back, and I did, because there was bread to bake. I came back. I'm not sure it was to the same place. Use the ford, by the way. I mean it."],
   'river', ALL(PH('Late Summer'), ANY(F('crossedOnce'), PH('Early Fall'))), "Caught in the reeds at the water's edge, a paper boat. Unfolded, it's a page in Yoshua's hand."),

  # ------------------------------------------------------------ Early Fall: the gateless gate, burning, the door
  ('y_gateless', "The gateless gate", "Copied onto paper and tucked into a crack in the gatepost.", [
    "We hung a gate at the bottom of the drive the first spring. A good heavy one, with a lock. I was very proud of the lock.",
    "Seven years now, and I can't remember the last time we used it. Deer come through. Neighbors come through. Snow comes through. The lock was for a fear that moved out a while ago and forgot to take its furniture.",
    "The last thing we'll do is lock it, and leave the key under the bucket, so whoever comes can have the fun of opening it. What happens when you walk through the gateless gate? Good question."],
   'land', PH('Early Fall'), "In a crack in the gatepost, on the inside where only someone leaving would see it, a folded page."),
  ('y_burn', "Fire burns", "Half a page, the edges browned, as if it came out of the fire and somebody changed their mind.", [
    "Tonight I burned the notebook of rules. The good one: the ratios, the milking times, the forty things I was sure about. Aja watched and didn't say a word, which is how I knew it was right.",
    "Don't worry. It's all in the hands now. The hands know where the gate latch is in the dark.",
    "A teaching is a raft. You don't carry it up the hill. Fire burns. So does everything I wrote down to keep from noticing I was afraid. What's left is warm, and I can't find the edge of it."],
   'fire', PH('Early Fall'), "At the edge of the ring, half a page the fire didn't finish."),
  ('y_me5', "Whoever's reading", CONVO + " The last of them, on good paper, written slowly.", [
    me(('Me', "Last one, probably. We're out of paper and nearly out of reasons to write."), ('You', "Where are you going?"), ('Me', "Nowhere. Everywhere. Ask Aja. She says it better.")),
    me(('You', "Will I see you?"), ('Me', "You've been seeing me all year. Every time you asked the goat instead of grabbing her. Every time you waited for the pile. Every time you let the hail have the beans.")),
    me(('You', "That was me."), ('Me', "I know. That's what I'm saying.")),
    me(('You', "Who are you?"), ('Me', "Whoever's reading. Hi. I've been writing to you the whole time."))],
   'kitchen', PH('Early Fall'), "Under Amiya's drawing on the table, squared to the edge as if it was meant to be found, one more page."),
  ('y_door', "The lessons are the door", "Behind the last jar on the bottom shelf, wrapped in a square of cheesecloth.", [
    "We built this place so we could learn to leave it. That sounds sad written down. It isn't. Every lesson here was a little practice in letting go: the goat, the pile, the hail, the knife, the kitchen, the gate.",
    "I thought the lessons were the house. They were the door. And a door you carry around on your back is just a very heavy board.",
    "Leave the cellar full. Somebody always comes."],
   'cellar', PH('Early Fall'), "Behind the last jar on the bottom shelf, something wrapped in cheesecloth: a page."),
  ('y_end', "The end (or the beginning)", "The last page in his hand, folded into the shape of a small door.", [
    "If you're reading this, you were always here. Every piece of this place holds the whole of it: the pile, the pail, the bread, the hand on the drill. You, too.",
    "I don't know what's in the light. I've decided not knowing is the most honest thing I own. Nothing to fear. Or something like that.",
    "The end. Or the beginning, depending on how you look at it. Y."],
   'circle', {"act": 5}, "At your feet, at the edge of the light, a page folded into the shape of a small door."),
]

# ---------------------------------------------------------------- the older pages, in the same voice (text and hand only)
SLANT = "In Yoshua's quick, slanting hand"
REWRITE = {
  'page_cairn': (SLANT + ", on a page folded small enough to fit under a stone.", [
    "If you're reading this, you followed the little stacks of stones up from town. Good. People who notice small things are exactly who this place is for.",
    "I built a cairn a week for a year. Amiya did the top stones. She says they're doors for ants. I've stopped arguing with her about doors. Y."]),
  'page_gate': (SLANT + ", tied to the gate with garden twine.", [
    "The land will feed you if you feed it first. Start with the compost. The key is where the rain would go, if it ever rained enough.",
    "Below it, smaller: Aja says I should stop writing riddles. I say riddles are how you get people to look. She says I just like being mysterious. She's not wrong. Neither am I."]),
  'page_compost': (SLANT + ", wrapped around the key and smelling of the heap.", [
    "Day 4. The goat will not be told. I'm learning to ask, which is humbling, because she's a goat. Pile turned. North fence down again. Cheese is a disaster. Probably fine.",
    "The cellar stays locked because it's the last thing you should open. Feed the land first. The land is a much better host than I am."]),
  'page_loft': (SLANT + ", the oldest page in the chest.", [
    "I came from the world of noise. Cities, screens, performing a self all day long in a pretty convincing costume. I burned out so completely I couldn't hear a bird for a year.",
    "We moved up here to learn the old way. Nothing here is as hard as I thought, and everything is harder than I expected. The birds came back first. Then, slowly, whoever was wearing the costume."]),
  'page_fire': (SLANT + ", pressed flat under the hand drill.", [
    "Last match, April 3rd. We decided not to buy more, mostly to see what would happen. Forty minutes with the hand drill, some language I won't write down, and Amiya cheering for the smoke like it was a horse race. Fire.",
    "You'll do better than me. And you won't be alone for long. Someone will come to hold the board."]),
  'page_wall': (SLANT + ", the paper stiff with dried cob.", [
    "Tried to build the wall alone, to prove something to somebody, probably me. It leaned. Called a friend. We finished before sunset and argued about straw the whole time.",
    "I'm accepting the lesson. Slowly. Like cob."]),
  'page_control': (SLANT + ", pinned up where he'd see it every milking.", [
    "The land doesn't respond to control. It responds to relationship. I wrote that down, then argued with it for a week. Then I lost the argument to a goat."]),
  'page_garlic': (SLANT + ", tucked where the garlic would keep an eye on it.", [
    "Sat with the garlic every morning this week. Third leaf is a different green. I did nothing, which took enormous effort. By Thursday something else had solved it.",
    "Observation, not reaction. I'm not good at this. I'm getting less bad."]),
  'page_circle': (SLANT + ", folded small and a little stained.", [
    "The animal gave us its life and we gave it a good one. I cried at the table. Amiya said, \"That's the circle.\" She was three. I'm still catching up to her."]),
  'page_quiet': (SLANT + ", under the kindling, where he must have known you'd reach.", [
    "Before the lights went out there was a quiet. Not silence. More like a held breath: empty shelves, shouting screens, tired neighbors.",
    "We didn't run. We started building something that wouldn't need the world to hold together. Turns out the world was never the thing holding us together anyway."]),
  'page_noone': (SLANT + ", in charcoal, on the wall itself.", [
    "Last night I tried to remember who I was. Nobody came. It was the most peaceful thing I've ever felt.",
    "I'll probably spend tomorrow being somebody again. That's fine. It's a nice costume."]),
  'page_wave': (SLANT + ", scratched with a nail.", [
    "We are not some solid, static, defined thing. We are an infinite wave of potential. I wrote that in an essay once, thinking it was a metaphor.",
    "Now I'm not so sure it was anything else. Or I just like the sound of it. Both, probably."]),
  'page_door': ("The last page in his hand, written slowly, the letters bigger than usual.", [
    "The door is the same door. It was in the compost, the oven, the gate, the stars. We're only now learning to walk through it.",
    "Turns out you don't open it. You stop holding it shut."]),
  'page_turn': (SLANT + ", tucked in among the apples.", [
    "Whoever you are, it's your turn. Don't be afraid. Or be afraid, and come anyway. The apples are ripe."]),
  'page_worm': (SLANT + ", with a floury thumbprint in the corner.", [
    "Fed the starter. Fed the goats. Fed the pile. Forgot to feed myself. Amiya offered me a worm. I declined, graciously.",
    "Thank you, God, for all of it. The worm included."]),
  'page_eleven': (SLANT + ", wrapped around the fork handle with twine.", [
    "Started eleven projects today. Finished none. Aja asked what I was doing and I said, \"Becoming.\" She handed me the fork. I turned the pile. That was the project."]),
  'page_bramble': (SLANT + ", the bottom corner chewed off.", [
    "Sat in the goat pen to meditate on non-attachment. Bramble ate my notes. Lesson complete. Ding."]),
}
BOOK = "In Yoshua's quick, slanting hand. Adapted from the opening of Doing It With Your Best Friend."
REWRITE_HOW = {
  'f_rooftop': [
    "Almost twenty years ago I was a wide-eyed kid in Brooklyn who wanted to be a rock star. On the roof of our building someone had left a row of planters nobody ever came for. I got soil and seedlings and started my first garden: tomatoes, basil, cucumbers. A hose came out of somebody's window. It took me five years to find out whose.",
    "Fourth of July weekend we went to visit a friend in Jersey and stayed a few extra nights. Driving home it hit me: nobody was watching the plants, and it had been over a hundred degrees. Every one of them fried. I collapsed to my knees on that roof. Very rock star.",
    "Since then I've been through pests, disease, hail, drought, total crop loss, and I'm still doing it. Who does that? For love? For food? When you figure it out, let me know."],
  'f_denver': [
    "Ten wild years in the city, and slowly it took its toll. Away from dirt and fresh air, I felt a disconnect I couldn't name. I tried naming it a lot of things. None of them stuck.",
    "So I moved to Denver and bought a quarter acre. I fell in love with all of it: waking early, planting seeds, amending soil, pruning fruit trees. Even weeding was glorious. It was little, but it was land I could call mine, or it could call me its, depending on the day.",
    "That first year the tomatoes stalled for weeks. A friend told me, more or less: there's so much happening below the surface, the roots, the fungi, the soil all working together. Just because you don't see a change doesn't mean something incredible isn't happening underneath. I've been hoping that's true about me ever since."],
  'f_afraid': [
    "I ended up in Boulder when a close friend asked me to move in. Two weeks later, the world shut down.",
    "Fear was running all over the world, and something strange happened. I wasn't afraid. This is what I've been getting ready for, I thought. Growing and putting up food, knowing the wild plants, cooking on fire. I was glad to have the skills, but it was something else that did it: ten years of learning to keep my mind still in chaos, to stay in wonder instead of fear. Most days. Not all.",
    "Around then I had a picture of myself at sixty-five, running barefoot and shirtless through the snow in the mountains. It's a silly pursuit, maybe an insane one. I can't say I know what else to do with my time on this earth."],
  'f_aja': [
    "Not much later I met Aja, who loved this life as much as I did. We didn't go hiking, we went foraging, all over Boulder and the hills around it, for every wild edible and medicinal plant we could find. Our dates had field guides.",
    "We traveled the country and a few others looking for land and people we felt aligned with. Maybe it's a local curse, maybe something else, but we ended up rooting in right back here. We built a chicken coop and a greenhouse. We kept rabbits.",
    "We tried to leave more than once. Against everything we'd imagined, we found a sweet life here instead. Or it found us. It's hard to say who was looking."],
  'f_goats': [
    "Our daughter Amiya was a month old when the goats came. They were born the same week she was. Juniper still thinks they're sisters.",
    "We meant to wait until we had a proper place for them. Then our friend's herd was attacked, the mother might not live, and the day before a big March snowstorm she asked if we'd take the babies early. I thought about it for a second and said: let's just go for it.",
    "They lived in a dog crate in the greenhouse with a heater, the snow coming down outside, and I learned very fast how to bottle-feed baby goats. Also how to rock a baby to sleep with one arm. Same week. Same lack of sleep."],
  'f_five': [
    "We started teaching fermentation, sourdough and medicine-making in our home, on the side of a steep mountain. We learned a lot about growing on a slope, mostly by watching things roll down it. We longed for flatter land, and more of it.",
    "Then a friend, knowing we couldn't afford it ourselves, bought five acres just north of town: raw land, some trees, old fencing, a small house and little else. For us to build what we'd only seen in our dreams.",
    "Since then we've been digging in and building from scratch with not much more than a willingness to try, fail, and try again a million times over. A million is not an exaggeration. I've been counting."],
  'f_question': [
    "This place has plenty of practical skills in it. But don't take my word, or anyone's who thought up any of this, as the ultimate truth. Life, ideas, beliefs, studies, theories are always changing. They may help us for a while.",
    "Question everything. This page included. Grow your own intuition and discernment, so you can find your way through this endless wild landscape of opinions and beliefs and noise.",
    "In doing that, you may hear the truth, whatever it turns out to be for you. Then you can question that too."],
}

# ---------------------------------------------------------------- checks: the voice has no em dashes; places exist; one page per place per season
rooms = {json.load(open(os.path.join(C, 'rooms', f)))['id'] for f in load('index.json')['rooms']}
SEASON = {}
LATER = {'y_hail': 'High Summer', 'y_coyote': 'High Summer', 'y_feel': 'High Summer'}  # flag-timed pages, by when they come
for pid, title, hand, text, rid, cond, found in PAGES:
    assert rid in rooms, (pid, rid)
    assert 1 <= len(text) <= 4, pid
    for t in [title, hand, found] + text: assert '\u2014' not in t and '\u2013' not in t, pid
    s = json.dumps(cond)
    key = (rid, LATER.get(pid) or next((p for p in ['Early Fall', 'Late Summer', 'High Summer', 'Early Summer'] if p in s), 'act5' if '"act": 5' in s else 'Late Spring'))
    assert key not in SEASON, (pid, SEASON.get(key))
    SEASON[key] = pid
for h, text in REWRITE.values():
    for t in [h] + text: assert '\u2014' not in t, h
for text in REWRITE_HOW.values():
    for t in text: assert '\u2014' not in t

# ---------------------------------------------------------------- write
sk = load('skills.json')
sk = {k: v for k, v in sk.items() if v.get('tag') != TAG}
for pid, title, hand, text, rid, cond, found in PAGES:
    sk[pid] = {"part": PART, "title": title, "text": text, "source": "story", "hand": hand + DRAFT, "tag": TAG}
for pid, (hand, text) in REWRITE.items():
    if pid in sk and sk[pid].get('part') == PART:
        sk[pid]['text'] = text
        sk[pid]['hand'] = hand + DRAFT
for pid, text in REWRITE_HOW.items():
    if pid in sk:
        sk[pid]['text'] = text
        sk[pid]['hand'] = BOOK + DRAFT
save('skills.json', sk)

cfg = load('config.json')
E = []
for pid, title, hand, text, rid, cond, found in PAGES:
    E.append({"id": 'yj_' + pid[2:], "tag": TAG, "room": rid,
              "if": {"all": [cond, {"not": {"skill": pid}}]},
              "text": f'<span class="found">✦</span> {found}', "do": [{"skill": pid}]})
ids = {e['id'] for e in E}
cfg['events'] = [e for e in cfg['events'] if e.get('tag') != TAG and e['id'] not in ids]
# the first-night page comes as the stove catches, before dawn's text ends that round of events
first = next(e for e in E if e['id'] == 'yj_firstnight')
at = next((i for i, e in enumerate(cfg['events']) if e['id'] == 'dawn'), len(cfg['events']))
cfg['events'][at:at] = [first]
cfg['events'] += [e for e in E if e is not first]
save('config.json', cfg)
print('yoshua:', len(PAGES), 'new pages;', len(REWRITE) + len(REWRITE_HOW), 'older pages in his voice;', sum(1 for p in PAGES if p[2].startswith('Written as a conversation')), 'conversations')
