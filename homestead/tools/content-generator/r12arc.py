"""Round 12, arc: the game gets bigger, stranger and more earned from act 2 to the end.

Runs last in the chain (after r11grammar). unstory.py puts the content back at the start of every chain run, so
the in-place edits here are redone each run; everything added is tagged 'r12arc'. Engine: js/grip.js gains
{slot:name}, {own}, {ownAll}, {goneWords} and expandSlots(); js/ui.js expands "{slot:name}" lines in endings.

1. ESCALATION. Each act's strange beats go one register further, paced by S.strange (one a trip or day):
   act 2, things that shouldn't be possible (the `dream` beat, which repeated act 1's drawing of you, becomes
   rain on the beds alone from a clear sky); act 3, the world answering you (the frogs give your tune back,
   the week of sun you asked for); act 4, the boundary between you and the family thinning (the act turns on
   their path under your feet, the figure on the far bank moves when you move, Aja's salt shelf, a laugh in
   the loft, your own margin words in their old chalk, a face in the cistern). The act-3 and act-4 colour
   floods say something.
2. CHAPTER-ENDING LOCKS, each three stages, the newest verb last, the old way refused with the clue:
   - Act 2 ends when the loop closes. It no longer closes by itself: when the five pieces are in place you
     notice it (r12_loopCue), and at the pile's last forkful you Listen, Stay, then Soften. Your hands (any
     doing verb) are refused: "the yard keeps not needing one".
   - Late Summer / act 3 ends at the vigil: Stay (dusk), Listen (the darkest hour), Release (let the fire
     go out). Feeding the fire (Make, Use, Take) pushes the dark back and the presence goes: start again.
   - Early Fall / act 4 ends on the worn floor: Stay (the counting starts), Listen (three breaths under
     it), Soften (your breath falls in with theirs). Staying longer and Release both refuse with the clue.
   - The ending: at the circle, Listen to the ring (your year comes back, your own lines, the verbs you put
     down), Stay at the edge of the light (the people you let in, or the empty edge if you let nobody in),
     then Be (or Release, or Stay for the Keeper) at the light. Going in early is refused with the clue.
3. THREAD NOTES: the repeated "They always left the next note where you'd just been working" and the late
   whys that told you to wait and wander now say what the family saw, feared or hoped. Year-two notes in
   your own hand say what you saw, not where to go.
4. THE ENDING: the white-out names the verbs you let go and the gate you left open; the Keeper ending too.
   TEXT SLOTS for the stakes builder (config.textSlots; append tagged {if, text} entries, never replace):
     stakes_circle  - said in the ring at the circle, after your year comes back (inline)
     stakes_floor   - said when you first sit on the worn floor and start counting the stores (inline)
     stakes_through - its own paragraph(s) in the white-out, after "Every place you tended is here at once"
     stakes_stay    - its own paragraph(s) in the Keeper ending, after the first line
   Arc's own slots: arc_ring, arc_ring_verbs, arc_people, arc_through, arc_stay.
"""
import json
from chainlib import *

T = 'r12arc'
K = Kit(T)
cfg = K.cfg
DOING = ['take', 'use', 'open', 'make', 'close']
NOT = lambda c: {"not": c}
CNT = lambda c, op, n: {"count": [c, op, n]}


def ev(eid):
    return next(e for e in cfg['events'] if e['id'] == eid)


def thread():
    return next(q for q in cfg['quests'] if q.get('tag') == 'thread')


def acts_of(rid, hid, verb):
    h = K.hs(rid, hid); a = h.setdefault('actions', {}).get(verb, [])
    if isinstance(a, str): a = [{"text": a}]
    elif isinstance(a, dict): a = [a]
    h['actions'][verb] = a
    return a


def doing_rules(rid, hid, *rules):
    """the same rules for every doing verb, Use with or without a thing in hand"""
    for v in DOING:
        K.rules(rid, hid, v, *rules)
    K.rules(rid, hid, 'use', *[dict(r, **{"with": "*"}) for r in rules])


