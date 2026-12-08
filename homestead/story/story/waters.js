/* Homestead story file: waters (the pond, creek, ditch, well, rain).
 Node ids start with waters_. Art, hotspot, bed and one-shot keys also start with waters_ unless you are
 adding to an existing scene. Everything lives inside this block so nothing leaks into other files.
 See story/PLUGIN.md for the API. */
(()=>{
const {way,both,back}=HS,A=HS.art;
HS.register({id:'waters',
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
