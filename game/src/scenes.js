// scenes.js — Tiga adegan orisinal yang digambar prosedural dengan Canvas 2D.
// Tidak ada gambar/foto dari internet: semua bentuk digambar dari kode di file ini.
// Tiap level punya SATU fungsi gambar: draw(ctx, variant) — variant 0 = gambar kiri
// (asli), variant 1 = gambar kanan (10 perbedaannya diterapkan lewat kondisional).
// `diffs` tiap level menyimpan posisi (piksel panel 560x420) & jari-jari area klik.

import { PANEL_W, PANEL_H } from './config.js';

// ---------- helper gambar kecil (dipakai semua adegan) ----------
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function cloud(ctx, x, y, s, color = '#ffffff') {
  circle(ctx, x, y, 20 * s, color);
  circle(ctx, x + 18 * s, y - 8 * s, 16 * s, color);
  circle(ctx, x + 36 * s, y, 18 * s, color);
  ellipse(ctx, x + 18 * s, y + 8 * s, 32 * s, 12 * s, color);
}
function bird(ctx, x, y, s, color = '#3a3a3a') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
}
function text(ctx, str, x, y, size, color, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ============================================================ LEVEL 1 — PASAR PAGI
function drawPasar(ctx, v) {
  const R = v === 1; // R = gambar kanan (berbeda)
  // Langit pagi: gradasi jingga muda ke biru muda.
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#ffe3a3');
  sky.addColorStop(0.55, '#cfe8ff');
  sky.addColorStop(1, '#eaf6ff');
  rect(ctx, 0, 0, PANEL_W, 262, sky);
  // Matahari (PERBEDAAN 1: di kanan matahari hilang).
  if (!R) {
    circle(ctx, 70, 62, 34, '#ffcf3d');
    circle(ctx, 70, 62, 26, '#ffe066');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, 70 + Math.cos(a) * 40, 62 + Math.sin(a) * 40, 70 + Math.cos(a) * 52, 62 + Math.sin(a) * 52, '#ffcf3d', 4);
    }
  }
  // Awan (PERBEDAAN 2: awan tengah hilang di kanan).
  cloud(ctx, 185, 52, 0.9);
  if (!R) cloud(ctx, 330, 68, 1.0);
  cloud(ctx, 455, 42, 0.8);
  // Burung (PERBEDAAN 10: 3 burung vs 2 burung).
  bird(ctx, 300, 92, 1);
  bird(ctx, 335, 70, 1);
  if (!R) bird(ctx, 368, 94, 0.9);
  // Bukit hijau di kejauhan + rumah kecil.
  ellipse(ctx, 90, 268, 150, 46, '#8fce6e');
  ellipse(ctx, 300, 272, 170, 52, '#7cc45f');
  ellipse(ctx, 500, 266, 140, 44, '#8fce6e');
  rect(ctx, 420, 218, 46, 34, '#fff3d6');
  poly(ctx, [[414, 220], [443, 196], [472, 220]], '#d96a4a');
  rect(ctx, 438, 234, 12, 18, '#7a4a21');
  // Tanah pasar.
  rect(ctx, 0, 260, PANEL_W, 160, '#e8c99a');
  ellipse(ctx, 280, 400, 280, 26, '#ddb87e');
  // --- Kios kiri: atap garis, meja, keranjang buah ---
  rect(ctx, 66, 168, 8, 150, '#8a5a2b');
  rect(ctx, 236, 168, 8, 150, '#8a5a2b');
  // Atap (PERBEDAAN 3: garis merah vs biru).
  const stripe = R ? '#3f7fd9' : '#d94f3d';
  for (let i = 0; i < 6; i++) rect(ctx, 52 + i * 34, 138, 17, 32, i % 2 === 0 ? stripe : '#fff8ec');
  // Tepi bawah atap: garis kayu penahan.
  rect(ctx, 48, 168, 206, 6, '#6b4423');
  // Papan nama (PERBEDAAN 8: "PAGI" hilang di kanan).
  rect(ctx, 92, 184, 118, 30, '#fff3d6');
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.strokeRect(92, 184, 118, 30);
  text(ctx, R ? 'PASAR' : 'PASAR PAGI', 151, 200, 15, '#7a3b12');
  // Meja + keranjang jeruk (PERBEDAAN 4: 5 jeruk vs 4 jeruk).
  rect(ctx, 58, 306, 190, 14, '#a06a35');
  rect(ctx, 66, 320, 8, 34, '#7a4a21');
  rect(ctx, 232, 320, 8, 34, '#7a4a21');
  ellipse(ctx, 122, 300, 46, 20, '#b07a3e');
  const oranges = [[100, 292], [118, 284], [136, 292], [108, 302], [130, 302]];
  oranges.forEach(([x, y], i) => {
    if (R && i === 4) return; // jeruk kelima hilang di kanan
    circle(ctx, x, y, 10, '#ff8c1a');
    circle(ctx, x - 3, y - 3, 3, '#ffb84d');
  });
  // Pisang (PERBEDAAN 5: pisang hilang di kanan).
  if (!R) {
    line(ctx, 196, 296, 190, 276, '#ffe066', 7);
    line(ctx, 204, 296, 202, 274, '#ffd23d', 7);
    line(ctx, 212, 296, 216, 276, '#ffe066', 7);
  }
  // --- Penjual perempuan di belakang meja ---
  // Badan + kebaya.
  ellipse(ctx, 300, 268, 26, 46, '#2e9e6b');
  circle(ctx, 300, 206, 20, '#f2c89b'); // wajah
  // Kerudung (PERBEDAAN 6: pink vs hijau).
  circle(ctx, 300, 200, 23, R ? '#3f9e4d' : '#e86a9b');
  ellipse(ctx, 300, 216, 24, 12, R ? '#3f9e4d' : '#e86a9b');
  circle(ctx, 292, 204, 3, '#222');
  circle(ctx, 308, 204, 3, '#222');
  poly(ctx, [[292, 214], [300, 218], [308, 214]], '#c25a3a');
  line(ctx, 278, 250, 258, 286, '#f2c89b', 9); // lengan ke meja
  // --- Kios kanan: sayuran ---
  rect(ctx, 386, 176, 8, 140, '#8a5a2b');
  rect(ctx, 516, 176, 8, 140, '#8a5a2b');
  for (let i = 0; i < 5; i++) rect(ctx, 380 + i * 30, 148, 15, 28, i % 2 === 0 ? '#2e9e6b' : '#fff8ec');
  rect(ctx, 376, 176, 152, 6, '#6b4423');
  rect(ctx, 384, 300, 140, 14, '#a06a35');
  rect(ctx, 390, 314, 8, 34, '#7a4a21');
  rect(ctx, 510, 314, 8, 34, '#7a4a21');
  // Wortel & kol.
  for (let i = 0; i < 4; i++) {
    poly(ctx, [[408 + i * 22, 292], [418 + i * 22, 292], [413 + i * 22, 306]], '#ff7a2a');
    line(ctx, 413 + i * 22, 292, 413 + i * 22, 284, '#3f9e4d', 4);
  }
  circle(ctx, 486, 296, 13, '#7cc45f');
  circle(ctx, 505, 298, 11, '#93d47a');
  // --- Kucing (PERBEDAAN 7: kucing hilang di kanan) ---
  if (!R) {
    ellipse(ctx, 470, 366, 20, 13, '#e8a13d');
    circle(ctx, 488, 352, 10, '#e8a13d');
    poly(ctx, [[482, 344], [484, 334], [490, 342]], '#e8a13d');
    poly(ctx, [[492, 344], [496, 334], [498, 343]], '#e8a13d');
    line(ctx, 452, 362, 436, 348, '#e8a13d', 5);
  }
  // --- Sepeda (PERBEDAAN 9: keranjang depan hilang di kanan) ---
  circle(ctx, 470, 330, 16, '#3a3a3a');
  circle(ctx, 528, 330, 16, '#3a3a3a');
  circle(ctx, 470, 330, 7, '#fff8ec');
  circle(ctx, 528, 330, 7, '#fff8ec');
  line(ctx, 470, 330, 500, 300, '#d94f3d', 4);
  line(ctx, 528, 330, 500, 300, '#d94f3d', 4);
  line(ctx, 500, 300, 512, 292, '#d94f3d', 4);
  line(ctx, 470, 330, 448, 300, '#d94f3d', 4);
  if (!R) {
    rect(ctx, 516, 292, 22, 16, '#b07a3e');
    line(ctx, 516, 292, 528, 282, '#8a5a2b', 3);
  }
  // Bunga di pot dekat kios kiri + ayam kecil di tanah.
  circle(ctx, 52, 372, 12, '#c25a3a');
  circle(ctx, 52, 360, 6, '#e86a9b');
  circle(ctx, 340, 372, 9, '#fff8ec');
  circle(ctx, 346, 364, 6, '#fff8ec');
  poly(ctx, [[350, 360], [356, 362], [350, 365]], '#ff8c1a');
}