def leave_reset(rid, counter, text):
    r = K.room(rid)
    r['onLeave'] = [x for x in (r.get('onLeave') or []) if x.get('tag') != T] + [
        {"tag": T, "if": CNT(counter, '>', 0), "text": text, "do": [{"reset": counter}]}]


# ====================================================================== text slots (shared with stakes)
slots = cfg.setdefault('textSlots', {})
for k in list(slots):
    slots[k] = [x for x in slots[k] if x.get('tag') != T]
for k in ('stakes_circle', 'stakes_floor', 'stakes_through', 'stakes_stay'):
    slots.setdefault(k, [])
cfg['textSlotsDoc'] = ("Conditional lines placed into fixed spots. Each slot is a list of {if, text, tag}; add your own tagged "
                       "entries, never replace the list. stakes_circle: in the ring at the circle (inline). stakes_floor: on first "
                       "sitting on the worn floor (inline). stakes_through: paragraphs in the white-out after 'Every place you tended "
                       "is here at once'. stakes_stay: paragraphs in the Keeper ending after its first line.")


def slot(name, text, cond=None):
    d = {"tag": T, "text": text}
    if cond is not None: d['if'] = cond
    slots.setdefault(name, []).append(d)


# ====================================================================== 1. ESCALATION
# ---- act 2: things that shouldn't be possible (the dream repeated act 1's drawing of you)
d = ev('dream')
d['text'] = ("You wake before dawn to rain on the roof, steady and soft. Outside, the sky is clear to the last star. "
             "The yard is dry. The path is dry. Only the garden is wet: every bed dark to its edges, and nothing else, "
             "as if someone had walked the rows with a can while you slept.")

# ---- act 3: the world answers you
K.event({"id": "r12_frogs", "room": "land", "strange": True,
         "if": ALL({"actIs": [3]}, {"before": "First Frost"}),
         "text": "Crossing the land at dusk, you catch yourself humming three notes you've hummed all week without noticing. "
                 "At the pond the frogs stop, all at once, the way a room goes quiet. Then every one of them gives it back to you: "
                 "your three notes, your wrong one in the middle, twice. You don't hum again on the way in. You're not sure what else is listening.",
         "do": [evo(1)]})
K.event({"id": "r12_sun", "room": "garden", "strange": True,
         "if": ALL({"actIs": [3]}, F('hailDone'), {"before": "First Frost"}),
         "text": "Standing in the beds after the storm you say it out loud, to nobody: one more week of sun, that's all they need. "
                 "The next morning is so clear the peaks look close enough to touch. And the next. And the next. Seven of them, to the day, "
                 "and then a soft rain at night. You don't ask the sky for anything else. It seemed to have heard.",
         "do": [evo(1)]})
for a in cfg['colour']['adds']:
    if a.get('id') == 'act3':
        a['text'] = "Colors you hadn't missed come back: the blue in the ditch water, the green under the willows, as if the place were answering you in its own paint."
    if a.get('id') == 'act4':
        a['text'] = "The edges of things go soft with color, as if the drawing had been gone over by more than one hand, and one of the hands was yours."

# ---- act 4: the boundary thins
a4 = ev('act4')
a4['text'] = ('<span class="phase">Their path.</span> Coming home at dusk you find your feet on a path you never wore: '
              "an older line through the grass round the pond, too faint to see by day. Theirs. Your feet knew it. "
              "You only noticed halfway, and kept going.")
fw = ev('figureWalks')
fw['text'] = ("Along the ditch someone keeps pace with you on the far bank, like heat over a road. You raise a hand, the way the "
              "figure did in the north field in spring. On the far bank a hand comes up at the same moment, the same way, and you "
              "can't tell any more which of you started it. Then there's only the water, and {friend} looking from you to the bank and back.")
