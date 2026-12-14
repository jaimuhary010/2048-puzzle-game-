/* 2048 – square-grid game. Vanilla JS, no dependencies. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const board = $('#board'), tilesEl = $('#tiles'), cellsEl = $('#cells');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };

  // ---------- State ----------
  let n = 4, grid = [], score = 0, best = +store.get('best2048', 0);
  let hist = null, won = false, keepPlaying = false, over = false;
  let soundOn = store.get('sound2048', 'on') === 'on';
  let dark = store.get('theme2048', 'light') === 'dark';

  // ---------- Sound (Web Audio, created after first user interaction) ----------
  let ctx = null;
  function audio() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', delay = 0, vol = 0.12) {
    if (!soundOn || !ctx) return;               // no sound before first interaction
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  const sfx = {
    move: () => tone(220, .08, 'triangle'),
    merge: () => { tone(440, .1, 'square', 0, .07); tone(660, .12, 'square', .07, .07); },
    click: () => tone(520, .05, 'sine'),
    over: () => [400, 330, 260, 180].forEach((f, i) => tone(f, .3, 'sawtooth', i * .22, .08)),
    win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .25, 'triangle', i * .12))
  };

  // ---------- Board setup ----------
  function init(size) {
    n = size; board.style.setProperty('--n', n); board.dataset.n = n;
    cellsEl.innerHTML = '<div></div>'.repeat(n * n);
    tilesEl.innerHTML = '';
    grid = Array.from({ length: n }, () => Array(n).fill(null));
    score = 0; hist = null; won = false; keepPlaying = false; over = false;
    spawn(); spawn(); updateUI();
  }

  function makeTile(v, r, c, isNew) {
    const el = document.createElement('div');
    el.className = 'tile' + (isNew ? ' new' : '');
    el.innerHTML = '<i></i>';
    tilesEl.appendChild(el);
    const t = { v, r, c, el, m: false };
    draw(t); return t;
  }
  function draw(t) {
    const d = String(t.v).length;
    t.el.className = t.el.className.replace(/\b(v\w+|d\d)\b/g, '').trim();
    t.el.classList.add(t.v <= 2048 ? 'v' + t.v : 'vbig');
    if (d > 2) t.el.classList.add('d' + d);
    t.el.style.setProperty('--r', t.r); t.el.style.setProperty('--c', t.c);
    t.el.firstChild.textContent = t.v;
  }
  function spawn() {
    const free = [];
    grid.forEach((row, r) => row.forEach((t, c) => { if (!t) free.push([r, c]); }));
    if (!free.length) return;
    const [r, c] = free[Math.floor(Math.random() * free.length)];
    grid[r][c] = makeTile(Math.random() < .9 ? 2 : 4, r, c, true);
  }

  // ---------- Moves ----------
  function move(dir) {
    if (over) return;
    const snap = grid.map(row => row.map(t => (t ? t.v : 0))), prevScore = score;
    // position of the k-th slot in line l, for the chosen direction
    const pos = (l, k) => dir === 'left' ? [l, k] : dir === 'right' ? [l, n - 1 - k] : dir === 'up' ? [k, l] : [n - 1 - k, l];
    let moved = false, gained = 0, merged = false, made2048 = false;
    const gone = [];

    for (let l = 0; l < n; l++) {
      const line = [];
      for (let k = 0; k < n; k++) { const [r, c] = pos(l, k); if (grid[r][c]) line.push(grid[r][c]); grid[r][c] = null; }
      const out = [];
      for (const t of line) {
        const p = out[out.length - 1];
        if (p && p.v === t.v && !p.m) { p.v *= 2; p.m = true; t.into = p; gained += p.v; merged = true; if (p.v === 2048) made2048 = true; gone.push(t); }
        else out.push(t);
      }
      out.forEach((t, k) => {
        const [r, c] = pos(l, k);
        if (t.r !== r || t.c !== c) moved = true;
        t.r = r; t.c = c; grid[r][c] = t;
      });
      gone.forEach(t => { if (t.into) { t.r = t.into.r; t.c = t.into.c; } });
    }
    if (!moved && !merged) return;                  // invalid move: no new tile

    hist = { snap, score: prevScore };
    score += gained;
    gone.forEach(t => { t.el.classList.add('gone'); draw(t); setTimeout(() => t.el.remove(), 140); });
    grid.forEach(row => row.forEach(t => {
      if (!t) return;
      draw(t);
      if (t.m) { t.el.firstChild.style.animation = 'none'; void t.el.offsetWidth; t.el.firstChild.style.animation = ''; t.el.classList.add('merged'); setTimeout(() => t.el.classList.remove('merged'), 250); }
      t.m = false;
    }));
    gone.length = 0;
    setTimeout(spawn, 110);
    merged ? sfx.merge() : sfx.move();
    updateUI();

    if (made2048 && !won && !keepPlaying) { won = true; setTimeout(() => showOverlay('win'), 400); }
    else setTimeout(() => { if (!canMove()) { over = true; showOverlay('over'); } }, 300);
  }

  function canMove() {
    // Check after the pending spawn: count existing tiles, spawn adds one if space
    let tiles = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const t = grid[r][c]; if (!t) return true; tiles++;
      if (c < n - 1 && grid[r][c + 1] && grid[r][c + 1].v === t.v) return true;
      if (r < n - 1 && grid[r + 1][c] && grid[r + 1][c].v === t.v) return true;
    }
    return false;
  }
  
  function customConfirm(msg, yesLabel = 'OK') {
    return new Promise(resolve => {
      const m = $('#confirmModal');
      $('#confirmText').textContent = msg;
      $('#confirmYes').textContent = yesLabel;
      m.hidden = false;
      const close = r => { m.hidden = true; resolve(r); };
      $('#confirmYes').onclick = () => close(true);
      $('#confirmNo').onclick = () => close(false);
    });
  }

  // ---------- Undo / Restart ----------
  function undo() {
    if (!hist || over) return;
    tilesEl.innerHTML = '';
    grid = hist.snap.map((row, r) => row.map((v, c) => (v ? makeTile(v, r, c, false) : null)));
    score = hist.score; hist = null; updateUI();
  }
    async function restart(force) {
    if (!force && score > 0 && !over && !(await customConfirm('Restart the current game?', 'Restart'))) return;
    hideOverlay(); init(n);
    }

  // ---------- UI ----------
  function updateUI() {
    if (score > best) { best = score; store.set('best2048', best); }
    $('#score').textContent = score; $('#best').textContent = best;
  }
  function showOverlay(type) {
    const ov = $('#overlay');
    $('#ovTitle').textContent = type === 'win' ? 'YOU WIN!' : 'GAME OVER';
    $('#ovScore').textContent = score;
    $('#btnContinue').hidden = type !== 'win';
    const box = $('#confetti'); box.innerHTML = '';
    if (type === 'win') {
      const colors = ['#f2c40f', '#ff7a6b', '#9b5de5', '#2bb3b8', '#3f7cf4'];
      for (let i = 0; i < 50; i++) {
        const p = document.createElement('i');
        p.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 5]};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random()}s`;
        box.appendChild(p);
      }
      sfx.win();
    } else sfx.over();
    ov.hidden = false; $('#btnAgain').focus();
  }
  function hideOverlay() { $('#overlay').hidden = true; }

  function setSize(size) {
    document.querySelectorAll('.sizes button').forEach((b, i) => {
      const on = +b.dataset.size === size; b.classList.toggle('on', on);
      if (on) $('#pill').style.transform = `translateX(${i * 100}%)`;
    });
    hideOverlay(); init(size);
  }
  function applySound() { $('#btnSound').setAttribute('aria-pressed', soundOn); }
  function applyTheme() { document.body.classList.toggle('dark', dark); }

  // ---------- Events ----------
  document.addEventListener('pointerdown', audio, { once: true });
  document.addEventListener('keydown', e => {
    audio();
    const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' };
    const dir = map[e.key] || map[e.key.toLowerCase()];
    if (dir && !$('#overlay').hidden === false) { e.preventDefault(); move(dir); }
  });
  // Swipe support
  let sx, sy;
  board.addEventListener('touchstart', e => { audio(); sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  board.addEventListener('touchend', e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    sx = null;
  }, { passive: true });
  board.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  document.querySelectorAll('.sizes button').forEach(b => b.addEventListener('click', () => { audio(); sfx.click(); setSize(+b.dataset.size); }));
  $('#btnUndo').addEventListener('click', () => { audio(); sfx.click(); undo(); });
  $('#btnRestart').addEventListener('click', () => { audio(); sfx.click(); restart(false); });
  $('#btnAgain').addEventListener('click', () => { sfx.click(); restart(true); });
  $('#btnContinue').addEventListener('click', () => { sfx.click(); keepPlaying = true; hideOverlay(); });
  $('#btnSound').addEventListener('click', () => { audio(); soundOn = !soundOn; store.set('sound2048', soundOn ? 'on' : 'off'); applySound(); sfx.click(); });
  $('#btnTheme').addEventListener('click', () => { audio(); sfx.click(); dark = !dark; store.set('theme2048', dark ? 'dark' : 'light'); applyTheme(); });
    $('#btnSettings').addEventListener('click', async () => {
    audio(); sfx.click();
    if (await customConfirm('Reset your best score to 0?', 'Reset')) { best = 0; store.set('best2048', 0); updateUI(); }
  });
  // FAQ accordion
  document.querySelectorAll('.faq .q').forEach(q => q.addEventListener('click', () => {
    q.setAttribute('aria-expanded', q.getAttribute('aria-expanded') !== 'true');
  }));

  // Mobile slide menu: open / close
  const header = $('.site-header'), menuBtn = $('#menuBtn');
  function toggleMenu(open) {
    header.classList.toggle('menu-open', open);
    document.body.classList.toggle('no-scroll', open);
    menuBtn.setAttribute('aria-expanded', open);
  }
  menuBtn.addEventListener('click', () => toggleMenu(true));
  $('#menuClose').addEventListener('click', () => toggleMenu(false));
  $('#menuBackdrop').addEventListener('click', () => toggleMenu(false));
  document.querySelectorAll('.main-nav a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });
  window.addEventListener('resize', () => { if (innerWidth > 768) toggleMenu(false); });

  $('#year').textContent = new Date().getFullYear();
  applySound(); applyTheme(); setSize(4);
})();
