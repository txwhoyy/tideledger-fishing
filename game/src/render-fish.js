// Drawing the living things: each species gets its own silhouette and
// markings, the angler leans into the fight, and the rod bends with tension
// so the state of the line is readable at a glance.
export function drawFish(ctx, x, y, size, species, flip = 1, flop = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate(Math.sin(flop) * 0.14);
  const L = size, H = species.shape === 'deep' ? size * 0.62 : species.shape === 'eel' ? size * 0.24 : size * 0.42;

  if (species.glow) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, L * 1.1);
    g.addColorStop(0, 'rgba(140,255,220,0.55)'); g.addColorStop(1, 'rgba(140,255,220,0)');
    ctx.fillStyle = g; ctx.fillRect(-L * 1.2, -L, L * 2.4, L * 2);
  }
  // Tail, wagging with the flop phase.
  ctx.fillStyle = species.fin;
  const wag = Math.sin(flop * 1.6) * H * 0.35;
  ctx.beginPath();
  ctx.moveTo(-L * 0.82, 0);
  ctx.lineTo(-L * 1.28, -H * 0.72 + wag);
  ctx.lineTo(-L * 1.16, wag * 0.4);
  ctx.lineTo(-L * 1.28, H * 0.72 + wag);
  ctx.closePath(); ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-L * 0.25, -H * 0.8); ctx.quadraticCurveTo(L * 0.05, -H * 1.35, L * 0.4, -H * 0.72);
  ctx.quadraticCurveTo(L * 0.05, -H * 0.62, -L * 0.25, -H * 0.8); ctx.fill();

  // Body.
  const grad = ctx.createLinearGradient(0, -H, 0, H);
  grad.addColorStop(0, species.body); grad.addColorStop(0.72, species.body); grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (species.shape === 'eel') {
    ctx.moveTo(-L, Math.sin(flop) * 8);
    ctx.quadraticCurveTo(-L * 0.3, -H * 1.5, L * 0.55, -H * 0.5);
    ctx.quadraticCurveTo(L, -H * 0.2, L, H * 0.35);
    ctx.quadraticCurveTo(L * 0.2, H * 1.3, -L * 0.5, H * 0.8);
    ctx.quadraticCurveTo(-L * 0.9, H * 0.5, -L, Math.sin(flop) * 8);
  } else {
    ctx.moveTo(-L * 0.88, 0);
    ctx.quadraticCurveTo(-L * 0.2, -H * 1.15, L * 0.55, -H * 0.78);
    ctx.quadraticCurveTo(L * 1.02, -H * 0.25, L * 1.02, H * 0.18);
    ctx.quadraticCurveTo(L * 0.5, H * 0.95, -L * 0.25, H * 0.85);
    ctx.quadraticCurveTo(-L * 0.75, H * 0.5, -L * 0.88, 0);
  }
  ctx.fill();

  // Markings per species.
  ctx.save(); ctx.clip();
  if (species.stripes) {
    ctx.strokeStyle = 'rgba(10,50,80,0.65)'; ctx.lineWidth = size * 0.09;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(-L * 0.5 + i * L * 0.26, -H);
      ctx.quadraticCurveTo(-L * 0.36 + i * L * 0.26, 0, -L * 0.5 + i * L * 0.26, H); ctx.stroke();
    }
  }
  if (species.spotsMark) {
    ctx.fillStyle = 'rgba(60,40,20,0.55)';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.6 + (i * 37 % 100) / 100 * L * 1.3, -H * 0.6 + (i * 53 % 100) / 100 * H * 1.2, size * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (species.patches) {
    ctx.fillStyle = '#e07840';
    for (const [px, py, pr] of [[-0.35, -0.3, 0.3], [0.25, 0.25, 0.36], [0.62, -0.35, 0.22]]) {
      ctx.beginPath(); ctx.ellipse(px * L, py * H, pr * L * 0.6, pr * H, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  // Gill, pectoral fin, eye, mouth.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = Math.max(2, size * 0.045);
  ctx.beginPath(); ctx.arc(L * 0.48, 0, H * 0.72, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = species.fin;
  ctx.beginPath(); ctx.ellipse(L * 0.12, H * 0.42, L * 0.2, H * 0.3, 0.7 + Math.sin(flop * 2) * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.72, -H * 0.28, size * 0.11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12222e';
  ctx.beginPath(); ctx.arc(L * 0.75, -H * 0.28, size * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = Math.max(2, size * 0.04);
  ctx.beginPath(); ctx.arc(L * 0.94, H * 0.22, size * 0.1, 0.4, 2.4); ctx.stroke();
  if (species.whiskers) {
    ctx.strokeStyle = species.belly; ctx.lineWidth = Math.max(2, size * 0.035);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.95, H * 0.15);
      ctx.quadraticCurveTo(L * 1.25, H * 0.15 + s * H * 0.4, L * 1.42, s * H * 0.75); ctx.stroke();
    }
  }
  ctx.restore();
}

// The angler: straw hat, teal jacket, leaning back as tension climbs.
// Returns the rod tip so the caller can draw the line from it.
export function drawAngler(ctx, x, feetY, lean, rodTier, t) {
  const hipY = feetY - 78, shoulderY = feetY - 138;
  const sway = Math.sin(t * 1.4) * 2;
  const shX = x + 8 - lean * 26 + sway;
  ctx.lineCap = 'round';
  // Legs and boots.
  ctx.strokeStyle = '#3c4a5a'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(x - 20, feetY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(x + 26, feetY - 4); ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(x - 34, feetY - 10, 30, 10); ctx.fillRect(x + 14, feetY - 10, 32, 10);
  // Jacket torso, leaning with the fight.
  ctx.strokeStyle = '#177e7a'; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(shX, shoulderY); ctx.stroke();
  ctx.strokeStyle = '#0f5f5c'; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(x, hipY + 6); ctx.lineTo(x + (shX - x) * 0.4, hipY - 26); ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(shX + 4, shoulderY - 26, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e5c15c';
  ctx.beginPath(); ctx.ellipse(shX + 4, shoulderY - 40, 36, 9, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(shX + 4, shoulderY - 48, 20, 13, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8452e'; ctx.fillRect(shX - 16, shoulderY - 46, 40, 6);
  // Arms to the rod grip.
  const gripX = shX + 52, gripY = shoulderY + 34;
  ctx.strokeStyle = '#177e7a'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(shX, shoulderY + 8); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(shX, shoulderY + 14); ctx.lineTo(gripX - 22, gripY + 16); ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(gripX, gripY, 8, 0, Math.PI * 2); ctx.fill();
  // Rod: a quadratic whose tip sags toward the water as lean (tension) grows.
  const rodLen = 215 + rodTier * 26;
  const tipX = gripX + rodLen * 0.82;
  const tipY = gripY - rodLen * 0.52 + lean * 120;
  ctx.strokeStyle = rodTier >= 2 ? '#7a3b8f' : rodTier === 1 ? '#2e6fb8' : '#8a5a34';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(gripX - 34, gripY + 20);
  ctx.quadraticCurveTo(gripX + rodLen * 0.45, gripY - rodLen * 0.62 + lean * 40, tipX, tipY);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#d9dee6';
  ctx.beginPath(); ctx.arc(gripX - 6, gripY + 16, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a6572'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(gripX - 6, gripY + 16, 11, 0, Math.PI * 2); ctx.stroke();
  return { tipX, tipY, gripX, gripY };
}

export function drawLine(ctx, tipX, tipY, endX, endY, tension) {
  // Slack line sags; a tight line is nearly straight and shimmers.
  const sag = (1 - tension) * 90 + 8;
  ctx.strokeStyle = tension > 0.85 ? 'rgba(255,120,110,0.95)' : 'rgba(240,248,255,0.9)';
  ctx.lineWidth = tension > 0.85 ? 2.6 : 1.8;
  ctx.beginPath(); ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo((tipX + endX) / 2, Math.max(tipY, endY) + sag * 0.4, endX, endY);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dip) {
  ctx.save(); ctx.translate(x, y + dip);
  ctx.fillStyle = '#e8452e';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#2c2118'; ctx.fillRect(-2, -22, 4, 12);
  ctx.restore();
}