K.event({"id": "r12_salt", "room": "kitchen", "strange": True, "if": {"act": 4},
         "text": "Your hand goes to a little shelf left of the stove for the salt before you've thought about it. There's no shelf. "
                 "There are two nail holes in the earth wall, and a pale square where the smoke never reached. You never saw it there. Your hand did.",
         "do": [evo(1)]})
K.event({"id": "r12_loft", "room": "barn", "strange": True, "if": {"act": 4},
         "text": "A child laughs up in the loft, and you hear yourself say \"Careful on the ladder\" before you've thought it. "
                 "The loft is empty. Hay dust turns in the light. Bigu looks up at the loft, then at you, as if you'd both heard the same thing.",
         "do": [evo(1)]})
K.event({"id": "r12_chalk", "room": "dairy", "strange": True, "if": ALL({"act": 4}, F('r11_ownLine')),
         "text": "On the slate by the cooler, in chalk gone soft with years of damp, in careful capitals that aren't yours: "
                 "<span class=\"pencil\">\"{own}\"</span> The words you wrote in pencil in his margin, a few weeks ago. "
                 "The chalk is older than that. It's older than the last winter anyone spent here.",
         "do": [evo(1)]})
K.event({"id": "r12_face", "room": "land", "strange": True, "if": ALL({"act": 4}, {"seen": "river"}),
         "text": "Bent over the cistern for a drink, you see a face in the water with your eyes and someone else's tired smile, "
                 "a man laughing at himself. For a breath you don't know which side of the water you're on. Then it's only you, and a leaf turning.",
         "do": [evo(1)]})

# ====================================================================== 2a. ACT 2 ENDS: the loop, watched
LOOP_PIECES = ev('loopClosed')['if']['all'][0]
lc = ev('loopClosed')
lc['if'] = ALL(F('r12_loopSeen'), NF('loopClosed'))
K.event({"id": "r12_loopCue", "if": ALL(LOOP_PIECES, NF('loopClosed'), NF('r12_loopCue')),
         "text": "Scraping the supper plates into the pig pail, you stop with the spoon in the air. Everything that's passed through your hands "
                 "this summer has been going somewhere, round and round, and you've only ever seen it in pieces. Out in the compost yard the pile "
                 "is steaming in the dusk, like the middle of something.",
         "do": [sset('r12_loopCue')]})
LOOPG = ALL(F('r12_loopCue'), NF('loopClosed'))
K.hotspot('compost', {"id": "r12_wheel", "name": "The Last Forkful", "rect": [600, 330, 200, 90], "if": LOOPG, "actions": {
    "look": [R("The last forkful you turned, steaming on top of the hot bay. A curl of carrot peel from your own supper. A tuft of Juniper's hair. "
               "A pig's bristle. A bean husk from the garden. Everything you've handled this summer, in one forkful.")]}})
LC = 'r12_loop'
K.rules('compost', 'r12_wheel', 'listen',
        R("The same sound, going round the yard. You've heard it. Now it wants watching.", i=CNT(LC, '>=', 1)),
        R("You listen. The pile hums, low. Under the hum, from the barn, Juniper chewing; from the pen, Fig grunting at the trough; from the kitchen, "
          "the pot lid ticking. One sound, going round the yard, passing through each place on its way to the next.", {"inc": LC}, i=CNT(LC, '==', 0)))
K.rules('compost', 'r12_wheel', 'stay',
        R("You sit on the sunny bench and stay, and watch one thing go all the way round. Whey to the pigs. The pigs' bedding to the pile. "
          "The pile to the beds. The beds to the kitchen. The scraps to the pail. It takes all afternoon, and nobody carries it but you, "
          "and you hardly notice carrying it. You're still keeping score, though: so much in, so much out.", {"inc": LC}, i=CNT(LC, '==', 1)),
        R("You sit on. It goes round again. Your mind goes on keeping its tally: so much in, so much out, as if the wheel owed you.", i=CNT(LC, '==', 2)),
        R("You sit on the bench. The yard is busy without you: hens, flies, steam. You don't know what you're watching for. "
          "Under the pile's hum there's something you haven't listened to yet.", i=CNT(LC, '==', 0)))
