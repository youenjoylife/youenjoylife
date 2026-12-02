"""Puzzle chains, the headline five, and the dry pile as the first puzzle.

One puzzle on your mind at a time; a few open at once (config.puzzleCap); each opens as the
year allows and the last is solved. Every wrong try gives a clue, never a dead end.
Practical work first; the holographic shows itself inside the work, never as a claim.
Safe to re-run. Run after polish.py, before chains_a..d.py.
"""
from chainlib import *
K = Kit('chains')
K.cfg['puzzleCap'] = 4
K.cfg['people'] = ['wendall', 'jeda', 'oli', 'berry', 'trevor', 'john', 'emma']
K.cfg['gateWords'] = {"stoveLit": "a fire in the stove", "barnAwake": "the goats tended", "bedsAmended": "compost on the garden beds",
  "tomatoesPlanted": "tomatoes in the ground", "hailDone": "the summer storm", "tracksRead": "the tracks by the river read",
  "tomatoesPicked": "the tomatoes picked", "winterFireLaid": "the winter fire laid", "gotApples": "the apples picked",
  "garlicPlanted": "the garlic planted", "meter:food": "enough food put by", "meter:water": "enough water stored",
  "meter:warmth": "enough warmth for winter", "elapsed": "a few more days"}

# ---- 10. The dry pile (puzzles.py wrote the steps) ----
K.puzzle(id='drypile', order=10, title='The Quiet Pile', line='The new pile should be steaming. It isn\'t.',
         opens=F('pileDry'), done=ALL(F('dryLearned'), {"elapsed": ["hotStart", 1]}), where='compost',
         nudge=['"A pile is alive. What does everything alive need, that dust doesn\'t have?"', '"Squeeze a fistful. Then find water."'],
         hints={'compost': 'The hot bay sits quiet. Push a hand in.'},
         steps=[{"t": "What it's missing", "done": ANY(F('squeezeDry'), F('dryLearned'))}, {"t": "Water", "done": F('dryLearned')},
                {"t": "Get it hot", "done": ALL(F('dryLearned'), {"elapsed": ["hotStart", 1]})}],
         cues=[{"if": ALL(F('dryLearned'), {"elapsed": ["hotStart", 1]}), "text": "In the compost yard, the hot bay is steaming."}],
         waiting=ALL(F('dryLearned'), {"notElapsed": ["hotStart", 1]}))
WOKE = ALL(F('dryLearned'), {"notElapsed": ["hotStart", 1]})
K.rules('compost', 'hotbay', 'look', R("Damp all through now, and warm deep in. Not steaming yet. By morning.", i=WOKE))
K.rules('compost', 'hotbay', 'use',
  R("The needle's climbing. Not in the hot range yet. Water woke it up. Check it again in the morning.", i=WOKE, w='thermometer'),
  R("{Friend} leans on the fork. \"You forked it over when you watered it. Let it heat first. Then turn it every 5 to 7 days while it's hot.\"", i=WOKE, w='pitchfork'))


# ---- 12. Priming the Pump: it coughs and lets go; the leather has dried ----
K.puzzle(id='pump', order=12, title='Priming the Pump', line='Water goes down the top. Nothing comes up.',
         opens=ALL({"seen": "kitchen"}, F('pump_coughed')), done=F('pumpPrimed'), where='kitchen',
         nudge=['"Something inside has to hold the water up. What dries out when nobody uses it?"', '"Open the pump. Look at the leather. It\'s thirsty."'],
         hints={'kitchen': 'The pump handle hangs loose. Something down in it has gone dry.'},
         steps=[{"t": "Prime it", "done": F('pump_coughed')}, {"t": "Look inside", "done": F('pump_open')},
                {"t": "Something thirsty", "done": ANY(F('pump_soft'), F('pump_fixed'))}, {"t": "Water", "done": F('pumpPrimed')}])
