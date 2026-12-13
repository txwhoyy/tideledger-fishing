// Places and hours. The spot changes the scenery and the species pool;
// the time of day changes the light and which fish are feeding.
export const SPOTS = [
  { id:'pier',    name:'Old Pier',     key:'1', blurb:'Sardines and mackerel under the planks; trevally at first and last light.',
    waterTop:'#2e7fa8', waterDeep:'#14425e', structure:'pier' },
  { id:'estuary', name:'Reed Estuary', key:'2', blurb:'Mullet by day, heavy catfish after dark, and a rumoured Moon Koi.',
    waterTop:'#3d8f7a', waterDeep:'#173f36', structure:'reeds' },
  { id:'reef',    name:'Coral Reef',   key:'3', blurb:'Deep casts over coral: snapper, grouper, and eels that glow at night.',
    waterTop:'#2a9db8', waterDeep:'#0d3a5c', structure:'rocks' },
];

export const TIMES = [
  { id:'dawn',  name:'Dawn',  icon:'sunrise', sky:['#2c3e6b','#e88a5a','#f7c873'], sun:[0.78,0.34], sunColor:'#ffb36b', ambient:0.85 },
  { id:'noon',  name:'Noon',  icon:'sun',     sky:['#3a90d8','#8fd0f2','#dff4fd'], sun:[0.72,0.14], sunColor:'#fff3b0', ambient:1.0 },
  { id:'dusk',  name:'Dusk',  icon:'sunset',  sky:['#3b2d5e','#c9506b','#f2994a'], sun:[0.80,0.38], sunColor:'#ff8c5a', ambient:0.8 },
  { id:'night', name:'Night', icon:'moon',    sky:['#0a1230','#16264f','#274069'], sun:[0.78,0.16], sunColor:'#f2ead0', ambient:0.55 },
];

export const WATER_Y = 430;      // surface line in the 1280x800 scene
export const ANGLER_X = 300;     // where the fisher stands
export const ANGLER_Y = 430;     // feet on the structure at the waterline

export function spotById(id) { return SPOTS.find(s => s.id === id) || SPOTS[0]; }
export function timeById(id) { return TIMES.find(t => t.id === id) || TIMES[0]; }
export function nextTime(id) {
  const i = TIMES.findIndex(t => t.id === id);
  return TIMES[(i + 1) % TIMES.length];
}