K.rules('compost', 'r12_wheel', 'soften',
        R("You stop counting what you've put in and what you've got out. Your shoulders come down. The pile breathes, and you breathe, "
          "and the wheel goes round with you on it instead of pushing it.", sset('r12_loopSeen'), {"reset": LC}, evo(2), i=CNT(LC, '==', 2)),
        R("You let your shoulders drop. Pleasant, but nothing comes clear. You haven't seen it go round yet.", i=CNT(LC, '<', 2)))
K.rules('compost', 'r12_wheel', 'release',
        R("You try to let it go, and there's nothing to let go of: it isn't yours. Only the tally is, the one you've kept all summer without meaning to. "
          "That wants loosening, not dropping.", i=CNT(LC, '==', 2)),
        R("You let go of it, whatever it is. It doesn't go anywhere. You haven't seen it whole yet.", i=CNT(LC, '<', 2)))
K.rules('compost', 'r12_wheel', 'ask', R("You ask the pile what it wants. It wants nothing. It's busy."))
doing_rules('compost', 'r12_wheel',
            R("You reach for the fork to turn it again. It's turned. It's hot. There's nothing to add and nothing to fix. "
              "Your hands keep wanting a job here, and the yard keeps not needing one. Whatever you were watching has gone back to being chores.",
              {"reset": LC}, i=CNT(LC, '>', 0)),
            R("You reach for the fork to turn it again. It's turned. It's hot. There's nothing to add and nothing to fix. "
              "Your hands keep wanting a job here, and the yard keeps not needing one."))
leave_reset('compost', LC, "Behind you the pile goes on turning, without anyone watching.")
lc['text'] = ('<span class="phase">The loop closes.</span> Goat to compost to garden to kitchen to pigs and back: every output is someone\'s input. '
              'It turns like a slow wheel, and you are one of its spokes, and the homestead seems to know you.')

# ====================================================================== 2b. LATE SUMMER ENDS: the vigil
VC = 'r12_vig'
ring_stay = acts_of('fire', 'ring', 'stay')
vi = next(i for i, r in enumerate(ring_stay) if r.get('text', '').startswith('You sit, and stay. The sun goes'))
VG = ALL({"act": 3}, F('fireMade'), NF('ringKilled'), NF('nightVigil'))
ring_stay[vi:vi + 1] = [
    dict(R("You sit as the sun goes. The fire talks to itself; the stars come one at a time. {Friend} settles beside you without a word. "
           "Out past the ring the dark is very large and very quiet, as if it's leaning in to hear something.", {"inc": VC},
           i=ALL(VG, CNT(VC, '==', 0))), tag=T),
    dict(R("You sit on. The fire sinks lower. The dark past the ring is listening for something, and it isn't you talking.", i=ALL(VG, CNT(VC, '==', 1))), tag=T),
    dict(R("You stay. The fire is a red eye now, and you notice you're holding it up with your attention, keeping it lit by wanting it.",
           i=ALL(VG, CNT(VC, '==', 2))), tag=T),
]
K.rules('fire', 'ring', 'listen',
        R("You listen past the fire. In the darkest hour, between one pop of sap and the next, something across the circle is listening back: "
          "attentive and warm, the way a field is attentive. The fire sinks to a red eye. Your hand is already reaching for a stick.",
          {"inc": VC}, i=ALL(VG, CNT(VC, '==', 1))),
        R("It's still there across the ring, listening back. The fire is very low. Your hand keeps drifting toward the woodpile.", i=ALL(VG, CNT(VC, '==', 2))))
