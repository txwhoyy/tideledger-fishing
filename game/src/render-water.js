// Sky, light and water: gradient skies per hour, sun or moon with a glitter
// path on the surface, layered waves, fish shadows cruising below, and the
// structure of each spot (pier planks, estuary reeds, reef rocks).
import { WATER_Y } from './world.js';

export function drawSky(ctx, W, time, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, time.sky[0]); g.addColorStop(0.62, time.sky[1]); g.addColorStop(1, time.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);

  const sx = W * time.sun[0], sy = 800 * time.sun[1];
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 150);
  halo.addColorStop(0, time.sunColor + 'cc'); halo.addColorStop(1, time.sunColor + '00');
  ctx.fillStyle = halo; ctx.fillRect(sx - 160, sy - 160, 320, 320);
  ctx.fillStyle = time.sunColor;
  ctx.beginPath(); ctx.arc(sx, sy, time.id === 'night' ? 30 : 42, 0, Math.PI * 2); ctx.fill();
  if (time.id === 'night') {
    ctx.fillStyle = time.sky[0];
    ctx.beginPath(); ctx.arc(sx + 16, sy - 8, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W, y = (i * 97) % 300;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + i));
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }

  // Drifting clouds, tinted by the hour.
  ctx.fillStyle = time.id === 'night' ? 'rgba(30,45,80,0.85)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + t * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 56 + (i % 3) * 52;
    cloud(ctx, cx, cy, 46 + (i % 3) * 16);
  }

  // Far headland silhouette.
  ctx.fillStyle = time.id === 'night' ? '#101d38' : 'rgba(38,74,96,0.55)';
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  ctx.lineTo(0, 356); ctx.quadraticCurveTo(180, 300, 360, 352);
  ctx.quadraticCurveTo(560, 392, 760, 362); ctx.quadraticCurveTo(980, 322, W, 372);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.arc(x + r * 0.55, y + 6, r * 0.42, 0, Math.PI * 2);
  ctx.arc(x - r * 0.55, y + 8, r * 0.4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWater(ctx, W, H, spot, time, t, shadows) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, spot.waterTop); g.addColorStop(1, spot.waterDeep);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Sun glitter path.
  const sx = W * time.sun[0];
  ctx.fillStyle = time.sunColor;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 7.6;
    const spread = 26 + i * 3.4;
    const x = sx + Math.sin(t * 2.1 + i * 1.7) * spread * 0.5 + ((i * 61) % 70) - 35;
    ctx.globalAlpha = Math.max(0, 0.5 - i * 0.009) * time.ambient;
    ctx.fillRect(x, y, 26 + (i % 4) * 12, 3);
  }
  ctx.globalAlpha = 1;

  // Fish shadows cruising under the surface — the water is alive before you cast.
  ctx.fillStyle = 'rgba(6,30,44,0.4)';
  for (const s of shadows) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(s.dir, 1);
    ctx.beginPath(); ctx.ellipse(0, 0, s.size, s.size * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s.size, 0); ctx.lineTo(-s.size * 1.45, -s.size * 0.4);
    ctx.lineTo(-s.size * 1.45, s.size * 0.4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Layered wave strokes.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 14 + row * 48;
    ctx.globalAlpha = 0.5 - row * 0.05;
    for (let i = 0; i < 9; i++) {
      const x = ((i * 165 + row * 70 + t * (14 + row * 4)) % (W + 120)) - 60;
      ctx.beginPath(); ctx.arc(x, y, 26, Math.PI * 1.12, Math.PI * 1.72); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(0, WATER_Y - 2, W, 3);
}

export function drawStructure(ctx, spot, t) {
  if (spot.structure === 'pier') {
    ctx.fillStyle = '#6e4f30';
    for (let i = 0; i < 9; i++) ctx.fillRect(40 + i * 42, WATER_Y - 16, 38, 14);
    ctx.fillStyle = '#54391f';
    for (const x of [70, 200, 340]) ctx.fillRect(x, WATER_Y - 4, 20, 130);
    ctx.fillStyle = '#7d5c38'; ctx.fillRect(30, WATER_Y - 22, 390, 8);
    // Lantern post and bucket.
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(96, WATER_Y - 118, 8, 100);
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(100, WATER_Y - 128, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(100, WATER_Y - 128, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#b8452e'; ctx.fillRect(368, WATER_Y - 46, 34, 30);
    ctx.fillStyle = '#8e3320'; ctx.fillRect(368, WATER_Y - 46, 34, 7);
  } else if (spot.structure === 'reeds') {
    ctx.fillStyle = '#4d6b3a';
    ctx.beginPath(); ctx.ellipse(210, WATER_Y + 6, 260, 34, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 46; i++) {
      const x = 24 + i * 10 + Math.sin(i * 7.3) * 6;
      const sway = Math.sin(t * 1.3 + i) * 5;
      ctx.strokeStyle = i % 3 ? '#5d8147' : '#87a85e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 8);
      ctx.quadraticCurveTo(x + sway, WATER_Y - 60, x + sway * 2, WATER_Y - 104 - (i % 5) * 12); ctx.stroke();
      if (i % 6 === 0) { ctx.fillStyle = '#7a5230'; ctx.fillRect(x + sway * 2 - 4, WATER_Y - 128 - (i % 5) * 12, 8, 26); }
    }
    // Flat-bottom boat the angler stands in.
    ctx.fillStyle = '#8a5a34';
    ctx.beginPath(); ctx.moveTo(196, WATER_Y - 8); ctx.lineTo(452, WATER_Y - 8);
    ctx.lineTo(420, WATER_Y + 30); ctx.lineTo(230, WATER_Y + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4525'; ctx.fillRect(196, WATER_Y - 16, 256, 10);
  } else {
    // Reef rocks and coral heads.
    ctx.fillStyle = '#5b5f6b';
    for (const [x, y, r] of [[120, WATER_Y + 10, 110], [300, WATER_Y + 16, 130], [1020, WATER_Y + 60, 90], [760, WATER_Y + 110, 70]]) {
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#767b88';
    ctx.beginPath(); ctx.ellipse(290, WATER_Y - 2, 120, 30, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 26; i++) {
      const x = 560 + (i * 53) % 640, y = WATER_Y + 120 + (i * 37) % 190;
      ctx.strokeStyle = ['#e2707a', '#f2994a', '#c95d9e'][i % 3]; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y - 26); ctx.moveTo(x, y); ctx.lineTo(x + 9, y - 32);
      ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 40); ctx.stroke();
    }
  }
}

export function drawSplash(ctx, x, y, strength, t) {
  if (strength <= 0) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const r = (1 - strength) * 46 + i * 16 + 6;
    ctx.globalAlpha = strength * (0.9 - i * 0.25);
    ctx.beginPath(); ctx.ellipse(x, y + 3, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI - Math.PI;
    ctx.globalAlpha = strength;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 30 * (1 - strength + 0.3), y + Math.sin(a) * 34 * strength, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
