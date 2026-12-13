// Tideledger — a one-button fishing day. Pick a spot (1/2/3), pick an hour
// (T), hold to charge the cast, release to throw, strike when the bobber
// dips, then work the reel: hold to wind, ease off when the fish runs.
// Every catch is written in the ledger; coins buy better tackle (B).
import { SPOTS, TIMES, WATER_Y, ANGLER_X, spotById, timeById, nextTime } from './world.js';
import { pickSpecies, rollWeightKg, priceOf } from './fish-species.js';
import { createInput } from './input.js';
import { createCast, startCharge, updateCharge, releaseCast, updateFlight, biteDelaySeconds } from './casting.js';
import { createFight, updateFight, SAFE_BAND, clamp } from './reeling.js';
import { drawSky, drawWater, drawStructure, drawSplash } from './render-water.js';
import { drawFish, drawAngler, drawLine, drawBobber } from './render-fish.js';
import { createLedger, recordCatch, dayTotals, buyGear, drawLedger, drawShop, panel, roundRect } from './log-and-shop.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const input = createInput(canvas);

const game = {
  spot: SPOTS[0], time: TIMES[0],
  cast: createCast(), fight: null, hooked: null,
  ledger: createLedger(),
  phase: 'idle',            // idle|charging|flying|waiting|bite|fight|caught|message
  biteTimer: 0, biteWindow: 0, message: '', messageT: 0,
  caught: null, caughtT: 0, shopOpen: false, shopRows: [],
  splashX: 0, splash: 0, t: 0, casts: 0,
  shadows: Array.from({ length: 7 }, (_, i) => ({
    x: 480 + i * 110, y: WATER_Y + 70 + (i % 4) * 62, size: 26 + (i % 3) * 12, dir: i % 2 ? -1 : 1, speed: 14 + i * 3,
  })),
  particles: [],
};

function say(text, seconds = 2.6) { game.message = text; game.messageT = seconds; }

function beginCastCharge() {
  startCharge(game.cast);
  game.phase = 'charging';
}

function throwCast(rod) {
  releaseCast(game.cast, game.ledger.gear.rod, rod.tipX, rod.tipY, WATER_Y);
  game.phase = 'flying';
  game.casts++;
}

function scheduleBite() {
  const species = pickSpecies(game.spot.id, game.time.id, game.cast.depth01, game.ledger.gear.lure);
  game.hooked = species;
  game.biteTimer = biteDelaySeconds(species, game.time.id, game.cast.depth01, game.ledger.gear.lure);
}

function strike() {
  const species = game.hooked;
  const kg = rollWeightKg(species);
  game.fight = createFight(species, kg, game.ledger.gear.line);
  game.fight.fishX = game.cast.bobberX;
  game.fight.fishY = WATER_Y + 90 + game.cast.depth01 * 160;
  game.phase = 'fight';
  burst(game.cast.bobberX, WATER_Y, 16, '#ffffff');
}

function landFish() {
  const { species, kg } = game.fight;
  const value = priceOf(species, kg);
  recordCatch(game.ledger, species, kg, value, game.spot.name, game.time.name);
  game.caught = { species, kg, value };
  game.caughtT = 3.4;
  game.phase = 'caught';
  game.fight = null;
  burst(ANGLER_X + 150, WATER_Y - 150, 26, '#ffd98a');
}

function loseFish(reason) {
  say(reason === 'snapped'
    ? 'SNAP! The line gave way — ease off when the fish runs.'
    : 'It shook the hook free. Keep the line in the green band.', 3.2);
  game.fight = null;
  game.phase = 'idle';
  game.cast.phase = 'idle';
}

function burst(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    game.particles.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 260 - 40,
      life: 0.9, color, r: 2.5 + Math.random() * 3.5 });
  }
}