K.rules('fire', 'ring', 'release',
        R("You let the fire go. You don't feed it. You watch it sink to a red eye, then a glow, then nearly nothing, and the dark comes all the way "
          "in to the ring and sits down beside you, and is not dark. It stays until the sky grays: a presence, attentive and warm, the way a field is attentive.",
          sset('nightVigil'), evo(8), meter(spirit=3), clock(1), {"reset": VC}, i=ALL(VG, CNT(VC, '==', 2))),
        R("Let go of what? Nothing has come out of the dark yet. You're still waiting for it, and the waiting is loud.", i=ALL(VG, CNT(VC, '==', 1))))
FEED = R("You lay a stick on. The fire flares up bright and pushes the dark back to the trees, and whatever was across the circle goes with it, "
         "like a held breath let out. It's only night now, and a good fire, and nothing else. The ring wants a fire that's let be.",
         {"reset": VC}, i=ALL(VG, CNT(VC, '>', 0)))
doing_rules('fire', 'ring', FEED)
K.rules('fire', 'ring', 'ask', R("You ask the dark what it wants. It doesn't want anything. It's listening.", i=ALL(VG, CNT(VC, '>', 0))))
leave_reset('fire', VC, "Behind you the fire goes on talking to nobody, and the night closes over the ring without you.")

# ====================================================================== 2c. EARLY FALL ENDS: the worn floor
FC = 'r12_floor'
FG = NF('noticedFine')
fl_stay = acts_of('underhill', 'floor', 'stay')
fi = next(i for i, r in enumerate(fl_stay) if 'notice you are fine' in r.get('text', ''))
fl_stay[fi:fi + 1] = [
    dict(R("You sit in the worn place, where they sat. At once your mind starts counting: jars on the shelves, rows of wood, days to the frost, "
           "what's missing. {slot:stakes_floor} The counting is loud in here, louder than anything.", {"inc": FC}, i=ALL(FG, CNT(FC, '==', 0))), tag=T),
    dict(R("You sit longer. The counting gets louder, not quieter: sitting still isn't the same as being still. Under it, very faint, "
           "something in the room is breathing that isn't you.", i=ALL(FG, CNT(FC, '==', 1))), tag=T),
    dict(R("You sit on with them. Your own breath is still the fast one.", i=ALL(FG, CNT(FC, '==', 2))), tag=T),
]
K.rules('underhill', 'floor', 'listen',
        R("You listen under the counting. Roots ticking in the walls. And breathing: slow, three breaths, a tall one, a round one, a small quick one, "
          "all around you in the dark, the way people breathe when they've sat somewhere a long time. Your own breath is the fast one. "
          "The counting goes on, but smaller, like a radio in another room.", {"inc": FC}, i=ALL(FG, CNT(FC, '==', 1))),
        R("Three breaths, slow, and yours, fast.", i=ALL(FG, CNT(FC, '==', 2))),
        R("You stand and listen. Only your own breath, too loud. The worn place is for sitting.", i=ALL(FG, CNT(FC, '==', 0))))
K.rules('underhill', 'floor', 'soften',
        R("You let your breath go slow, and slower, until it falls in with theirs, and then you can't tell which of the four is yours. "
          "The counting stops, not because you stopped it: there's nothing for it to count. Nothing is wrong. Nothing has been, under the worrying. "
          "You stop trying to survive, and notice you are fine.", sset('noticedFine'), evo(8), meter(spirit=3), {"reset": FC}, i=ALL(FG, CNT(FC, '==', 2))),
        R("You soften around the counting, and it only gets more comfortable. Something else in the room is breathing.", i=ALL(FG, CNT(FC, '==', 1))))
K.rules('underhill', 'floor', 'release',
        R("You try to let the counting go. It clings, the way a thought does when you push it. It isn't the counting that has to go. "
          "It's the hurry in your breath.", i=ALL(FG, CNT(FC, '>=', 1))))
doing_rules('underhill', 'floor',
            R("Your hands want a job: sweep it, check the shelves, fix something. The floor is worn smooth by people sitting, not working. "
              "You've lost the thread of whatever was happening.", {"reset": FC}, i=ALL(FG, CNT(FC, '>', 0))))
leave_reset('underhill', FC, "The worn place stays worn, waiting, the way it waited for them.")

