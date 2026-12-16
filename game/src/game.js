// Twin Postcards — game logic: state, input, timer, scoring, screens, sound.
import { LEVELS, W, H } from './scenes.js';

const $ = id => document.getElementById(id);
const cvL = $('cvLeft'), cvR = $('cvRight');
const ctxL = cvL.getContext('2d'), ctxR = cvR.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const save = JSON.parse(localStorage.getItem('twin-postcards') || '{"unlocked":1,"stars":{},"best":0}');
function persist() { localStorage.setItem('twin-postcards', JSON.stringify(save)); }

const S = {
  level: 0, found: new Set(), score: 0, combo: 1, streak: 0, mistakes: 0,
  hints: 3, timeLeft: 0, playing: false, paused: false, over: false,
  hintId: null, hintUntil: 0, wrong: [], cursor: { side: 0, x: W / 2, y: H / 2, show: false },
  muted: false, lastTick: 0, frozen: false,
};

// ---------- sound (synthesised, no audio files) ----------
let audio = null;
function tone(freq, dur, type = 'sine', vol = .16, when = 0) {
  if (S.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + dur);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  found() { tone(880, .14, 'triangle', .2); tone(1318, .22, 'triangle', .18, .09); },
  wrong() { tone(180, .2, 'sawtooth', .1); tone(140, .26, 'sawtooth', .09, .07); },
  hint() { tone(1046, .16, 'sine', .14); tone(1568, .2, 'sine', .12, .1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'triangle', .18, i * .13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, .34, 'triangle', .15, i * .17)); },
  click() { tone(660, .07, 'triangle', .1); },
};

// ---------- rendering ----------
function drawPanel(ctx, side) {
  const lvl = LEVELS[S.level];
  ctx.clearRect(0, 0, W, H);
  lvl.draw(ctx, id => side === 1 && lvl.diffs.some(d => d.id === id));
  const now = performance.now();
  for (const d of lvl.diffs) {
    if (S.found.has(d.id)) {
      ctx.strokeStyle = '#1e9e4a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 40), 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 40) + 4, 0, 7); ctx.stroke();
      const bx = d.x + Math.min(d.r, 40) * .72, by = d.y - Math.min(d.r, 40) * .72;
      ctx.fillStyle = '#1e9e4a'; ctx.beginPath(); ctx.arc(bx, by, 12, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5); ctx.stroke();
    } else if (S.hintId === d.id && now < S.hintUntil) {
      const pulse = 34 + Math.sin(now / 130) * 8;
      ctx.strokeStyle = '#e84393'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(d.x, d.y, pulse, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  for (const w of S.wrong) {
    if (w.side !== side || now - w.at > 650) continue;
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w.x - 14, w.y - 14); ctx.lineTo(w.x + 14, w.y + 14);
    ctx.moveTo(w.x + 14, w.y - 14); ctx.lineTo(w.x - 14, w.y + 14);
    ctx.stroke();
  }
  if (S.cursor.show && S.cursor.side === side && S.playing && !S.paused) {
    const { x, y } = S.cursor;
    ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 36, y); ctx.lineTo(x - 14, y); ctx.moveTo(x + 14, y); ctx.lineTo(x + 36, y);
    ctx.moveTo(x, y - 36); ctx.lineTo(x, y - 14); ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 36);
    ctx.stroke();
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
  }
}
function render() { drawPanel(ctxL, 0); drawPanel(ctxR, 1); }

