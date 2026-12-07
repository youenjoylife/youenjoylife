"""Round 16, woods: an optional area above the foraging hills. Four rooms (the pine wood, the
aspen grove, the old burn, the ridge), a game trail in from the hills, a small cairn puzzle on
the ridge (which stone sat on top: the one that looked at the sky), and a sealed cone from the
burn that only opens in a fall fire, whose seeds go back into the burn. Nothing here is on the
main path; no puzzle slot is used. Safe to re-run: the four rooms are rebuilt whole each time."""
import json, os
from chainlib import Kit, R, F, NF, ALL, ANY, sset, give, take, swap, evo, meter, _load, _save

TAG = 'r16woods'
K = Kit(TAG)
PH = ["Late Spring", "Early Summer", "High Summer", "Late Summer", "Early Fall", "First Frost"]
SH = dict(ls=PH[0], es=PH[1], hs=PH[2], lsu=PH[3], ef=PH[4], ff=PH[5])


def S(default, **v):
    """Seasonal look: per-phase text first, the default last."""
    return [{"if": {"phaseIs": SH[k]}, "text": t} for k, t in v.items()] + [{"text": default}]


def hs(i, name, rect, cond=None, **acts):
    h = {"id": i, "name": name, "rect": rect, "actions": acts, "tag": TAG}
    if cond: h['if'] = cond
    return h


GROUND = ['#7a8a50', '#7a8a4a', '#8a8a50', '#8a7c4c', '#8a6c44', '#c8c4ba']


def base(seed, ground=GROUND, far='#8a96a8', near='#5a6a5a', forest=True):
    a = [{"brush": "sky", "h": 520, "sunX": 300 + seed * 7 % 900},
         {"brush": "range", "y": 300, "amp": 110, "color": far, "snow": True, "seed": seed, "depth": 300, "n": 24},
         {"brush": "range", "y": 380, "amp": 50, "color": near, "seed": seed + 1, "depth": 260, "n": 16}]
    if forest: a.append({"brush": "forest", "y": 440, "x0": -20, "x1": 1556, "n": 110, "s": 0.4})
    a += [{"rect": [0, 450, 1536, 574], "fill": c, "r": 0, "noEdge": True, "if": {"phaseIs": p}} for p, c in zip(PH, ground)]
    a += [{"brush": "speckle", "area": [0, 450, 1536, 574], "n": 380, "colors": ["#5a4630", "#7a6440", "#4a5a30"], "size": 2}]
    return a


def snow(area):
    return {"if": {"phaseIs": "First Frost"}, "brush": "speckle", "area": area, "n": 260, "colors": ["#ffffff", "#eef2f6"], "size": 3}


# ============================================================ 1. THE PINE WOOD
pine_art = base(161) + [
    {"brush": "grass", "area": [0, 470, 1536, 554], "n": 500, "k": 0.7},
    {"brush": "pine", "x": 140, "y": 190, "s": 1.5}, {"brush": "pine", "x": 420, "y": 250, "s": 1.2},
    {"brush": "pine", "x": 1120, "y": 230, "s": 1.3}, {"brush": "pine", "x": 1400, "y": 170, "s": 1.6},
    {"brush": "pine", "x": 780, "y": 300, "s": 0.9},
    {"brush": "rocks", "area": [1180, 840, 260, 90], "n": 4, "size": 34, "color": "#7a8a70"},
    {"brush": "bush", "x": 640, "y": 900, "r": 70, "n": 40, "berries": 10, "seed": 162},
    {"brush": "stones", "area": [880, 760, 160, 60], "n": 14, "size": 10, "color": "#6a5038"},
    {"path": "M640 1024 Q700 820 760 700 T800 470", "stroke": "#9a8460", "width": 26, "fill": "none", "opacity": 0.35},
    {"rect": [948, 560, 60, 180], "fill": "#4a3624", "r": 8},
    {"brush": "flowers", "area": [0, 900, 600, 120], "n": 20},
    {"brush": "birds", "x": 600, "y": 120, "w": 300, "h": 60, "n": 3},
    snow([0, 450, 1536, 574])]