# ====================================================================== 2d. THE CIRCLE
# stage 1: the ring gives your year back
slot('arc_ring', "The pail ringing on its hook, the first morning, when everything was still a chore.")
RING = [
    ('goatAsked', "A goat stepping up onto the stand for a question, not a hand."),
    ('r9_burrDone', "A burr worked out from under a collar, a hair at a time."),
    ('diggerWatched', "A skunk at dawn in the garlic, watched, not chased."),
    ('st_hailStayed', "Hailstones hanging in the air while you stood still in them."),
    ('smoke_wait', "Swifts pouring out of a chimney you didn't light."),
    ('oldOneFree', "An old trout let go, turning on clean gravel."),
    ('heron_done', "Someone standing very still in a river, watched from above."),
    ('wood_knock', "Green wood split and stacked for a winter you won't see."),
    ('crow_done', "A blue crayon in a crow's beak, and then in your hand."),
    ('nightVigil', "A fire let go out, and the dark sitting down beside you."),
    ('stagDone', "A pale stag going up the draw, and no arrow."),
    ('bigu_done', "A cat on a warm stone, followed all the way there."),
    ('deepOpen', "A low door that opened for empty hands."),
]
for f, t in RING:
    slot('arc_ring', t, F(f))
slot('arc_ring', "Fruit left high on the old trees, for the waxwings.", ANY(F('r9_shared'), F('r11_bare')))
GONE_ANY = ANY(*[{"gripLoose": v} for v in ('take', 'make', 'use', 'open')])
slot('arc_ring_verbs', "Above it all, faint as breath on glass, the words you put down this year go round with the ring: {goneWords}. "
                       "They don't come back to you. They go round, for someone else.", GONE_ANY)
PEOPLE = [
    (F('riverasStay'), "Jeda, dirt to the elbows and an opinion ready, and Oli on the fence rail, the way they stood the day you said stay."),
    (F('riverasHelped'), "Jeda and Oli, dusty from the valley road, waving the way people wave who got where they were going."),
    (F('wendallHere'), "Wendall, turning a board over in his hands, looking for the knot."),
    (F('berryHere'), "Berry, humming a bar and stopping, and starting again."),
    (F('emmaMet'), "Emma, on her heels by a ring of stones that isn't there, not looking up, smiling anyway."),
    (ANY(F('r10_ruthWalked'), F('r10_ruthWater'), F('r10_ruthSoft')), "Ruth, with Eli's hand in hers, the way they stood looking at the pasture."),
]
LETIN = ANY(*[c for c, _ in PEOPLE])
TURNED = ALL(F('riverasTurned'), NF('riverasStay'), NF('riverasHelped'))
for c, t in PEOPLE:
    slot('arc_people', t, c)
slot('arc_people', "At the very edge, on the road side, a woman and a boy with one pack between them, still walking away. You'd know them anywhere.", TURNED)
slot('arc_people', "Nobody else. You kept the gate to yourself this year, and the edge of the light is wide and empty. It doesn't mind. It waits a little longer anyway.", NOT(LETIN))

C1, C2 = 'r12_c1', 'r12_c2'
RING_HEARD = ("You listen, and the ring turns, slow, and each place gives back one thing as it passes. {slot:arc_ring} {slot:stakes_circle} "
              "{slot:arc_ring_verbs} {when r11_ownLine}Then, from every place at once, in a voice very like your own, the words you wrote in his margins: {ownAll}{/when} "
              "The ring slows, and stops, and at the edge of the light something is waiting for you to look up.")
K.rules('circle', 'ring', 'listen',
        R(RING_HEARD, sset(C1), evo(1), i=NF(C1)),
        R("The ring turns on, quieter now, every place humming its one note. It's said what it had to say.", i=F(C1)))
K.rules('circle', 'ring', 'stay',
        R("You stand in the middle of it all and the ring turns around you. Every place is saying something at once, too low to hear over your own heart.", i=NF(C1)))