function fmt(t) { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
function updateHud() {
  const lvl = LEVELS[S.level];
  const left = lvl.diffs.length - S.found.size;
  $('counter').innerHTML = left + ' <small>LEFT</small>';
  $('levelName').textContent = 'Postcard ' + (S.level + 1) + ' of ' + LEVELS.length + ' · ' + lvl.name;
  $('capLeft').textContent = lvl.caption;
  $('timerVal').textContent = fmt(S.timeLeft);
  $('timerVal').className = 'val' + (S.timeLeft <= 20 && S.playing ? ' low' : '');
  const fill = $('timerfill');
  fill.style.width = Math.max(0, 100 * S.timeLeft / lvl.time) + '%';
  fill.className = S.timeLeft <= 20 ? 'low' : '';
  $('scoreVal').textContent = S.score;
  $('comboVal').textContent = '×' + S.combo;
  $('hintBtn').textContent = '🔍 Hint (' + S.hints + ')';
  $('hintBtn').disabled = S.hints <= 0 || !S.playing;
  $('stamps').innerHTML = lvl.diffs.map(d =>
    '<div class="stampdot' + (S.found.has(d.id) ? ' got' : '') + '">✓</div>').join('');
}
function message(txt) { $('message').textContent = txt; }

// ---------- flow ----------
function startLevel(n, keepScore = false) {
  S.level = n; S.found = new Set(); S.combo = 1; S.streak = 0; S.mistakes = 0;
  S.hints = 3; S.timeLeft = LEVELS[n].time; S.playing = true; S.paused = false;
  S.over = false; S.hintId = null; S.wrong = [];
  if (!keepScore) S.score = 0;
  hideOverlay();
  message('Find ' + LEVELS[n].diffs.length + ' differences on ' + LEVELS[n].name + '!');
  render(); updateHud();
}
function starsFor() {
  const frac = S.timeLeft / LEVELS[S.level].time;
  if (S.mistakes <= 1 && frac > .35) return 3;
  if (S.mistakes <= 4 && frac > .12) return 2;
  return 1;
}
function winLevel() {
  S.playing = false; S.over = true;
  const bonus = Math.ceil(S.timeLeft) * 10;
  S.score += bonus;
  const stars = starsFor();
  save.stars[S.level] = Math.max(save.stars[S.level] || 0, stars);
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, S.level + 2));
  save.best = Math.max(save.best, S.score);
  persist(); sfx.win(); render(); updateHud();
  const last = S.level === LEVELS.length - 1;
  const totalStars = LEVELS.reduce((a, _, i) => a + (save.stars[i] || 0), 0);
  showCard(
    '<h2>' + (last ? '🏆 Album Complete!' : '✉️ Postcard Stamped!') + '</h2>' +
    '<div id="stars">' + '★'.repeat(stars) + '<span class="off">' + '★'.repeat(3 - stars) + '</span></div>' +
    '<p>' + LEVELS[S.level].name + ' solved with ' + fmt(S.timeLeft) + ' to spare.<br>' +
    'Time bonus +' + bonus + ' · Score <b>' + S.score + '</b>' +
    (last ? '<br>Collector total: ' + totalStars + ' of ' + LEVELS.length * 3 + ' stars.' : '') + '</p>' +
    '<div class="row">' +
    (last ? '' : '<button class="primary" id="nextBtn">Next Postcard →</button>') +
    '<button id="againBtn">Replay</button><button id="albumBtn">Album</button></div>');
  if (!last) $('nextBtn').onclick = () => { sfx.click(); startLevel(S.level + 1, true); };
  $('againBtn').onclick = () => { sfx.click(); startLevel(S.level); };
  $('albumBtn').onclick = () => { sfx.click(); showTitle(); };
}
function loseLevel() {
  S.playing = false; S.over = true; sfx.lose(); render(); updateHud();
  const left = LEVELS[S.level].diffs.length - S.found.size;
  showCard(
    '<h2>📮 Missed the Post!</h2>' +
    '<p>The clock ran out on ' + LEVELS[S.level].name + ' with <b>' + left +
    '</b> difference' + (left === 1 ? '' : 's') + ' still hiding.<br>Score <b>' + S.score + '</b></p>' +
    '<div class="row"><button class="primary" id="retryBtn">Try Again</button>' +
    '<button id="albumBtn">Album</button></div>');
  $('retryBtn').onclick = () => { sfx.click(); startLevel(S.level); };
  $('albumBtn').onclick = () => { sfx.click(); showTitle(); };
}
function showCard(html) { $('card').innerHTML = html; $('overlay').classList.add('show'); }
function hideOverlay() { $('overlay').classList.remove('show'); }
function showTitle() {
  S.playing = false;
  const grid = LEVELS.map((l, i) => {
    const locked = i + 1 > save.unlocked;
    const st = save.stars[i] || 0;
    return '<button class="lvlbtn" data-lvl="' + i + '"' + (locked ? ' disabled' : '') + '>' +
      '<span class="num">' + (locked ? '🔒' : i + 1) + '</span>' + l.name +
      '<br><span class="st">' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</span>' +
      '<br>' + l.diffs.length + ' diffs</button>';
  }).join('');
  showCard(
    '<h1>Twin <span class="amp">Postcards</span></h1>' +
    '<p>Six souvenir postcards arrived in pairs — and somebody has been ' +
    '<b>retouching</b> the right-hand copy of each one.<br>' +
    'Click every difference on either picture before the postmark clock runs out. ' +
    'Wrong clicks cost 4 seconds!</p>' +
    '<div id="levelGrid">' + grid + '</div>' +
    '<div class="row"><button class="primary" id="playBtn">▶ Start Stamping</button></div>' +
    '<p class="keys">Mouse / touch: click a difference · Arrows or WASD: move magnifier · ' +
    'Tab/Q: switch side · Enter: stamp · H: hint · P: pause · M: mute' +
    (save.best ? '<br>Best score: ' + save.best : '') + '</p>');
  $('playBtn').onclick = () => { sfx.click(); startLevel(Math.min(save.unlocked, LEVELS.length) - 1); };
  document.querySelectorAll('.lvlbtn').forEach(b => {
    b.onclick = () => { sfx.click(); startLevel(Number(b.dataset.lvl)); };
  });
  render(); updateHud();
}

