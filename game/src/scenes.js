// Twin Postcards — the six postcard scenes.
// Every scene is drawn in code on a 560x420 canvas. draw(ctx, side) paints
// the original (side 0) or the retouched copy (side 1); each level lists its
// differences with the spot a player must click, and the drawing code checks
// `alt(id)` to paint the changed version on the right-hand postcard.

export const W = 560, H = 420;

function sky(c, top, bottom) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ell(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function cloud(c, x, y, s, col = 'rgba(255,255,255,.92)') {
  ell(c, x, y, 42 * s, 17 * s, col); ell(c, x - 30 * s, y + 5 * s, 28 * s, 13 * s, col);
  ell(c, x + 32 * s, y + 5 * s, 30 * s, 14 * s, col); ell(c, x + 2 * s, y - 11 * s, 26 * s, 15 * s, col);
}
function sun(c, x, y, r, rays = true) {
  if (rays) for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    line(c, x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5),
      x + Math.cos(a) * (r + 17), y + Math.sin(a) * (r + 17), '#f7b731', 5);
  }
  circ(c, x, y, r, '#ffd93d'); circ(c, x, y, r - 7, '#ffe98a');
}
function bird(c, x, y, s = 1, col = '#33506b') {
  c.strokeStyle = col; c.lineWidth = 3 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function pine(c, x, y, s, col = '#1e7a4f') {
  rect(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#6b4a2b');
  tri(c, x - 26 * s, y - 12 * s, x + 26 * s, y - 12 * s, x, y - 62 * s, col);
  tri(c, x - 20 * s, y - 42 * s, x + 20 * s, y - 42 * s, x, y - 86 * s, col);
  tri(c, x - 13 * s, y - 68 * s, x + 13 * s, y - 68 * s, x, y - 104 * s, col);
}
function roundTree(c, x, y, s, col = '#2e9e5b') {
  rect(c, x - 5 * s, y - 34 * s, 10 * s, 36 * s, '#6b4a2b');
  circ(c, x, y - 58 * s, 30 * s, col); circ(c, x - 24 * s, y - 40 * s, 20 * s, col);
  circ(c, x + 24 * s, y - 40 * s, 20 * s, col); circ(c, x - 8 * s, y - 70 * s, 16 * s, col);
}
function flag(c, x, y, col, flip = false) {
  line(c, x, y, x, y + 34, '#5d4037', 3);
  const d = flip ? -1 : 1;
  tri(c, x, y, x + 30 * d, y + 8, x, y + 17, col);
}
function flower(c, x, y, col) {
  line(c, x, y, x, y - 14, '#2e7d32', 3);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5 - Math.PI / 2;
    circ(c, x + Math.cos(a) * 6, y - 18 + Math.sin(a) * 6, 5, col);
  }
  circ(c, x, y - 18, 4, '#ffd93d');
}
function person(c, x, y, s, shirt, hat) {
  line(c, x, y - 18 * s, x - 8 * s, y, '#37474f', 5 * s);
  line(c, x, y - 18 * s, x + 8 * s, y, '#37474f', 5 * s);
  rect(c, x - 8 * s, y - 40 * s, 16 * s, 24 * s, shirt);
  circ(c, x, y - 49 * s, 9 * s, '#f2c49b');
  if (hat) { ell(c, x, y - 55 * s, 13 * s, 4 * s, hat); rect(c, x - 8 * s, y - 63 * s, 16 * s, 9 * s, hat); }
}
function windows(c, x, y, cols, rows, dx, dy, lit) {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)
    rect(c, x + i * dx, y + j * dy, 13, 17, lit && (i + j) % 3 === 0 ? '#ffe082' : '#b3e5fc');
}