// ============================================================ LEVEL 2 — PANTAI SENJA
function drawPantai(ctx, v) {
  const R = v === 1;
  // Langit senja: jingga ke ungu.
  const sky = ctx.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, '#ff9d5c');
  sky.addColorStop(0.5, '#ff7e6b');
  sky.addColorStop(1, '#b5658f');
  rect(ctx, 0, 0, PANEL_W, 212, sky);
  // Matahari terbenam (PERBEDAAN 1: matahari kanan lebih kecil & pucat).
  circle(ctx, 280, 168, R ? 26 : 40, R ? '#ffd98a' : '#ff5e3a');
  circle(ctx, 280, 168, R ? 18 : 30, R ? '#ffe9a8' : '#ff8a5c');
  // Layang-layang (PERBEDAAN 8: hilang di kanan).
  if (!R) {
    poly(ctx, [[470, 62], [492, 84], [470, 106], [448, 84]], '#7ed0ff');
    line(ctx, 470, 106, 470, 150, '#fff8ec', 2);
    circle(ctx, 470, 118, 4, '#ff5e3a');
    circle(ctx, 470, 134, 4, '#ffd23d');
  }
  cloud(ctx, 90, 60, 0.9, '#ffd9c2');
  cloud(ctx, 420, 40, 0.7, '#ffd9c2');
  // Laut + ombak.
  const sea = ctx.createLinearGradient(0, 210, 0, 300);
  sea.addColorStop(0, '#ff8a5c');
  sea.addColorStop(1, '#2a6f8f');
  rect(ctx, 0, 210, PANEL_W, 90, sea);
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(60 + i * 110, 236 + (i % 2) * 14, 26, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // Perahu (PERBEDAAN 2: layar putih vs merah).
  poly(ctx, [[392, 218], [392, 160], [436, 218]], R ? '#d94f3d' : '#fff8ec');
  line(ctx, 392, 158, 392, 222, '#6b4423', 4);
  ellipse(ctx, 410, 222, 42, 10, '#8a5a2b');
  line(ctx, 392, 158, 414, 150, '#ffd23d', 3); // bendera kecil
  // Pasir.
  const sand = ctx.createLinearGradient(0, 300, 0, 420);
  sand.addColorStop(0, '#f7dd9e');
  sand.addColorStop(1, '#eec887');
  rect(ctx, 0, 300, PANEL_W, 120, sand);
  // Pohon palem (PERBEDAAN 3: 3 kelapa vs 2 kelapa).
  line(ctx, 92, 310, 108, 190, '#8a5a2b', 12);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.55;
    line(ctx, 108, 192, 108 + Math.cos(a) * 62, 192 + Math.sin(a) * 34, '#2e9e4d', 7);
  }
  circle(ctx, 100, 196, 9, '#7a4a21');
  circle(ctx, 116, 198, 9, '#7a4a21');
  if (!R) circle(ctx, 108, 208, 9, '#7a4a21');
  // Payung pantai (PERBEDAAN 4: garis jingga vs biru).
  const uStripe = R ? '#3f7fd9' : '#ff7a2a';
  line(ctx, 436, 300, 436, 372, '#fff8ec', 5);
  for (let i = 0; i < 5; i++) {
    poly(
      ctx,
      [[396 + i * 16, 312], [404 + i * 16, 312], [400 + i * 16, 296]],
      i % 2 === 0 ? uStripe : '#fff8ec',
    );
  }
  ellipse(ctx, 436, 312, 44, 10, uStripe);
  // Ember & sekop (PERBEDAAN 7: ember merah vs biru).
  poly(ctx, [[140, 340], [168, 340], [162, 366], [146, 366]], R ? '#3f7fd9' : '#d94f3d');
  line(ctx, 140, 340, 168, 340, '#fff8ec', 3);
  line(ctx, 176, 344, 190, 330, '#8a5a2b', 4);
  poly(ctx, [[186, 326], [196, 330], [190, 340]], '#ffd23d');
  // Bintang laut (PERBEDAAN 5: hilang di kanan).
  if (!R) {
    ctx.fillStyle = '#ff8a5c';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      const a2 = a + Math.PI / 5;
      ctx.lineTo(210 + Math.cos(a) * 16, 366 + Math.sin(a) * 16);
      ctx.lineTo(210 + Math.cos(a2) * 7, 366 + Math.sin(a2) * 7);
    }
    ctx.closePath();
    ctx.fill();
  }
  // Kepiting (PERBEDAAN 6: hilang di kanan).
  if (!R) {
    ellipse(ctx, 322, 372, 16, 11, '#e86a4a');
    circle(ctx, 310, 362, 4, '#222');
    circle(ctx, 330, 362, 4, '#222');
    line(ctx, 308, 372, 292, 366, '#e86a4a', 4);
    line(ctx, 308, 376, 292, 382, '#e86a4a', 4);
    line(ctx, 336, 372, 352, 366, '#e86a4a', 4);
    line(ctx, 336, 376, 352, 382, '#e86a4a', 4);
  }
  // Jejak kaki (PERBEDAAN 9: 4 jejak vs 3 jejak).
  const steps = [[250, 330], [268, 348], [250, 366], [268, 384]];
  steps.forEach(([x, y], i) => {
    if (R && i === 3) return;
    ellipse(ctx, x, y, 7, 10, 'rgba(160,110,60,0.55)');
  });
  // Kerang (PERBEDAAN 10: kerang pink vs putih).
  ellipse(ctx, 520, 392, 14, 9, R ? '#fff8ec' : '#ff9ecb');
  line(ctx, 514, 388, 526, 388, R ? '#d9c9a8' : '#e86a9b', 2);
  line(ctx, 514, 394, 526, 394, R ? '#d9c9a8' : '#e86a9b', 2);
  // Rumput pantai & batu.
  line(ctx, 30, 320, 36, 302, '#5da24a', 3);
  line(ctx, 40, 320, 46, 304, '#5da24a', 3);
  ellipse(ctx, 60, 396, 18, 9, '#b9a58a');
  ellipse(ctx, 540, 330, 14, 8, '#b9a58a');
}