pine_hs = [
    hs('r16w_trunks', 'Ponderosa Trunks', [60, 380, 200, 330],
       look=S("Tall pines with bark in thick orange plates, each plate edged in black, fitted together like a puzzle that was never in a box. Put your nose in a crack: vanilla, or butterscotch. Nobody believes you until they try it.",
              hs="The sun has warmed the bark and the whole wood smells like a bakery. You stand with your face against a tree like a fool and nobody sees.",
              ff="Snow caught in the cracks of the bark, white lines in the orange, like the puzzle's been drawn on."),
       take="A plate of bark flakes off in your hand, light as paper. Under it, a smaller plate, and under that a smaller one. You put it back. It doesn't go back.",
       listen="A creak high up, where two trunks rub in the wind. Then nothing. Then the creak again, patient as a door.",
       use="You knock on the trunk. It doesn't answer, but it doesn't seem to mind."),
    hs('r16w_needles', 'Needle Floor', [300, 900, 300, 110],
       look=S("A floor of brown needles, inches deep, soft as a carpet. Your footsteps vanish into it. Nothing grows here but what the pines allow.",
              ls="Needles still damp from the snowmelt, dark and springy. Little pale shoots pushing up through, the first of the year.",
              lsu="Needles dry as straw, crackling. Dry enough to remind you that a wood like this is waiting for something.",
              ff="Snow on the needles, but thin; the pines hold most of it up in their arms."),
       take="A handful of needles, long, in bundles of three. You let them go. There are a few billion more.",
       stay=[R("You sit on the needles. They're warmer than the air. After a while the wood forgets you're there and starts up again: a nuthatch, a squirrel, the long hush of wind in the tops.", meter(spirit=1), sset('r16_satNeedles'), i=NF('r16_satNeedles')),
             R("You sit again. The wood goes on without you, which is restful.")],
       listen="Underfoot, a faint tick, tick: needles settling as the day warms."),
    hs('r16w_blazes', 'Old Blazes', [500, 420, 180, 200],
       look=S("Old cuts in the bark at head height, one per tree, uphill as far as you can see. Somebody marked a trail here a long time ago. The trees grew bark lips over every cut, and now each one looks like an eye, and every eye is looking uphill.",
              ff="The old cuts, rimmed with snow. Every eye looking uphill, as if something up there is worth seeing."),
       use="You run your thumb along a healed cut. The tree took the wound and made a lid for it. Then it went on growing.",
       listen="They're quiet. They've been looking uphill for a hundred years without saying a word about it."),
    hs('r16w_midden', 'Squirrel Midden', [1080, 680, 180, 120],
       look=S("A heap of stripped cone scales at the foot of a pine, piled knee high: years of a squirrel's dinners. A gray squirrel with tufted ears watches you from a branch, chewing.",
              ef="The squirrel with the tufted ears runs up and down, cheeks stuffed, burying and burying. It knows what's coming.",
              ff="Little tracks in the snow from the midden to the trunk and back. The squirrel is home. It planned for this."),
       take="You leave its pantry alone. It's worked harder than you this year.",
       speak="\"Hello.\" The squirrel stops chewing. It considers you. It goes back to chewing.",
       listen="Scolding, from above. Long, offended, and very specific."),
    hs('r16w_snag', 'Dead Snag', [1300, 280, 150, 330],
       look=S("A dead pine, still standing, silver and stripped, full of holes in neat rows. Something drums on it, somewhere you can't see.",
              ls="Drumming from the snag: a woodpecker telling the whole wood this tree is taken.",
              ff="The snag is quiet now. One hole has a little snow in its lip, like a mouth that ate some."),
       listen="Rat-a-tat-tat. Stop. Rat-a-tat-tat. Not looking for food. Just saying here I am, as loud as it can.",
       use="You knock back. Rat-a-tat. The drumming stops. Then, from somewhere else, an answer."),
    hs('r16w_shelf', 'Shelf Fungus', [930, 560, 100, 170],
       look="A stump with shelves growing out of it, hard and pale-edged and banded like tree rings of their own. It's eating the stump very, very slowly.",
       eat="No. You can't name it for certain, and up here that's the only rule: what you can't name, you don't eat.",
       take="It's harder than wood. It doesn't want to come, and you don't make it."),
    hs('r16w_kinnik', 'Kinnikinnick', [600, 820, 170, 120],
       look=S("A low mat of small, shiny, leathery leaves over the ground, the kind of green that stays all winter.",
              ls="Tiny pink bell flowers hanging under the leaves of the low mat.",
              lsu="Small red berries in the kinnikinnick, bright as beads against the needles.",
              ef="Red berries in the kinnikinnick. The birds will want these when the snow comes.",
              ff="Red berries and green leaves poking up through the snow. Somebody's winter pantry, left out on purpose."),
       eat="You try one berry. Mealy, nearly tasteless. You leave the rest for whoever needs it more.",
       take="You leave it. It holds the slope together with its whole small body."),
    hs('r16w_web', 'Web Between Saplings', [240, 580, 160, 140],
       look=S("A web strung between two saplings, perfect, a spider waiting at the center with her legs drawn in.",
              ls="A web full of morning dew, every strand a line of tiny lamps.",
              ef="An enormous web, the spider fat with summer. She's building every night now, and taking it down every morning.",
              ff="The web is empty. Frost drew it white before it broke. You can still see the shape of it in the air."),
       use="You put your finger near and the whole web trembles. The spider doesn't move. She's not afraid of you. She's waiting to see what you are.",
       speak="\"Good work.\" She doesn't need you to say so."),
    hs('r16w_watcher', 'Something Watching', [700, 520, 130, 200],
       look=[R("Something stands between the trees, dark, about your height, not moving. Your neck prickles. You don't look away and it doesn't look away. A long time. Then a cloud moves and it's a stump with a broken limb, that's all, and your heart is pounding anyway.", sset('r16_stump'), i=NF('r16_stump')),
             R("The stump you were afraid of. Dark, your height, its broken arm out. It looks like a man waiting for a ride. You nod to it on your way past now.", i={"before": "Early Fall"}),
             R("The stump. Somebody has hung a pine cone on its broken arm, like a lantern. Maybe you did, and forgot.")],
       speak=[R("\"Good morning.\" It doesn't answer, but it was a stump the whole time, and you said good morning anyway. Something in you unclenches.", meter(spirit=1), sset('r16_stumpHi'), i=ALL(F('r16_stump'), NF('r16_stumpHi'))),
              R("\"Good morning.\" It feels normal now, saying good morning to a stump.")],
       listen="Nothing. That was the scary part, before. Now it's just quiet."),
    hs('r16w_shaft', 'Shaft of Sun', [820, 120, 160, 380],
       look=S("One beam of sun comes down through a hole in the canopy, full of floating dust and seeds, and lands on one patch of needles as if pointing.",
              hs="The sun shaft is hot and gold, and a single moth is going up and down in it like it's an elevator.",
              ff="The beam comes down full of falling snow, each flake lit up for a moment on its way down."),
       stay=[R("You stand where the beam lands. Warm on your face. The rest of the wood is dim and the patch you stand in is bright, and for a second it feels like you've been chosen for something. Then the cloud comes and you're just in the woods. Both feel right.", meter(spirit=1), sset('r16_shaft'), i=NF('r16_shaft')),
             R("Warm, then not. You don't need it to stay.")],
       take="You close your hand on it. Your hand is lit up. You open it. Still lit up. You can't take it, but you can be in it."),
    hs('r16w_moss', 'Mossy Rocks', [1160, 820, 300, 120],
       look="A spill of rocks under the pines, every one wearing a thick green coat of moss on the north and the top. Shade stones. They've been sitting in the dark a long time.",
       take=[R("You turn one over. Moss on the top, moss on the north, wet black underneath. It's been in the shade its whole life. Nothing that sat high on a ridge in the sun would look like this. You put it back.")],
       use="You press the moss. Water comes out like a sponge."),
    hs('r16w_trail', 'Trail Uphill', [700, 300, 140, 180],
       look=S("The game trail goes on uphill, between the blazed trees, toward a pale shimmer where the pines thin out.",
              ff="Tracks in the snow on the trail uphill: deer, and something smaller, and now yours.")),
]