K.hotspot('circle', {"id": "r12_edge", "name": "The Edge of the Light", "rect": [380, 300, 190, 420], "if": F(C1), "actions": {
    "look": [R("They're still there at the edge of the light, in no hurry. {Friend}'s hand is warm in yours.", i=F(C2)),
             R("At the edge of the light, shapes, standing the way people stand at a gate when they've come to see someone off. "
               "You can't make them out by looking. They're not there to be looked at.")],
    "listen": [R("Breathing, and somebody trying not to laugh. Familiar. You'd have to stay with them to be sure.", i=NF(C2)),
               R("Someone hums a bar, and stops.")],
    "ask": [R("You ask who's there. Nobody answers. They aren't waiting to be asked anything. They're waiting for you to stop a moment and be with them.", i=NF(C2)),
            R("Nobody answers. They're smiling.")],
    "stay": [R("You stay, and let them come close. At the edge of the light, the people you let in this year, as they were the day you let them in. "
               "{slot:arc_people} {Friend}'s hand tightens in yours. Behind them all, three shapes you know from crayon: a tall man, a woman, a small girl, "
               "and something small in the woman's arms, or only the shimmer. The girl waves. The light in the middle is the same color as her drawing now. "
               "Nothing needs doing first.", sset(C2), evo(1), i=NF(C2)),
             R("You stay with them a while longer. Nobody is in a hurry here.")],
}})
doing_rules('circle', 'r12_edge',
            R("Your hand comes up to wave them in, the way you'd hurry a goat through a gate. Nobody moves. They aren't waiting to be let in. They're in."))
EARLY = ("You open your hands to let go, and find them empty already. Whatever is still holding on isn't in your hands. "
         "Around you the ring keeps turning, every place you tended going by, slow, as if it wants to be heard out first.")
ALMOST = "Almost. At the edge of the light, something is waiting for you to see it. You can feel it the way you feel someone looking."
K.rules('circle', 'light', 'release', R(EARLY, i=NF(C1)), R(ALMOST, i=ALL(F(C1), NF(C2))))
K.rules('circle', 'light', 'be',
        R("You try to only be, and the year comes crowding in, all of it at once, too much of it unsaid. The ring is still turning around you, slow, waiting to be heard.", i=NF(C1)),
        R(ALMOST, i=ALL(F(C1), NF(C2))),
        R("There is the light, and the door, and no one standing apart from it, deciding. Your hands, which used to grab at everything, are open, "
          "and there's nothing in them, and nothing missing. You don't go in. There's no in. There's only here, all the way through.",
          sset('ascended'), skill('t_circle'), {"ending": "through"}, i=F(C2)))
K.rules('circle', 'light', 'stay',
        R("You'd stay. You know you would. But not before you've heard the year out: the ring is still turning around you, every place going by.", i=NF(C1)),
        R(ALMOST, i=ALL(F(C1), NF(C2))))
K.hint('circle', "The ring turns slowly around you, every place you tended saying something under its breath.", NF(C1), urgent=True)
K.hint('circle', "At the edge of the light, shapes, waiting the way people wait at a gate.", ALL(F(C1), NF(C2)), urgent=True)

# ====================================================================== 3. THREAD NOTES
th = thread()['steps']
WHY = {
    "The old fork leans just so, as if someone set it down mid-thought.":
        "Yoshua could never put a tool down straight. Aja said it was because he was always already halfway to the next thing.",
    "A brass key tagged CELLAR, warm from your pocket.":
        "The trapdoor was Amiya's favorite door in the house. She said it was the only one that opened down.",
    "The beds are fed. Something on the seed shelf wasn't there this morning.":
        "Amiya kept her best drawings where the seeds were. She said they'd come up too.",
    "At the water's edge, one flat stone sits too neatly.":
        "Every spring Aja was afraid the river would take the stones they'd set. It never took that one.",
    "The cheesecloth on the drying screen is weighted down at one corner.":
        "Somebody here was always afraid of the wind taking things. Every cloth on the place is weighted at a corner.",
    "Where the pale one stood, the backstop post has fresh marks.":
        "He was ashamed of the arrow. So he carved instead.",
    "The jar's lid has scratches on the inside.":
        "Aja kept the jar on its post for years, so nobody would forget the wall.",
}
for s in th:
    if s.get('t') in WHY: s['why'] = WHY[s['t']]
