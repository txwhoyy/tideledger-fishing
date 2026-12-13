// The nine species of Tideledger. Each one lives in certain spots, feeds at
// certain times of day, and holds at a preferred depth, so where and when
// you cast (and how far) decides what can bite. Price is coins per kilogram.
export const SPECIES = [
  { id:'sardine', name:'Silver Sardine', spots:['pier','estuary'], times:['dawn','noon','dusk'], depth:0.18,
    kg:[0.08,0.35], pricePerKg:18, strength:0.25, body:'#c7d6e2', belly:'#f2f7fa', fin:'#7fa3bd', shape:'slim' },
  { id:'mackerel', name:'Blue Mackerel', spots:['pier','reef'], times:['dawn','noon'], depth:0.35,
    kg:[0.3,1.1], pricePerKg:34, strength:0.45, body:'#2e7fb8', belly:'#dceef7', fin:'#14507c', shape:'slim', stripes:true },
  { id:'mullet', name:'Estuary Mullet', spots:['estuary'], times:['noon','dusk'], depth:0.28,
    kg:[0.4,1.6], pricePerKg:30, strength:0.5, body:'#8a9a7b', belly:'#eef0dd', fin:'#5c6d4e', shape:'round' },
  { id:'snapper', name:'Crimson Snapper', spots:['reef','pier'], times:['dusk','night'], depth:0.62,
    kg:[0.8,3.2], pricePerKg:72, strength:0.72, body:'#c93b4a', belly:'#f6c9b8', fin:'#8e2233', shape:'deep' },
  { id:'catfish', name:'Mud Catfish', spots:['estuary'], times:['night','dusk'], depth:0.85,
    kg:[1.2,5.5], pricePerKg:46, strength:0.8, body:'#5d5348', belly:'#b8a88f', fin:'#3d362e', shape:'long', whiskers:true },
  { id:'grouper', name:'Reef Grouper', spots:['reef'], times:['noon','dusk','night'], depth:0.8,
    kg:[1.5,7.0], pricePerKg:88, strength:0.95, body:'#7a5c3e', belly:'#d9bd93', fin:'#4e3a24', shape:'deep', spotsMark:true },
  { id:'eel', name:'Lantern Eel', spots:['reef','estuary'], times:['night'], depth:0.7,
    kg:[0.5,2.4], pricePerKg:120, strength:0.65, body:'#2f6f6a', belly:'#bfe8d8', fin:'#1d4a47', shape:'eel', glow:true },
  { id:'trevally', name:'Golden Trevally', spots:['pier','reef'], times:['dawn','dusk'], depth:0.45,
    kg:[1.0,4.5], pricePerKg:95, strength:0.88, body:'#d9a441', belly:'#f7e3ae', fin:'#a8741f', shape:'deep' },
  { id:'koi', name:'Moon Koi', spots:['estuary','pier'], times:['night','dawn'], depth:0.5,
    kg:[0.6,2.0], pricePerKg:210, strength:0.55, body:'#f3ede2', belly:'#ffffff', fin:'#e07840', shape:'round', patches:true },
];

// Weighted pick: spot and time gate the pool, depth closeness and lure tier
// tilt it toward the valuable fish. Returns null when nothing feeds here now.
export function pickSpecies(spotId, timeId, depth01, lureTier, rng = Math.random) {
  const pool = SPECIES.filter(s => s.spots.includes(spotId));
  let total = 0;
  const weights = pool.map(s => {
    const feeding = s.times.includes(timeId) ? 1 : 0.12;
    const depthFit = Math.max(0.08, 1 - Math.abs(s.depth - depth01) * 1.7);
    const lureBonus = 1 + lureTier * 0.35 * (s.pricePerKg / 100);
    const w = feeding * depthFit * lureBonus;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function rollWeightKg(species, rng = Math.random) {
  const [lo, hi] = species.kg;
  // Skew small: a true lunker should feel earned, not routine.
  const t = Math.pow(rng(), 1.6);
  return +(lo + (hi - lo) * t).toFixed(2);
}

export function priceOf(species, kg) {
  return Math.max(1, Math.round(species.pricePerKg * kg));
}
