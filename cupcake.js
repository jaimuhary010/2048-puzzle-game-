(() => {
  'use strict';

  /* =========================================================
     Constants & Game Data
     ========================================================= */
  const GRID_SIZES = [4, 5, 6];
  const MAX_LEVEL = 8;
  const STORAGE = {
    game: 'cupcakeMatch_game_v1',
    best: 'cupcakeMatch_best_v1',
    grid: 'cupcakeMatch_grid_v1',
    sound: 'cupcakeMatch_sound_v1',
    theme: 'cupcakeMatch_theme_v1'
  };

  const LEVEL_NAMES = {
    1: 'Pink Cherry Cupcake',
    2: 'Chocolate Swirl Cupcake',
    3: 'Blue Star Cupcake',
    4: 'Pink Berry Cupcake',
    5: 'Vanilla Heart Cupcake',
    6: 'Purple Heart Cupcake',
    7: 'Green Lime Cupcake',
    8: 'Grand Golden Cupcake'
  };

  const TILE_BG = {
    1: '#fbd2e8',
    2: '#fde8c4',
    3: '#dfe3ff',
    4: '#fcd6ee',
    5: '#fff0b8',
    6: '#e6d6ff',
    7: '#dff7d8',
    8: '#ffe9a8'
  };

  /* =========================================================
     Original Inline SVG Cupcake Art (No external assets)
     ========================================================= */
  const CUPCAKE_PALETTES = {
    1: { dark: '#f04da3', base: '#ff7ac5', mid: '#ff9ed4', light: '#ffc2e4', stroke: '#c7287f', wrap: '#f5a623', wrapDark: '#d9820f' },
    2: { dark: '#4a220f', base: '#6b371b', mid: '#7f4726', light: '#965b36', stroke: '#321306', wrap: '#f5a623', wrapDark: '#d9820f' },
    3: { dark: '#1f82e8', base: '#3ba7ff', mid: '#5cbaff', light: '#8dd2ff', stroke: '#1363bd', wrap: '#f5a623', wrapDark: '#d9820f' },
    4: { dark: '#eb55ac', base: '#ff7ac7', mid: '#ff9bd5', light: '#ffc0e6', stroke: '#c23688', wrap: '#f5a623', wrapDark: '#d9820f' },
    5: { dark: '#f7dca8', base: '#fff0d4', mid: '#fff6e6', light: '#ffffff', stroke: '#d4ac63', wrap: '#f5a623', wrapDark: '#d9820f' },
    6: { dark: '#7344e0', base: '#9268ff', mid: '#a985ff', light: '#c6abff', stroke: '#532bb5', wrap: '#f5a623', wrapDark: '#d9820f' },
    7: { dark: '#55bf34', base: '#76dc52', mid: '#92e873', light: '#b8f29f', stroke: '#3a9220', wrap: '#f5a623', wrapDark: '#d9820f' },
    8: { dark: '#d99b00', base: '#ffd147', mid: '#ffe27a', light: '#fff2b8', stroke: '#b87e00', wrap: '#ffcc33', wrapDark: '#e0a014' }
  };

  const SPRINKLES = {
    1: [[38, 44, '#4dd0ff', -25], [46, 49, '#ffe066', 20], [56, 46, '#ffffff', 35], [64, 41, '#c084fc', -15], [49, 37, '#4dd0ff', 10]],
    2: [[38, 42, '#ffd166', -30], [46, 48, '#ff9ed2', 25], [57, 44, '#ffd166', 40], [63, 38, '#ffffff', -10], [50, 36, '#ff9ed2', 15]],
    3: [[38, 44, '#ffffff', -20], [47, 50, '#ffe066', 30], [58, 45, '#ff9ed2', -30], [64, 40, '#ffffff', 15], [49, 36, '#ffe066', -10]],
    4: [[38, 44, '#ffffff', -25], [46, 49, '#ffe066', 20], [57, 45, '#c084fc', 35], [64, 40, '#ffffff', -15], [49, 37, '#4dd0ff', 10]],
    5: [[38, 44, '#ff7ac5', -25], [47, 49, '#ffd93d', 20], [57, 45, '#ff3366', 35], [64, 40, '#ff7ac5', -15], [49, 37, '#ffd93d', 10]],
    6: [[38, 44, '#ffe066', -25], [46, 49, '#ffffff', 20], [57, 45, '#4dd0ff', 35], [64, 40, '#ffe066', -15], [49, 37, '#ffffff', 10]],
    7: [[38, 44, '#ffffff', -25], [46, 49, '#ffe066', 20], [57, 45, '#ff7ac5', 35], [64, 40, '#ffffff', -15], [49, 37, '#4dd0ff', 10]],
    8: [[37, 43, '#ff3366', -25], [46, 48, '#4db5ff', 20], [57, 45, '#ffffff', 35], [64, 39, '#c084fc', -15], [49, 36, '#ffd93d', 10]]
  };

  function makeSprinkles(level) {
    return (SPRINKLES[level] || [])
      .map(([x, y, c, rot]) => `<rect x="${x}" y="${y}" width="4.2" height="2" rx="1" fill="${c}" transform="rotate(${rot} ${x} ${y})"/>`)
      .join('');
  }

  function makeTopping(level) {
    switch (level) {
      case 1: // Cherry
        return `<path d="M50 17 Q52 8 59 7" fill="none" stroke="#6b3a1e" stroke-width="2.4" stroke-linecap="round"/>
                <circle cx="50" cy="18.5" r="7.2" fill="#ef233c" stroke="#b80f28" stroke-width="1.4"/>
                <ellipse cx="47.8" cy="16.2" rx="2.2" ry="1.5" fill="#ffffff" opacity="0.65" transform="rotate(-25 47.8 16.2)"/>`;
      case 2: // Chocolate peak + chips
        return `<path d="M41 23 Q45 13 50 17 Q55 12 59 23 Q54 26 50 24.5 Q46 26 41 23 Z" fill="#4a220f" stroke="#2f1408" stroke-width="1.2"/>
                <circle cx="45" cy="18.5" r="1.7" fill="#2f1408"/>
                <circle cx="54.5" cy="17.5" r="1.7" fill="#2f1408"/>`;
      case 3: // Yellow star
        return `<polygon points="50,7 53.6,15 62.2,16 55.8,21.8 57.6,30.4 50,26.2 42.4,30.4 44.2,21.8 37.8,16 46.4,15" fill="#ffd93d" stroke="#d99b00" stroke-width="1.4" stroke-linejoin="round"/>`;
      case 4: // Pink berry
        return `<circle cx="50" cy="18" r="7.5" fill="#ff3d9a" stroke="#c4196d" stroke-width="1.4"/>
                <circle cx="47.5" cy="15.5" r="2.2" fill="#ffd1e8" opacity="0.8"/>
                <path d="M50 10.5 Q52 7 56 8" fill="none" stroke="#3a9220" stroke-width="2" stroke-linecap="round"/>`;
      case 5: // Red heart
        return `<path d="M50 25 C43 20 39.5 16.5 39.5 13.2 C39.5 10.2 41.8 8.5 44.2 8.5 C46.2 8.5 48.2 9.8 50 11.8 C51.8 9.8 53.8 8.5 55.8 8.5 C58.2 8.5 60.5 10.2 60.5 13.2 C60.5 16.5 57 20 50 25 Z" fill="#ff3366" stroke="#c81542" stroke-width="1.4"/>`;
      case 6: // Red heart + shine
        return `<path d="M50 25 C43 20 39.5 16.5 39.5 13.2 C39.5 10.2 41.8 8.5 44.2 8.5 C46.2 8.5 48.2 9.8 50 11.8 C51.8 9.8 53.8 8.5 55.8 8.5 C58.2 8.5 60.5 10.2 60.5 13.2 C60.5 16.5 57 20 50 25 Z" fill="#ff3366" stroke="#c81542" stroke-width="1.4"/>
                <ellipse cx="45.5" cy="11.8" rx="1.5" ry="1" fill="#fff" opacity="0.7" transform="rotate(-25 45.5 11.8)"/>`;
      case 7: // Green lime/berry
        return `<circle cx="50" cy="18" r="7.4" fill="#3fcf3f" stroke="#248f24" stroke-width="1.4"/>
                <circle cx="47.6" cy="15.6" r="2" fill="#b8f29f" opacity="0.75"/>
                <path d="M50 10.5 Q53 6.5 58 8.5 Q54 11.5 50 10.5 Z" fill="#2f9e2f"/>`;
      case 8: // Grand Crown + Gems
        return `<path d="M35 25 L38.5 11.5 L44.5 19 L50 7.5 L55.5 19 L61.5 11.5 L65 25 Z" fill="#ffd93d" stroke="#b87e00" stroke-width="1.5" stroke-linejoin="round"/>
                <circle cx="50" cy="19" r="2.3" fill="#ff3366"/>
                <circle cx="41.5" cy="20.5" r="1.6" fill="#3ba7ff"/>
                <circle cx="58.5" cy="20.5" r="1.6" fill="#3ba7ff"/>
                <path d="M22 22 L24 26 M78 22 L76 26 M28 12 L29 16 M72 12 L71 16" stroke="#fff3b0" stroke-width="2.2" stroke-linecap="round"/>`;
      default:
        return '';
    }
  }

  function createCupcakeSVG(level) {
    const p = CUPCAKE_PALETTES[level] || CUPCAKE_PALETTES[1];
    const isGrand = level === 8;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M27 53 L73 53 L67.5 90 Q66.8 93 63.5 93 L36.5 93 Q33.2 93 32.5 90 Z" fill="${p.wrap}" stroke="${isGrand ? '#b87e00' : '#c9740f'}" stroke-width="1.8"/>
      <path d="M50 53 L73 53 L67.5 90 Q66.8 93 63.5 93 L50 93 Z" fill="${p.wrapDark}" opacity="0.48"/>
      <path d="M36 55 L38.5 91 M43.5 55 L44.8 92 M50 55 L50 92 M56.5 55 L55.2 92 M64 55 L61.5 91" stroke="${isGrand ? '#b87e00' : '#a85a08'}" stroke-width="1.4" opacity="0.42" stroke-linecap="round"/>
      <path d="M28 53 Q50 57 72 53" fill="none" stroke="#fff0b8" stroke-width="2.2" opacity="0.85" stroke-linecap="round"/>
      <path d="M24 48 Q22 36 34 34 Q37 24 50 25 Q63 24 66 34 Q78 36 76 48 Q74 58 50 59 Q26 58 24 48 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.6"/>
      <path d="M26 46 Q25 37 35 35 Q38 26 50 27 Q62 26 65 35 Q75 37 74 46 Q72 55 50 56 Q28 55 26 46 Z" fill="${p.base}"/>
      <ellipse cx="50" cy="40" rx="21" ry="11" fill="${p.mid}" opacity="0.9"/>
      <ellipse cx="50" cy="30" rx="15" ry="8" fill="${p.light}" opacity="0.92"/>
      <path d="M37 33 Q43 29 49 30" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.65" stroke-linecap="round"/>
      ${makeSprinkles(level)}
      ${makeTopping(level)}
    </svg>`;
  }

  const CUPCAKE_SVGS = {};
  for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
    CUPCAKE_SVGS[lvl] = createCupcakeSVG(lvl);
  }

  /* =========================================================
     State
     ========================================================= */
  let gridSize = 5;
  let board = [];
  let score = 0;
  let bestScore = 0;
  let hasWon = false;
  let undoStack = [];
  let soundEnabled = true;
  let audioCtx = null;
  let scoreGainPending = false;

  /* =========================================================
     DOM References
     ========================================================= */
  const els = {};

  function cacheDom() {
    els.menuToggle = document.getElementById('menu-toggle');
    els.navMenu = document.getElementById('nav-menu');
    els.heroCupcake = document.getElementById('hero-cupcake');
    els.navBrandCupcake = document.getElementById('nav-brand-cupcake');
    els.footerCupcake = document.getElementById('footer-cupcake');
    els.settingsBtn = document.getElementById('settings-btn');
    els.themeBtn = document.getElementById('theme-btn');
    els.soundBtn = document.getElementById('sound-btn');
    els.scoreCard = document.getElementById('score-card');
    els.bestScoreCard = document.getElementById('best-score-card');
    els.scoreValue = document.getElementById('score-value');
    els.bestScoreValue = document.getElementById('best-score-value');
    els.gameBoard = document.getElementById('game-board');
    els.boardGrid = document.getElementById('board-grid');
    els.undoBtn = document.getElementById('undo-btn');
    els.restartBtn = document.getElementById('restart-btn');
    els.evolutionStrip = document.getElementById('evolution-strip');
    els.settingsModal = document.getElementById('settings-modal');
    els.settingsCloseBtn = document.getElementById('settings-close-btn');
    els.gridButtons = document.getElementById('grid-buttons');
    els.settingsSoundToggle = document.getElementById('settings-sound-toggle');
    els.settingsDarkToggle = document.getElementById('settings-dark-toggle');
    els.settingsRestartBtn = document.getElementById('settings-restart-btn');
    els.settingsDoneBtn = document.getElementById('settings-done-btn');
    els.winModal = document.getElementById('win-modal');
    els.winScore = document.getElementById('win-score');
    els.winBest = document.getElementById('win-best');
    els.winPlayAgainBtn = document.getElementById('win-play-again-btn');
    els.winContinueBtn = document.getElementById('win-continue-btn');
    els.gameoverModal = document.getElementById('gameover-modal');
    els.gameoverCupcake = document.getElementById('gameover-cupcake');
    els.gameoverScore = document.getElementById('gameover-score');
    els.gameoverBest = document.getElementById('gameover-best');
    els.gameoverTryAgainBtn = document.getElementById('gameover-try-again-btn');
    els.gameoverMainMenuBtn = document.getElementById('gameover-main-menu-btn');
    els.currentYear = document.getElementById('current-year');
  }

  /* =========================================================
     Sound Engine (Web Audio API – No external files)
     ========================================================= */
  function ensureAudioUnlocked() {
    if (!soundEnabled) return null;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (err) {
      return null;
    }
  }

  function playTone(freq, duration, type = 'sine', volume = 0.1, delay = 0, endFreq = null) {
    if (!soundEnabled) return;
    const ctx = ensureAudioUnlocked();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (err) {
      /* ignore audio errors */
    }
  }

  function playClick() {
    playTone(680, 0.055, 'triangle', 0.07, 0, 880);
  }

  function playMove() {
    playTone(230, 0.055, 'sine', 0.06, 0, 270);
  }

  function playMerge() {
    playTone(440, 0.09, 'triangle', 0.09, 0);
    playTone(660, 0.1, 'triangle', 0.09, 0.06);
    playTone(880, 0.12, 'sine', 0.08, 0.12);
  }

  function playScoreChime() {
    playTone(1046, 0.11, 'sine', 0.06, 0);
  }

  function playInvalid() {
    playTone(160, 0.08, 'square', 0.035, 0, 130);
  }

  function playUndo() {
    playTone(520, 0.09, 'triangle', 0.07, 0, 360);
  }

  function playRestart() {
    playTone(320, 0.07, 'triangle', 0.07, 0);
    playTone(480, 0.08, 'triangle', 0.07, 0.06);
    playTone(400, 0.1, 'sine', 0.06, 0.13);
  }

  function playWin() {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((f, i) => {
      playTone(f, 0.22, 'triangle', 0.1, i * 0.12);
    });
    playTone(523, 0.55, 'sine', 0.07, 0.62);
    playTone(659, 0.55, 'sine', 0.07, 0.62);
    playTone(784, 0.55, 'sine', 0.07, 0.62);
  }

  function playGameOver() {
    const notes = [392, 330, 262, 196];
    notes.forEach((f, i) => {
      playTone(f, 0.22, 'triangle', 0.08, i * 0.16);
    });
  }

  /* =========================================================
     Utility & Board Helpers
     ========================================================= */
  function cloneBoard(src = board) {
    return src.map(row => row.slice());
  }

  function createEmptyBoard(size) {
    return Array.from({ length: size }, () => Array(size).fill(0));
  }

  function addRandomTile() {
    const empties = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (board[r][c] === 0) empties.push({ r, c });
      }
    }
    if (empties.length === 0) return null;
    const pos = empties[Math.floor(Math.random() * empties.length)];
    const level = Math.random() < 0.85 ? 1 : 2;
    board[pos.r][pos.c] = level;
    return pos;
  }

  function hasValidMoves() {
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (board[r][c] === 0) return true;
        if (c + 1 < gridSize && board[r][c] === board[r][c + 1]) return true;
        if (r + 1 < gridSize && board[r][c] === board[r + 1][c]) return true;
      }
    }
    return false;
  }

  /* =========================================================
     Rendering
     ========================================================= */
  function renderBoard(options = {}) {
    const { mergedPositions = [], newTilePos = null, spawnAll = false } = options;
    els.boardGrid.style.setProperty('--grid-size', gridSize);
    els.boardGrid.innerHTML = '';

    const frag = document.createDocumentFragment();
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const level = board[r][c];
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.dataset.row = String(r);
        tile.dataset.col = String(c);

        if (level > 0) {
          tile.style.backgroundColor = TILE_BG[level] || TILE_BG[1];
          tile.innerHTML = CUPCAKE_SVGS[level] || CUPCAKE_SVGS[1];
          tile.setAttribute('aria-label', `Level ${level} ${LEVEL_NAMES[level]}`);
          tile.classList.add(`level-${level}`);

          const isMerged = mergedPositions.some(p => p.r === r && p.c === c);
          if (isMerged) tile.classList.add('tile-merged');

          if (spawnAll || (newTilePos && newTilePos.r === r && newTilePos.c === c)) {
            tile.classList.add('tile-new');
          }
        } else {
          tile.classList.add('tile-empty');
          tile.setAttribute('aria-hidden', 'true');
        }
        frag.appendChild(tile);
      }
    }
    els.boardGrid.appendChild(frag);

    els.gameBoard.setAttribute(
      'aria-label',
      `Cupcake Match ${gridSize} by ${gridSize} game board. Swipe or use arrow keys to move cupcakes.`
    );
  }

  function updateScoreUI(animate = false) {
    els.scoreValue.textContent = String(score);
    els.bestScoreValue.textContent = String(bestScore);
    if (animate && scoreGainPending) {
      animateScoreCard(els.scoreCard);
      scoreGainPending = false;
    }
  }

  function animateScoreCard(cardEl) {
    if (!cardEl) return;
    cardEl.classList.remove('bump');
    void cardEl.offsetWidth;
    cardEl.classList.add('bump');
  }

  /* =========================================================
     Persistence
     ========================================================= */
  function saveGame() {
    const state = {
      gridSize,
      board,
      score,
      bestScore,
      hasWon,
      undoStack: undoStack.slice(-10)
    };
    try {
      localStorage.setItem(STORAGE.game, JSON.stringify(state));
      localStorage.setItem(STORAGE.best, String(bestScore));
      localStorage.setItem(STORAGE.grid, String(gridSize));
    } catch (err) {
      /* localStorage unavailable/full */
    }
  }

  function loadSavedGame() {
    try {
      const raw = localStorage.getItem(STORAGE.game);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.board)) return false;

      const size = GRID_SIZES.includes(data.gridSize) ? data.gridSize : 5;
      if (data.board.length !== size || data.board.some(row => !Array.isArray(row) || row.length !== size)) {
        return false;
      }

      for (const row of data.board) {
        for (const val of row) {
          if (!Number.isInteger(val) || val < 0 || val > MAX_LEVEL) return false;
        }
      }

      gridSize = size;
      board = data.board.map(row => row.slice());
      score = Number.isFinite(data.score) ? Math.max(0, Math.floor(data.score)) : 0;
      bestScore = Math.max(bestScore, Number.isFinite(data.bestScore) ? Math.floor(data.bestScore) : 0, score);
      hasWon = Boolean(data.hasWon);

      if (Array.isArray(data.undoStack)) {
        undoStack = data.undoStack
          .filter(s => s && Array.isArray(s.board) && s.board.length === size)
          .map(s => ({
            board: s.board.map(row => row.slice()),
            score: Number.isFinite(s.score) ? Math.max(0, Math.floor(s.score)) : 0
          }))
          .slice(-10);
      } else {
        undoStack = [];
      }

      return true;
    } catch (err) {
      return false;
    }
  }

  /* =========================================================
     New Game / Move Logic
     ========================================================= */
  function startNewGame(size = gridSize, playSound = false) {
    if (playSound) playRestart();
    gridSize = GRID_SIZES.includes(size) ? size : 5;
    board = createEmptyBoard(gridSize);
    score = 0;
    hasWon = false;
    undoStack = [];
    scoreGainPending = false;

    addRandomTile();
    addRandomTile();

    saveGame();
    updateScoreUI(false);
    renderBoard({ spawnAll: true });
    updateGridButtonsUI();
    closeModal(els.settingsModal);
  }

  function handleMove(direction) {
    if (anyModalOpen()) return;
    ensureAudioUnlocked();

    const prevBoard = cloneBoard(board);
    const prevScore = score;
    let moved = false;
    let scoreGain = 0;
    const mergedPositions = [];
    let reachedWinThisMove = false;

    if (direction === 'left' || direction === 'right') {
      for (let r = 0; r < gridSize; r++) {
        const row = board[r].slice();
        const isRight = direction === 'right';
        const ordered = isRight ? row.slice().reverse() : row;
        const values = ordered.filter(v => v !== 0);
        const newVals = [];
        let i = 0;

        while (i < values.length) {
          if (i + 1 < values.length && values[i] === values[i + 1]) {
            const newLevel = Math.min(values[i] + 1, MAX_LEVEL);
            newVals.push(newLevel);
            const colIndex = isRight
              ? gridSize - 1 - (newVals.length - 1)
              : newVals.length - 1;
            mergedPositions.push({ r, c: colIndex, level: newLevel });
            scoreGain += 20 * Math.pow(2, newLevel - 1);
            if (newLevel === MAX_LEVEL && values[i] < MAX_LEVEL) reachedWinThisMove = true;
            i += 2;
          } else {
            newVals.push(values[i]);
            i += 1;
          }
        }

        while (newVals.length < gridSize) newVals.push(0);
        const finalRow = isRight ? newVals.reverse() : newVals;

        for (let c = 0; c < gridSize; c++) {
          if (board[r][c] !== finalRow[c]) moved = true;
          board[r][c] = finalRow[c];
        }
      }
    } else {
      for (let c = 0; c < gridSize; c++) {
        const col = [];
        for (let r = 0; r < gridSize; r++) col.push(board[r][c]);
        const isDown = direction === 'down';
        const ordered = isDown ? col.slice().reverse() : col;
        const values = ordered.filter(v => v !== 0);
        const newVals = [];
        let i = 0;

        while (i < values.length) {
          if (i + 1 < values.length && values[i] === values[i + 1]) {
            const newLevel = Math.min(values[i] + 1, MAX_LEVEL);
            newVals.push(newLevel);
            const rowIndex = isDown
              ? gridSize - 1 - (newVals.length - 1)
              : newVals.length - 1;
            mergedPositions.push({ r: rowIndex, c, level: newLevel });
            scoreGain += 20 * Math.pow(2, newLevel - 1);
            if (newLevel === MAX_LEVEL && values[i] < MAX_LEVEL) reachedWinThisMove = true;
            i += 2;
          } else {
            newVals.push(values[i]);
            i += 1;
          }
        }

        while (newVals.length < gridSize) newVals.push(0);
        const finalCol = isDown ? newVals.reverse() : newVals;

        for (let r = 0; r < gridSize; r++) {
          if (board[r][c] !== finalCol[r]) moved = true;
          board[r][c] = finalCol[r];
        }
      }
    }

    if (!moved) {
      playInvalid();
      els.gameBoard.classList.remove('invalid-nudge');
      void els.gameBoard.offsetWidth;
      els.gameBoard.classList.add('invalid-nudge');
      return;
    }

    // Push snapshot before state changes
    undoStack.push({ board: prevBoard, score: prevScore });
    if (undoStack.length > 20) undoStack.shift();

    if (scoreGain > 0) {
      score += scoreGain;
      scoreGainPending = true;
      if (score > bestScore) {
        bestScore = score;
        animateScoreCard(els.bestScoreCard);
      }
    }

    const newTilePos = addRandomTile();
    renderBoard({ mergedPositions, newTilePos });
    updateScoreUI(scoreGain > 0);

    if (mergedPositions.length > 0) {
      playMerge();
      if (scoreGain > 0) setTimeout(playScoreChime, 60);
    } else {
      playMove();
    }

    if (reachedWinThisMove && !hasWon) {
      hasWon = true;
      saveGame();
      setTimeout(() => {
        showWinModal();
        playWin();
      }, 220);
      return;
    }

    saveGame();

    if (!hasValidMoves()) {
      setTimeout(() => {
        showGameOverModal();
        playGameOver();
      }, 300);
    }
  }

  function undoMove() {
    if (anyModalOpen()) return;
    ensureAudioUnlocked();
    if (undoStack.length === 0) {
      playInvalid();
      return;
    }
    const prev = undoStack.pop();
    board = cloneBoard(prev.board);
    score = prev.score;
    playUndo();
    saveGame();
    renderBoard();
    updateScoreUI(false);
  }

  /* =========================================================
     Modals
     ========================================================= */
  function anyModalOpen() {
    return (
      els.settingsModal.classList.contains('active') ||
      els.winModal.classList.contains('active') ||
      els.gameoverModal.classList.contains('active')
    );
  }

  function openModal(modalEl) {
    modalEl.classList.add('active');
    document.body.classList.add('modal-open');
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('active');
    if (!anyModalOpen()) document.body.classList.remove('modal-open');
  }

  function closeAllModals() {
    closeModal(els.settingsModal);
    closeModal(els.winModal);
    closeModal(els.gameoverModal);
  }

  function showWinModal() {
    els.winScore.textContent = String(score);
    els.winBest.textContent = String(bestScore);
    openModal(els.winModal);
  }

  function continueAfterWin() {
    closeModal(els.winModal);
    playClick();
    if (!hasValidMoves()) {
      setTimeout(() => {
        showGameOverModal();
        playGameOver();
      }, 200);
    } else {
      els.gameBoard.focus({ preventScroll: true });
    }
  }

  function showGameOverModal() {
    els.gameoverScore.textContent = String(score);
    els.gameoverBest.textContent = String(bestScore);
    openModal(els.gameoverModal);
  }

  /* =========================================================
     Theme, Sound, Settings UI
     ========================================================= */
  function applyTheme(isDark) {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (els.themeBtn) {
      els.themeBtn.setAttribute('aria-pressed', String(isDark));
      els.themeBtn.title = isDark ? 'Light mode' : 'Dark mode';
    }
    if (els.settingsDarkToggle) {
      els.settingsDarkToggle.setAttribute('aria-checked', String(isDark));
    }
    try {
      localStorage.setItem(STORAGE.theme, isDark ? 'dark' : 'light');
    } catch (err) {}
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(!isDark);
    playClick();
  }

  function applySound(enabled, save = true) {
    soundEnabled = Boolean(enabled);
    if (els.soundBtn) {
      els.soundBtn.classList.toggle('is-muted', !soundEnabled);
      els.soundBtn.setAttribute('aria-pressed', String(soundEnabled));
      els.soundBtn.title = soundEnabled ? 'Sound on' : 'Sound off';
    }
    if (els.settingsSoundToggle) {
      els.settingsSoundToggle.setAttribute('aria-checked', String(soundEnabled));
    }
    if (save) {
      try {
        localStorage.setItem(STORAGE.sound, String(soundEnabled));
      } catch (err) {}
    }
  }

  function toggleSound() {
    applySound(!soundEnabled);
    if (soundEnabled) playClick();
  }

  function updateGridButtonsUI() {
    if (!els.gridButtons) return;
    els.gridButtons.querySelectorAll('.grid-btn').forEach(btn => {
      const size = parseInt(btn.dataset.size, 10);
      btn.setAttribute('aria-pressed', String(size === gridSize));
    });
  }

  function openSettings() {
    ensureAudioUnlocked();
    playClick();
    updateGridButtonsUI();
    openModal(els.settingsModal);
    els.settingsCloseBtn.focus({ preventScroll: true });
  }

  function closeSettings() {
    closeModal(els.settingsModal);
  }

  /* =========================================================
     Evolution Strip & Initial Decor
     ========================================================= */
  function renderEvolutionStrip() {
    if (!els.evolutionStrip) return;
    els.evolutionStrip.innerHTML = '';
    for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
      const item = document.createElement('div');
      item.className = 'evo-item';
      const shortName = lvl === 8 ? 'Grand Cupcake' : LEVEL_NAMES[lvl].replace(' Cupcake', '');
      item.innerHTML = `
        <div class="evo-tile" style="background:${TILE_BG[lvl]}">${CUPCAKE_SVGS[lvl]}</div>
        <span class="evo-level">Level ${lvl}</span>
        <span class="evo-name">${shortName}</span>
      `;
      els.evolutionStrip.appendChild(item);
    }
  }

  function populateStaticDecorations() {
    if (els.heroCupcake) els.heroCupcake.innerHTML = CUPCAKE_SVGS[1];
    if (els.navBrandCupcake) els.navBrandCupcake.innerHTML = CUPCAKE_SVGS[1];
    if (els.footerCupcake) els.footerCupcake.innerHTML = CUPCAKE_SVGS[1];
    if (els.gameoverCupcake) els.gameoverCupcake.innerHTML = CUPCAKE_SVGS[1];
    if (els.currentYear) els.currentYear.textContent = String(new Date().getFullYear());
  }

  /* =========================================================
     Input Handling (Keyboard + Swipe + Mouse Drag)
     ========================================================= */
  function isGameInView() {
    if (!els.gameBoard) return false;
    const rect = els.gameBoard.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.9 && rect.bottom > 0;
  }

  function setupKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllModals();
        closeMobileNav();
        return;
      }

      if (anyModalOpen()) return;
      if (e.target && e.target.matches && e.target.matches('input, textarea, select')) return;

      const keyMap = {
        ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
        w: 'up', s: 'down', a: 'left', d: 'right',
        W: 'up', S: 'down', A: 'left', D: 'right'
      };
      const dir = keyMap[e.key];
      if (!dir) return;

      // Allow normal page scrolling with arrows when game is scrolled out of view
      const boardFocused = document.activeElement === els.gameBoard;
      if (!boardFocused && !isGameInView()) return;

      e.preventDefault();
      handleMove(dir);
    });
  }

  function setupSwipeAndDrag() {
    let touchStartX = null;
    let touchStartY = null;

    els.gameBoard.addEventListener('touchstart', (e) => {
      if (anyModalOpen()) return;
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    els.gameBoard.addEventListener('touchmove', (e) => {
      if (touchStartX === null) return;
      e.preventDefault();
    }, { passive: false });

    els.gameBoard.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      if (anyModalOpen()) {
        touchStartX = touchStartY = null;
        return;
      }
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartX = touchStartY = null;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (Math.max(absX, absY) < 24) return;
      if (absX > absY) {
        handleMove(dx > 0 ? 'right' : 'left');
      } else {
        handleMove(dy > 0 ? 'down' : 'up');
      }
    }, { passive: true });

    // Optional desktop mouse drag support
    let mouseDown = false;
    let mouseStartX = 0;
    let mouseStartY = 0;

    els.gameBoard.addEventListener('mousedown', (e) => {
      if (anyModalOpen()) return;
      mouseDown = true;
      mouseStartX = e.clientX;
      mouseStartY = e.clientY;
    });

    window.addEventListener('mouseup', (e) => {
      if (!mouseDown) return;
      mouseDown = false;
      if (anyModalOpen()) return;
      const dx = e.clientX - mouseStartX;
      const dy = e.clientY - mouseStartY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (Math.max(absX, absY) < 28) return;
      if (absX > absY) {
        handleMove(dx > 0 ? 'right' : 'left');
      } else {
        handleMove(dy > 0 ? 'down' : 'up');
      }
    });
  }
/* =========================================================
     Navigation (Mobile Menu)
     ========================================================= */
  function closeMobileNav() {
    if (!els.navMenu || !els.menuToggle) return;
    els.navMenu.classList.remove('open');
    els.menuToggle.setAttribute('aria-expanded', 'false');
    els.menuToggle.setAttribute('aria-label', 'Open navigation menu');
  }

  function setupNavigation() {
    if (els.menuToggle && els.navMenu) {
      els.menuToggle.addEventListener('click', () => {
        const isOpen = els.navMenu.classList.toggle('open');
        els.menuToggle.setAttribute('aria-expanded', String(isOpen));
        els.menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      });

      els.navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          closeMobileNav();
          playClick();
        });
      });

      document.addEventListener('click', (e) => {
        if (!els.navMenu.classList.contains('open')) return;
        if (els.navMenu.contains(e.target) || els.menuToggle.contains(e.target)) return;
        closeMobileNav();
      });
    }
  }

  /* =========================================================
     Event Bindings
     ========================================================= */
  function setupEvents() {
    // Top icon buttons
    els.settingsBtn.addEventListener('click', openSettings);
    els.themeBtn.addEventListener('click', toggleTheme);
    els.soundBtn.addEventListener('click', toggleSound);

    // Game controls
    els.undoBtn.addEventListener('click', undoMove);
    els.restartBtn.addEventListener('click', () => {
      ensureAudioUnlocked();
      startNewGame(gridSize, true);
      els.gameBoard.focus({ preventScroll: true });
    });

    // Unlock audio on first interaction
    ['pointerdown', 'keydown', 'touchstart'].forEach(evt => {
      window.addEventListener(evt, () => {
        if (soundEnabled) ensureAudioUnlocked();
      }, { once: true, passive: true });
    });

    // Settings modal
    els.settingsCloseBtn.addEventListener('click', () => {
      playClick();
      closeSettings();
    });
    els.settingsDoneBtn.addEventListener('click', () => {
      playClick();
      closeSettings();
    });
    els.settingsModal.addEventListener('click', (e) => {
      if (e.target === els.settingsModal) closeSettings();
    });

    // Grid size buttons
    els.gridButtons.addEventListener('click', (e) => {
      const btn = e.target.closest('.grid-btn');
      if (!btn) return;
      const newSize = parseInt(btn.dataset.size, 10);
      if (!GRID_SIZES.includes(newSize)) return;
      playClick();
      startNewGame(newSize, false);
      closeSettings();
    });

    // Settings toggles
    els.settingsSoundToggle.addEventListener('click', () => {
      toggleSound();
    });

    els.settingsDarkToggle.addEventListener('click', () => {
      toggleTheme();
    });

    els.settingsRestartBtn.addEventListener('click', () => {
      closeSettings();
      startNewGame(gridSize, true);
    });

    // Win modal buttons
    els.winPlayAgainBtn.addEventListener('click', () => {
      closeModal(els.winModal);
      startNewGame(gridSize, true);
    });
    els.winContinueBtn.addEventListener('click', continueAfterWin);

    // Game Over modal buttons
    els.gameoverTryAgainBtn.addEventListener('click', () => {
      closeModal(els.gameoverModal);
      startNewGame(gridSize, true);
    });
    els.gameoverMainMenuBtn.addEventListener('click', () => {
      playClick();
      closeModal(els.gameoverModal);
      startNewGame(gridSize, false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Close settings on Escape handled in keyboard setup
    setupKeyboard();
    setupSwipeAndDrag();
    setupNavigation();
  }

  /* =========================================================
     Preferences & Initialization
     ========================================================= */
  function readPreferences() {
    // Best score
    try {
      const savedBest = parseInt(localStorage.getItem(STORAGE.best) || '0', 10);
      bestScore = Number.isFinite(savedBest) ? Math.max(0, savedBest) : 0;
    } catch (err) {
      bestScore = 0;
    }

    // Sound
    try {
      const s = localStorage.getItem(STORAGE.sound);
      soundEnabled = s === null ? true : s === 'true';
    } catch (err) {
      soundEnabled = true;
    }
    applySound(soundEnabled, false);

    // Theme
    try {
      const t = localStorage.getItem(STORAGE.theme);
      const isDark = t === 'dark';
      applyTheme(isDark);
    } catch (err) {
      applyTheme(false);
    }

    // Preferred grid size
    try {
      const g = parseInt(localStorage.getItem(STORAGE.grid) || '5', 10);
      if (GRID_SIZES.includes(g)) gridSize = g;
    } catch (err) {
      gridSize = 5;
    }
  }

  function init() {
    cacheDom();
    populateStaticDecorations();
    renderEvolutionStrip();
    readPreferences();
    setupEvents();

    const loaded = loadSavedGame();
    if (!loaded || board.flat().every(v => v === 0)) {
      startNewGame(gridSize, false);
    } else {
      renderBoard({ spawnAll: true });
      updateScoreUI(false);
      updateGridButtonsUI();
      if (!hasValidMoves()) {
        setTimeout(() => {
          showGameOverModal();
          playGameOver();
        }, 450);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();