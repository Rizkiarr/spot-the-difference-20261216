// game.js — Otak permainan: state machine (title -> playing -> levelDone /
// won / over), timer per level, skor, hint, dan update HUD.
// File ini tidak menggambar adegan (itu scenes.js/render.js) dan tidak
// membaca input mentah (itu input.js): ia menerima aksi & memutakhirkan state.

import { LEVELS, SCORE, HINT_COOLDOWN_MS, HINT_REVEAL_MS, TEXT, PANEL_W, PANEL_H } from './config.js';
import { SCENES } from './scenes.js';
import { renderPanel, drawPanelFrame } from './render.js';
import { bindMouse, bindKeyboard, hitTest, clampCursor } from './input.js';
import * as audio from './audio.js';

export function createGame(elements) {
  const { canvasLeft, canvasRight, hud, screens, toast } = elements;
  const ctxL = canvasLeft.getContext('2d');
  const ctxR = canvasRight.getContext('2d');

  // ---------- state ----------
  const state = {
    screen: 'title', // title | playing | levelDone | won | over
    levelIndex: 0,
    found: new Set(), // indeks perbedaan yang sudah ketemu di level ini
    score: 0,
    timeLeft: LEVELS[0].time,
    lastTick: 0,
    hintReadyAt: 0, // timestamp kapan Hint boleh dipakai lagi
    hintDiff: null, // indeks perbedaan yang sedang ditunjuk Hint
    hintUntil: 0,
    wrongFlash: null, // {x, y, at} kilatan klik salah
    cursor: { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0 },
    demoFreeze: false, // mode ?shot=: timer dibekukan untuk screenshot
  };

  const scene = () => SCENES[state.levelIndex];
  const level = () => LEVELS[state.levelIndex];

  // ---------- HUD ----------
  function fmtTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function updateHud() {
    hud.level.textContent = level().name;
    hud.found.textContent = `${TEXT.foundLabel} ${state.found.size} / ${level().diffCount}`;
    hud.remaining.textContent = `${TEXT.remainingLabel} ${level().diffCount - state.found.size} tersisa`;
    hud.time.textContent = `${TEXT.timeLabel} ${fmtTime(state.timeLeft)}`;
    hud.time.classList.toggle('danger', state.timeLeft <= 30 && state.screen === 'playing');
    hud.score.textContent = `${TEXT.scoreLabel} ${state.score}`;
    // Tombol hint: tampilkan cooldown yang tersisa.
    const now = performance.now();
    if (now < state.hintReadyAt) {
      const s = Math.ceil((state.hintReadyAt - now) / 1000);
      hud.hint.textContent = `${TEXT.hintWait} ${s} dtk`;
      hud.hint.disabled = true;
    } else {
      hud.hint.textContent = state.screen === 'playing' ? `${TEXT.hintButton} (−${SCORE.hintCost})` : TEXT.hintButton;
      hud.hint.disabled = state.screen !== 'playing';
    }
    // Titik progres: satu dot per perbedaan (hijau = ketemu).
    hud.dots.innerHTML = '';
    for (let i = 0; i < level().diffCount; i++) {
      const dot = document.createElement('span');
      dot.className = 'dot' + (state.found.has(i) ? ' found' : '');
      dot.title = scene().diffs[i].label;
      hud.dots.appendChild(dot);
    }
  }

  function showToast(msg, kind = '') {
    toast.textContent = msg;
    toast.className = `toast show ${kind}`;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 1600);
  }

  function showScreen(name) {
    for (const [key, el] of Object.entries(screens)) {
      el.classList.toggle('hidden', key !== name);
    }
  }

  // ---------- alur level ----------
  function startLevel(index, demo = null) {
    state.levelIndex = index;
    state.found = new Set();
    state.timeLeft = level().time;
    state.hintReadyAt = 0;
    state.hintDiff = null;
    state.wrongFlash = null;
    state.cursor = { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0 };
    scene().diffs.forEach((d) => delete d.foundAt);
    state.screen = 'playing';
    state.lastTick = performance.now();
    showScreen('none');
    // Mode demo (?shot=): tandai beberapa perbedaan & bekukan timer.
    // Kursor keyboard disembunyikan supaya screenshot bersih.
    if (demo) {
      state.demoFreeze = true;
      state.cursor = null;
      state.timeLeft = demo.timeLeft ?? level().time;
      (demo.found ?? []).forEach((i) => {
        state.found.add(i);
        scene().diffs[i].foundAt = performance.now() - 2000; // pulse sudah lewat
      });
      // Skor demo = 100 per temuan, supaya HUD konsisten dengan marker
      // (sebelumnya skor tetap 0 padahal sudah ada temuan).
      state.score = (demo.found ?? []).length * SCORE.perDiff;
    } else {
      state.demoFreeze = false;
    }
    updateHud();
  }

  function startGame() {
    state.score = 0;
    audio.unlockAudio();
    audio.startMusic();
    startLevel(0);
  }

  function completeLevel() {
    const bonus = Math.floor(state.timeLeft) * SCORE.timeBonusPerSecond;
    state.score += bonus;
    state.screen = 'levelDone';
    audio.playWin();
    screens.levelDone.querySelector('.bonus').textContent = `Bonus waktu: +${bonus} (sisa ${fmtTime(state.timeLeft)})`;
    screens.levelDone.querySelector('.score').textContent = `Skor: ${state.score}`;
    showScreen('levelDone');
    updateHud();
  }

  function nextLevel() {
    audio.playClick();
    if (state.levelIndex + 1 >= LEVELS.length) {
      winGame();
    } else {
      startLevel(state.levelIndex + 1);
    }
  }

  function winGame() {
    state.screen = 'won';
    audio.playWin();
    audio.stopMusic();
    screens.won.querySelector('.score').textContent = `Skor akhir: ${state.score}`;
    showScreen('won');
    updateHud();
  }

  function gameOver() {
    state.screen = 'over';
    audio.stopMusic();
    screens.over.querySelector('.score').textContent =
      `Level ${state.levelIndex + 1}: ketemu ${state.found.size} dari ${level().diffCount} perbedaan. Skor: ${state.score}`;
    showScreen('over');
    updateHud();
  }

  // ---------- aksi pemain ----------
  function markAt(x, y, panel) {
    if (state.screen !== 'playing') return;
    audio.unlockAudio();
    state.cursor = { x, y, panel };
    const idx = hitTest(scene().diffs, state.found, x, y);
    if (idx >= 0) {
      state.found.add(idx);
      scene().diffs[idx].foundAt = performance.now();
      state.score += SCORE.perDiff;
      audio.playDing();
      showToast(`${TEXT.diffToast} — ${scene().diffs[idx].label}`, 'good');
      if (state.found.size >= level().diffCount) completeLevel();
    } else {
      state.score = Math.max(0, state.score + SCORE.wrongClick);
      state.wrongFlash = { x, y, at: performance.now() };
      audio.playWrong();
      showToast(TEXT.wrongToast, 'bad');
    }
    updateHud();
  }

  // Angka 1-9,0: pindahkan kursor ke perbedaan bernomor itu saja — TANPA
  // menandai. Menandai tetap harus klik mouse atau Enter di posisi kursor.
  function jumpCursorTo(idx) {
    if (state.screen !== 'playing') return;
    const d = scene().diffs[idx];
    if (state.cursor) {
      state.cursor.x = d.x;
      state.cursor.y = d.y;
    } else {
      state.cursor = { x: d.x, y: d.y, panel: 0 };
    }
    audio.playClick();
  }

  function useHint() {
    if (state.screen !== 'playing') return;
    const now = performance.now();
    if (now < state.hintReadyAt) return; // masih cooldown
    const remaining = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
    if (remaining.length === 0) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    state.hintDiff = pick;
    state.hintUntil = now + HINT_REVEAL_MS;
    state.hintReadyAt = now + HINT_COOLDOWN_MS;
    state.score = Math.max(0, state.score - SCORE.hintCost);
    audio.playHint();
    showToast(TEXT.hintToast, 'hint');
    updateHud();
  }

  function toggleMute() {
    const muted = audio.setMuted(!audio.isMuted());
    hud.sound.textContent = muted ? TEXT.soundOff : TEXT.soundOn;
    if (!muted) audio.startMusic();
    return muted;
  }

  // ---------- wiring input & tombol ----------
  bindMouse(canvasLeft, canvasRight, { onMark: markAt });
  bindKeyboard({
    getCursor: () => (state.screen === 'playing' ? state.cursor : null),
    moveCursor: (dx, dy) => {
      if (state.screen !== 'playing') return;
      // Kursor bisa null di mode demo: buat dulu di tengah panel.
      if (!state.cursor) state.cursor = { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0 };
      state.cursor.x += dx;
      state.cursor.y += dy;
      clampCursor(state.cursor);
    },
    switchPanel: () => {
      if (state.screen !== 'playing') return;
      if (!state.cursor) state.cursor = { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0 };
      state.cursor.panel = state.cursor.panel === 0 ? 1 : 0;
      audio.playClick();
    },
    onMark: markAt,
    jumpCursor: jumpCursorTo,
    onHint: useHint,
    onMute: toggleMute,
  });

  hud.hint.addEventListener('click', () => {
    audio.unlockAudio();
    useHint();
  });
  hud.sound.addEventListener('click', () => {
    audio.unlockAudio();
    toggleMute();
  });
  screens.title.querySelector('.start-btn').addEventListener('click', () => {
    audio.playClick();
    startGame();
  });
  screens.levelDone.querySelector('.next-btn').addEventListener('click', nextLevel);
  screens.won.querySelector('.again-btn').addEventListener('click', () => {
    audio.playClick();
    startGame();
  });
  screens.over.querySelector('.retry-btn').addEventListener('click', () => {
    audio.playClick();
    startLevel(state.levelIndex);
  });

  // ---------- game loop ----------
  function loop(now) {
    // Timer jalan hanya saat bermain & tidak dibekukan mode demo.
    if (state.screen === 'playing' && !state.demoFreeze) {
      const dt = (now - state.lastTick) / 1000;
      state.lastTick = now;
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        updateHud();
        gameOver();
      } else if (Math.ceil(state.timeLeft) !== Math.ceil(state.timeLeft + dt)) {
        updateHud(); // update tiap detik saja, hemat DOM
      }
    } else {
      state.lastTick = now;
    }
    // Gambar ulang kedua panel tiap frame (pulse marker butuh animasi).
    if (state.screen !== 'title') {
      renderPanel(ctxL, scene(), 0, state, now);
      drawPanelFrame(ctxL, 'KIRI — Gambar Asli');
      renderPanel(ctxR, scene(), 1, state, now);
      drawPanelFrame(ctxR, 'KANAN — Cari Bedanya');
    }
    // Hitung mundur Hint di tombol butuh refresh berkala (bukan tiap frame).
    if (state.screen === 'playing' && now - (loop._hudAt ?? 0) > 500) {
      loop._hudAt = now;
      updateHud();
    }
    requestAnimationFrame(loop);
  }

  updateHud();
  requestAnimationFrame(loop);

  // API publik untuk main.js (termasuk mode demo ?shot=).
  return {
    startGame,
    startLevel,
    state,
    showScreen,
    updateHud,
  };
}