function update(dt) {
  game.t += dt;
  game.messageT = Math.max(0, game.messageT - dt);
  game.splash = Math.max(0, game.splash - dt * 1.4);
  for (const s of game.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x > W - 40) s.dir = -1;
    if (s.x < 430) s.dir = 1;
    s.y += Math.sin(game.t * 1.6 + s.x * 0.02) * 9 * dt;
  }
  game.particles = game.particles.filter(p => (p.life -= dt) > 0);
  for (const p of game.particles) { p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }

  // Spot and hour are free choices between casts — reading them is the game.
  if (game.phase === 'idle' || game.phase === 'caught') {
    SPOTS.forEach((s, i) => { if (input.wasPressed('Digit' + (i + 1))) { game.spot = s; say(`${s.name} — ${s.blurb}`); } });
    if (input.wasPressed('KeyT')) {
      game.time = nextTime(game.time.id);
      say(`${game.time.name}. ${feedingHint()}`);
    }
  }
  if (input.wasPressed('KeyB')) game.shopOpen = !game.shopOpen;
  if (game.shopOpen) {
    ['rod', 'lure', 'line'].forEach((id, i) => {
      if (input.wasPressed('Digit' + (i + 4))) say(buyGear(game.ledger, id), 3);
    });
    const click = input.takeClick();
    if (click) for (const row of game.shopRows) {
      if (click.x >= row.x && click.x <= row.x + row.w && click.y >= row.y && click.y <= row.y + row.h) {
        say(buyGear(game.ledger, row.gearId), 3);
      }
    }
  } else input.takeClick();

  const rod = { tipX: ANGLER_X + 240, tipY: WATER_Y - 235 };
  switch (game.phase) {
    case 'idle':
      if (!game.shopOpen && input.actionHeld()) beginCastCharge();
      break;
    case 'charging':
      updateCharge(game.cast, dt);
      if (!input.actionHeld()) throwCast(rod);
      break;
    case 'flying':
      if (updateFlight(game.cast, dt, WATER_Y)) {
        game.phase = 'waiting';
        game.splash = 1; game.splashX = game.cast.bobberX;
        scheduleBite();
      }
      break;
    case 'waiting': {
      game.biteTimer -= dt;
      // A teasing nibble dips the bobber before the real bite.
      if (game.biteTimer <= 0) { game.phase = 'bite'; game.biteWindow = 0.85; }
      break;
    }
    case 'bite':
      game.biteWindow -= dt;
      if (input.actionPressed()) strike();
      else if (game.biteWindow <= 0) {
        say('Too slow — it stole the bait. Strike on the dip!', 2.8);
        game.phase = 'idle'; game.cast.phase = 'idle';
      }
      break;
    case 'fight': {
      const result = updateFight(game.fight, dt, input.actionHeld());
      const f = game.fight;
      // The fish is dragged toward the pier as progress rises, and surges
      // away on a run — its position tells the same story as the meter.
      const homeX = ANGLER_X + 190, farX = game.cast.bobberX + 60;
      f.fishX += ((homeX + (farX - homeX) * (1 - f.progress)) - f.fishX) * Math.min(1, dt * 2.4);
      f.fishY = WATER_Y + 60 + (1 - f.progress) * 150 + Math.sin(game.t * 5) * 10;
      if (f.state === 'run' && Math.random() < dt * 22) burst(f.fishX, WATER_Y + 4, 3, '#dff4fd');
      if (result === 'landed') landFish();
      else if (result !== 'fighting') loseFish(result);
      break;
    }
    case 'caught':
      game.caughtT -= dt;
      if (game.caughtT <= 0 || input.actionPressed()) { game.phase = 'idle'; game.cast.phase = 'idle'; }
      break;
  }
}

function feedingHint() {
  const hints = {
    dawn: 'Trevally and mackerel hunt the first light.',
    noon: 'Mullet and grouper feed in the bright water.',
    dusk: 'Snapper rise as the light fails.',
    night: 'Catfish, lantern eels — and the Moon Koi.',
  };
  return hints[game.time.id];
}

function drawHud() {
  // Top bar: title, spot, hour, coins.
  ctx.fillStyle = 'rgba(10,28,42,0.88)';
  roundRect(ctx, 18, 16, 812, 64, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.75)'; ctx.lineWidth = 2.5;
  roundRect(ctx, 18, 16, 812, 64, 16); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a'; ctx.font = '900 34px Georgia, serif';
  ctx.fillText('TIDELEDGER', 40, 60);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 25px system-ui, sans-serif';
  ctx.fillText(`${game.spot.name}`, 330, 60);
  ctx.fillStyle = '#bcd6e8';
  ctx.fillText(`${game.time.name}`, 545, 60);
  ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'right';
  ctx.fillText(`${game.ledger.coins} coins`, 806, 60);
  ctx.textAlign = 'left';

  drawLedger(ctx, game.ledger, 852, 16, 410);

  // Spot + hour picker chips.
  SPOTS.forEach((s, i) => chip(18 + i * 178, 94, 166, `${i + 1} ${s.name}`, game.spot.id === s.id));
  chip(552, 94, 210, `T  Hour: ${game.time.name}`, false);
  chip(18, 142, 210, 'B  Tackle shop', game.shopOpen);
}

