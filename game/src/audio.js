// audio.js — Semua bunyi dibuat dengan WebAudio synth, tanpa file suara eksternal.
// AudioContext dibuat malas (lazy): baru saat interaksi pertama, supaya browser
// tidak memblokir autoplay. Semua bunyi aman dipanggil sebelum context siap
// (jadi no-op) — penting untuk screenshot headless yang tanpa suara.

let ctx = null;
let muted = false;
let musicTimer = null;

// Buat (atau kembalikan) AudioContext. Gagal diam-diam di lingkungan tanpa audio.
function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

// Satu nada synth: osilator + amplop naik-turun halus.
function tone(freq, startIn, dur, type = 'sine', vol = 0.16) {
  const ac = audioCtx();
  if (!ac || muted) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t0 = ac.currentTime + startIn;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Audio gagal di tengah jalan: game tetap jalan tanpa bunyi.
  }
}

// Bunyi "ding" puas saat perbedaan ketemu: dua nada naik (E5 -> A5) plus
// harmonik tinggi tipis — terdengar seperti lonceng kecil, bukan bunyi tajam.
export function playDing() {
  tone(659.25, 0, 0.35, 'sine', 0.2);
  tone(880, 0.09, 0.5, 'sine', 0.18);
  tone(1318.5, 0.09, 0.3, 'triangle', 0.06);
}

// Bunyi salah klik: dengung rendah pendek.
export function playWrong() {
  tone(160, 0, 0.22, 'sawtooth', 0.08);
  tone(120, 0.08, 0.25, 'sawtooth', 0.07);
}

// Klik tombol biasa: ketuk lembut.
export function playClick() {
  tone(520, 0, 0.08, 'triangle', 0.1);
}

// Hint dipakai: nada lonceng samar.
export function playHint() {
  tone(1046.5, 0, 0.4, 'sine', 0.1);
  tone(1568, 0.12, 0.5, 'sine', 0.07);
}

// Fanfare menang level / menang total: arpeggio naik C-E-G-C.
export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.16));
  tone(1318.5, 0.55, 0.7, 'sine', 0.12);
}

// Musik latar: melodi pentatonik pelan (nada C mayor), satu not tiap 0.9 detik.
// Sengaja pelan & sunyi supaya tidak mengganggu konsentrasi mencari perbedaan.
const MELODY = [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33];
let melodyStep = 0;

export function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    const f = MELODY[melodyStep % MELODY.length];
    melodyStep++;
    tone(f, 0, 0.8, 'sine', 0.045);
  }, 900);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function setMuted(value) {
  muted = value;
  if (muted) stopMusic();
  return muted;
}

export function isMuted() {
  return muted;
}

// Dipanggil dari gesture pengguna (klik/tombol) supaya AudioContext boleh jalan.
export function unlockAudio() {
  const ac = audioCtx();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}
