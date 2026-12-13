// Casting: hold to charge a power meter that sweeps up and back down,
// release to throw. Power plus rod tier set distance, and distance sets
// the depth the bait fishes at — the first real decision of every cast.
export function createCast() {
  return { phase:'idle', power:0, dir:1, bobberX:0, bobberY:0, vx:0, vy:0, depth01:0, splash:0 };
}

export function startCharge(cast) {
  cast.phase = 'charging'; cast.power = 0; cast.dir = 1;
}

export function updateCharge(cast, dt) {
  cast.power += cast.dir * dt * 0.85;
  if (cast.power >= 1) { cast.power = 1; cast.dir = -1; }
  if (cast.power <= 0) { cast.power = 0; cast.dir = 1; }
}

// rodTier widens the reachable water; a weak cast lands close and shallow,
// a full-power cast with a good rod reaches the deep, valuable water.
export function releaseCast(cast, rodTier, originX, originY, waterY) {
  const reach = 300 + rodTier * 90;                 // px of extra water per rod
  const distance = 140 + cast.power * (430 + reach * 0.35);
  cast.phase = 'flying';
  cast.bobberX = originX; cast.bobberY = originY;
  const flight = 0.85;
  cast.vx = distance / flight;
  cast.vy = -((originY - waterY) + 0.5 * 900 * flight * flight) / flight - 260 * cast.power;
  cast.depth01 = Math.min(1, 0.12 + cast.power * 0.62 + rodTier * 0.09);
  cast.targetX = originX + distance;
}

export function updateFlight(cast, dt, waterY) {
  cast.vy += 900 * dt;
  cast.bobberX += cast.vx * dt;
  cast.bobberY += cast.vy * dt;
  if (cast.bobberY >= waterY && cast.vy > 0) {
    cast.bobberY = waterY;
    cast.phase = 'waiting';
    cast.splash = 1;
    return true; // landed
  }
  return false;
}

// How long until something notices the bait: feeding fish, a better lure,
// and fishing at their depth all shorten the wait.
export function biteDelaySeconds(species, timeId, depth01, lureTier, rng = Math.random) {
  const feeding = species.times.includes(timeId) ? 0.65 : 1.7;
  const depthFit = 1 + Math.abs(species.depth - depth01) * 1.6;
  const lure = 1 - lureTier * 0.16;
  return Math.max(0.7, (1.6 + rng() * 3.4) * feeding * depthFit * lure);
}
