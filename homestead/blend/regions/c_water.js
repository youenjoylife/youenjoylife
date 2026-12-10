/* Region C (prefix c_): water, ditch, creek, house and cellar.
   EMPTY, loaded and registered. Build it the way regions/a_opening.js is built (read PLUGIN.md first).

   Places to add: c_pond (water), c_ditch (ditch), c_creek (creek), c_spring (waters_spring, temp 'cold'), c_low (waters_low),
   c_pool (waters_pool, waters_bend), c_night (waters_night), c_storm (waters_storm, waters_rain), c_house (house),
   c_front (inside), c_cellar (cellar), c_door (sec_door).

   Puzzles (BLEND.md 3C): the headgate (watch where the water goes; skilled 'c_ditch'), water carrying (A's bucket 'a_bucket'
   plus the pond or the spring; C owns that rule), the cairn stone in the creek (piece 2), the lamp and the light on the hill
   (sets `lamp`), the letter, the cellar and the door at the back (key 'c_cellarkey' comes from D's compost), rain and the hail.

   Small worlds: the water cycle (waters_mdrop, waters_mcloud, waters_msnow), the land as one body (waters_mbody),
   a jar of settling earth (deep_jr*), inside the ink (sec_ink*). Visitors: the heron, the toad, the trout, the moth.
   The yard already links here: 'a_yard.window' goes to 'c_house' and 'a_yard.pond' goes to 'c_pond'. */
BL.region({
  id:'c',
  places:{},
  things:{},
  items:{},
  combos:[],
  worlds:{},
  pages:{},
  links:[],
  hooks:{},
  mini:{},
  season:{spring:[],summer:[],fall:[],winter:[]}
});
