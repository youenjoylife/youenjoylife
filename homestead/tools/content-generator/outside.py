"""Put the phone down: try it for real.

The game exists to get you outside. After about 25 minutes of play, or when you choose
"Stop for now", a quiet card offers the newest skill you learned as one small, safe, real thing to try (config `outside`). "I'll go try it" saves
and shows a calm screen until you're back; "Not now" is always there. Listen and Stay
arriving (Act 3) invite the real practice: five minutes outside, no phone. After about
25 minutes of play, the game suggests a break outside (`outsideBreak`).
Each try is small and doable anywhere; anything with fire says where and how to be safe.
Safe to re-run.
"""
import json, os
C = os.path.join(os.path.dirname(__file__), '..', '..', 'content')
def load(p): return json.load(open(os.path.join(C, p)))
def save(p, d):
    with open(os.path.join(C, p), 'w') as f: json.dump(d, f, indent=2, ensure_ascii=False); f.write('\n')
cfg = load('config.json')
cfg['outside'] = [
  {"id": "o_tinder", "skill": "fire_plough", "title": "Find a tinder bundle",
   "text": "Go outside and gather the makings of a tinder nest: bone-dry grass, the papery inner bark of a dead branch, seed fluff from cattails, thistle or milkweed. Feel how dry is dry. You don't need to light anything; if you ever do, only where fires are allowed, with water at hand."},
  {"id": "o_land", "skill": "read_land", "title": "Read a piece of land",
   "text": "Step outside, anywhere: a yard, a park, a strip of grass by the road. Where does water run when it rains? Where does the sun land in the afternoon? Where does the wind come from? Notice one thing you've walked past a hundred times."},
  {"id": "o_compost", "skill": "compost_ratio", "title": "Browns and greens",
   "text": "Next time you cook, save the scraps (greens) in a bowl, and gather a few handfuls of dry leaves or torn plain cardboard (browns). Two or three parts brown to one part green. If you have a corner outside, start a little pile. If you don't, just notice how much of your trash was once alive."},
  {"id": "o_sourdough", "skill": "sourdough", "title": "Wake a starter",
   "text": "Stir a spoonful of flour and a spoonful of water together in a clean jar, cover it loosely, and leave it on the counter. Feed it the same again each day. Within a few days it may start to bubble: wild yeast from the air and the flour. Watch it the way you'd watch a seedling."},
  {"id": "o_milk", "skill": "milking", "title": "Meet an animal",
   "text": "Find someone near you who keeps goats, chickens or a cow: a farm stand, a neighbor, a 4-H fair, a farmers market. Ask them one question about their day. Most people who tend animals love being asked."},
  {"id": "o_seedling", "skill": "seed_sequence", "title": "Harden something off",
   "text": "If you have a houseplant or a seedling, set it outside in a sheltered spot for an hour today, and bring it back in tonight. A little longer tomorrow. That's hardening off: letting something tender learn the weather slowly."},
  {"id": "o_tracks", "flag": "tracksRead", "title": "Sit with the tracks",
   "text": "Find a muddy edge, a sandy path or a patch of snow, and look for tracks: birds, dogs, deer, the neighbor's cat. Crouch and wait a while. Something usually comes, if you're quiet long enough."},
  {"id": "o_wood", "skill": "firewood", "title": "Feel dry wood",
   "text": "Pick up two sticks outside, one fallen long ago and one recently. Knock them together and listen: dry wood rings, wet wood thuds. Snap them: dry wood breaks clean. That sound is half of fire-making."},
  {"id": "o_listen", "act": 3, "title": "Five minutes, no phone",
   "text": "Go outside. Set this down somewhere you can't see it. Stand or sit for five minutes and find three sounds you didn't notice at first. That's all Listen and Stay are. The homestead taught you; the world outside is where it's real."},
]
cfg['outsideBreak'] = {"minutes": 25, "title": "The real one is outside",
  "text": "You've been on the homestead a while. The real ground, the real weather and the real light are just outside. Go stand in them for a minute. The homestead will be right here."}
cfg['outsideStop'] = {"title": "The homestead will keep",
  "text": "Your place is saved. Everything you started will be right here: the pile still working, the goats still chewing. Go and have your day."}
save('config.json', cfg)
print('outside:', len(cfg['outside']), 'tries')