K.item('pump_leather', {"name": "Pump Leather", "look": "A cup of leather off the plunger, dry and curled like a fallen leaf.", "glyph": {"shape": "leaves", "color": "#8a5a30", "color2": "#6a4020"}})
K.item('pump_soaked', {"name": "Soaked Pump Leather", "look": "Dark and supple again, fat with water.", "glyph": {"shape": "leaves", "color": "#5a3a20", "color2": "#3a2814"}})
SOAK = "You drop the leather in. Overnight it drinks, darkens, and swells soft."
K.combo('pump_leather', 'water_bucket', SOAK, [swap('pump_leather', 'pump_soaked'), sset('pump_soft'), clock(0.5)])
K.combo('pump_leather', 'spring_water', SOAK, [swap('pump_leather', 'pump_soaked'), sset('pump_soft'), clock(0.5)])
K.combo('pump_leather', 'tallow', "Grease on a dry leather just sits there. It wants something else first.", [])
K.rules('land', 'pond', 'use', R(SOAK, swap('pump_leather', 'pump_soaked'), sset('pump_soft'), clock(0.5), w='pump_leather'))
K.rules('kitchen', 'sink', 'use',
  R("Down the top, and pump. Gurgle, cough, a gasp of water... and it sinks away with a sigh. Something down there isn't holding.", sset('pump_coughed'), focus('pump'), i=NF('pump_fixed', 'pumpPrimed'), w='water_bucket'),
  R("A little down the top. Gurgle, cough... and it lets go. Something inside isn't holding.", sset('pump_coughed'), focus('pump'), i=NF('pump_fixed', 'pumpPrimed'), w='spring_water'),
  R("Back on the plunger, snug against the iron. It fits now. Now it needs priming.", take('pump_soaked'), sset('pump_fixed'), i=NF('pump_fixed'), w='pump_soaked'),
  R("You fit it back on. Still curled. It rattles in the cylinder like a dry leaf in a pipe.", i=NF('pump_fixed'), w='pump_leather'))
K.rules('kitchen', 'sink', 'open',
  R("Leather back on, cap screwed down. It's ready to try.", i=F('pump_fixed')),
  R("You've had it apart. The cylinder's fine. It's the leather.", i=F('pump_open')),
  R("You unscrew the cap and draw out the plunger. The leather cup on it is shrunk hard and curled like a fallen leaf. No wonder it can't hold.", give('pump_leather'), sset('pump_open'), focus('pump'), i=NF('pumpPrimed')))

# ---- 18. The Oldest Bean: plant some where the walking stops, save some ----
K.puzzle(id='bean', order=18, title='The Oldest Bean', line='Plant some. Save some. Never all of either.',
         opens=F('gotOldSeed'), done=F('bean_saved'), where='land',
         fades=ALL({"phase": "First Frost"}, NF('bean_planted')), fadeText='The oldest beans wait in their jar. Someone will plant them. Someone always has.',
         nudge=['"Where does the walking stop?"', '"The north field. Bare footprints stop in the middle. Plant there, once the frost has passed."'],
         hints={'garden': 'The oldest jar on the seed shelf. Three beans still rattle in it.', 'land': 'Out in the north field, the grass is greener in a ring.'},
         steps=[{"t": "Three beans", "done": F('bean_have')}, {"t": "Where the walking stops", "done": F('bean_planted')},
                {"t": "A pod that rattles", "done": F('bean_podded')}, {"t": "Save some", "done": F('bean_saved')}],
         cues=[{"if": ALL(F('bean_have'), NF('bean_planted'), {"phase": "Early Summer"}), "text": "The frost is over. The ground is warm enough for beans."},
               {"if": ALL(F('bean_planted'), NF('bean_podded'), {"phase": "Late Summer"}), "text": "Out in the north field, the bean pods have dried. They rattle in the wind."}],
         waiting=ANY(ALL(F('bean_have'), NF('bean_planted'), {"before": "Early Summer"}), ALL(F('bean_planted'), NF('bean_podded'), {"before": "Late Summer"})))
