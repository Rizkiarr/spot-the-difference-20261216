// input.js — Semua masukan pemain: klik mouse di kedua panel + keyboard.
// File ini TIDAK mengubah skor/state sendiri: ia memanggil callback yang
// disediakan game.js (onMark, onHint, ...). Hit-test: klik dianggap kena
// sebuah perbedaan kalau jaraknya < jari-jari area perbedaan itu.

import { PANEL_W, PANEL_H } from './config.js';

// Jarak (px) kursor keyboard bergerak tiap tekan panah; Shift = gerak halus.
const CURSOR_STEP = 26;
const CURSOR_STEP_FINE = 8;

// Pasang listener klik di kedua canvas. `getState` dibaca saat klik terjadi
// (bukan saat pasang) supaya selalu memakai state level terbaru.
export function bindMouse(canvasLeft, canvasRight, callbacks) {
  const onClick = (panel) => (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    // Skala dari ukuran tampil (CSS) ke ukuran canvas asli (560x420).
    const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
    const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
    callbacks.onMark(x, y, panel);
  };
  canvasLeft.addEventListener('click', onClick(0));
  canvasRight.addEventListener('click', onClick(1));
}

// Cari perbedaan yang posisinya paling dekat dengan titik klik; kembalikan
// indeksnya kalau jaraknya masih dalam jari-jari, atau -1 kalau tidak kena.
// Perbedaan yang sudah ketemu dilewati (klik ulang tidak dihitung salah).
export function hitTest(diffs, found, x, y) {
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  return best;
}

// Keyboard: panah gerakkan kursor, Enter/Space tandai di kursor, Tab pindah
// panel, H hint, M mute. Angka 1..9,0 HANYA memindahkan kursor ke perbedaan
// bernomor itu (1 = perbedaan pertama, ..., 0 = kesepuluh) — TIDAK menandai:
// menandai tetap harus pakai Enter atau klik mouse, supaya tidak ada jalan
// pintas yang menemukan perbedaan tanpa mencari.
// Catatan: Tab sengaja dicegat (preventDefault) supaya fokus tidak lompat
// ke tombol di HUD saat pemain sedang mencari perbedaan.
export function bindKeyboard(callbacks) {
  window.addEventListener('keydown', (event) => {
    // Jangan rebut tombol saat pemain sedang mengetik di input (tidak ada
    // input teks di game ini, tapi jaga-jaga).
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;

    const cursor = callbacks.getCursor();
    const step = event.shiftKey ? CURSOR_STEP_FINE : CURSOR_STEP;

    switch (event.key) {
      case 'ArrowLeft':
        callbacks.moveCursor(-step, 0);
        event.preventDefault();
        break;
      case 'ArrowRight':
        callbacks.moveCursor(step, 0);
        event.preventDefault();
        break;
      case 'ArrowUp':
        callbacks.moveCursor(0, -step);
        event.preventDefault();
        break;
      case 'ArrowDown':
        callbacks.moveCursor(0, step);
        event.preventDefault();
        break;
      case 'Tab':
        callbacks.switchPanel();
        event.preventDefault();
        break;
      case 'Enter':
      case ' ':
        if (cursor) callbacks.onMark(cursor.x, cursor.y, cursor.panel);
        event.preventDefault();
        break;
      case 'h':
      case 'H':
        callbacks.onHint();
        break;
      case 'm':
      case 'M':
        callbacks.onMute();
        break;
      default: {
        // Angka 1-9,0 -> pindahkan kursor ke perbedaan bernomor itu saja
        // (1 = indeks 0, ..., 0 = indeks 9). TIDAK menandai.
        const n = event.key >= '1' && event.key <= '9' ? Number(event.key) : event.key === '0' ? 10 : 0;
        if (n >= 1 && n <= 10) callbacks.jumpCursor(n - 1);
        break;
      }
    }
  });
}

// Kursor keyboard dijaga tetap di dalam panel (tidak boleh keluar gambar).
export function clampCursor(cursor) {
  cursor.x = Math.max(12, Math.min(PANEL_W - 12, cursor.x));
  cursor.y = Math.max(12, Math.min(PANEL_H - 12, cursor.y));
  return cursor;
}
