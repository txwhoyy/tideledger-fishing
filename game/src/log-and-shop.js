// The day's ledger and the tackle shop. Every landed fish is written into
// the log with its weight and coin value; coins buy gear that changes how
// far you cast, what bites, and how much tension your line forgives.
export const GEAR = [
  { id:'rod',  name:'Rod',  tiers:['Bamboo Rod','Carbon Rod','Tideglass Rod','Storm Rod'],
    costs:[0, 60, 170, 420], effect:'farther casts, deeper water' },
  { id:'lure', name:'Lure', tiers:['Bread Crust','Shrimp Lure','Glow Minnow','Moon Pearl'],
    costs:[0, 50, 150, 380], effect:'faster bites, rarer fish' },
  { id:'line', name:'Line', tiers:['Twine','Braided Line','Steel Leader','Dragon Silk'],
    costs:[0, 55, 160, 400], effect:'snap line moves higher' },
];

export function createLedger() {
  return { entries: [], coins: 25, gear: { rod:0, lure:0, line:0 } };
}

export function recordCatch(ledger, species, kg, value, spotName, timeName) {
  ledger.entries.unshift({ name: species.name, kg, value, spotName, timeName, color: species.body });
  ledger.coins += value;
}

export function dayTotals(ledger) {
  return {
    count: ledger.entries.length,
    value: ledger.entries.reduce((s, e) => s + e.value, 0),
    weight: +ledger.entries.reduce((s, e) => s + e.kg, 0).toFixed(2),
    best: ledger.entries.reduce((b, e) => (!b || e.value > b.value ? e : b), null),
  };
}

// Returns a message for the player; buying is one click or one key in the shop.
export function buyGear(ledger, gearId) {
  const gear = GEAR.find(g => g.id === gearId);
  const tier = ledger.gear[gearId];
  if (tier >= gear.tiers.length - 1) return `${gear.name} is already the best in the shop.`;
  const cost = gear.costs[tier + 1];
  if (ledger.coins < cost) return `Need ${cost} coins for ${gear.tiers[tier + 1]} — keep fishing.`;
  ledger.coins -= cost;
  ledger.gear[gearId] = tier + 1;
  return `Bought ${gear.tiers[tier + 1]}! It ${gear.effect}.`;
}

export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(10,28,42,0.88)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.75)'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '800 25px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(title, x + 20, y + 38);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The ledger panel, always on screen: count, day value, latest catches.
export function drawLedger(ctx, ledger, x, y, w) {
  const totals = dayTotals(ledger);
  panel(ctx, x, y, w, 252, "TODAY'S LEDGER");
  ctx.font = '700 24px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`${totals.count} fish · ${totals.weight} kg`, x + 20, y + 76);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`Day value: ${totals.value} coins`, x + 20, y + 110);
  ctx.font = '600 20px system-ui, sans-serif';
  if (!ledger.entries.length) {
    ctx.fillStyle = '#bcd6e8';
    ctx.fillText('No catch yet —', x + 20, y + 150);
    ctx.fillText('the tide is waiting.', x + 20, y + 180);
  }
  ledger.entries.slice(0, 4).forEach((e, i) => {
    const ey = y + 148 + i * 27;
    ctx.fillStyle = e.color;
    ctx.beginPath(); ctx.ellipse(x + 32, ey - 7, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eaf4fb'; ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText(`${e.name} ${e.kg}kg`, x + 54, ey);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd98a';
    ctx.fillText(`${e.value}c`, x + w - 18, ey);
    ctx.textAlign = 'left';
  });
}

// The shop overlay. Returns clickable rows so main.js can route clicks.
export function drawShop(ctx, ledger, x, y, w) {
  panel(ctx, x, y, w, 330, 'TACKLE SHOP');
  ctx.font = '700 23px system-ui, sans-serif'; ctx.fillStyle = '#ffd98a';
  ctx.fillText(`Your coins: ${ledger.coins}`, x + 20, y + 74);
  const rows = [];
  GEAR.forEach((gear, i) => {
    const ry = y + 96 + i * 72;
    const tier = ledger.gear[gear.id];
    const maxed = tier >= gear.tiers.length - 1;
    const cost = maxed ? null : gear.costs[tier + 1];
    const afford = !maxed && ledger.coins >= cost;
    ctx.fillStyle = afford ? 'rgba(46,140,110,0.9)' : 'rgba(70,90,110,0.75)';
    roundRect(ctx, x + 16, ry, w - 32, 62, 12); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '800 23px system-ui, sans-serif';
    ctx.fillText(`${i + 4}  ${gear.name}: ${gear.tiers[tier]}`, x + 32, ry + 27);
    ctx.font = '600 19px system-ui, sans-serif'; ctx.fillStyle = '#dff0fa';
    ctx.fillText(maxed ? 'Best in the shop' : `Next: ${gear.tiers[tier + 1]} — ${cost} coins · ${gear.effect}`, x + 32, ry + 51);
    rows.push({ gearId: gear.id, x: x + 16, y: ry, w: w - 32, h: 62 });
  });
  ctx.font = '600 20px system-ui, sans-serif'; ctx.fillStyle = '#bcd6e8';
  ctx.fillText('Click a row or press 4 / 5 / 6 · B closes', x + 20, y + 316);
  return rows;
}