for s in th:
    if s.get('t', '').startswith('"I had an arrow on the string'):
        s['why'] = "What do you see when you stop aiming?"
    if s.get('t') == '"The year turns at night. We always sat up to watch it go."':
        s['nudge'] = ['"Where did they sit, nights? The benches are worn smooth."',
                      '"The first night I sat up, I kept feeding the fire, and nothing came. Aja said I was keeping the dark away from whatever lives in it."']
    if s.get('t') == "Under the hill, the floor is worn smooth in one place.":
        s['nudge'] = ['"Under the hill, the floor is worn smooth in one place."',
                      "\"The first time I sat there I did my sums the whole while: jars, cords, days. Aja sat beside me and only breathed, and after a while I couldn't hear my sums for her breathing.\""]
    if s.get('t') == "The air smells of a frost that hasn't come yet.":
        s['why'] = "The fire is laid. You've sat where they sat. Yoshua never wrote what their last days before the frost were like. He only drew the hill, over and over, with a light on it."
YEAR2 = {
    'st_y2a': ("GO SEE THE GOATS.", "I NEVER ONCE CAUGHT IT AT IT."),
    'st_y2b': ("DON'T PULL HER UP. ASK. THEN GO SIT BY THE PILE.", "SHE WOULDN'T STEP UP FOR MY HANDS. SHE STEPPED UP FOR A QUESTION."),
    'st_y2c': ("IT MAKES ITSELF. WALK DOWN TO THE WATER AND SAY NOTHING.", "IT MAKES ITSELF. I STOOD OVER IT ALL SUMMER ANYWAY, AFRAID IT WOULDN'T, UNTIL THE DAY I WENT DOWN TO THE WATER INSTEAD."),
}
for eid, (old, new) in YEAR2.items():
    e = ev(eid)
    assert old in e['text'] or new in e['text'], eid
    e['text'] = e['text'].replace(old, new)

# ====================================================================== 4. THE ENDING
thr = next(e for e in cfg['endingList'] if e.get('id') == 'through')
thr['text'] = [
    "The circle turns inside out.",
    "Every place you tended is here at once, each one inside the others.",
    "{slot:stakes_through}",
    "Then it's dusk, and you're at the gate. From the other side.",
    "Someone is standing in the road with a rusty bucket, afraid. You remember afraid.",
    "{slot:arc_through}",
    "Four hands are writing on a scrap of paper. A quick, slanting one. A round, looping one. A child's careful capitals.",
    "And one you know. Yours.",
    "\"Start at the end. The beginning never was.\" April 3rd.",
]
slot('arc_through', "On the gatepost, faint as breath on glass, the words you put down: {goneWords}. The one in the road will need them for a while. You leave them where a hand can reach.", GONE_ANY)
slot('arc_through', "Behind you the gate stands open. You never did shut it again.", LETIN)
slot('arc_through', "Far down the road, a woman and a boy with one pack between them. You'd open the gate for them now.", TURNED)
stay_end = next(e for e in cfg['endingList'] if e.get('id') == 'stay')
st = [x for x in stay_end['text'] if not x.startswith('{slot:')]
stay_end['text'] = [st[0], "{slot:stakes_stay}"] + st[1:2] + ["{slot:arc_stay}"] + st[2:]
slot('arc_stay', "You write {goneWords} on the gatepost in pencil, for whoever comes, so they'll have something to hold at first.", GONE_ANY)
slot('arc_stay', "Jeda keeps the cairns with you. Oli builds them too tall, and you let him.", F('riverasStay'))

K.save()
