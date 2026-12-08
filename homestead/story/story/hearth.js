/* Homestead story file: hearth (the house, stove, kitchen, fire, fermentation).
 Node ids start with hearth_. Art, hotspot, bed and one-shot keys also start with hearth_ unless you are
 adding to an existing scene. Everything lives inside this block so nothing leaks into other files.
 See story/PLUGIN.md for the API. */
(()=>{
const {way,both,back}=HS,A=HS.art;
HS.register({id:'hearth',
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