K.item('bean_few', {"name": "Three Oldest Beans", "look": "Speckled red and cream. On the back of the jar's label, in pencil: WHERE THE WALKING STOPS.", "glyph": {"shape": "bulb", "color": "#c86a5a", "color2": "#f4ecd8"},
  "actions": {"eat": "Not these. These are the ones that get to go on."}})
K.item('bean_pod', {"name": "A Dry Bean Pod", "look": "Papery, pale as straw. It rattles.", "glyph": {"shape": "leaves", "color": "#d8c890", "color2": "#b8a060"}})
K.rules('garden', 'shelf', 'take',
  R("The oldest jar. Three beans left at the bottom, rattling. You take them, and the label turns in your hand. On the back, in pencil: WHERE THE WALKING STOPS.", give('bean_few'), sset('bean_have'), focus('bean'), i=ALL(PZ('bean'), NF('bean_have'))))
K.rules('garden', 'shelf', 'use',
  R("You tip the beans out of the pod into the oldest jar. They click against the three, or the three you took, or all the ones before. Around the jar, in a spiral of hands, the names of everyone who saved them. The newest name, at the bottom, is still wet. It's in your writing.",
    take('bean_pod'), sset('bean_saved'), evo(3), meter(spirit=2), ripple('You saved the oldest bean, and wrote your name in the spiral.', 'bean'), w='bean_pod'))
K.rules('garden', 'beds', 'use', R("Good beds. But the label said where the walking stops, and nobody walks into a garden bed and stops.", i=PZ('bean'), w='bean_few'))
K.hotspot('land', {"id": "bean_spot", "name": "Where the Footprints Stop", "rect": [1240, 690, 140, 60], "if": ALL(PZ('bean'), F('bean_have')),
  "art": [{"ellipse": [1310, 720, 64, 22], "fill": "#6a9a48", "opacity": 0.5}],
  "actions": {
    "look": [R("Bean vines climb a stake of nothing, curling up into air. A rattle of dry pods.", i=ALL(F('bean_planted'), {"phase": "Late Summer"})),
             R("A bean vine, reaching, though there's nothing to climb. It climbs anyway.", i=F('bean_planted')),
             R("Bare footprints cross the field and stop. Around the last one the grass is greener, in a ring, as if someone stood here a long time.")],
    "use": [R("The ground's still cold. Beans rot in cold soil. Wait for the frost to be over.", i={"before": "Early Summer"}, w='bean_few'),
            R("You kneel in the last footprint and press one bean in, a knuckle deep. The other two go back in your pocket. Plant some, save some. The print fits your knee exactly.", take('bean_few'), sset('bean_planted'), mark('beanAt'), evo(1), w='bean_few'),
            R("You water it in. The ground drinks fast, like it's been waiting.", swap('water_bucket', 'bucket'), sset('bean_watered'), i=F('bean_planted'), w='water_bucket'),
            R("Not with that.", w='*')],
    "take": [R("Still green and soft. A seed is ready when it rattles.", i=ALL(F('bean_planted'), {"before": "Late Summer"})),
             R("The pod comes away dry and light. It rattles. You hold it to your ear like a shell, and it sounds like a field full of people, working.", give('bean_pod'), sset('bean_podded'), i=ALL(F('bean_planted'), NF('bean_podded'), {"phase": "Late Summer"})),
             R("Leave the rest. Some for the field.", i=F('bean_podded')),
             R("Nothing to take yet.")],
    "stay": R("You stand in the last footprint. For a moment you're facing the other way, watching yourself walk up.", evo(1), i={"act": 3})}})