// ---------- 1. Lighthouse Cove ----------
function drawCove(c, alt) {
  sky(c, '#7ec8e3', '#dff4fb');
  sun(c, 74, 62, 30, !alt('sunrays'));
  cloud(c, 210, 52, 1); cloud(c, 480, 44, .8);
  bird(c, 300, 84); bird(c, 345, 64, .8);
  if (!alt('gull')) bird(c, 252, 118, 1.1, '#c0392b');
  ell(c, 120, 268, 190, 52, '#8fd0a8'); ell(c, 520, 258, 150, 58, '#7cc79b');
  rect(c, 0, 272, W, 92, '#2e86c1'); rect(c, 0, 272, W, 12, '#5dade2');
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    c.beginPath(); c.arc(40 + i * 62, 306 + (i % 3) * 18, 16, Math.PI * 1.08, Math.PI * 1.72); c.stroke();
  }
  // sailboat
  const bx = 150, by = 318;
  line(c, bx, by - 74, bx, by, '#5d4037', 4);
  tri(c, bx + 4, by - 72, bx + 4, by - 6, bx + 44, by - 6, alt('sail') ? '#e67e22' : '#ffffff');
  tri(c, bx - 4, by - 60, bx - 4, by - 6, bx - 32, by - 6, '#f9e79f');
  tri(c, bx - 42, by, bx + 48, by, bx + 34, by + 18, '#935116');
  rect(c, bx - 42, by - 4, 90, 7, '#b9770e');
  if (!alt('dinghy')) { tri(c, 206, 348, 262, 348, 248, 363, '#c0392b'); rect(c, 206, 344, 56, 6, '#922b21'); }
  // rocky point + lighthouse
  tri(c, 356, 420, 560, 420, 560, 300, '#7f8c8d'); tri(c, 356, 420, 470, 300, 560, 300, '#95a5a6');
  const lx = 452;
  tri(c, lx - 34, 318, lx + 34, 318, lx + 22, 150, '#fdfefe');
  tri(c, lx - 34, 318, lx + 34, 318, lx + 28, 262, '#fdfefe');
  c.save(); c.beginPath();
  c.moveTo(lx - 31, 286); c.lineTo(lx + 31, 286); c.lineTo(lx + 27, 240); c.lineTo(lx - 27, 240); c.closePath(); c.clip();
  rect(c, lx - 34, 238, 68, 50, alt('stripe') ? '#148f77' : '#e74c3c'); c.restore();
  c.save(); c.beginPath();
  c.moveTo(lx - 25, 212); c.lineTo(lx + 25, 212); c.lineTo(lx + 22, 168); c.lineTo(lx - 22, 168); c.closePath(); c.clip();
  rect(c, lx - 28, 166, 56, 48, '#e74c3c'); c.restore();
  rect(c, lx - 28, 140, 56, 12, '#2c3e50');
  rect(c, lx - 19, 106, 38, 36, '#f9e79f');
  if (!alt('lamp')) circ(c, lx, 124, 11, '#f7dc6f');
  rect(c, lx - 19, 106, 38, 36, 'rgba(0,0,0,0)');
  c.strokeStyle = '#2c3e50'; c.lineWidth = 4; c.strokeRect(lx - 19, 106, 38, 36);
  tri(c, lx - 27, 106, lx + 27, 106, lx, 76, '#c0392b');
  rect(c, lx - 9, 282, 18, 36, '#5d4037');
  // cottage
  rect(c, 322, 330, 74, 52, '#fef9e7');
  tri(c, 314, 332, 404, 332, 359, 300, alt('roof') ? '#2874a6' : '#ca6f1e');
  rect(c, 350, 350, 18, 32, '#935116'); rect(c, 330, 342, 15, 15, '#aed6f1'); rect(c, 374, 342, 15, 15, '#aed6f1');
  // beach
  rect(c, 0, 364, 360, 56, '#f7dc6f'); ell(c, 90, 368, 150, 20, '#f9e79f');
  if (!alt('crab')) {
    ell(c, 86, 394, 15, 9, '#e74c3c'); circ(c, 80, 384, 4, '#2c3e50'); circ(c, 92, 384, 4, '#2c3e50');
    circ(c, 66, 386, 8, '#e74c3c'); circ(c, 106, 386, 8, '#e74c3c');
    line(c, 74, 400, 62, 408, '#c0392b', 3); line(c, 98, 400, 110, 408, '#c0392b', 3);
  }
  flower(c, 190, 404, '#e84393'); flower(c, 222, 410, '#9b59b6'); flower(c, 268, 402, '#e84393');
  person(c, 300, 404, 1, '#2874a6', alt('hat') ? null : '#f1c40f');
}

