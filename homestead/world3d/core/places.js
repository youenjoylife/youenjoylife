/* places: where I can be. The open land is one place; a room is another. Only the place I am in is drawn: a room
   switches the whole outdoors off, and the land switches the room off. */
import { G } from './state.js';

export const PLACES = {};
/* def: outdoor (bool), groups ([Object3D] shown only here), floor(x,z), bounds {x0,x1,z0,z1} or {cx,cz,r}, colliders [[x,z,r]],
   walls [fn(P)] (push the walker back), route(x0,z0,x1,z1) -> [[x,z]..] or null, light(t) -> fire level (and sets where it is),
   mood(S) -> a mood name, dirt(x,z) -> bool, step: 'grass' | 'wood' | 'dirt' | 'stone', surf(x,z) -> a step kind for one spot, ear [dx,dz] (a room's ears stand where its house is), enter(S), leave(S), update(dt,t) */
export function place(id, def) { PLACES[id] = Object.assign({ id, outdoor: false, groups: [], colliders: [], walls: [], floor: () => 0, step: 'dirt' }, PLACES[id] || {}, def); return PLACES[id]; }
export const here = () => PLACES[G.place] || PLACES.out;
export const floorAt = (x, z) => here().floor(x, z);
