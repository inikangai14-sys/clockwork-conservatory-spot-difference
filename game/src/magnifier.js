// The brass loupe: a magnifying glass that follows the cursor over either
// panel and shows that patch of the painting at 2.2x, rim, glare and handle.

export const LOUPE_R = 88;
export const LOUPE_ZOOM = 2.2;

export function drawLoupe(loupeCanvas, sourceCanvas, px, py) {
  const ctx = loupeCanvas.getContext("2d");
  const size = loupeCanvas.width, c = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Handle first, under the rim.
  ctx.save();
  ctx.translate(c, c); ctx.rotate(Math.PI / 4);
  const handle = ctx.createLinearGradient(0, 0, 14, 0);
  handle.addColorStop(0, "#8a5a2c"); handle.addColorStop(0.5, "#c9973a"); handle.addColorStop(1, "#6e451c");
  ctx.fillStyle = handle;
  ctx.beginPath(); ctx.roundRect(-8, LOUPE_R - 6, 16, 52, 8); ctx.fill();
  ctx.restore();

  // Magnified patch of the panel beneath.
  ctx.save();
  ctx.beginPath(); ctx.arc(c, c, LOUPE_R, 0, Math.PI * 2); ctx.clip();
  const src = (LOUPE_R * 2) / LOUPE_ZOOM;
  ctx.drawImage(sourceCanvas, px - src / 2, py - src / 2, src, src, c - LOUPE_R, c - LOUPE_R, LOUPE_R * 2, LOUPE_R * 2);
  const glare = ctx.createLinearGradient(c - LOUPE_R, c - LOUPE_R, c + LOUPE_R * 0.4, c + LOUPE_R * 0.4);
  glare.addColorStop(0, "rgba(255,255,255,0.30)");
  glare.addColorStop(0.45, "rgba(255,255,255,0.04)");
  glare.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glare; ctx.fillRect(c - LOUPE_R, c - LOUPE_R, LOUPE_R * 2, LOUPE_R * 2);
  ctx.restore();

  // Brass rim with rivets and a centre tick.
  ctx.beginPath(); ctx.arc(c, c, LOUPE_R + 3, 0, Math.PI * 2);
  ctx.lineWidth = 9; ctx.strokeStyle = "#b7791f"; ctx.stroke();
  ctx.beginPath(); ctx.arc(c, c, LOUPE_R + 7, 0, Math.PI * 2);
  ctx.lineWidth = 2; ctx.strokeStyle = "#ffd97a"; ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(c + Math.cos(a) * (LOUPE_R + 3), c + Math.sin(a) * (LOUPE_R + 3), 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe9b0"; ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,246,221,0.85)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(c - 9, c); ctx.lineTo(c - 3, c); ctx.moveTo(c + 3, c); ctx.lineTo(c + 9, c);
  ctx.moveTo(c, c - 9); ctx.lineTo(c, c - 3); ctx.moveTo(c, c + 3); ctx.lineTo(c, c + 9);
  ctx.stroke();
}