# ---- 20. The Swarm: a beard of bees, a box from the loft, a shake, one hum ----
K.puzzle(id='swarm', order=20, title='The Swarm', line='A sound in the orchard, like the trees are humming.',
         opens=ALL({"phase": "Early Summer"}, F('barnAwake')), done=F('swarm_hived'), where='orchard',
         fades=ALL({"phase": "Late Summer"}, NF('swarm_boxed')), fadeText='The swarm lifts off over the hill, and is gone. Somewhere a hollow tree just got lucky.',
         nudge=['"They\'re looking for a home. What would a bee call home, if a person built it?"', '"There\'s an empty hive box in the barn loft. Set it under them and shake."'],
         hints={'orchard': 'One apple limb hangs low and brown, and hums.', 'barn': 'Up in the loft, behind the hay, a stack of empty boxes.'},
         steps=[{"t": "The humming limb", "done": F('swarm_seen')}, {"t": "A home for them", "done": ANY(F('swarm_box'), F('swarm_boxed'))},
                {"t": "Shake", "done": F('swarm_boxed')}, {"t": "Bring them home at dusk", "done": F('swarm_hived')}],
         cues=[{"if": ALL(F('swarm_boxed'), NF('swarm_moved'), {"elapsed": ["swarmAt", 1]}), "text": "Dusk. Under the apple tree, the box of bees has gone quiet. They're all home."}],
         waiting=ALL(F('swarm_boxed'), NF('swarm_moved'), {"notElapsed": ["swarmAt", 1]}))
# before it opens: a sound past the pasture, so the orchard gets found
K.hint('land', 'Past the pasture, something hums, low, like the trees are humming.', cond=ALL({"phase": "Early Summer"}, F('barnAwake'), {"not": {"seen": "orchard"}}, NF('swarm_hived')))
# after the shake, the limb goes quiet
K.hint('orchard', 'The low apple limb is quiet now. The box under it hums, waiting for dusk.', cond=ALL(PZ('swarm'), F('swarm_boxed'), NF('swarm_moved')), urgent=True)
K.hint('orchard', 'The low apple limb hangs still and quiet. The bees went home with you.', cond=ALL(PZ('swarm'), F('swarm_moved')), urgent=True)
K.item('hive_box', {"name": "Empty Hive Box", "look": "A wooden box with frames hung inside. It smells of old wax and summer.", "glyph": {"shape": "pots", "color": "#c8a060"}, "size": 2})
K.item('hive_full', {"name": "Box of Bees", "look": "It hums against your chest. Heavy, warm, alive.", "glyph": {"shape": "pots", "color": "#e0a830"}, "size": 2})
K.hotspot('orchard', {"id": "swarm", "name": "Humming Limb", "rect": [930, 300, 130, 150], "if": ALL(PZ('swarm'), NF('swarm_boxed')),
  "art": [{"ellipse": [995, 360, 40, 62], "fill": "#6a4a20"}, {"ellipse": [995, 330, 30, 22], "fill": "#8a6a30"}, {"brush": "motes", "x": 930, "y": 300, "w": 130, "h": 150, "n": 30}],
  "actions": {
    "look": R("A beard of bees as long as your arm, hanging from an apple limb, humming. Under it, Bigu sits with her eyes closed, purring the same note.", sset('swarm_seen'), focus('swarm')),
    "listen": R("One note, thousands of wings. Bigu has found the harmony.", sset('swarm_seen'), evo(1)),
    "take": R("You reach in. They lift around you in a roar, not angry. A question. You back away slow, and they settle."),
    "use": [R("You set the box under the limb, lid off, and give the branch one hard shake. The beard drops in a heavy, humming pour. Lid on, a gap at the door. By dusk the stragglers walk in on their own, fanning at the entrance.", take('hive_box'), sset('swarm_boxed'), clock(0.5), mark('swarmAt'), w='hive_box'),
            R("Too small, and they'd cook in it. They want a home, not a bucket.", w='bucket'),
            R("Smoke is for a hive you're opening. A swarm has no home yet to defend. It's already gentle.", w='ember_pot'),
            R("Not with that.", w='*')],
    "speak": R("\"Where are you going?\" The hum shifts a half-step. You wonder who asked first.")}})
