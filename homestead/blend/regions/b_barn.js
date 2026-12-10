/* Region B (prefix b_): the barn, the animals, the range and the stag, the butchery, the woods.
   EMPTY, loaded and registered. Build it the way regions/a_opening.js is built (read PLUGIN.md first).

   Places to add (art from the story, already registered): b_barn (barn), b_pen (animals_pen), b_loft (animals_loft),
   b_coop (animals_coop, animals_coopyard), b_pasture (animals_pasture), b_range (range), b_north (arc_north),
   b_butch (butch), b_hide (animals_hide), b_ridge (animals_ridge, animals_trail), b_woods (waters_woods, waters_forage).

   Puzzles (BLEND.md 3B): milking Juniper (order, press-hold-release, calm, then ask), clabber (warm or cold set-down),
   hens and the fox at the coop door, the butchery (sets `butch`), the range (the drill's rhythm again: draw, release),
   the sealed cone in the woods (handed to A by carrying it).
   The stag is a roamer (b_range, b_north, c_pond). Before `butch` its petals are only look, listen, stay; the bow
   goes through it like fog. Only after `butch` may the bow draw (page mode, stagdraw, pen 'shake'). From chapter 4
   the bow is laid down. Old stag lines verbatim if reused.

   Small worlds: inside the milk (mmilk), inside an egg (animals_vegg), under the woods (waters_mroot), the animal views,
   inside the stag's breath (sec_sb*). Visitors: the owl, the fox, the hare, a deer.
   The yard already links here: thing 'a_yard.barn' goes to 'b_barn' and shows the moment b_barn exists. */
BL.region({
  id:'b',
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