// ---------- 2. Alpine Cable Car ----------
function drawAlpine(c, alt) {
  sky(c, '#a8d8f0', '#eef7ff');
  sun(c, 498, 58, 27, true);
  cloud(c, 120, 50, .95); cloud(c, 330, 38, .7);
  tri(c, -40, 330, 210, 90, 400, 330, '#7d9dbd');
  tri(c, 140, 330, 380, 70, 600, 330, '#6789ab');
  if (!alt('snowcap')) { tri(c, 322, 132, 438, 132, 380, 70, '#ffffff'); tri(c, 348, 132, 380, 104, 404, 132, '#eaf2f8'); }
  tri(c, 168, 132, 252, 132, 210, 90, '#ffffff');
  rect(c, 0, 322, W, 98, '#eef6fb'); ell(c, 140, 340, 220, 42, '#ffffff'); ell(c, 470, 352, 200, 46, '#f7fbff');
  // cable + cars
  line(c, 0, 96, W, 150, '#37474f', 3); line(c, 0, 116, W, 170, '#37474f', 2);
  function car(x, y, col) {
    line(c, x, y - 34, x, y, '#37474f', 4);
    rect(c, x - 34, y, 68, 52, col);
    rect(c, x - 34, y, 68, 10, '#37474f');
    rect(c, x - 26, y + 14, 20, 22, '#cfeefb'); rect(c, x + 6, y + 14, 20, 22, '#cfeefb');
    rect(c, x - 34, y + 44, 68, 8, '#37474f');
  }
  car(150, 128, alt('carcolor') ? '#8e44ad' : '#e74c3c');
  car(408, 152, '#2874a6');
  // chalet
  rect(c, 66, 300, 118, 74, '#8d6e63');
  tri(c, 52, 302, 198, 302, 125, 252, '#5d4037');
  tri(c, 52, 302, 198, 302, 125, 252, 'rgba(255,255,255,.0)');
  rect(c, 112, 332, 26, 42, '#4e342e');
  rect(c, 80, 316, 22, 22, alt('window') ? '#5d6d7e' : '#ffe082');
  rect(c, 150, 316, 22, 22, '#ffe082');
  rect(c, 158, 262, 16, 30, '#795548');
  if (!alt('smoke')) { circ(c, 170, 248, 9, 'rgba(255,255,255,.85)'); circ(c, 180, 232, 12, 'rgba(255,255,255,.7)'); circ(c, 194, 214, 15, 'rgba(255,255,255,.5)'); }
  flag(c, 125, 218, '#e74c3c', alt('flagflip'));
  pine(c, 246, 372, 1.15); pine(c, 292, 384, .9); pine(c, 500, 378, 1.2); pine(c, 540, 392, .85);
  if (!alt('pine')) pine(c, 452, 388, 1.0);
  // skier + signpost + goat
  person(c, 338, 392, 1, alt('scarf') ? '#27ae60' : '#e74c3c', '#2874a6');
  line(c, 316, 402, 362, 398, '#c0392b', 4); line(c, 318, 408, 364, 404, '#2874a6', 4);
  line(c, 352, 362, 366, 396, '#37474f', 3);
  rect(c, 210, 348, 8, 44, '#6b4a2b');
  if (alt('sign')) { tri(c, 218, 348, 258, 356, 218, 364, '#ca6f1e'); }
  else { tri(c, 210, 348, 170, 356, 210, 364, '#ca6f1e'); }
  if (!alt('goat')) {
    ell(c, 430, 398, 22, 13, '#f5f5f5'); circ(c, 452, 388, 9, '#f5f5f5');
    line(c, 448, 380, 442, 370, '#8d6e63', 3); line(c, 456, 380, 458, 369, '#8d6e63', 3);
    line(c, 418, 408, 418, 418, '#bdbdbd', 4); line(c, 442, 408, 442, 418, '#bdbdbd', 4);
    circ(c, 455, 387, 2, '#212121');
  }
  bird(c, 250, 70, .9); bird(c, 292, 52, .7);
}

// ---------- 3. Desert Oasis ----------
function drawOasis(c, alt) {
  sky(c, '#f9c784', '#fdebd0');
  sun(c, 84, 70, 34, !alt('sunrays'));
  cloud(c, 300, 48, .8, 'rgba(255,244,224,.9)'); cloud(c, 492, 66, .65, 'rgba(255,244,224,.9)');
  ell(c, 90, 300, 260, 90, '#edbb7a'); ell(c, 500, 290, 260, 100, '#e8a95c');
  ell(c, 280, 352, 340, 96, '#f2cd8f');
  ell(c, 268, 356, 168, 44, '#48c9d8'); ell(c, 268, 350, 140, 34, '#7fe0ea');
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(180 + i * 58, 352 + (i % 2) * 12, 15, Math.PI * 1.1, Math.PI * 1.7); c.stroke(); }
  if (!alt('lily')) {
    ell(c, 330, 362, 20, 8, '#27ae60'); flower(c, 330, 368, '#e84393');
    ell(c, 216, 372, 16, 7, '#2ecc71');
  }
  function palm(x, y, s, fronds) {
    c.strokeStyle = '#8d6e63'; c.lineWidth = 11 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14 * s, y - 70 * s, x + 30 * s, y - 118 * s); c.stroke();
    const tx = x + 30 * s, ty = y - 118 * s;
    c.strokeStyle = '#1e9e5a'; c.lineWidth = 6 * s;
    for (let i = 0; i < fronds; i++) {
      const a = Math.PI * (0.08 + i * 0.84 / Math.max(1, fronds - 1));
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty - Math.sin(a) * 44 * s - 14 * s,
        tx + Math.cos(a) * 78 * s, ty - Math.sin(a) * 30 * s + 22 * s); c.stroke();
    }
    circ(c, tx - 7 * s, ty + 8 * s, 7 * s, '#6b4a2b'); circ(c, tx + 8 * s, ty + 9 * s, 7 * s, '#6b4a2b');
  }
  palm(96, 348, 1.1, alt('fronds') ? 4 : 7);
  palm(452, 340, .95, 7);
  palm(150, 330, .7, 6);
  // tent
  tri(c, 386, 392, 516, 392, 451, 300, '#fdf2e0');
  tri(c, 424, 392, 478, 392, 451, 332, '#7e5109');
  c.save(); c.beginPath(); c.moveTo(386, 392); c.lineTo(516, 392); c.lineTo(451, 300); c.closePath(); c.clip();
  rect(c, 380, 348, 150, 13, alt('tentstripe') ? '#148f77' : '#c0392b'); c.restore();
  flag(c, 451, 268, '#8e44ad', false);
  // camel
  const cx = 120, cy = 398;
  ell(c, cx, cy - 34, 42, 22, '#d9a05b');
  ell(c, cx - 14, cy - 58, 17, 15, '#d9a05b'); ell(c, cx + 16, cy - 58, 17, 15, '#d9a05b');
  rect(c, cx - 16, cy - 74, 34, 16, alt('saddle') ? '#2874a6' : '#c0392b');
  c.strokeStyle = '#d9a05b'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx + 36, cy - 44); c.quadraticCurveTo(cx + 58, cy - 66, cx + 62, cy - 88); c.stroke();
  ell(c, cx + 70, cy - 90, 15, 9, '#d9a05b'); circ(c, cx + 66, cy - 94, 2.5, '#212121');
  line(c, cx - 30, cy - 18, cx - 30, cy + 8, '#c98f45', 8); line(c, cx + 28, cy - 18, cx + 28, cy + 8, '#c98f45', 8);
  line(c, cx - 42, cy - 40, cx - 52, cy - 12, '#c98f45', 5);
  // cactus + jars + bird
  rect(c, 520, 330, 17, 62, '#1e9e5a'); ell(c, 528, 330, 9, 10, '#1e9e5a');
  rect(c, 500, 348, 12, 30, '#1e9e5a'); rect(c, 500, 348, 22, 11, '#1e9e5a');
  if (!alt('cactusflower')) flower(c, 528, 332, '#e84393');
  if (!alt('jars')) {
    ell(c, 352, 402, 13, 16, '#b9770e'); rect(c, 345, 382, 14, 8, '#935116');
    ell(c, 380, 406, 10, 12, '#ca6f1e');
  }
  if (!alt('bird')) bird(c, 398, 108, 1.1, '#7e5109');
  person(c, 258, 318, .9, '#ffffff', '#c0392b');
}