// ============================================================ LEVEL 3 — HUTAN KABUT
function drawHutan(ctx, v) {
  const R = v === 1;
  // Langit hutan berkabut: hijau pucat.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#cfe8c9');
  sky.addColorStop(0.6, '#9dc49a');
  sky.addColorStop(1, '#6f9e6b');
  rect(ctx, 0, 0, PANEL_W, 420, sky);
  // Lapisan pohon belakang (siluet gelap).
  for (let i = 0; i < 7; i++) {
    const x = 20 + i * 80;
    poly(ctx, [[x - 34, 240], [x, 120 + (i % 3) * 18], [x + 34, 240]], '#4a7a4f');
    rect(ctx, x - 5, 238, 10, 40, '#3d5a3a');
  }
  // Kunang-kunang (PERBEDAAN 2: 5 vs 4 kunang-kunang).
  const flies = [[300, 118], [340, 140], [262, 158], [380, 112], [322, 176]];
  flies.forEach(([x, y], i) => {
    if (R && i === 4) return;
    circle(ctx, x, y, 4, '#ffe066');
    circle(ctx, x, y, 9, 'rgba(255,224,102,0.35)');
  });
  // Daun di dahan (PERBEDAAN 7: daun hijau vs jingga).
  line(ctx, 220, 96, 290, 78, '#5a3d22', 6);
  ellipse(ctx, 252, 82, 16, 9, R ? '#ff8c1a' : '#2e9e4d');
  ellipse(ctx, 272, 76, 13, 8, R ? '#ff8c1a' : '#3f9e4d');
  // Burung di dahan (PERBEDAAN 8: hilang di kanan).
  if (!R) {
    ellipse(ctx, 384, 108, 12, 8, '#3a5a8f');
    circle(ctx, 394, 102, 6, '#3a5a8f');
    poly(ctx, [[398, 102], [406, 104], [398, 106]], '#ff8c1a');
    line(ctx, 384, 116, 384, 124, '#3a5a8f', 3);
  }
  // Pohon besar kiri + kanan.
  line(ctx, 96, 330, 104, 170, '#5a3d22', 18);
  circle(ctx, 100, 150, 62, '#2e7d4f');
  circle(ctx, 60, 180, 44, '#37915c');
  circle(ctx, 142, 182, 44, '#2a6f45');
  line(ctx, 470, 330, 462, 180, '#5a3d22', 16);
  circle(ctx, 466, 160, 56, '#2e7d4f');
  circle(ctx, 430, 190, 38, '#37915c');
  circle(ctx, 500, 192, 38, '#2a6f45');
  // Burung hantu di dahan pohon kiri (PERBEDAAN 5: mata terbuka vs tertutup).
  ellipse(ctx, 118, 148, 18, 24, '#8a6a45');
  circle(ctx, 112, 140, 5, '#fff8ec');
  circle(ctx, 126, 140, 5, '#fff8ec');
  if (!R) {
    circle(ctx, 112, 140, 2.5, '#222');
    circle(ctx, 126, 140, 2.5, '#222');
  } else {
    line(ctx, 108, 140, 116, 140, '#222', 2);
    line(ctx, 122, 140, 130, 140, '#222', 2);
  }
  poly(ctx, [[114, 148], [119, 152], [124, 148]], '#ff8c1a');
  // Tanah lumut.
  ellipse(ctx, 280, 400, 300, 42, '#5d8a4e');
  rect(ctx, 0, 360, PANEL_W, 60, '#6f9e5f');
  // Aliran sungai kecil (PERBEDAAN 6: 4 batu vs 3 batu).
  poly(ctx, [[250, 420], [300, 340], [340, 340], [310, 420]], '#7ec8e3');
  const stones = [[288, 372], [306, 388], [296, 404], [314, 366]];
  stones.forEach(([x, y], i) => {
    if (R && i === 3) return;
    ellipse(ctx, x, y, 9, 6, '#8a8a8a');
  });
  // Jamur (PERBEDAAN 1: topi merah vs ungu).
  const cap = R ? '#9b59d0' : '#e84a3d';
  ellipse(ctx, 140, 344, 22, 8, cap);
  rect(ctx, 134, 344, 12, 16, '#fff3d6');
  circle(ctx, 132, 340, 3, '#fff8ec');
  circle(ctx, 146, 342, 3, '#fff8ec');
  ellipse(ctx, 168, 350, 14, 6, cap);
  rect(ctx, 164, 350, 8, 10, '#fff3d6');
  // Bunga (PERBEDAAN 4: pink vs kuning).
  const petal = R ? '#ffd23d' : '#ff7eb0';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, 200 + Math.cos(a) * 9, 380 + Math.sin(a) * 9, 6, petal);
  }
  circle(ctx, 200, 380, 6, '#ff8c1a');
  line(ctx, 200, 388, 200, 404, '#2e7d4f', 3);
  // Kupu-kupu (PERBEDAAN 9: hilang di kanan).
  if (!R) {
    ellipse(ctx, 222, 198, 9, 12, '#ff9ecb');
    ellipse(ctx, 238, 198, 9, 12, '#ff7eb0');
    line(ctx, 230, 190, 230, 208, '#5a3d22', 2);
  }
  // Rusa (PERBEDAAN 3: 5 totol vs 3 totol).
  ellipse(ctx, 424, 306, 30, 18, '#c98a4a');
  circle(ctx, 452, 288, 13, '#c98a4a');
  poly(ctx, [[446, 278], [448, 264], [452, 276]], '#8a5a2b');
  poly(ctx, [[454, 278], [458, 264], [460, 277]], '#8a5a2b');
  line(ctx, 402, 320, 398, 344, '#c98a4a', 5);
  line(ctx, 414, 322, 414, 344, '#c98a4a', 5);
  line(ctx, 434, 322, 438, 344, '#c98a4a', 5);
  line(ctx, 446, 320, 450, 344, '#c98a4a', 5);
  const spots = [[414, 300], [426, 308], [438, 300], [420, 314], [432, 312]];
  spots.forEach(([x, y], i) => {
    if (R && i >= 3) return;
    circle(ctx, x, y, 3, '#fff3d6');
  });
  // Kabut (PERBEDAAN 10: satu lapis kabut hilang di kanan).
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, 220, PANEL_W, 26);
  if (!R) {
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(360, 200, 200, 22);
  }
  // Rumput & pakis.
  for (let i = 0; i < 8; i++) {
    const x = 30 + i * 66;
    line(ctx, x, 412, x + 6, 392, '#3f7d3a', 3);
    line(ctx, x + 10, 412, x + 4, 394, '#4a8f45', 3);
  }
}