K.hotspot('orchard', {"id": "swarm_box", "name": "Box of Bees", "rect": [940, 470, 120, 80], "if": ALL(F('swarm_boxed'), NF('swarm_moved')),
  "art": [{"rect": [950, 480, 100, 60], "fill": "#c8a060", "r": 4}, {"rect": [990, 530, 20, 6], "fill": "#3a2414", "r": 1}],
  "actions": {"look": R("The box hums under the apple tree. Bees walk in and out of the gap, fanning."),
              "take": [R("Not while they're flying. Wait for dusk, when they're all home.", i={"notElapsed": ["swarmAt", 1]}),
                       R("At dusk the box is quiet and heavy and warm. You lift it against your chest and walk slow.", give('hive_full'), sset('swarm_moved'))]}})
K.rules('barn', 'loft', 'take', R("Behind the hay: a stack of empty hive boxes, frames hung inside. You take one.", give('hive_box'), sset('swarm_box'), i=ALL(PZ('swarm'), NF('swarm_box'))))
K.hotspot('garden', {"id": "hivestand", "name": "Old Hive Stand", "rect": [1380, 660, 140, 150], "if": ANY(PZ('swarm'), F('swarm_hived')),
  "art": [{"rect": [1395, 760, 110, 14], "fill": "#6a5034", "r": 2}, {"rect": [1405, 774, 10, 30], "fill": "#5a4026"}, {"rect": [1485, 774, 10, 30], "fill": "#5a4026"}],
  "actions": {
    "look": [R("The hive hums by the beds. Bees work the squash flowers, the clover, the bean blossoms. All of it, at once.", i=F('swarm_hived')),
             R("Two cinder blocks and a plank, facing the morning sun. Waiting for something.")],
    "use": [R("You set the box on the stand, door to the morning. In the first light they pour out to work. Fifty thousand bodies, one hum. You try to find where one bee ends and the hive begins, and can't. You try it on yourself, and can't find that either. There is no me, there is no you, what are we to do, but see right through?",
               take('hive_full'), sset('swarm_hived'), evo(3), meter(spirit=2, food=1), ripple('You brought the swarm home. One hum, many bodies.', 'swarm'), w='hive_full'),
            R("A good home, but empty. They're still in the orchard, hanging from the humming limb. Take the box to them.", i=NF('swarm_boxed'), w='hive_box'),
            R("Not with that. The stand is for bees.", i=PZ('swarm'), w='*')],
    "take": [R("In the bottom box, the frames are heavy. You take one, and leave them the rest. Enough for everyone, rather than hoard your share.", give('honey'), sset('swarm_honey'), i=ALL(F('swarm_hived'), {"phase": "Early Fall"}, NF('swarm_honey'))),
             R("Let them build. Honey comes at the end of summer, if there's extra.", i=F('swarm_hived')),
             R("Nothing on it yet.")],
    "listen": R("Inside the hum, smaller hums. Inside those, smaller. Each part, it seems, holds the whole of everything.", i=F('swarm_hived'))}})

# ---- 30. Our Turn at the Headgate: notch the dam, don't break it ----
K.puzzle(id='headgate', order=30, title='Our Turn at the Headgate', line='The creek is full. The ditch is dry.',
         opens=ALL({"phase": "High Summer"}, {"seen": "river"}), done=F('hg_done'), where='river',
         fades=ALL({"phase": "Late Summer"}, NF('hg_done')), fadeText='The creek drops for the summer. The beavers keep their pond until spring.',
         nudge=['"Water goes where it\'s let. Who else is building with it upstream?"', '"There\'s a new dam on the river. Don\'t break it. Notch it, a hand\'s width."'],
         hints={'land': 'You can hear the creek running high. The ditch barely moves.', 'river': 'Upstream, the river goes quiet and wide behind something new.'},
         steps=[{"t": "A dry ditch", "done": F('hg_low')}, {"t": "Upstream", "done": F('hg_seen')}, {"t": "A hand's width", "done": F('hg_notched')}, {"t": "Our turn", "done": F('hg_done')}])