// ---------- 4. Rooftop Garden ----------
function drawRooftop(c, alt) {
  sky(c, '#f6b17a', '#fde8d7');
  sun(c, 492, 66, 30, true);
  cloud(c, 110, 54, .9, 'rgba(255,240,225,.95)'); cloud(c, 300, 40, .65, 'rgba(255,240,225,.9)');
  // skyline
  const towers = [[0, 150, 74, '#8e7cc3'], [70, 110, 62, '#7f8cbf'], [128, 176, 56, '#9b8ec4'],
    [372, 128, 66, '#7f8cbf'], [434, 168, 58, '#8e7cc3'], [488, 118, 72, '#9b8ec4']];
  for (const [x, y, w, col] of towers) { rect(c, x, y, w, 300 - y, col); windows(c, x + 9, y + 14, 3, 5, 20, 26, true); }
  rect(c, 0, 292, W, 128, '#b08968'); rect(c, 0, 292, W, 14, '#8d6e63');
  for (let i = 0; i < 12; i++) line(c, i * 50, 306, i * 50 - 18, 420, 'rgba(90,60,40,.35)', 3);
  rect(c, 0, 282, W, 12, '#6d4c41');
  // string lights
  c.strokeStyle = '#4e342e'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(8, 150); c.quadraticCurveTo(280, 216, 552, 146); c.stroke();
  const bulbCols = ['#f1c40f', '#e74c3c', '#2ecc71', '#3498db', '#e84393'];
  for (let i = 0; i < 11; i++) {
    const t = i / 10, x = 8 + t * 544;
    const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 216 + t * t * 146;
    line(c, x, y, x, y + 9, '#4e342e', 2);
    circ(c, x, y + 16, 7, alt('bulb') && i === 5 ? '#5d6d7e' : bulbCols[i % 5]);
  }
  // planter boxes with tomatoes / sunflowers
  function planter(x, kind) {
    rect(c, x, 356, 108, 40, '#935116'); rect(c, x, 356, 108, 10, '#b9770e');
    for (let i = 0; i < 4; i++) {
      const px = x + 16 + i * 26;
      line(c, px, 358, px, 318, '#1e7a4f', 4);
      circ(c, px - 9, 330, 10, '#27ae60'); circ(c, px + 9, 326, 10, '#2ecc71');
      if (kind === 'tomato') { const tc = alt('tomatoes') ? '#f39c12' : '#e74c3c'; circ(c, px, 338, 7, tc); circ(c, px + 11, 348, 6, tc); }
    }
  }
  planter(28, 'tomato');
  if (!alt('sunflower')) {
    line(c, 486, 396, 486, 306, '#1e7a4f', 5); circ(c, 474, 352, 11, '#27ae60'); circ(c, 498, 336, 11, '#2ecc71');
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      ell(c, 486 + Math.cos(a) * 17, 292 + Math.sin(a) * 17, 9, 6, '#f7b731');
    }
    circ(c, 486, 292, 13, '#6b4a2b');
  }
  rect(c, 432, 356, 108, 40, '#935116'); rect(c, 432, 356, 108, 10, '#b9770e');
  flower(c, 452, 362, '#e84393'); flower(c, 516, 362, '#9b59b6');
  // umbrella + table
  line(c, 268, 396, 268, 300, '#5d4037', 5);
  for (let i = 0; i < 6; i++) {
    tri(c, 268, 262, 268 + Math.cos(Math.PI * i / 6) * 86, 306 - Math.sin(Math.PI * i / 6) * 22,
      268 + Math.cos(Math.PI * (i + 1) / 6) * 86, 306 - Math.sin(Math.PI * (i + 1) / 6) * 22,
      i % 2 ? '#fdfefe' : (alt('umbrella') ? '#148f77' : '#e74c3c'));
    tri(c, 268, 262, 268 - Math.cos(Math.PI * i / 6) * 86, 306 - Math.sin(Math.PI * i / 6) * 22,
      268 - Math.cos(Math.PI * (i + 1) / 6) * 86, 306 - Math.sin(Math.PI * (i + 1) / 6) * 22,
      i % 2 ? (alt('umbrella') ? '#148f77' : '#e74c3c') : '#fdfefe');
  }
  ell(c, 268, 368, 44, 10, '#fdfefe'); rect(c, 264, 368, 8, 30, '#8d6e63');
  circ(c, 252, 358, 7, '#f1c40f'); rect(c, 278, 350, 10, 14, '#3498db');
  // cat on the ledge
  if (!alt('cat')) {
    ell(c, 168, 282, 26, 12, '#f39c12'); circ(c, 192, 272, 12, '#f39c12');
    tri(c, 184, 264, 188, 250, 194, 262, '#f39c12'); tri(c, 194, 262, 200, 250, 203, 264, '#f39c12');
    c.strokeStyle = '#e67e22'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(144, 280); c.quadraticCurveTo(128, 262, 136, 246); c.stroke();
    circ(c, 196, 271, 2, '#212121');
  }
  // beehive + watering can + pigeon
  if (!alt('beehive')) {
    ell(c, 368, 372, 24, 28, '#f7b731');
    c.strokeStyle = '#d68910'; c.lineWidth = 4;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(368, 356 + i * 12, 22 - i * 2, 0.25, Math.PI - 0.25); c.stroke(); }
    ell(c, 368, 388, 8, 6, '#6b4a2b');
    circ(c, 398, 344, 4, '#f1c40f'); circ(c, 342, 336, 4, '#f1c40f');
  }
  const wc = alt('can') ? '#8e44ad' : '#27ae60';
  rect(c, 196, 380, 34, 26, wc); tri(c, 196, 392, 172, 372, 196, 380, wc);
  c.strokeStyle = wc; c.lineWidth = 5;
  c.beginPath(); c.arc(232, 390, 12, -1.2, 1.2); c.stroke();
  if (!alt('pigeon')) {
    ell(c, 96, 276, 15, 10, '#95a5a6'); circ(c, 110, 266, 7, '#7f8c8d');
    tri(c, 116, 266, 126, 269, 116, 272, '#e67e22'); tri(c, 82, 272, 64, 264, 80, 282, '#7f8c8d');
    circ(c, 112, 264, 1.8, '#212121');
  }
  person(c, 330, 404, 1, '#e84393', alt('hat') ? null : '#f7b731');
}

