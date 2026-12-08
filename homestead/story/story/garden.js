/* Homestead story file: garden (the garden, soil, seeds, compost, fruit, cellar).
 Node ids start with garden_. Art, hotspot, bed and one-shot keys also start with garden_ unless you are
 adding to an existing scene. Everything lives inside this block so nothing leaks into other files.
 See story/PLUGIN.md for the API. */
(()=>{
const {way,both,back}=HS,A=HS.art;
HS.register({id:'garden',
  nodes:{},
  art:{},
  live:{},
  hotspots:{},
  beds:{},
  oneshots:{},
  quiet:[],
  hooks:{}
});
})();