K.rules('land', 'headgate', 'open',
  R("You crank it up. A trickle, and then nothing much. The creek's full, you can hear it. Something upstream is holding the water back.", sset('hg_low'), focus('headgate'), i=ALL(PZ('headgate'), NF('hg_notched'))),
  R("Water comes down the ditch in a bright rush and fans across the pasture. Past your fence it goes on, to fields that aren't yours, to the river again, to the sea, to rain on this hill. At no point can you point to it and say, that's the river. Every farm along it is you, drinking.",
    sset('hg_done', 'headgateOpen'), clock(1), skill('ditch'), evo(2), meter(water=1), ripple('You notched the beaver dam and the ditch ran again. Every farm along it is you, drinking.', 'headgate'), i=ALL(PZ('headgate'), F('hg_notched'))))
K.hotspot('river', {"id": "hg_dam", "name": "New Beaver Dam", "rect": [1340, 590, 190, 100], "if": ANY(PZ('headgate'), F('hg_done')),
  "art": [{"path": "M1345 650 q40 -26 90 -14 q50 -18 90 6 l0 22 q-90 10 -180 4 z", "fill": "#6a4a2a"}, {"brush": "beaversign", "x": 1430, "y": 640, "s": 0.6}],
  "actions": {
    "look": [R("The dam holds, a little lower where you notched it. The pond behind is still full of frogs.", i=F('hg_notched')),
             R("Sticks and mud, woven tight, brand new. Behind it the river stands wide and brimming, full of frogs and a trout in the deep. The ditch intake sits high and dry above it.", sset('hg_seen'), focus('headgate'))],
    "make": [R("Done. They'll patch it a little. You'll come back.", i=F('hg_notched')),
             R("You could tear it all out. They'd rebuild by morning, and the pond behind it is a whole village. You need a tool, and a lighter touch.", sset('hg_seen'))],
    "use": [R("With the fork you lift sticks from the top, a hand's width and no more. Water spills through the notch and runs toward the intake. Not their whole pond. Just our turn.", sset('hg_notched', 'hg_seen'), clock(0.5), i=NF('hg_notched'), w='pitchfork'),
            R("Your hands can't get a grip in that weave. Something with tines.", i=NF('hg_notched'), w='*')],
    "speak": R("\"Just a little. Just our turn.\" Somewhere under the water, something considers it.")}})

# ---- 60. The Chord: a gut string for the fiddle, played in each place you tended ----
K.puzzle(id='chord', order=60, title='The Chord', line='The fiddle has three strings. The tune keeps falling through.',
         opens={"phase": "Early Fall"}, done={"count": ["chord_played", ">=", 4]}, where='kitchen',
         doneText="The last note doesn't stop. It goes on under everything, the way it was going before you started.",
         nudge=['"Strings were animals once. What did the butchery keep, salted, that wasn\'t meat?"', '"A coil of dried gut in the salt barrel. Soften it in warm water, dry it taut, string it, and play where you worked."'],
         hints={'kitchen': 'On its peg, the fiddle has a gap where a string should be.', 'butchery': 'Something coiled, deep in the salt.'},
         steps=[{"t": "Three strings", "done": F('chord_seen')}, {"t": "A string, the old way", "done": ANY(F('chord_gut'), F('chord_strung'))},
                {"t": "Soft, then taut", "done": F('chord_strung')}, {"t": "Play where you worked (four places)", "done": {"count": ["chord_played", ">=", 4]}}],
         cues=[{"if": ALL(F('chord_drying'), NF('chord_strung'), {"elapsed": ["chordAt", 1]}), "text": "In the kitchen, the string on the window latch has dried taut. It sings when the door opens."}],
         waiting=ALL(F('chord_drying'), NF('chord_strung'), {"notElapsed": ["chordAt", 1]}))
K.item('chord_gut', {"name": "Coil of Dried Gut", "look": "Cleaned, salted and dried, coiled like a watch spring. Yoshua's tag: STRINGS?", "glyph": {"shape": "straw", "color": "#e8d8b0"}})
K.item('chord_soft', {"name": "Softened Gut", "look": "Supple again, translucent. It wants to be twisted and dried taut.", "glyph": {"shape": "straw", "color": "#f0e4c0"}})
K.item('fiddle', {"name": "Yoshua's Fiddle", "look": "Four strings now, and they agree. Play it where you worked: Use it, then tap it again.", "glyph": {"shape": "mystery", "color": "#8a4a20"}, "keep": True,
  "actions": {"use": []}})