# ============================================================ 2. THE ASPEN GROVE
ASP = ['#a8c060', '#7aa040', '#6a9038', '#8a9a40', '#e8c040', '#c8c4ba']
aspen_art = base(171, forest=True) + [{"brush": "grass", "area": [0, 470, 1536, 554], "n": 900}]
for i, x in enumerate([90, 230, 330, 470, 610, 760, 880, 1010, 1150, 1290, 1420]):
    h = 420 + (i * 53) % 160
    aspen_art += [{"rect": [x, 900 - h, 22 + (i % 3) * 4, h], "fill": "#ece8dc", "r": 6},
                  {"group": [{"ellipse": [x + 11, 900 - h + 60 + k * 90, 8, 4], "fill": "#2a2420"} for k in range(h // 100)]}]
    for p, c in zip(PH[:5], ASP[:5]):
        aspen_art.append({"if": {"phaseIs": p}, "group": [{"circle": [x + 11 + ((j * 37) % 90) - 45, 900 - h - ((j * 23) % 60), 9], "fill": c, "opacity": 0.9} for j in range(14)]})
aspen_art += [{"brush": "flowers", "area": [0, 900, 1536, 120], "n": 30},
              {"brush": "stones", "area": [1150, 930, 200, 60], "n": 10, "size": 12, "color": "#8a8a90"},
              {"rect": [1120, 944, 260, 30], "fill": "#6a90a8", "r": 14, "opacity": 0.6},
              {"rect": [640, 940, 300, 36], "fill": "#d8d0c0", "r": 16},
              snow([0, 450, 1536, 574])]

aspen_hs = [
    hs('r16a_eyes', 'Eyes in the Bark', [450, 520, 140, 260],
       look=[R("Black marks on the white bark, shaped like eyes, where old branches fell away. Hundreds of them on hundreds of trunks. Every one is looking at you. You know they're not. They're looking at you.", i={"before": "High Summer"}),
             R("The eyes in the bark. You notice you've stopped thinking they're watching you. They're watching with you, the same way you're facing: out, at the light coming through.")],
       stay=[R("You stand still among the eyes until it stops feeling like being watched and starts feeling like being kept company. That takes longer than you'd like, and less time than you feared.", meter(spirit=1), evo(1), sset('r16_eyesStill'), i=NF('r16_eyesStill')),
             R("You stand among them. Good company.")],
       speak="\"I see you too.\" It's the kind of thing you'd feel silly saying anywhere else."),
    hs('r16a_leaves', 'Trembling Leaves', [700, 120, 500, 260],
       look=S("Round leaves on long flat stems, so every breath of air sets them shaking. The whole grove shivers while you stand perfectly still in it.",
              ls="New leaves, small and lime-bright, the color of the inside of a lime. The grove looks lit from within.",
              ef="Gold. The whole grove has gone gold at once, the way it does, every tree the same day. You stand under it and the light is gold on your hands.",
              ff="Bare white trunks and a carpet of brown-gold leaves under the snow. The grove has let go of everything at once and doesn't seem worried about it."),
       listen=S("A sound like rain, or like a crowd far off clapping softly. It's the leaves. There's no wind you can feel. They tremble anyway.",
                ff="Nothing. No leaves to clap. The silence is so big you can hear your own blood."),
       take=[R("You catch a falling gold leaf before it hits the ground. Amiya says that's a wish. You don't make one. You just keep the catch.", i={"phaseIs": "Early Fall"}),
             R("You leave them on the trees. They're busy.")]),
    hs('r16a_carving', 'Carved Trunk', [230, 480, 140, 220],
       look="Old letters cut into a trunk, swollen and blackened as the tree grew around them: a Y and an A inside a lopsided heart. Below it, newer, smaller, cut by someone short: an A and a little hand with five fingers spread.",
       use="You don't add your initials. It feels like their tree. Then you put your hand flat beside the little carved hand, and that seems like enough.",
       speak="\"They were here.\" Saying it out loud makes it true in a different way."),
    hs('r16a_roots', 'Roots', [560, 880, 240, 110],
       secret={"verb": "look", "times": 2, "skill": "page_woods", "evo": 1, "text": "Tucked between two roots, in a jar with a tight lid, gone cloudy: a drawing."},
       look="Where the soil's worn off the slope, the roots show: one root runs from this trunk to that one, and on to the next, and the next. The trunks aren't separate trees, maybe. Maybe it's one tree, standing up in a hundred places at once.",
       listen="You put your ear to the ground. Nothing you can hear. But you have the strong impression of a conversation going on without you, very slowly, about water.",
       take="You don't dig. Whatever's down there is holding hands with itself, and you'd be breaking that."),
    hs('r16a_seep', 'Seep', [1120, 900, 260, 90],
       look=S("A wet seep where water comes out of the hillside and spreads over the ground without ever making a stream. Mud, tracks, and moss so green it looks lit.",
              ls="The seep is running hard with snowmelt. Yellow flowers along it, shining like buttered coins.",
              hs="The seep has shrunk to a dark patch, but it's still wet. Every creature in the grove knows exactly where it is.",
              ff="The seep has frozen into a little white glacier, water still moving underneath, you can hear it."),
       listen="A trickle so quiet it's almost not a sound. Water finding its way out, a drop at a time, the way it has since before anyone was here.",
       use="You don't drink it. It isn't drinking water until it's been made safe, and you have nothing here to make it safe."),
    hs('r16a_creekstone', 'Round Stone', [1300, 840, 100, 70],
       look="A stone at the seep's edge, gray and round as an egg, worn smooth all over by water. Not a flat edge on it.",
       take="You pick it up. Smooth, round, cold all over. Water shaped this; it would roll off anything you set it on. You put it back by the seep where it belongs."),
    hs('r16a_rub', 'Rubbed Sapling', [900, 560, 110, 280],
       look=S("A young aspen with the bark scraped off at waist height, raw and pale, scored with long strokes. Something big with antlers did this.",
              lsu="Strips of velvet hang from the scraped sapling, soft and bloody. Something big rubbed its new antlers clean here, last night.",
              ef="The sapling is shredded now. From far off up the slope, a sound like a rusty gate being played as a flute, rising and rising and breaking: bugling. The big animals are calling each other."),
       listen=[R("Far up the slope, the high wild bugle of an elk, climbing and cracking, then grunts. The hair on your arms stands up. Not fear, exactly. The sound is just so much bigger than you.", sset('r16_bugle'), meter(spirit=1), i=ALL({"phaseIs": "Early Fall"}, NF('r16_bugle'))),
               R("Wind in the grove. Whatever did this is off somewhere, being very large.")]),
    hs('r16a_grouse', 'Something in the Grass', [100, 820, 170, 120],
       look=[R("You step toward a hummock of grass and it EXPLODES: a gray-brown bird the size of a hen bursts up under your feet in a roar of wings. Your heart leaps into your throat and you shout something. The bird lands on a branch ten feet off and looks at you, unimpressed. A grouse. You start laughing and can't stop.", sset('r16_grouse'), i=NF('r16_grouse')),
             R("The grouse is back in the grass. You know where it is now. It knows you know. Neither of you does anything about it.")],
       speak="\"You scared me.\" The grouse, in the grass, says nothing. It also scared itself, you think."),
    hs('r16a_columbine', 'Columbine', [380, 880, 150, 110],
       look=S("A clump of lacy leaves in the shade of the trunks, nothing much.",
              es="Columbine in bloom: blue-and-white flowers with long spurs trailing back like comet tails. They nod when nothing's touching them.",
              hs="The columbine is in seed now, little upturned cups of black seed, waiting for something to tip them.",
              ff="The columbine has gone back underground. You know where it is. It'll be here next year."),
       take="You leave it. It's the kind of flower that's more beautiful because you didn't pick it."),
    hs('r16a_log', 'Fallen Aspen', [640, 920, 300, 70],
       look="A fallen aspen lying across the grove floor, soft and gray, a line of mushrooms on its north side and a chipmunk's highway along its top.",
       stay=[R("You sit on the log. It gives a little under you, soft as an old couch. A chipmunk comes along the top of it, stops dead a foot from your hand, thinks about it, and goes around you. You've been accepted as furniture.", meter(spirit=1), sset('r16_log'), i=NF('r16_log')),
             R("You sit on the old log a while. It doesn't mind.")],
       eat="Not the mushrooms. Never eat a mushroom you can't positively identify."),
    hs('r16a_sky', 'Gap in the Canopy', [1220, 60, 260, 200],
       look=S("A hole in the leaves, blue sky through it, and a hawk crossing it once like a thought.",
              es="Blue through the gap, and a towering white cloud with a dark bottom building over the peaks. Afternoon storms up here come fast.",
              ef="The gap is gold all round the edges, blue in the middle. Like looking out from the inside of a coin.",
              ff="Gray, low, close. A few flakes coming down through the bare branches, taking their time.")),
    hs('r16a_trail', 'Trail to the Burn', [1380, 460, 140, 260],
       look=S("Beyond the last white trunks, the trail climbs into something black and silver: standing dead trees, a lot of them.",
              ff="Beyond the grove the trail climbs into the old burn, black spars against the snow.")),
]

# ============================================================ 3. THE OLD BURN
BURNG = ['#6a7a4a', '#5a7a3a', '#6a7a3a', '#7a6a40', '#8a5a3a', '#bcb8ae']
burn_art = base(181, ground=BURNG, forest=False) + [
    {"brush": "speckle", "area": [0, 450, 1536, 574], "n": 600, "colors": ["#1a1410", "#2a221c", "#3a3028"], "size": 3},
    {"brush": "grass", "area": [0, 470, 1536, 554], "n": 600}]
for i, x in enumerate([120, 300, 520, 760, 980, 1180, 1400]):
    h = 380 + (i * 71) % 180
    burn_art.append({"rect": [x, 860 - h, 16 + (i % 2) * 6, h], "fill": "#1e1a18" if i % 2 else "#b8b4ac", "r": 3})
    burn_art.append({"line": [x + 8, 860 - h + 80, x + 8 + (40 if i % 2 else -36), 860 - h + 50], "stroke": "#1e1a18" if i % 2 else "#b8b4ac", "width": 5})
burn_art += [{"rect": [80, 820, 440, 20], "fill": "#a8a49c", "r": 8}, {"rect": [900, 870, 380, 18], "fill": "#2a2420", "r": 8},
             {"brush": "pine", "x": 1290, "y": 260, "s": 1.0},
             {"group": [{"poly": [[300 + j * 70, 880 - (j % 3) * 4], [314 + j * 70, 840 - (j % 3) * 8], [328 + j * 70, 880 - (j % 3) * 4]], "fill": "#4a7a3a"} for j in range(9)]},
             {"if": {"any": [{"phaseIs": "High Summer"}, {"phaseIs": "Late Summer"}]}, "group": [{"circle": [100 + (j * 97) % 1300, 760 + (j * 41) % 120, 6], "fill": "#c8407a"} for j in range(40)]},
             {"if": {"phaseIs": "Early Fall"}, "group": [{"circle": [100 + (j * 97) % 1300, 760 + (j * 41) % 120, 7], "fill": "#f4f0ec", "opacity": 0.8} for j in range(30)]},
             {"brush": "stones", "area": [620, 940, 120, 40], "n": 3, "size": 22, "color": "#9a9088"},
             {"rect": [640, 946, 70, 10], "fill": "#d88a30", "r": 4, "opacity": 0.8},
             {"if": {"flag": "r16_planted"}, "group": [{"poly": [[1040 + j * 26, 990], [1046 + j * 26, 968], [1052 + j * 26, 990]], "fill": "#6ac04a"} for j in range(10)]},
             snow([0, 450, 1536, 574])]

burn_hs = [
    hs('r16b_spars', 'Black Spars', [100, 360, 260, 420],
       look=[R("Dead trees still standing, black where the fire touched them, silver where the bark fell off since. Dozens of them. When the wind comes they lean together and groan. Every instinct you have says: wrong place, go back.", i={"before": "High Summer"}),
             R("The black spars. They groan when the wind comes, the same as before. It sounds less like a warning now and more like old people getting up out of chairs.")],
       listen="Creak. A long groan, wood on wood. A knock, as one spar leans into another. Then wind, then nothing.",
       use="You put your palm on a black trunk. Charcoal comes off on your skin. Under the black, the wood is hard and sound. The fire took the bark and left the tree."),
    hs('r16b_fireweed', 'Fireweed', [380, 700, 520, 150],
       look=S("Tall green stems everywhere among the black, each one hung with long narrow leaves. They came because of the fire. That's their whole name.",
              ls="Red shoots coming up through the ash in thousands, like the burn is growing hair.",
              hs="Fireweed in bloom: tall spires of bright magenta, a whole slope of it, humming with bees. The black spars stand up out of a sea of pink.",
              lsu="The fireweed spires are still blooming at the top and going to seed at the bottom, pink above and silver below.",
              ef="The fireweed has gone to fluff. When the wind comes the whole burn smokes white with seed, going everywhere, starting over everywhere.",
              ff="Fireweed stalks gone red and then brown, standing up through the snow like a burned forest of its own."),
       take="You leave it. It's busy healing the hill.",
       listen=S("A hum, low and steady. Bees, working the slope.", ff="Dry stalks ticking in the wind.")),
    hs('r16b_cones', 'Sealed Cones', [1220, 250, 160, 300],
       look="One pine came through the fire with its bark scorched and kept going. Its branches are crowded with old cones, some of them years old, and they're shut. Sealed tight, glued with resin, not a scale open. Yoshua's note, tacked to the trunk under a rusted nail, gone soft as cloth: \"Some pines keep their cones shut for years. They only open in a fire's heat. What looks like the end is what they were waiting for.\"",
       take=[R("You twist one old cone off. Heavy, hard, shut like a fist. Resin on your fingers, sweet and sticky. It's been waiting longer than you've been alive, maybe. You put it in your pocket. It can wait a little longer.", give('r16_cone'), sset('r16_gotCone'), i=NF('r16_gotCone')),
             R("You twist another sealed cone off the scorched pine. It can wait with you.", give('r16_cone'), i=ALL({"lost": "r16_cone"}, NF('r16_coneOpen'))),
             R("You have one. One is enough. The tree needs the rest.")],
       listen="Nothing. Sealed things are quiet."),
    hs('r16b_ash', 'Burned Ground', [1000, 880, 300, 110],
       look=[R("A bare patch of black, the hottest place the fire burned. Here the ground is still dark, and on top of it, ten tiny pines, each no taller than your finger, standing in a row where you pressed them in. Ten. Every one.", i=F('r16_planted')),
             R("A bare black patch where the fire burned hottest. Nothing has come back here yet. It looks like the ground is holding its breath.")],
       use=[R("You kneel and press the winged seeds into the black ground, one by one, ten of them, a finger's width under the char. The fire was the worst thing that ever happened to this hill, and it was also what opened the door. You came up here afraid of a lot of things: the dark under the pines, the groaning trees, the drop at the top. Kneeling here with ash on your knees, you notice you're not, and haven't been for a while. When you stand up, something is already green in the row. You don't question it.", take('r16_seeds'), sset('r16_planted'), evo(1), meter(spirit=2), w='r16_seeds'),
            R("Not this. The ground here is waiting for something that came out of fire.", w='*')],
       stay=[R("You stand on the black patch. The ash is soft. Nothing's afraid here anymore; it's all already happened.", i=NF('r16_planted')),
             R("You stand by the row of tiny pines. They don't need anything from you. You stay anyway.", meter(spirit=1), i=F('r16_planted'))]),
    hs('r16b_flatstone', 'Flat Stone', [600, 920, 160, 80],
       look=[R("A flat stone half-buried by a burned stump, the size of two hands and flat as a plate. One face is crusted with bright orange lichen, round splotches grown together; the other face, the one in the dirt, is pale and bare. Lichen grows slowly and only where the light reaches. This side looked at the sky for a long, long time.", i=ALL(NF('r16_cairn'), {"notHas": "r16_stone"})),
             R("A pale flat dent in the ash where a stone used to sit.")],
       take=[R("You lift it out. Heavy, flat, cold on the pale side and sun-warm on the lichen side. It didn't fall here from the burn. It rolled here from somewhere higher.", give('r16_stone'), i=ALL(NF('r16_cairn'), {"notHas": "r16_stone"})),
             R("Nothing there now but the dent it left.")]),
    hs('r16b_holes', 'Woodpecker Holes', [740, 300, 140, 300],
       look=S("A black spar riddled with holes, some fresh and pale inside. Something comes to burns on purpose to eat the beetles that come to burned trees.",
              es="A bright blue bird sits in one of the woodpecker holes, a mountain bluebird, the blue of a gas flame. It flies off and comes back with a beetle. Someone's nesting.",
              ff="The holes are empty now. Snow has drifted into the lower ones."),
       listen="Tapping. Then a sound like someone shaking a box of thumbtacks: chicks, inside the spar, wanting more."),
    hs('r16b_young', 'Young Pines', [260, 760, 400, 120],
       look="Little pines all through the burn, knee-high, waist-high, all about the same age. They came up the spring after the fire, all at once, like a crowd that had been waiting outside a door.",
       stay="You stand among them. They're barely taller than Amiya. In fifty years this'll be dark under them again, and someone will be afraid of it, and that's fine."),
    hs('r16b_charcoal', 'Charcoal', [80, 800, 440, 60],
       look="A fallen trunk burned through to charcoal, black and glittery, broken in squares like a crocodile's back.",
       take="You break off a bit and draw a circle on your palm with it. You don't know why. It feels like the right mark.",
       use="It crumbles in your hand like old bread and leaves your fingers black. The fire's handwriting, everywhere."),
    hs('r16b_morels', 'Something in the Ash', [900, 780, 120, 90],
       look=S("Ash and needles and a bit of green.",
              ls="Odd honeycombed caps poking up out of the ash, brown and wrinkled. Mushrooms come after fires. You know what Yoshua's notebook says about mushrooms.",
              ff="Snow on the ash."),
       eat="Never eat a mushroom you can't positively identify. You don't know these. You leave them."),
    hs('r16b_smell', 'The Smell', [500, 450, 400, 180],
       look="Under the green smell of the fireweed: smoke. Old smoke, years old, in the wood and the dirt. Your body knows that smell before your mind does: run.",
       stay=[R("You don't run. You stand in the smell of old smoke and let your body say what it says. Run. Run. It's over. It's been over for years. Your heart slows down. The fireweed nods. The thing your body was afraid of happened a long time ago, and this is what came after.", meter(spirit=1), evo(1), sset('r16_smoke'), i=NF('r16_smoke')),
             R("Old smoke and fireweed. It doesn't say run anymore. It says: after.")],
       listen="Wind through dead branches, a sound like something breathing out."),
    hs('r16b_rings', 'Cut Stump', [1060, 640, 120, 100],
       look="A stump someone sawed flat after the fire, to clear the trail. The rings are tight and many, and near the middle, one ring is black: an older fire, long before this one. The tree lived through it and kept going for a hundred more rings.",
       use="You count in from the bark to the black ring, lose track, start again, lose track. It doesn't matter how many. It's enough that it's there, and then more rings after it.",
       stay="You sit on the stump. It's warm. Every ring under you is a year this tree didn't know was coming."),
    hs('r16b_trail', 'Trail to the Ridge', [1380, 560, 150, 220],
       look=S("Above the burn the trees give out entirely and the trail goes up over bare gray rock, toward nothing but sky.",
              ff="Above the burn, a white line of snow on bare rock, and the sky.")),
]

# ============================================================ 4. THE RIDGE
RIDGE = ['#9a9a88', '#94966e', '#a09a72', '#a8966a', '#a88a60', '#e4e4e0']
ridge_art = [{"brush": "sky", "h": 760, "sunX": 1100},
             {"brush": "range", "y": 220, "amp": 140, "color": "#a8b0c4", "snow": True, "seed": 191, "depth": 320, "n": 28},
             {"brush": "range", "y": 420, "amp": 60, "color": "#7a8a78", "seed": 192, "depth": 260, "n": 22},
             {"brush": "forest", "y": 560, "x0": -20, "x1": 1556, "n": 150, "s": 0.22},
             {"rect": [560, 590, 220, 70], "fill": "#9a8a5a", "r": 20, "opacity": 0.7},
             {"rect": [640, 600, 14, 12], "fill": "#6a4a30"}, {"rect": [690, 612, 18, 10], "fill": "#7a3a2a"},
             {"ellipse": [600, 640, 16, 6], "fill": "#6a9ab8"}]
ridge_art += [{"poly": [[0, 760], [300, 700], [700, 730], [1100, 690], [1536, 720], [1536, 1024], [0, 1024]], "fill": c, "if": {"phaseIs": p}} for p, c in zip(PH, RIDGE)]
ridge_art += [{"brush": "rocks", "area": [100, 760, 1300, 200], "n": 9, "size": 44, "color": "#8a8a84"},
              {"brush": "speckle", "area": [0, 760, 1536, 260], "n": 300, "colors": ["#d88a30", "#c8c060", "#8a9a6a"], "size": 3},
              {"brush": "pine", "x": 1350, "y": 420, "s": 1.1},
              {"group": [{"rect": [1000, 720, 90, 34], "fill": "#8a8680", "r": 8}, {"rect": [1010, 690, 70, 32], "fill": "#9a948c", "r": 8}, {"rect": [1022, 662, 48, 30], "fill": "#8a8680", "r": 8}]},
              {"if": {"flag": "r16_cairn"}, "group": [{"rect": [1026, 640, 44, 22], "fill": "#9a948c", "r": 6}, {"rect": [1030, 640, 36, 6], "fill": "#d88a30", "r": 3}]},
              {"brush": "birds", "x": 200, "y": 120, "w": 400, "h": 80, "n": 2},
              {"if": {"phaseIs": "First Frost"}, "brush": "speckle", "area": [0, 0, 1536, 760], "n": 200, "colors": ["#ffffff"], "size": 2.5}]

ridge_hs = [
    hs('r16r_cairn', 'Broken Cairn', [980, 620, 140, 150],
       look=[R("A cairn, the stones you stacked, the flat one on top with its orange lichen face up to the sky where it belongs. Through the notch between the top two stones you can sight straight down the mountain to the house.", i=F('r16_cairn')),
             R("A cairn: stones stacked chest high, the kind people build so whoever comes up here in fog can find the trail. The top one has fallen off and gone. Where it sat, the stone below has a pale, clean, flat scar the size of two hands. Whatever goes back up there has to sit flat. And it has to be a stone that spent its life looking at the sky, not hiding from it.")],
       use=[R("You set the flat stone on top, orange lichen up, pale side down, the way it sat for a hundred years. It settles into its scar with a small click, like a lid going on a jar. You crouch to check it's steady, and your eye lines up with the notch between the top two stones. Framed in it, perfectly, far below: the roof of the house, the pond, the gate. Someone built this to point home. Whoever walked these woods scared and lost in the fog only had to find the cairn and look through it.", take('r16_stone'), sset('r16_cairn'), evo(1), meter(spirit=1), w='r16_stone'),
            R("You hold the river stone up to the scar. It's smooth and round all over, and it rocks on the flat. Water shaped it; it never sat on anything. It would roll off in the first wind.", w='stone'),
            R("That won't sit in the flat pale scar. It needs a flat stone, one that faced the sky.", w='*', i=NF('r16_cairn')),
            R("The cairn is whole. It doesn't need anything else.", i=F('r16_cairn')),
            R("The top stone's gone. Something flat has to go back up there, something that faced the sky. Not anything from here: the stones up here are all chunks, and none of them fits the scar.")],
       take="You don't take a cairn apart. Someone might need it."),
    hs('r16r_line', 'Through the Notch', [1030, 630, 40, 40], cond=F('r16_cairn'),
       look=S("Through the notch in the cairn: the house, the pond, the gate, small and clear and exactly where they are. If you ever get lost up here you'll only have to find this.",
              ef="Through the notch: the house, and a thread of smoke from its chimney, and the whole valley gone gold around it.",
              ff="Through the notch: the house, its roof white, smoke going straight up in the still cold. Home, from a long way off."),
       stay=[R("You keep your eye at the notch a long time. Down there is everything you were afraid of losing in the spring. From up here it looks like it was always going to be fine. Maybe it was. Maybe you made it fine. You can't tell the difference from this high, and you find you don't need to.", meter(spirit=1), sset('r16_sighted'), i=NF('r16_sighted')),
             R("Home, through the notch. Still there.")]),
    hs('r16r_view', 'The Homestead, Far Below', [480, 560, 400, 140],
       look=S("The whole homestead, down there in the fold of the hills: the house no bigger than your thumbnail, the barn, the dark spot of the pond. A thread of road. It looks like a drawing someone made of it.",
              ls="Far below, the land is green in patches and brown in patches: the parts you've woken up and the parts still asleep.",
              hs="Far below, the land shimmers in the heat. You can see the garden, a green square, from here. You did that.",
              ef="Far below, everything gold, and the dark line of the river bending past the bottom of the land like a hand around a cup.",
              ff="Far below, white. Smoke from the chimney. Someone's keeping the fire in. It's you, later."),
       listen="From this high you can hear nothing of it. Not a goat, not a door. Only wind, and your own breath."),
    hs('r16r_wind', 'Wind', [0, 0, 1536, 120],
       look="You can't see it, but you can see everything it touches: grass laid flat, the one pine bent the same way all its life, your own sleeve snapping.",
       listen=S("Wind across bare rock, a long steady roar like a river in the air.",
                ff="Wind with snow in it, hissing across the rock."),
       stay=[R("You lean into the wind until it holds you up. For a moment you're not standing on the ridge, you're standing on the wind, and it's holding you the way water holds a swimmer.", meter(spirit=1), sset('r16_wind'), i=NF('r16_wind')),
             R("You lean into the wind again. It still holds.")]),
    hs('r16r_hawk', 'Hawk', [200, 120, 360, 200],
       look=S("A hawk turning circles over the valley, red tail flashing when it banks. It doesn't flap. It doesn't have to.",
              ff="No hawk now. Only gray sky, and the snow taking its time."),
       stay="You watch the hawk go round and round without moving its wings, riding air that comes up off the warm rocks. It's not trying. It just knows where the lift is.",
       speak="\"Show me.\" The hawk tips one wing and slides off down the valley. That's either an answer or not."),
    hs('r16r_pine', 'Wind-bent Pine', [1260, 360, 220, 380],
       look="An old pine growing out of a crack in the rock, every branch on one side, all pointing downwind like a flag. It's been bent by the same wind its whole life, and it isn't broken. It just grew into the shape the wind made room for.",
       use="You put your hand on the trunk. Hard as bone, smooth where the wind has polished it.",
       listen="The wind in its needles, a high thin whistle, like someone far off calling a dog."),
    hs('r16r_slab', 'Granite Slab', [140, 800, 420, 130],
       look="A long flat slab of gray granite, warm in the sun, the perfect size for a person to lie on.",
       stay=[R("You lie on the warm rock and look straight up. Nothing above you but sky. Nothing under you but a mountain. For a while you can't tell which one you're lying on. You came here afraid of everything and now here you are, lying on the top of the world, and the world's fine with it.", meter(spirit=2), evo(1), sset('r16_slab'), i=NF('r16_slab')),
             R("You lie on the warm rock a while and watch clouds. They don't go anywhere in particular.")]),
    hs('r16r_lichen', 'Lichen', [600, 860, 340, 120],
       look="Lichen on every rock: orange, yellow-green, gray, in round splotches that have grown into each other, like maps of places nobody has named. Some of these patches are older than the house. They only grow where the sky can see them.",
       take="It's part of the rock now. You'd need a chisel, and you'd be taking a hundred years."),
    hs('r16r_clouds', 'Clouds', [700, 100, 500, 220],
       look=S("Clouds over the peaks, white, piled, in no hurry.",
              es="A thunderhead building over the peaks, white on top and black underneath, getting taller every minute. Up here you don't wait to see where it goes.",
              hs="A thunderhead building over the peaks, black-bellied, growing fast. On a ridge you go down before it arrives, not after.",
              ef="High thin clouds, mares' tails, combed out by wind you can't feel down here.",
              ff="A gray lid of cloud, low enough to touch, snow coming out of it a flake at a time.")),
    hs('r16r_ravens', 'Ravens', [600, 300, 260, 140],
       look="Two ravens tumbling over the ridge, flipping upside down on purpose, croaking at each other. They're not hunting. They're playing.",
       speak="\"Hey.\" One raven answers with a sound exactly like a drop of water falling into a bucket. Then a sound like a door creaking. Then it laughs.",
       listen="Croaks, clicks, a bell-like knock. A whole language you don't speak, but it sounds like jokes."),
    hs('r16r_edge', 'The Edge', [0, 640, 180, 160],
       look=[R("The rock simply ends. Past it: air, and far below, treetops like moss. Your legs go weak. You step back without deciding to.", i={"before": "High Summer"}),
             R("The edge, where the rock ends and the air starts. Your legs still notice. But your legs aren't the whole of you anymore.")],
       stay=[R("You go to the edge and sit down on it, slow, and put your feet over. Everything in you says no. You breathe. You keep breathing. After a long time, the no gets quiet, and what's left is: air, light, far-off treetops, a hawk going round below your feet. Below your feet. You stay until it's just beautiful.", meter(spirit=2), evo(1), sset('r16_edge'), i=ALL({"phase": "Early Summer"}, NF('r16_edge'))),
             R("You sit at the edge again, feet over. It's just beautiful now.", i=F('r16_edge')),
             R("You get close, then stop. Not yet. That's all right. The edge will still be here.")],
       listen="Wind coming up the cliff from far below, smelling of pines."),
    hs('r16r_down', 'The Way Down', [1380, 820, 156, 180],
       look="A steep scramble down the face of the ridge, straight toward the homestead. Faster than the way you came, if you trust your feet."),
]

FRIEND = [{"text": "\"It's so quiet up here. Not empty quiet. Full quiet.\""}, {"text": "\"Don't eat anything up here we can't name.\""}]

ROOMS = {
    'pinewood': {"id": "pinewood", "name": "The Pine Wood", "ambient": ["wind", "birds"],
                 "first": "The game trail leaves the hills and goes in under the pines, and the light changes all at once, as if somebody drew a curtain. Needles hush your feet. It's very quiet. The quiet feels like it's listening.",
                 "desc": [{"if": {"before": "High Summer"}, "text": "Ponderosa pines, a needle floor, dim and still. Something somewhere is watching. Probably."},
                          {"if": {"phaseIs": "First Frost"}, "text": "Snow on the pine boughs, the needle floor pale, every sound muffled."},
                          {"text": "Ponderosa pines, the needle floor, the blazed trees going uphill. It smells like vanilla in here, and it's yours now, the quiet."}],
                 "art": pine_art, "hotspots": pine_hs,
                 "exits": [{"to": "hills", "label": "Back down to the hills"}, {"to": "aspens", "label": "Uphill, to the aspens", "via": ["r16w_trail"]}],
                 "friend": FRIEND,
                 "hint": [{"text": "The blazes on the trees all face uphill.", "if": NF('r16_cairn')}, "Ponderosa, needles, quiet. The wood is listening; so can you."]},
    'aspens': {"id": "aspens", "name": "The Aspen Grove", "ambient": ["wind", "birds", "creek"],
               "first": "Above the pines the trunks turn white. A grove of aspen, hundreds of slim pale trunks, every leaf trembling though you can't feel any wind. The bark is covered in black marks shaped like eyes.",
               "desc": [{"if": {"phaseIs": "Early Fall"}, "text": "The aspen grove, all gold. Light comes down through it like through a church window."},
                        {"if": {"phaseIs": "First Frost"}, "text": "The aspen grove, bare, white trunks against white snow, black eyes everywhere."},
                        {"text": "White trunks, trembling leaves, the eyes in the bark, the seep."}],
               "art": aspen_art, "hotspots": aspen_hs,
               "exits": [{"to": "pinewood", "label": "Down to the pine wood"}, {"to": "burn", "label": "Up to the old burn", "via": ["r16a_trail"]}],
               "friend": FRIEND,
               "hint": [{"text": "The aspens go gold all together, one day in the fall.", "if": {"before": "Early Fall"}}, "Every leaf trembling. Every trunk an eye."]},
    'burn': {"id": "burn", "name": "The Old Burn", "ambient": ["wind"],
             "first": "The trail tops a rise and the trees stop being trees. A fire went through here years ago: black spars still standing, silver ones fallen, and under them a floor of new green so bright it almost hurts. It should feel like a graveyard. It doesn't, quite.",
             "desc": [{"if": F('r16_planted'), "text": "The old burn: black spars, fireweed, and a row of tiny pines in the black where you planted them."},
                      {"if": {"phaseIs": "High Summer"}, "text": "The old burn, black spars standing up out of a sea of magenta fireweed."},
                      {"text": "Black spars, silver logs, fireweed and young pines. The smell of old smoke."}],
             "art": burn_art, "hotspots": burn_hs,
             "exits": [{"to": "aspens", "label": "Down to the aspens"}, {"to": "ridge", "label": "Up onto the ridge", "via": ["r16b_trail"]}],
             "friend": [{"text": "\"It smells like smoke. Old smoke. I keep wanting to run.\""}, {"text": "\"Look how green it is under the black.\""}],
             "hint": [{"text": "One scorched pine kept all its cones shut.", "if": NF('r16_gotCone')}, "Black above, green below."]},
    'ridge': {"id": "ridge", "name": "The Ridge", "ambient": ["wind"],
              "first": "Above the burn the trail gives out onto bare gray rock and suddenly the whole valley is under you: the hills, the land, the roof of the house no bigger than a thumbnail. Wind. A broken cairn. Nothing between you and the sky.",
              "desc": [{"if": F('r16_cairn'), "text": "The ridge: wind, rock, the whole valley, and the mended cairn pointing home."},
                       {"if": {"phaseIs": "First Frost"}, "text": "The ridge, snow blowing across bare rock, the valley white below."},
                       {"text": "Wind, bare rock, a broken cairn, and the whole valley far below."}],
              "art": ridge_art, "hotspots": ridge_hs,
              "exits": [{"to": "burn", "label": "Down to the old burn"}, {"to": "land", "label": "Scramble straight down to the land", "via": ["r16r_down"]}],
              "friend": [{"text": "\"Is that our house? It's so small.\""}, {"text": "\"I'm not going near the edge. You go.\""}],
              "hint": [{"text": "The cairn's top stone is gone. Its scar is flat and pale.", "if": NF('r16_cairn')}, "Wind, rock, sky, and home far below."]},
}
for rid, r in ROOMS.items():
    K.rooms[rid] = r
idx = _load('index.json')
for rid in ROOMS:
    if rid + '.json' not in idx['rooms']: idx['rooms'].append(rid + '.json')
_save('index.json', idx)

# ============================================================ the way in: a game trail from the hills
K.hotspot('hills', {"id": "r16_trail", "name": "Game Trail into the Pines", "rect": [110, 330, 200, 220],
                    "if": ANY({"phase": "Early Summer"}, F('fireMade')),
                    "actions": {"look": S("A narrow game trail leaves the clay bank and climbs into the pines above the hills, hoof-printed, dark under the trees. You can't see where it goes.",
                                          ff="A game trail climbs into the snowy pines above the hills, and in the snow, deer prints going up."),
                                "listen": "From up in the pines: wind, a woodpecker, and under it, a quiet that goes a long way back."}})
hills = K.rooms['hills']
hills['exits'] = [e for e in hills['exits'] if e.get('tag') != TAG] + [
    {"to": "pinewood", "label": "Up the game trail, into the woods", "tag": TAG, "via": ["r16_trail"],
     "hidden": {"by": ["r16_trail"], "text": "The game trail climbs from the hills into the pines. Above them, the woods, and above the woods a ridge."},
     "show": ANY({"phase": "Early Summer"}, F('fireMade'))}]

# ============================================================ the cone opens in a fall fire
K.rules('fire', 'ring', 'use',
        R("You set the sealed cone at the edge of the coals. For a long while nothing. Then a crackle, and a smell of hot resin, and one scale lifts, then the next, then all of them at once, opening like a hand that's been a fist for years. Out of it, onto the hearthstone, tumble small dark seeds, each with one papery wing. You gather them up before the draft takes them. It was waiting for exactly this: the cold coming, and the fire you'd make against it. You'd think fire would be the end of it. It was the door.", swap('r16_cone', 'r16_seeds'), sset('r16_coneOpen'), evo(1), meter(spirit=1), w='r16_cone', i=ALL({"phase": "Early Fall"}, F('fireMade'))),
        R("You hold the sealed cone near the coals. The resin softens and smells sweet, but the cone stays shut. A summer fire isn't the one it's waiting for. Not yet; when the nights turn cold and you need a fire for real.", w='r16_cone'))

# ============================================================ items
K.item('r16_cone', {"name": "Sealed Cone", "look": "A pine cone from the old burn, shut tight with resin, heavy as a stone. Yoshua's note on the tree: \"They only open in a fire's heat.\" Not a summer fire. A real one, when the cold comes.",
                    "glyph": {"shape": "potato", "color": "#6a4a2a", "color2": "#9a7040"}, "keep": True})
K.item('r16_seeds', {"name": "Winged Seeds", "look": "A handful of small dark pine seeds, each with one papery wing, from the cone the fire opened. They came out of fire. They belong back where the fire was.",
                     "glyph": {"shape": "seedling", "color": "#4a3a2a", "color2": "#c8b088"}, "keep": True})
K.item('r16_stone', {"name": "Flat Lichen Stone", "look": "A flat stone the size of two hands, one face crusted with orange lichen, the other pale and bare. The lichen side looked at the sky for a very long time. Somewhere high up, it must have sat on top of something.",
                     "glyph": {"shape": "potato", "color": "#9a948c", "color2": "#d88a30"}, "keep": True})

# ============================================================ Amiya's drawing under the aspen roots
sk = _load('skills.json')
sk['page_woods'] = {"part": "Amiya's Drawings", "title": "ALL THE TREES ARE ONE TREE", "source": "story", "hand": "One of Amiya's drawings, in crayon.", "tag": TAG,
                    "text": ["A row of white trees with black eyes, every eye drawn with eyelashes, and under the ground a long brown line joining all their feet. A girl is lying on the ground with her ear to it. Underneath, dictated: \"All the trees are one tree holding hands under the ground. When you're scared in the woods it's only one tree looking at you, and it's nice.\""],
                    "art": [{"rect": [0, 0, 800, 520], "fill": "#fbf6e8", "r": 0, "noEdge": True},
                            {"path": "M60 400 Q400 430 740 400", "stroke": "#7a4a2a", "width": 8, "fill": "none"}]
                    + [{"rect": [80 + i * 130, 120, 26, 280], "fill": "#f4f0e8", "stroke": "#4a4038", "width": 3} for i in range(5)]
                    + [{"ellipse": [93 + i * 130, 200 + (i % 2) * 60, 9, 5], "fill": "#2a2420"} for i in range(5)]
                    + [{"circle": [93 + i * 130, 110, 40], "fill": "#e8c040"} for i in range(5)]
                    + [{"line": [540, 470, 660, 470], "stroke": "#3a8a4a", "width": 6}, {"circle": [530, 466, 14], "fill": "none", "stroke": "#3a8a4a", "width": 5}]}
K.save()
_save('skills.json', sk)  # skills.json is not part of the Kit
print('r16woods ok')
