/* Homestead story file: animals (the barn, goats, bees, birds, the stag).
 Node ids start with animals_. Art, hotspot, bed and one-shot keys also start with animals_ unless you are
 adding to an existing scene. Everything lives inside this block so nothing leaks into other files.
 See story/PLUGIN.md for the API. */
(()=>{
const {way,both,back}=HS,A=HS.art;
HS.register({id:'animals',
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
