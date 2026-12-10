/* Region D (prefix d_): the garden, soil, compost, orchard, and the seasons arc.
   EMPTY, loaded and registered. Build it the way regions/a_opening.js is built (read PLUGIN.md first).

   Places to add: d_garden (garden), d_beds (garden_beds), d_shed (garden_shed), d_bays (garden_bays), d_crocks (garden_crocks),
   d_orchard (garden_orchard, arc_orchard), d_end (end), and the arc places (arc_* arts).

   Puzzles (BLEND.md 3D): the night digger and the cutworm (lean into the soil; the held moment: pinch, or wait),
   compost (ratio, size, air; finished compost hides 'c_cellarkey'), kraut (weigh it under its brine), potatoes,
   the cone's seeds from A, the hail cloth, the orchard and the bees (the swarm settles only if you stay).

   D owns the seasons arc: chapters, dawns, nightfall pages, day heads (never a month or a date), chapter advance
   (3 of 4 regions' season work and 3 days, or 7 days), season overlays, and the ending at d_end (endmarks).
   Small worlds: soil (so*), compost (co*), brine (br*), garden_mseed, garden_mbloom, garden_mvinegar, the arc worlds.
   Visitors: the bee, the landFigure (needs two earlier meetings), a skunk at night.
   The yard already links here: 'a_yard.garden' goes to 'd_garden'. */
BL.region({
  id:'d',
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