// ---------- input ----------
function guess(side, x, y) {
  if (!S.playing || S.paused || S.over) return;
  const lvl = LEVELS[S.level];
  let best = null, bestDist = 1e9;
  for (const d of lvl.diffs) {
    if (S.found.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    S.found.add(best.id);
    S.streak++; S.combo = Math.min(5, 1 + Math.floor(S.streak / 3));
    const pts = 100 * S.combo;
    S.score += pts;
    if (S.hintId === best.id) S.hintId = null;
    sfx.found();
    const left = lvl.diffs.length - S.found.size;
    message('✓ ' + best.label + '! +' + pts + (left ? ' — ' + left + ' to go.' : ''));
    render(); updateHud();
    if (left === 0) setTimeout(winLevel, 450);
  } else {
    S.mistakes++; S.streak = 0; S.combo = 1;
    S.score = Math.max(0, S.score - 50);
    S.timeLeft = Math.max(0, S.timeLeft - 4);
    S.wrong.push({ side, x, y, at: performance.now() });
    sfx.wrong();
    message('✗ Ink blot! That spot is identical. −4s, −50 pts.');
    render(); updateHud();
    setTimeout(render, 700);
    if (S.timeLeft <= 0) loseLevel();
  }
}
function panelClick(side) {
  return ev => {
    const r = (side === 0 ? cvL : cvR).getBoundingClientRect();
    guess(side, (ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height);
  };
}
cvL.addEventListener('click', panelClick(0));
cvR.addEventListener('click', panelClick(1));

function useHint() {
  if (!S.playing || S.paused || S.hints <= 0) return;
  const left = LEVELS[S.level].diffs.filter(d => !S.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  S.hints--; S.hintId = d.id; S.hintUntil = performance.now() + 2600;
  S.score = Math.max(0, S.score - 30);
  sfx.hint(); message('🔍 The magnifier glints somewhere… (−30 pts)');
  render(); updateHud();
}
function togglePause() {
  if (!S.playing || S.over) return;
  S.paused = !S.paused;
  $('pauseBtn').textContent = S.paused ? 'Resume' : 'Pause';
  if (S.paused) {
    showCard('<h2>⏸ Paused</h2><p>The postcards wait patiently.</p>' +
      '<div class="row"><button class="primary" id="resumeBtn">Resume</button>' +
      '<button id="albumBtn">Album</button></div>');
    $('resumeBtn').onclick = togglePause;
    $('albumBtn').onclick = () => { S.paused = false; $('pauseBtn').textContent = 'Pause'; showTitle(); };
  } else hideOverlay();
  render();
}
$('hintBtn').onclick = useHint;
$('pauseBtn').onclick = togglePause;
$('restartBtn').onclick = () => { sfx.click(); startLevel(S.level); };
$('menuBtn').onclick = () => { sfx.click(); showTitle(); };
$('muteBtn').onclick = () => {
  S.muted = !S.muted;
  $('muteBtn').textContent = 'Sound: ' + (S.muted ? 'off' : 'on');
};

document.addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === 'tab' || k === 'q') { ev.preventDefault(); S.cursor.side = 1 - S.cursor.side; S.cursor.show = true; render(); return; }
  if (k === 'h') { useHint(); return; }
  if (k === 'p' || k === 'escape') { togglePause(); return; }
  if (k === 'm') { $('muteBtn').click(); return; }
  const step = ev.shiftKey ? 6 : 18;
  const moves = { arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step] };
  if (moves[k]) {
    ev.preventDefault(); S.cursor.show = true;
    S.cursor.x = Math.min(W - 4, Math.max(4, S.cursor.x + moves[k][0]));
    S.cursor.y = Math.min(H - 4, Math.max(4, S.cursor.y + moves[k][1]));
    render(); return;
  }
  if (k === 'enter' || k === ' ') {
    if (S.playing && !$('overlay').classList.contains('show')) {
      ev.preventDefault(); S.cursor.show = true;
      guess(S.cursor.side, S.cursor.x, S.cursor.y);
    }
  }
});

