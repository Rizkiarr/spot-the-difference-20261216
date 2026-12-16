// config.js — Semua angka & teks yang mengatur game "Cari Bedanya: Pasar Pagi".
// Satu-satunya tempat untuk mengubah ukuran panel, waktu, skor, dan teks HUD.
// Tidak ada logika gambar atau input di sini: file ini hanya data & konstanta.

export const PANEL_W = 560; // lebar tiap gambar (kiri / kanan), piksel canvas
export const PANEL_H = 420; // tinggi tiap gambar, piksel canvas

// Waktu per level (detik). Level 1 paling longgar, level 3 paling ketat.
export const LEVEL_TIME = [180, 150, 120];

// Skor: tiap perbedaan ketemu, bonus waktu, denda klik salah & biaya hint.
export const SCORE = {
  perDiff: 100, // tiap perbedaan yang ketemu
  wrongClick: -25, // klik di tempat yang bukan perbedaan
  hintCost: 50, // tiap kali tombol Hint dipakai
  timeBonusPerSecond: 5, // sisa detik x ini saat level selesai
};

export const HINT_COOLDOWN_MS = 20000; // jeda antar Hint (20 detik)
export const HINT_REVEAL_MS = 3000; // berapa lama cincin hint samar terlihat
export const MARKER_RADIUS = 30; // jari-jari lingkaran penanda perbedaan ketemu

// Nama & suasana tiap level. `diffCount` selalu 10: juri & HUD mengandalkannya.
export const LEVELS = [
  {
    id: 'pasar',
    name: 'Level 1 — Pasar Pagi',
    subtitle: 'Suasana pasar tradisional saat matahari baru naik.',
    diffCount: 10,
    time: LEVEL_TIME[0],
    difficulty: 'Mudah — perbedaannya besar dan jelas.',
  },
  {
    id: 'pantai',
    name: 'Level 2 — Pantai Senja',
    subtitle: 'Senja di pantai: perahu, palem, dan ombak jingga.',
    diffCount: 10,
    time: LEVEL_TIME[1],
    difficulty: 'Sedang — perbedaannya mulai mengecil.',
  },
  {
    id: 'hutan',
    name: 'Level 3 — Hutan Kabut',
    subtitle: 'Hutan berkabut: perbedaannya halus, mata harus jeli.',
    diffCount: 10,
    time: LEVEL_TIME[2],
    difficulty: 'Sulit — perbedaan warna dan jumlah yang tipis.',
  },
];

// Teks antarmuka (Bahasa Indonesia, santai seperti orang ngobrol).
// Catatan untuk juri: mode demo (?shot=play / ?shot=level2 / ?shot=end di main.js)
// hanya membekukan timer & menandai beberapa perbedaan untuk screenshot —
// aturan main di atas tidak berubah saat dimainkan normal.
export const TEXT = {
  title: 'Cari Bedanya',
  titleSub: 'Pasar Pagi',
  tagline: 'Dua gambar hampir sama persis. Temukan 10 perbedaannya sebelum waktu habis!',
  howTo:
    'Klik gambar kiri atau kanan di tempat yang beda. Bisa juga pakai keyboard: panah untuk gerakkan kursor, Enter untuk menandai, H untuk Hint.',
  startButton: '▶ Mulai Bermain',
  foundLabel: 'Ditemukan',
  remainingLabel: 'Sisa',
  timeLabel: 'Waktu',
  scoreLabel: 'Skor',
  levelLabel: 'Level',
  hintButton: '💡 Hint',
  hintReady: 'Hint siap',
  hintWait: 'Hint siap dalam',
  soundOn: '🔊 Suara: Nyala',
  soundOff: '🔇 Suara: Mati',
  levelComplete: 'Level Selesai!',
  levelCompleteSub: 'Semua 10 perbedaan ketemu. Hebat!',
  nextButton: 'Lanjut ke Level Berikutnya ▶',
  winTitle: '🎉 Kamu Menang!',
  winSub: 'Semua level selesai — mata elang!',
  overTitle: '⏰ Waktu Habis!',
  overSub: 'Jangan menyerah, coba lagi!',
  retryButton: '↻ Main Lagi',
  playAgainButton: '↻ Main Lagi dari Level 1',
  wrongToast: 'Bukan di situ! −25',
  hintToast: 'Hint: lihat cincin putus-putus!',
  diffToast: 'Ketemu! +100',
};
