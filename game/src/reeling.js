// The reel fight. Hold to wind in: progress rises, but so does line
// tension. The fish alternates between cruising and running — its body
// flashes and the water churns before a run, and reeling through a run
// spikes tension toward the snap line. Reading the fish beats mashing.
export function createFight(species, kg, lineTier) {
  return {
    species, kg,
    progress: 0.18,                 // 0 = escaped, 1 = landed
    tension: 0.35,                  // 0..1, snap at 1 sustained
    snapRisk: 0,
    state: 'cruise',                // 'cruise' | 'warn' | 'run' | 'tired'
    stateT: 1.2 + Math.random() * 1.4,
    strength: species.strength * (0.7 + Math.min(1.4, kg / 3)),
    lineTier,
    fishX: 0, fishY: 0,
  };
}

export function updateFight(fight, dt, holding) {
  fight.stateT -= dt;
  if (fight.stateT <= 0) {
    // Heavier, stronger fish telegraph for less time — the warning shrinks
    // as strength grows, so a grouper demands faster hands than a sardine.
    if (fight.state === 'cruise') { fight.state = 'warn'; fight.stateT = Math.max(0.34, 0.68 - fight.strength * 0.22); }
    else if (fight.state === 'warn') { fight.state = 'run'; fight.stateT = 0.9 + Math.random() * 0.9; }
    else if (fight.state === 'run') { fight.state = fight.progress > 0.62 ? 'tired' : 'cruise'; fight.stateT = 1.1 + Math.random() * 1.5; }
    else { fight.state = 'cruise'; fight.stateT = 0.9 + Math.random(); }
  }

  const runPull = fight.state === 'run' ? 0.34 * fight.strength : 0;
  const reelPull = holding ? 0.30 : -0.34;
  fight.tension = clamp(fight.tension + (reelPull + runPull) * dt, 0, 1);

  // Progress only really moves while the line is in the safe band:
  // too slack and the fish shakes free, too tight and you must ease off.
  const inSafe = fight.tension > 0.30 && fight.tension < 0.82;
  // The sweet spot inside the safe band: riding tension at 0.50-0.70 winds
  // the fish in half again as fast, rewarding a steady hand over timid taps.
  const inSweetSpot = fight.tension > 0.50 && fight.tension < 0.70;
  if (holding && fight.state !== 'run') {
    fight.progress += dt * (inSweetSpot ? 0.24 : inSafe ? 0.16 : 0.07) * (fight.state === 'tired' ? 1.7 : 1);
  } else if (holding && fight.state === 'run') {
    fight.progress += dt * 0.015;   // barely gains, mostly risks the line
  } else {
    fight.progress -= dt * (fight.state === 'run' ? 0.075 * fight.strength : 0.028);
  }
  if (fight.tension < 0.16) fight.progress -= dt * 0.06; // slack line, hook slips

  // The snap line is forgiving for a blink, fatal if you lean on it.
  // A better line tier buys a wider margin.
  const snapAt = 0.93 + fight.lineTier * 0.015;
  if (fight.tension > snapAt) fight.snapRisk += dt; else fight.snapRisk = Math.max(0, fight.snapRisk - dt * 2);

  if (fight.snapRisk > 0.45) return 'snapped';
  if (fight.progress >= 1) return 'landed';
  if (fight.progress <= 0) return 'escaped';
  return 'fighting';
}

export const SAFE_BAND = [0.30, 0.82];
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