function chip(x, y, w, label, active) {
  ctx.fillStyle = active ? 'rgba(23,126,122,0.95)' : 'rgba(10,28,42,0.78)';
  roundRect(ctx, x, y, w, 40, 20); ctx.fill();
  ctx.strokeStyle = active ? '#ffd98a' : 'rgba(188,214,232,0.6)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 40, 20); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '700 20px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 27);
  ctx.textAlign = 'left';
}

function drawMeters() {
  if (game.phase === 'charging') {
    meter(330, 716, 620, game.cast.power, '#f2994a', 'CAST POWER — release to throw (farther = deeper)');
    // Depth preview ticks: shallow / mid / deep water.
    ctx.fillStyle = '#ffffff'; ctx.font = '700 18px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('shallow', 430, 776); ctx.fillText('mid-water', 640, 776); ctx.fillText('deep', 850, 776);
    ctx.textAlign = 'left';
  }
  if (game.phase === 'fight' && game.fight) {
    const f = game.fight;
    // Tension bar with the safe band painted in.
    const x = 330, y = 690, w = 620, h = 34;
    panel(ctx, x - 18, y - 52, w + 36, 128, '');
    ctx.fillStyle = '#ffffff'; ctx.font = '800 23px system-ui, sans-serif';
    ctx.fillText('LINE TENSION — keep it in the green', x, y - 16);
    ctx.fillStyle = '#31465c'; roundRect(ctx, x, y, w, h, 10); ctx.fill();
    ctx.fillStyle = '#2e9e6b';
    ctx.fillRect(x + w * SAFE_BAND[0], y, w * (SAFE_BAND[1] - SAFE_BAND[0]), h);
    ctx.fillStyle = '#c93b4a';
    ctx.fillRect(x + w * 0.93, y, w * 0.07, h);
    const tx = x + w * clamp(f.tension, 0, 1);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(tx, y - 8); ctx.lineTo(tx - 10, y - 24); ctx.lineTo(tx + 10, y - 24); ctx.closePath(); ctx.fill();
    ctx.fillRect(tx - 3, y - 4, 6, h + 8);
    meter(x, y + 48, w, f.progress, '#ffd98a', '');
    ctx.fillStyle = '#ffffff'; ctx.font = '700 19px system-ui, sans-serif';
    ctx.fillText('reel progress', x + 8, y + 48 + 24);
  }
}

function meter(x, y, w, frac, color, label) {
  if (label) {
    ctx.fillStyle = 'rgba(10,28,42,0.85)'; roundRect(ctx, x - 14, y - 42, w + 28, 96, 14); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '800 23px system-ui, sans-serif';
    ctx.fillText(label, x, y - 12);
  }
  ctx.fillStyle = '#31465c'; roundRect(ctx, x, y, w, 30, 10); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#2e9e6b'); g.addColorStop(0.65, color); g.addColorStop(1, '#c93b4a');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, Math.max(12, w * clamp(frac, 0, 1)), 30, 10); ctx.fill();
}

function drawPrompt() {
  let text = '';
  if (game.shopOpen) text = 'Spend coins on tackle — better gear, deeper water, rarer fish.';
  else if (game.phase === 'idle') text = 'Hold SPACE (or mouse) to charge your cast · 1/2/3 spot · T hour';
  else if (game.phase === 'waiting') text = 'Watch the bobber… strike the moment it dips.';
  else if (game.phase === 'bite') text = 'BITE! Press SPACE NOW!';
  else if (game.phase === 'fight') {
    const s = game.fight.state;
    text = s === 'run' ? 'IT RUNS! Ease off — let the line breathe!'
      : s === 'warn' ? 'It is about to run… get ready to ease off.'
      : s === 'tired' ? 'It is tired — wind it in!'
      : 'Hold SPACE to reel. Keep tension in the green.';
  } else if (game.phase === 'caught') text = 'Written in the ledger. Press SPACE to cast again.';
  if (game.messageT > 0) text = game.message;
  ctx.font = '800 27px system-ui, sans-serif';
  const w = Math.min(1180, ctx.measureText(text).width + 56);
  const x = (W - w) / 2, y = game.phase === 'fight' || game.phase === 'charging' ? 596 : 716;
  ctx.fillStyle = game.phase === 'bite' ? 'rgba(180,40,40,0.94)' : 'rgba(10,28,42,0.9)';
  roundRect(ctx, x, y, w, 52, 26); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.5; roundRect(ctx, x, y, w, 52, 26); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, y + 35);
  ctx.textAlign = 'left';
}