// ---------- main loop ----------
function loop(ts) {
  const dt = Math.min(.1, (ts - S.lastTick) / 1000 || 0);
  S.lastTick = ts;
  if (S.playing && !S.paused && !S.frozen) {
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; updateHud(); loseLevel(); }
    else updateHud();
    if (S.hintId && ts > S.hintUntil) { S.hintId = null; render(); }
    else if (S.hintId) render();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ---------- screenshot staging (?shot=cover|title|level|win) ----------
function stageShot() {
  S.frozen = true;
  if (shot === 'title') { startLevel(0); S.frozen = true; showTitle(); return; }
  if (shot === 'level') {
    startLevel(4); S.frozen = true;
    LEVELS[4].diffs.slice(0, 4).forEach(d => S.found.add(d.id));
    S.score = 1450; S.combo = 2; S.timeLeft = 96;
    message('✓ The clock tells a different time! +200 — 6 to go.');
  } else if (shot === 'win') {
    startLevel(0); S.frozen = true;
    LEVELS[0].diffs.forEach(d => S.found.add(d.id));
    S.score = 2100; S.timeLeft = 71; S.mistakes = 1;
    render(); updateHud(); winLevel(); S.frozen = true;
    return;
  } else { // cover
    startLevel(0); S.frozen = true;
    LEVELS[0].diffs.slice(0, 3).forEach(d => S.found.add(d.id));
    S.score = 850; S.combo = 2; S.timeLeft = 83;
    message('✓ The sail turned orange! +200 — 6 to go.');
  }
  render(); updateHud();
}
if (shot) stageShot(); else { startLevel(0); S.playing = false; showTitle(); }

// hooks for automated play-testing
window.__game = {
  state: () => ({ level: S.level, found: [...S.found], left: LEVELS[S.level].diffs.length - S.found.size,
    score: S.score, playing: S.playing, over: S.over, timeLeft: S.timeLeft }),
  diffs: () => LEVELS[S.level].diffs.map(d => ({ id: d.id, x: d.x, y: d.y })),
  levels: LEVELS.map(l => ({ name: l.name, diffs: l.diffs.length })),
};
