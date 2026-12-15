// Professor Bramble, the conservatory owl. His face reacts to play:
// idle (blinking), delighted (a find), stern (a wrong click), proud (a win).

export function drawMascot(ctx, mood, time) {
  const W = 92, cx = W / 2;
  ctx.clearRect(0, 0, W, W);
  const bob = Math.sin(time / 620) * 2;
  ctx.save(); ctx.translate(0, bob);

  // Body and belly.
  ctx.beginPath(); ctx.ellipse(cx, 56, 30, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#7a4a2c"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, 66, 19, 23, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#f3e0bc"; ctx.fill();
  ctx.strokeStyle = "rgba(122,74,44,0.55)"; ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath(); ctx.arc(cx, 56 + r * 11, 13 - r * 2, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  // Wings, raised when delighted.
  const lift = mood === "delighted" || mood === "proud" ? -16 : 4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 31, 58 + lift, 10, 24, side * (mood === "delighted" ? 0.85 : 0.28), 0, Math.PI * 2);
    ctx.fillStyle = "#5e3820"; ctx.fill();
  }
  // Ear tufts and face disc.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 12, 16); ctx.lineTo(cx + side * 27, 2); ctx.lineTo(cx + side * 28, 22);
    ctx.closePath(); ctx.fillStyle = "#5e3820"; ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(cx, 34, 27, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#a06a3c"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, 36, 22, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#f7ecd2"; ctx.fill();

  // Eyes: huge, blinking, mood-shaped.
  const blink = (time % 3400) > 3240;
  for (const side of [-1, 1]) {
    const ex = cx + side * 11;
    ctx.beginPath(); ctx.arc(ex, 34, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#c9973a"; ctx.stroke();
    if (blink || mood === "delighted" || mood === "proud") {
      ctx.beginPath(); ctx.arc(ex, 36, 6, Math.PI * 1.12, Math.PI * 1.88);
      ctx.lineWidth = 3; ctx.strokeStyle = "#33200e"; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(ex + (mood === "stern" ? side * -1.5 : 1.5), 35, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = "#241407"; ctx.fill();
      ctx.beginPath(); ctx.arc(ex + 3, 33, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = "#fff"; ctx.fill();
    }
    // Spectacle rims.
    ctx.beginPath(); ctx.arc(ex, 34, 12.5, 0, Math.PI * 2);
    ctx.lineWidth = 2.4; ctx.strokeStyle = "#8a5a10"; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(cx - 1, 32); ctx.lineTo(cx + 1, 32);
  ctx.lineWidth = 2.4; ctx.strokeStyle = "#8a5a10"; ctx.stroke();
  // Brows.
  ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.strokeStyle = "#4a2c14";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    const drop = mood === "stern" ? 4 : mood === "delighted" ? -3 : 0;
    ctx.moveTo(cx + side * 20, 20 + (mood === "stern" ? -2 : drop));
    ctx.lineTo(cx + side * 4, 21 + drop + (mood === "stern" ? 3 : 0));
    ctx.stroke();
  }
  // Beak.
  ctx.beginPath();
  ctx.moveTo(cx - 5, 44); ctx.lineTo(cx + 5, 44); ctx.lineTo(cx, mood === "delighted" ? 55 : 51);
  ctx.closePath(); ctx.fillStyle = "#e8873a"; ctx.fill();
  // Bow tie.
  ctx.fillStyle = "#c94f6d";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, 60); ctx.lineTo(cx + side * 13, 54); ctx.lineTo(cx + side * 13, 66);
    ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(cx, 60, 3.6, 0, Math.PI * 2); ctx.fillStyle = "#8e2f47"; ctx.fill();
  // Feet.
  ctx.strokeStyle = "#e8873a"; ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + side * 11, 88); ctx.lineTo(cx + side * 11, 91); ctx.stroke();
  }
  ctx.restore();
}