// ---------- 5. Clocktower Square ----------
function drawSquare(c, alt) {
  sky(c, '#8ec9e8', '#e3f2fd');
  sun(c, 70, 58, 28, true);
  cloud(c, 220, 46, .85); cloud(c, 470, 54, .95);
  // buildings
  rect(c, 0, 190, 150, 150, '#f5cba7'); windows(c, 16, 210, 4, 4, 32, 30, false);
  tri(c, -8, 192, 158, 192, 75, 148, '#b03a2e');
  rect(c, 404, 176, 156, 164, '#f9e2ae'); windows(c, 420, 196, 4, 4, 32, 30, false);
  tri(c, 396, 178, 568, 178, 482, 132, '#935116');
  // clocktower
  rect(c, 238, 150, 84, 196, '#e8d5b5'); rect(c, 238, 150, 84, 14, '#c9a86a');
  tri(c, 228, 152, 332, 152, 280, 84, '#2874a6');
  flag(c, 280, 50, alt('towerflag') ? '#27ae60' : '#e74c3c', false);
  circ(c, 280, 196, 34, '#fdfefe');
  c.strokeStyle = '#5d4037'; c.lineWidth = 5; c.beginPath(); c.arc(280, 196, 34, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, 280 + Math.cos(a) * 27, 196 + Math.sin(a) * 27, 280 + Math.cos(a) * 31, 196 + Math.sin(a) * 31, '#5d4037', 3);
  }
  const hourA = alt('clock') ? -Math.PI / 2 + 5.4 : -Math.PI / 2 + 2.6;
  const minA = alt('clock') ? -Math.PI / 2 + 1.1 : -Math.PI / 2 + 5.9;
  line(c, 280, 196, 280 + Math.cos(hourA) * 17, 196 + Math.sin(hourA) * 17, '#2c3e50', 6);
  line(c, 280, 196, 280 + Math.cos(minA) * 26, 196 + Math.sin(minA) * 26, '#2c3e50', 4);
  circ(c, 280, 196, 4, '#c0392b');
  rect(c, 262, 296, 36, 50, '#6b4a2b'); ell(c, 280, 296, 18, 12, '#6b4a2b');
  rect(c, 256, 244, 16, 24, '#aed6f1'); rect(c, 288, 244, 16, 24, '#aed6f1');
  // square paving
  rect(c, 0, 340, W, 80, '#d5c6a8');
  for (let i = 0; i < 8; i++) line(c, i * 80, 340, i * 80 - 30, 420, 'rgba(120,95,60,.4)', 3);
  line(c, 0, 368, W, 368, 'rgba(120,95,60,.4)', 3); line(c, 0, 396, W, 396, 'rgba(120,95,60,.4)', 3);
  // fountain
  ell(c, 280, 392, 74, 18, '#a9cce3'); ell(c, 280, 388, 64, 14, '#7fc4e8');
  rect(c, 272, 356, 16, 30, '#95a5a6'); ell(c, 280, 356, 26, 8, '#a9cce3');
  if (!alt('fountain')) {
    c.strokeStyle = 'rgba(127,196,232,.95)'; c.lineWidth = 4; c.lineCap = 'round';
    for (const dx of [-34, -16, 0, 16, 34]) {
      c.beginPath(); c.moveTo(280, 348);
      c.quadraticCurveTo(280 + dx * .6, 316, 280 + dx, 384); c.stroke();
    }
    circ(c, 280, 344, 6, '#bfe6f7');
  }
  // market stalls
  function stall(x, colA, colB) {
    rect(c, x, 318, 96, 44, '#fdf2e0');
    for (let i = 0; i < 6; i++) tri(c, x - 6 + i * 18, 318, x + 12 + i * 18, 318, x + 3 + i * 18, 288, i % 2 ? colB : colA);
    circ(c, x + 20, 340, 9, '#e74c3c'); circ(c, x + 40, 344, 9, '#f39c12');
    circ(c, x + 60, 340, 9, '#27ae60'); circ(c, x + 78, 344, 9, '#e84393');
  }
  stall(18, alt('awning') ? '#148f77' : '#c0392b', '#fdfefe');
  stall(446, '#2874a6', '#fdfefe');
  // bunting between buildings
  c.strokeStyle = '#5d4037'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(120, 176); c.quadraticCurveTo(280, 238, 440, 170); c.stroke();
  const cols = ['#e74c3c', '#f1c40f', '#27ae60', '#3498db', '#e84393'];
  for (let i = 0; i < 13; i++) {
    if (alt('bunting') && i >= 6 && i <= 8) continue;
    const t = i / 12, x = 120 + t * 320;
    const y = (1 - t) * (1 - t) * 176 + 2 * (1 - t) * t * 238 + t * t * 170;
    tri(c, x - 9, y, x + 9, y, x, y + 20, cols[i % 5]);
  }
  // lamp, tree, bicycle, pigeons, statue
  line(c, 168, 396, 168, 318, '#37474f', 5);
  circ(c, 168, 308, 12, alt('lamp') ? '#5d6d7e' : '#ffe082');
  c.strokeStyle = '#37474f'; c.lineWidth = 3; c.beginPath(); c.arc(168, 308, 12, 0, 7); c.stroke();
  roundTree(c, 392, 398, 1.05, alt('blossom') ? '#e84393' : '#2e9e5b');
  if (!alt('bicycle')) {
    c.strokeStyle = '#2c3e50'; c.lineWidth = 4;
    c.beginPath(); c.arc(96, 398, 15, 0, 7); c.stroke();
    c.beginPath(); c.arc(142, 398, 15, 0, 7); c.stroke();
    line(c, 96, 398, 118, 372, '#c0392b', 4); line(c, 118, 372, 142, 398, '#c0392b', 4);
    line(c, 96, 398, 122, 396, '#c0392b', 4); line(c, 122, 396, 118, 372, '#c0392b', 4);
    line(c, 110, 368, 126, 368, '#2c3e50', 4);
  }
  if (!alt('pigeons')) {
    for (const [px, py] of [[238, 404], [264, 412], [322, 408]]) {
      ell(c, px, py, 11, 7, '#95a5a6'); circ(c, px + 10, py - 6, 5, '#7f8c8d');
    }
  }
  person(c, 492, 404, 1, '#8e44ad', alt('hat') ? null : '#f1c40f');
}