function draw() {
  drawSky(ctx, W, game.time, game.t);
  drawWater(ctx, W, H, game.spot, game.time, game.t, game.shadows);
  drawStructure(ctx, game.spot, game.t);

  const tension = game.fight ? game.fight.tension : game.phase === 'charging' ? game.cast.power * 0.4 : 0.12;
  const rod = drawAngler(ctx, ANGLER_X, WATER_Y - 14, tension, game.ledger.gear.rod, game.t);
  const cast = game.cast;

  if (game.phase === 'flying' || game.phase === 'waiting' || game.phase === 'bite') {
    const bob = Math.sin(game.t * 2.6) * 4;
    const dip = game.phase === 'bite' ? 16 : (game.biteTimer < 0.9 && game.phase === 'waiting' ? Math.sin(game.t * 18) * 5 : 0);
    drawLine(ctx, rod.tipX, rod.tipY, cast.bobberX, cast.bobberY + bob + dip, 0.15);
    if (game.phase !== 'flying') {
      // The bait hangs at cast depth; a shadow gathers under it before the bite.
      ctx.strokeStyle = 'rgba(240,248,255,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cast.bobberX, cast.bobberY + 8);
      ctx.lineTo(cast.bobberX, WATER_Y + 40 + cast.depth01 * 190); ctx.stroke();
      if (game.phase === 'waiting' && game.biteTimer < 1.6) {
        drawFish(ctx, cast.bobberX - 46, WATER_Y + 52 + cast.depth01 * 170,
          34, game.hooked, 1, game.t * 6);
      }
    }
    drawBobber(ctx, cast.bobberX, cast.bobberY + bob, dip);
    if (game.phase === 'bite') {
      ctx.fillStyle = '#ffdf4d'; ctx.font = '900 64px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', cast.bobberX, cast.bobberY - 44 + Math.sin(game.t * 14) * 5);
      ctx.textAlign = 'left';
    }
  }

  if (game.phase === 'fight' && game.fight) {
    const f = game.fight;
    drawLine(ctx, rod.tipX, rod.tipY, f.fishX + 30, f.fishY - 8, f.tension);
    const flash = f.state === 'warn' && Math.sin(game.t * 22) > 0;
    drawFish(ctx, f.fishX, f.fishY, 44 + Math.min(52, f.kg * 13), f.species, -1, game.t * (f.state === 'run' ? 16 : 7));
    if (flash) {
      ctx.strokeStyle = '#ffdf4d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(f.fishX, f.fishY, 92, 46, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (f.progress > 0.8) drawSplash(ctx, f.fishX, WATER_Y, 0.55 + Math.sin(game.t * 10) * 0.2, game.t);
  }

  if (game.phase === 'caught' && game.caught) {
    const { species, kg, value } = game.caught;
    const fx = ANGLER_X + 330, fy = WATER_Y - 150 + Math.sin(game.t * 9) * 7;
    drawLine(ctx, rod.tipX, rod.tipY, fx + 40, fy - 24, 0.5);
    drawFish(ctx, fx, fy, 58 + Math.min(46, kg * 12), species, 1, game.t * 11);
    panel(ctx, 52, 478, 560, 128, 'CAUGHT!');
    ctx.fillStyle = '#ffffff'; ctx.font = '900 40px system-ui, sans-serif';
    ctx.fillText(`${species.name}`, 78, 544);
    ctx.fillStyle = '#ffd98a'; ctx.font = '800 27px system-ui, sans-serif';
    const totals = dayTotals(game.ledger);
    ctx.fillText(`${kg} kg · +${value} coins · day ${totals.count} fish/${totals.value}c`, 78, 586);
  }

  drawSplash(ctx, game.splashX, WATER_Y, game.splash, game.t);
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawHud();
  drawMeters();
  if (game.shopOpen) game.shopRows = drawShop(ctx, game.ledger, 240, 210, 580);
  drawPrompt();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say('Dawn at the Old Pier. Hold SPACE to charge your first cast.', 4);