// ============================================================ data level
// draw: fungsi gambar; diffs: {x, y, r, label} dalam piksel panel 560x420.
// Urutan diffs = urutan nomor keyboard 1..9,0 (lihat input.js).
export const SCENES = [
  {
    draw: drawPasar,
    diffs: [
      { x: 70, y: 62, r: 34, label: 'Matahari' },
      { x: 348, y: 68, r: 30, label: 'Awan tengah' },
      { x: 151, y: 154, r: 32, label: 'Warna atap kios' },
      { x: 122, y: 296, r: 30, label: 'Jumlah jeruk' },
      { x: 203, y: 285, r: 28, label: 'Pisang' },
      { x: 300, y: 202, r: 30, label: 'Warna kerudung penjual' },
      { x: 468, y: 360, r: 28, label: 'Kucing' },
      { x: 151, y: 199, r: 30, label: 'Tulisan papan nama' },
      { x: 524, y: 298, r: 28, label: 'Keranjang sepeda' },
      { x: 336, y: 82, r: 30, label: 'Jumlah burung' },
    ],
  },
  {
    draw: drawPantai,
    diffs: [
      { x: 280, y: 168, r: 40, label: 'Matahari terbenam' },
      { x: 412, y: 190, r: 32, label: 'Warna layar perahu' },
      { x: 108, y: 200, r: 30, label: 'Jumlah kelapa' },
      { x: 436, y: 304, r: 32, label: 'Warna payung' },
      { x: 210, y: 366, r: 28, label: 'Bintang laut' },
      { x: 322, y: 372, r: 28, label: 'Kepiting' },
      { x: 154, y: 352, r: 28, label: 'Warna ember' },
      { x: 470, y: 84, r: 32, label: 'Layang-layang' },
      { x: 259, y: 357, r: 30, label: 'Jumlah jejak kaki' },
      { x: 520, y: 392, r: 26, label: 'Warna kerang' },
    ],
  },
  {
    draw: drawHutan,
    diffs: [
      { x: 150, y: 344, r: 28, label: 'Warna jamur' },
      { x: 322, y: 148, r: 32, label: 'Jumlah kunang-kunang' },
      { x: 426, y: 306, r: 30, label: 'Totol rusa' },
      { x: 200, y: 380, r: 26, label: 'Warna bunga' },
      { x: 119, y: 140, r: 28, label: 'Mata burung hantu' },
      { x: 301, y: 386, r: 30, label: 'Jumlah batu di sungai' },
      { x: 256, y: 80, r: 28, label: 'Warna daun' },
      { x: 388, y: 106, r: 28, label: 'Burung di dahan' },
      { x: 230, y: 198, r: 28, label: 'Kupu-kupu' },
      { x: 460, y: 211, r: 32, label: 'Lapisan kabut' },
    ],
  },
];