// ---------- 6. Balloon Festival ----------
function drawBalloons(c, alt) {
  sky(c, '#7fb8e8', '#fdebd0');
  sun(c, 508, 60, 29, !alt('sunrays'));
  cloud(c, 96, 56, .9); cloud(c, 300, 40, .7);
  if (!alt('cloudx')) cloud(c, 452, 118, .75);
  ell(c, 60, 372, 300, 84, '#7cc79b'); ell(c, 520, 382, 300, 90, '#68b984');
  rect(c, 0, 386, W, 34, '#5da873');
  function balloon(x, y, s, cols) {
    for (let i = 0; i < 5; i++) {
      c.fillStyle = cols[i % cols.length];
      c.beginPath();
      c.ellipse(x, y, 44 * s * Math.sin(Math.PI * (i + .5) / 5) + 6 * s, 52 * s, 0, 0, 7);
      c.fill();
    }
    ell(c, x, y, 44 * s, 52 * s, 'rgba(0,0,0,0)');
    c.save(); c.beginPath(); c.ellipse(x, y, 44 * s, 52 * s, 0, 0, 7); c.clip();
    for (let i = 0; i < 5; i++) rect(c, x - 44 * s + i * 18 * s, y - 54 * s, 18 * s, 108 * s, cols[i % cols.length]);
    ell(c, x - 16 * s, y - 20 * s, 12 * s, 20 * s, 'rgba(255,255,255,.35)');
    c.restore();
    line(c, x - 18 * s, y + 46 * s, x - 13 * s, y + 72 * s, '#5d4037', 2.5);
    line(c, x + 18 * s, y + 46 * s, x + 13 * s, y + 72 * s, '#5d4037', 2.5);
    rect(c, x - 15 * s, y + 72 * s, 30 * s, 22 * s, '#935116');
    rect(c, x - 15 * s, y + 72 * s, 30 * s, 6 * s, '#b9770e');
  }
  balloon(128, 128, 1.15, alt('bigballoon') ? ['#148f77', '#fdfefe', '#f1c40f'] : ['#e74c3c', '#fdfefe', '#f1c40f']);
  balloon(316, 92, .8, ['#2874a6', '#fdfefe', '#e84393']);
  balloon(452, 196, .95, ['#8e44ad', '#f7b731', '#fdfefe']);
  if (!alt('smallballoon')) balloon(224, 216, .5, ['#27ae60', '#fdfefe']);
  if (!alt('tinyballoon')) balloon(392, 262, .38, ['#e67e22', '#fdfefe']);
  if (!alt('basketflag')) flag(c, 128, 196, '#2874a6', false);
  bird(c, 250, 150, .9); bird(c, 282, 132, .7);
  if (!alt('bird')) bird(c, 356, 176, 1.05, '#c0392b');
  // festival tents + bunting
  function tent(x, col) {
    tri(c, x - 52, 396, x + 52, 396, x, 326, col);
    tri(c, x - 18, 396, x + 18, 396, x, 354, '#5d4037');
    flag(c, x, 300, '#f1c40f', false);
  }
  tent(96, alt('tent') ? '#2874a6' : '#e74c3c');
  tent(468, '#8e44ad');
  c.strokeStyle = '#5d4037'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(96, 330); c.quadraticCurveTo(282, 392, 468, 330); c.stroke();
  const cols = ['#e74c3c', '#f1c40f', '#27ae60', '#3498db', '#e84393'];
  for (let i = 0; i < 15; i++) {
    if (alt('bunting') && i >= 7 && i <= 9) continue;
    const t = i / 14, x = 96 + t * 372;
    const y = (1 - t) * (1 - t) * 330 + 2 * (1 - t) * t * 392 + t * t * 330;
    tri(c, x - 8, y, x + 8, y, x, y + 17, cols[i % 5]);
  }
  roundTree(c, 196, 404, .85); pine(c, 356, 406, .8);
  roundTree(c, 292, 410, .7, '#e84393');
  person(c, 238, 412, .95, '#2874a6', '#e74c3c');
  person(c, 330, 414, .95, '#f39c12', alt('hat') ? null : '#27ae60');
  person(c, 402, 410, .9, '#e84393', '#f1c40f');
  flower(c, 160, 414, '#e84393'); flower(c, 430, 416, '#ffffff'); flower(c, 60, 416, '#f1c40f');
}

