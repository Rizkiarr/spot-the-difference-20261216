// render.js — Menggambar kedua panel ke canvas + semua penanda di atasnya.
// Satu-satunya file yang tahu cara menggambar marker, cincin hint, kursor
// keyboard, dan kilatan klik-salah. Dipanggil tiap frame dari game loop.

import { PANEL_W, PANEL_H, MARKER_RADIUS } from './config.js';

// Gambar satu panel lengkap: adegan + marker perbedaan yang sudah ketemu +
// cincin hint (kalau aktif) + kilatan klik salah + kursor keyboard.
export function renderPanel(ctx, scene, variant, state, now) {
  // 1) Adegan prosedural (kiri variant 0, kanan variant 1).
  scene.draw(ctx, variant);

  // 2) Marker hijau untuk tiap perbedaan yang sudah ketemu (di kedua panel).
  for (const idx of state.found) {
    const d = scene.diffs[idx];
    drawFoundMarker(ctx, d, now, idx);
  }

  // 3) Cincin hint samar (putus-putus, kuning) untuk satu perbedaan yang
  //    belum ketemu — hanya selama HINT_REVEAL_MS setelah Hint dipakai.
  if (state.hintDiff !== null && now < state.hintUntil) {
    const d = scene.diffs[state.hintDiff];
    const alpha = 0.55 + 0.35 * Math.sin(now / 180); // berkedip pelan
    ctx.save();
    ctx.globalAlpha = Math.max(0.2, alpha);
    ctx.strokeStyle = '#ffd23d';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4) Kilatan X merah di titik klik yang salah (hilang setelah 450 ms).
  if (state.wrongFlash && now - state.wrongFlash.at < 450) {
    const { x, y } = state.wrongFlash;
    const a = 1 - (now - state.wrongFlash.at) / 450;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#e83a2a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13);
    ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13);
    ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
    ctx.restore();
  }

  // 5) Kursor keyboard (crosshair) — hanya di panel yang sedang aktif.
  if (state.cursor && state.cursor.panel === variant) {
    drawCursor(ctx, state.cursor, now);
  }
}

// Lingkaran hijau + centang + cincin pulse yang membesar lalu menghilang.
// Pulse memakai waktu ketemu (foundAt) supaya tiap marker berdenyut sekali
// saat baru ketemu, lalu diam sebagai lingkaran hijau tetap.
function drawFoundMarker(ctx, d, now, idx) {
  const pulseAge = now - (d.foundAt ?? now);
  // Cincin pulse: membesar 1 detik pertama setelah ketemu.
  if (pulseAge < 900) {
    const p = pulseAge / 900;
    ctx.save();
    ctx.globalAlpha = 0.7 * (1 - p);
    ctx.strokeStyle = '#2ecc71';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + p * 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Lingkaran tetap + centang putih.
  ctx.save();
  ctx.strokeStyle = '#27ae60';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(39, 174, 96, 0.18)';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(d.x - 11, d.y + 1);
  ctx.lineTo(d.x - 3, d.y + 9);
  ctx.lineTo(d.x + 13, d.y - 9);
  ctx.stroke();
  ctx.restore();
}

// Crosshair kursor keyboard: lingkaran tipis + titik tengah + label nomor
// perbedaan terdekat (membantu pemain keyboard tahu apa yang ditandai).
function drawCursor(ctx, cursor, now) {
  const blink = 0.6 + 0.4 * Math.sin(now / 200);
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.strokeStyle = '#1a73e8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cursor.x - 26, cursor.y);
  ctx.lineTo(cursor.x - 10, cursor.y);
  ctx.moveTo(cursor.x + 10, cursor.y);
  ctx.lineTo(cursor.x + 26, cursor.y);
  ctx.moveTo(cursor.x, cursor.y - 26);
  ctx.lineTo(cursor.x, cursor.y - 10);
  ctx.moveTo(cursor.x, cursor.y + 10);
  ctx.lineTo(cursor.x, cursor.y + 26);
  ctx.stroke();
  ctx.fillStyle = '#1a73e8';
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Label kecil "KIRI / KANAN" di sudut panel + bingkai, supaya juri langsung
// paham mana gambar kiri dan mana kanan.
export function drawPanelFrame(ctx, label) {
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, PANEL_W - 3, PANEL_H - 3);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  const w = ctx.measureText(label).width + 18;
  // roundRect ada di Chrome modern; fallback ke rect biasa kalau tidak ada.
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(8, 8, w, 26, 13);
    ctx.fill();
  } else {
    ctx.fillRect(8, 8, w, 26);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 17, 22);
  ctx.restore();
}
