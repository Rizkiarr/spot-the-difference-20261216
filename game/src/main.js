// main.js — Titik masuk game: kumpulkan elemen DOM, buat game, lalu atur
// state awal dari query URL (?shot=...) supaya screenshot bisa diulang:
//   (tanpa ?shot)  -> layar judul, pemain klik "Mulai Bermain"
//   ?shot=start    -> layar judul
//   ?shot=play     -> Level 1 sedang main, 4 perbedaan sudah ketemu (cover)
//   ?shot=level2   -> Level 2 sedang main, 2 perbedaan sudah ketemu
//   ?shot=level3   -> Level 3 sedang main, 4 perbedaan sudah ketemu
//   ?shot=end      -> layar menang (semua level selesai)
// Mode ?shot= membekukan timer (lihat game.js: demoFreeze) supaya tiap
// screenshot deterministik. Main normal tanpa ?shot tidak terpengaruh.

import { createGame } from './game.js';
import { TEXT } from './config.js';

const $ = (id) => document.getElementById(id);

const game = createGame({
  canvasLeft: $('canvas-left'),
  canvasRight: $('canvas-right'),
  hud: {
    level: $('hud-level'),
    found: $('hud-found'),
    remaining: $('hud-remaining'),
    time: $('hud-time'),
    score: $('hud-score'),
    hint: $('btn-hint'),
    sound: $('btn-sound'),
    dots: $('hud-dots'),
  },
  screens: {
    title: $('screen-title'),
    levelDone: $('screen-level-done'),
    won: $('screen-won'),
    over: $('screen-over'),
  },
  toast: $('toast'),
});

// Isi teks statis dari config supaya tidak ada teks ganda di HTML & JS.
document.querySelector('#screen-title h1').textContent = TEXT.title;
document.querySelector('#screen-title .subtitle').textContent = TEXT.titleSub;
document.querySelector('#screen-title .tagline').textContent = TEXT.tagline;
document.querySelector('#screen-title .howto').textContent = TEXT.howTo;
document.querySelector('#screen-title .start-btn').textContent = TEXT.startButton;
document.querySelector('#screen-level-done h2').textContent = TEXT.levelComplete;
document.querySelector('#screen-level-done .sub').textContent = TEXT.levelCompleteSub;
document.querySelector('#screen-level-done .next-btn').textContent = TEXT.nextButton;
document.querySelector('#screen-won h2').textContent = TEXT.winTitle;
document.querySelector('#screen-won .sub').textContent = TEXT.winSub;
document.querySelector('#screen-won .again-btn').textContent = TEXT.playAgainButton;
document.querySelector('#screen-over h2').textContent = TEXT.overTitle;
document.querySelector('#screen-over .sub').textContent = TEXT.overSub;
document.querySelector('#screen-over .retry-btn').textContent = TEXT.retryButton;
document.querySelector('#btn-sound').textContent = TEXT.soundOn;

// ---------- mode demo deterministik untuk screenshot ----------
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot === 'play') {
  // Cover: Level 1, 4 dari 10 ketemu (6 tersisa), timer dibekukan di 02:31.
  game.startLevel(0, { found: [0, 2, 4, 6], timeLeft: 151 });
} else if (shot === 'level2') {
  // Level 2, 2 dari 10 ketemu, timer dibekukan di 01:48.
  game.startLevel(1, { found: [1, 4], timeLeft: 108 });
} else if (shot === 'level3') {
  // Level 3, 4 dari 10 ketemu, timer dibekukan di 01:27.
  game.startLevel(2, { found: [0, 3, 5, 7], timeLeft: 87 });
} else if (shot === 'end') {
  // Layar menang: pura-pura level 3 baru saja selesai (semua 10 ketemu),
  // lalu langsung tampilkan layar menang dengan skor contoh.
  game.startLevel(2, { found: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], timeLeft: 45 });
  game.state.score = 2450;
  game.state.screen = 'won';
  document.querySelector('#screen-won .score').textContent = 'Skor akhir: 2450';
  game.showScreen('won');
  game.updateHud();
}
// ?shot=start atau tanpa ?shot: tetap di layar judul (default game.js).