export const LEVELS = [
  {
    name: 'Lighthouse Cove', caption: 'Greetings from Lighthouse Cove!', time: 130, draw: drawCove,
    diffs: [
      { id: 'sunrays', x: 74, y: 62, r: 44, label: 'The sun lost its rays' },
      { id: 'gull', x: 252, y: 118, r: 34, label: 'A red gull vanished' },
      { id: 'sail', x: 172, y: 282, r: 42, label: 'The sail turned orange' },
      { id: 'dinghy', x: 234, y: 352, r: 38, label: 'The little dinghy is gone' },
      { id: 'hat', x: 300, y: 354, r: 36, label: 'A hat blew away' },
      { id: 'stripe', x: 452, y: 264, r: 42, label: 'A lighthouse stripe changed colour' },
      { id: 'lamp', x: 452, y: 124, r: 36, label: 'The lamp went dark' },
      { id: 'roof', x: 359, y: 316, r: 42, label: 'The cottage roof turned blue' },
      { id: 'crab', x: 86, y: 394, r: 38, label: 'The crab scuttled off' },
    ],
  },
  {
    name: 'Alpine Cable Car', caption: 'Greetings from the Alps!', time: 140, draw: drawAlpine,
    diffs: [
      { id: 'snowcap', x: 380, y: 104, r: 48, label: 'The snowcap melted' },
      { id: 'carcolor', x: 150, y: 152, r: 44, label: 'The cable car turned purple' },
      { id: 'window', x: 91, y: 327, r: 34, label: 'A chalet window went dark' },
      { id: 'smoke', x: 182, y: 232, r: 40, label: 'The chimney smoke vanished' },
      { id: 'flagflip', x: 140, y: 228, r: 38, label: 'The flag flipped direction' },
      { id: 'pine', x: 452, y: 348, r: 44, label: 'A pine tree is missing' },
      { id: 'scarf', x: 338, y: 368, r: 38, label: "The skier's jacket changed colour" },
      { id: 'sign', x: 214, y: 356, r: 40, label: 'The signpost points the other way' },
      { id: 'goat', x: 436, y: 394, r: 42, label: 'The goat wandered off' },
    ],
  },
  {
    name: 'Desert Oasis', caption: 'Greetings from the oasis!', time: 120, draw: drawOasis,
    diffs: [
      { id: 'sunrays', x: 84, y: 70, r: 46, label: 'The desert sun lost its rays' },
      { id: 'fronds', x: 130, y: 218, r: 52, label: 'The palm lost some fronds' },
      { id: 'lily', x: 316, y: 360, r: 44, label: 'The water lilies vanished' },
      { id: 'tentstripe', x: 451, y: 354, r: 46, label: 'The tent stripe changed colour' },
      { id: 'saddle', x: 121, y: 332, r: 42, label: "The camel's saddle turned blue" },
      { id: 'cactusflower', x: 528, y: 324, r: 36, label: 'The cactus flower is gone' },
      { id: 'jars', x: 364, y: 398, r: 40, label: 'The clay jars disappeared' },
      { id: 'bird', x: 398, y: 108, r: 36, label: 'A bird flew away' },
    ],
  },
  {
    name: 'Rooftop Garden', caption: 'Greetings from the rooftops!', time: 140, draw: drawRooftop,
    diffs: [
      { id: 'bulb', x: 280, y: 198, r: 38, label: 'A string-light bulb went out' },
      { id: 'umbrella', x: 268, y: 286, r: 52, label: 'The umbrella changed colour' },
      { id: 'cat', x: 170, y: 268, r: 44, label: 'The cat left the ledge' },
      { id: 'sunflower', x: 486, y: 318, r: 48, label: 'The sunflower is missing' },
      { id: 'beehive', x: 368, y: 368, r: 44, label: 'The beehive vanished' },
      { id: 'can', x: 208, y: 390, r: 42, label: 'The watering can turned purple' },
      { id: 'pigeon', x: 98, y: 270, r: 40, label: 'The pigeon flew off' },
      { id: 'tomatoes', x: 82, y: 340, r: 46, label: 'The tomatoes turned orange' },
      { id: 'hat', x: 330, y: 354, r: 38, label: 'A hat blew away' },
    ],
  },
  {
    name: 'Clocktower Square', caption: 'Greetings from the old square!', time: 155, draw: drawSquare,
    diffs: [
      { id: 'towerflag', x: 295, y: 60, r: 38, label: 'The tower flag changed colour' },
      { id: 'clock', x: 280, y: 196, r: 44, label: 'The clock tells a different time' },
      { id: 'fountain', x: 280, y: 348, r: 48, label: 'The fountain stopped spraying' },
      { id: 'awning', x: 66, y: 304, r: 46, label: 'A market awning changed colour' },
      { id: 'bunting', x: 280, y: 218, r: 44, label: 'Some bunting flags are missing' },
      { id: 'lamp', x: 168, y: 308, r: 36, label: 'The street lamp went out' },
      { id: 'blossom', x: 392, y: 344, r: 50, label: 'The tree burst into pink blossom' },
      { id: 'bicycle', x: 119, y: 386, r: 46, label: 'The bicycle is gone' },
      { id: 'pigeons', x: 280, y: 408, r: 52, label: 'The pigeons scattered' },
      { id: 'hat', x: 492, y: 356, r: 38, label: 'A hat blew away' },
    ],
  },
  {
    name: 'Balloon Festival', caption: 'Greetings from the festival!', time: 155, draw: drawBalloons,
    diffs: [
      { id: 'bigballoon', x: 128, y: 128, r: 60, label: 'The big balloon changed colour' },
      { id: 'smallballoon', x: 224, y: 226, r: 44, label: 'A small balloon drifted away' },
      { id: 'tinyballoon', x: 392, y: 270, r: 40, label: 'The tiny balloon is missing' },
      { id: 'basketflag', x: 143, y: 206, r: 38, label: 'The basket flag vanished' },
      { id: 'bird', x: 356, y: 176, r: 36, label: 'A red bird flew away' },
      { id: 'tent', x: 96, y: 362, r: 52, label: 'A festival tent changed colour' },
      { id: 'bunting', x: 282, y: 366, r: 46, label: 'Some bunting flags are missing' },
      { id: 'sunrays', x: 508, y: 60, r: 44, label: 'The sun lost its rays' },
      { id: 'hat', x: 330, y: 366, r: 38, label: 'A hat blew away' },
      { id: 'cloudx', x: 452, y: 118, r: 46, label: 'A cloud drifted away' },
    ],
  },
];