K.rules('kitchen', 'fiddlepeg', 'look',
  R("Four strings, all agreeing.", i=F('chord_strung')),
  R("Yoshua's fiddle. The A string has snapped and curled back on itself. Three strings, and a hole in every tune.", sset('chord_seen'), focus('chord'), i=PZ('chord')))
K.rules('kitchen', 'fiddlepeg', 'use',
  R("You saw out a tune on three strings. Every time it reaches for the fourth, it falls through.", sset('chord_seen'), i=ALL(PZ('chord'), NF('chord_strung'))),
  R("Still soft. Twist it, and let it dry taut.", w='chord_gut'),
  R("You twist it tight from the tailpiece to the window latch and leave it overnight to dry, singing faintly when the door opens.", take('chord_soft'), sset('chord_drying'), clock(1), mark('chordAt'), w='chord_soft'))
K.rules('kitchen', 'fiddlepeg', 'take',
  R("Dry, hard, round as a pencil line. You string it and tune it by ear until the four strings agree. Then you take the fiddle down. Play it where you worked.", give('fiddle'), sset('chord_strung'), i=ALL(F('chord_drying'), NF('chord_strung'), {"elapsed": ["chordAt", 1]})),
  R("The string is still drying. Leave it the night.", i=ALL(F('chord_drying'), NF('chord_strung'))),
  R("The fiddle's with you. The peg can wait.", i=F('chord_strung')))
K.rules('kitchen', 'kettle', 'use',
  R("You coil it into a bowl of the kettle's hot water. It loosens, clears, goes supple as a noodle.", swap('chord_gut', 'chord_soft'), i=F('stoveLit'), w='chord_gut'),
  R("Cold water won't do much. The stove first.", w='chord_gut'))
K.rules('butchery', 'salt', 'take',
  R("Deep in the salt your fingers find a coil, hard as wire: gut, cleaned and dried. A tag in Yoshua's hand: STRINGS?", give('chord_gut'), sset('chord_gut'), focus('chord'), i=ALL(PZ('chord'), NF('chord_gut'))))
WHERE = {'garden': 'in the garden', 'barn': 'in the barn', 'compost': 'in the compost yard', 'orchard': 'under the apple trees', 'river': 'by the river', 'dairy': 'in the dairy', 'land': 'out on the land'}
PLACES = [('garden', "The bean vines lean toward the sound."), ('barn', "Juniper stops chewing. Bramble lies down."),
          ('compost', "The pile steams in time."), ('orchard', "The last apples hang still, listening."),
          ('river', "The heron lifts one foot and holds it."), ('dairy', "The crocks ring faintly back."), ('land', "The grass bends the way the notes go.")]
fid = K.items['items']['fiddle']['actions']['use']
for rid, line in PLACES:
    fid.append(R(f"You play {WHERE[rid]}. {line}",
                 sset('chord_' + rid), {"inc": "chord_played"}, meter(spirit=1), evo(1), i=ALL({"room": rid}, NF('chord_' + rid))))
fid.append(R("You play. It's good here. Somewhere you worked would like to hear it too."))
for r in fid: r['tag'] = K.tag

# what you tended comes with you, into the Fold
for e in K.cfg['endingList']:
    if e.get('holo'):
        e['more'] = [{"if": F('bean_saved'), "text": "A speckled bean, red and cream, in every hand that ever saved it. Yours among them."},
                     {"if": F('swarm_hived'), "text": "One hum, fifty thousand bodies, and you were one of them all along."},
                     {"if": F('hg_done'), "text": "The water, going on downhill through every farm, drinking itself."},
                     {"if": {"count": ["chord_played", ">=", 4]}, "text": "Under all of it, four strings agreeing. Somewhere close, Aja is singing, low, the way she sings to the goats: \"Don't be afraid to go into the light.\""}]

K.save()
print('chains: puzzles registered')
