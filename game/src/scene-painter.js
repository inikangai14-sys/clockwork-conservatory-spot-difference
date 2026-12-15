// Paints a scene onto a panel canvas: dusk gradient through arched glass,
// brick-and-plaster wall, crowded shelves, tiled floor, lantern glow — then
// every named object. A twin object with `mut` set is painted changed:
// hue (recoloured), vanish (gone), grow (bigger), flip (mirrored) or
// detail (its small telling feature altered: clock hands, spots, flame…).

import { PANEL_W, PANEL_H } from "./scene-builder.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

export function paintBackdrop(ctx, level, shelfYs) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, level.sky[0]); sky.addColorStop(0.45, level.sky[1]); sky.addColorStop(1, level.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Arched glasshouse windows with mullions and a sheen.
  for (let i = 0; i < 3; i++) {
    const x = 34 + i * 190, w = 158, top = 26, bottom = 452;
    ctx.beginPath();
    ctx.moveTo(x, bottom); ctx.lineTo(x, top + w / 2);
    ctx.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, bottom); ctx.closePath();
    const glass = ctx.createLinearGradient(x, top, x + w, bottom);
    glass.addColorStop(0, "rgba(255,255,255,0.34)");
    glass.addColorStop(0.5, "rgba(255,255,255,0.05)");
    glass.addColorStop(1, "rgba(20,10,40,0.28)");
    ctx.fillStyle = glass; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = level.wall; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.moveTo(x + w / 2, top + 4); ctx.lineTo(x + w / 2, bottom);
    for (const yy of [150, 250, 350]) { ctx.moveTo(x + 3, yy); ctx.lineTo(x + w - 3, yy); }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 18, bottom); ctx.lineTo(x + w * 0.62, top + 30); ctx.lineTo(x + w * 0.8, top + 30); ctx.lineTo(x + 52, bottom);
    ctx.closePath(); ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fill();
  }

  // Distant rooftops and chimneys silhouetted through the glass, plus a
  // speckled plaster texture so no band of sky sits flat.
  ctx.fillStyle = "rgba(24,16,38,0.42)";
  ctx.beginPath(); ctx.moveTo(0, 452);
  const roofs = [[0, 408], [70, 372], [128, 408], [196, 356], [262, 400], [330, 366], [398, 404], [466, 362], [528, 398], [590, 376], [590, 452]];
  for (const [x, y] of roofs) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(226, 322, 15, 44); ctx.fillRect(486, 330, 15, 40);
  ctx.fillStyle = "rgba(255,233,176,0.5)";
  for (let i = 0; i < 26; i++) {
    const x = 18 + ((i * 173) % 554), y = 392 + ((i * 67) % 48);
    ctx.fillRect(x, y, 5, 7);
  }
  for (let i = 0; i < 340; i++) {
    const x = (i * 197 + 31) % PANEL_W, y = (i * 149 + 17) % 452;
    ctx.fillStyle = i % 3 ? "rgba(255,255,255,0.05)" : "rgba(10,6,20,0.07)";
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  // Garland of festoon bulbs sagging between the arches.
  for (const [x0, x1, sag] of [[26, 300, 44], [290, 566, 50]]) {
    ctx.strokeStyle = "rgba(30,20,10,0.65)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, 34);
    ctx.quadraticCurveTo((x0 + x1) / 2, 34 + sag * 2, x1, 34); ctx.stroke();
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const y = (1 - t) * (1 - t) * 34 + 2 * (1 - t) * t * (34 + sag * 2) + t * t * 34;
      const bulbGlow = ctx.createRadialGradient(x, y + 7, 1, x, y + 7, 15);
      bulbGlow.addColorStop(0, hexA(level.glow, 0.75)); bulbGlow.addColorStop(1, hexA(level.glow, 0));
      ctx.fillStyle = bulbGlow; ctx.fillRect(x - 15, y - 8, 30, 30);
      circle(ctx, x, y + 7, 3.6, "#fff2c0");
    }
  }

  // Wall band, shelf planks with brackets, chequered floor.
  ctx.fillStyle = level.wall; ctx.fillRect(0, 452, PANEL_W, 14);
  for (const y of shelfYs) {
    const plank = ctx.createLinearGradient(0, y, 0, y + 13);
    plank.addColorStop(0, "#8a5f36"); plank.addColorStop(1, "#5c3d20");
    ctx.fillStyle = plank; ctx.fillRect(16, y, PANEL_W - 32, 12);
    ctx.fillStyle = "rgba(255,233,176,0.35)"; ctx.fillRect(16, y, PANEL_W - 32, 2.5);
    ctx.fillStyle = "#3d2812";
    for (const bx of [44, 200, 356, 512]) { ctx.beginPath(); ctx.moveTo(bx, y + 12); ctx.lineTo(bx + 16, y + 12); ctx.lineTo(bx, y + 30); ctx.closePath(); ctx.fill(); }
  }
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      ctx.fillStyle = (row + col) % 2 ? level.floor : shade(level.floor, 26);
      const y = 466 + row * 26, skew = row * 7;
      ctx.beginPath();
      ctx.moveTo(col * 62 - skew, y); ctx.lineTo(col * 62 + 62 - skew, y);
      ctx.lineTo(col * 62 + 55 - skew, y + 26); ctx.lineTo(col * 62 - 7 - skew, y + 26);
      ctx.closePath(); ctx.fill();
    }
  }
  // Warm pools of lantern light.
  for (const [gx, gy] of [[130, 120], [300, 90], [470, 140], [220, 330], [420, 320]]) {
    const glow = ctx.createRadialGradient(gx, gy, 4, gx, gy, 150);
    glow.addColorStop(0, hexA(level.glow, 0.34)); glow.addColorStop(1, hexA(level.glow, 0));
    ctx.fillStyle = glow; ctx.fillRect(gx - 150, gy - 150, 300, 300);
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (n >> 16) + amt), g = Math.min(255, ((n >> 8) & 255) + amt), b = Math.min(255, (n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

export function paintObject(ctx, o, time) {
  if (o.mut === "vanish") return;
  const s = o.mut === "grow" ? o.s * 1.42 : o.s;
  const color = o.mut === "hue" ? o.alt : o.color;
  const detail = o.mut === "detail";
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale((o.mut === "flip" ? -o.flip : o.flip), 1);
  const bob = (o.kind === "butterfly" || o.kind === "bird") ? Math.sin(time / 480 + o.phase) * 3 : 0;
  ctx.translate(0, bob);
  PAINTERS[o.kind]?.(ctx, o, s, color, detail, time);
  ctx.restore();
}

const PAINTERS = {
  lantern(ctx, o, s, color, detail) {
    ctx.strokeStyle = "rgba(30,20,10,0.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.lineTo(0, -s * 0.52); ctx.stroke();
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 1.15);
    glow.addColorStop(0, hexA(detail ? "#8ad8ff" : "#ffca7a", 0.55)); glow.addColorStop(1, "rgba(255,202,122,0)");
    ctx.fillStyle = glow; ctx.fillRect(-s * 1.15, -s * 1.15, s * 2.3, s * 2.3);
    ellipse(ctx, 0, 0, s * 0.42, s * 0.52, 0, color);
    ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1.6;
    for (const f of [-0.26, 0, 0.26]) { ctx.beginPath(); ctx.ellipse(f * s, 0, s * 0.16, s * 0.52, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = o.brass; ctx.fillRect(-s * 0.2, -s * 0.62, s * 0.4, s * 0.12); ctx.fillRect(-s * 0.2, s * 0.5, s * 0.4, s * 0.12);
    circle(ctx, 0, 0, s * 0.14, detail ? "#dff4ff" : "#fff2c0");
  },
  vine(ctx, o, s, color, detail) {
    ctx.strokeStyle = o.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -s * 1.6);
    ctx.bezierCurveTo(s * 0.4, -s * 0.6, -s * 0.4, s * 0.3, s * 0.15, s * 1.15); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = i / 6, x = Math.sin(t * 5 + o.phase) * s * 0.28, y = -s * 1.3 + t * s * 2.3;
      ellipse(ctx, x + (i % 2 ? s * 0.22 : -s * 0.22), y, s * 0.24, s * 0.12, (i % 2 ? -0.7 : 0.7), i % 2 ? o.leaf : shade(o.leaf, 30));
    }
    const berries = detail ? 5 : 2;
    for (let i = 0; i < berries; i++) circle(ctx, Math.sin(i * 2.4 + o.phase) * s * 0.3, -s * 0.7 + i * s * 0.42, s * 0.09, color);
  },
  moon(ctx, o, s, color, detail) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 1.7);
    glow.addColorStop(0, "rgba(255,244,200,0.5)"); glow.addColorStop(1, "rgba(255,244,200,0)");
    ctx.fillStyle = glow; ctx.fillRect(-s * 1.7, -s * 1.7, s * 3.4, s * 3.4);
    circle(ctx, 0, 0, s * 0.5, "#f7ecc8");
    circle(ctx, detail ? s * 0.34 : s * 0.18, -s * 0.14, s * 0.42, "rgba(90,70,140,0.0)");
    ctx.globalCompositeOperation = "destination-out";
    circle(ctx, detail ? s * 0.1 : s * 0.3, -s * 0.16, s * 0.4, "#000");
    ctx.globalCompositeOperation = "source-over";
    circle(ctx, -s * 0.22, s * 0.18, s * 0.07, "rgba(180,160,110,0.7)");
  },
  clock(ctx, o, s, color, detail) {
    circle(ctx, 0, 0, s * 0.52, o.brass);
    circle(ctx, 0, 0, s * 0.44, "#fff6dd");
    ctx.fillStyle = "#43310d";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, Math.sin(a) * s * 0.36, -Math.cos(a) * s * 0.36, i % 3 ? 1.6 : 2.8, "#43310d");
    }
    const hour = detail ? 2.6 : 0.9, minute = detail ? 5.4 : 3.9;
    ctx.strokeStyle = "#43310d"; ctx.lineCap = "round";
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(hour) * s * 0.24, -Math.cos(hour) * s * 0.24); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(minute) * s * 0.36, -Math.cos(minute) * s * 0.36); ctx.stroke();
    circle(ctx, 0, 0, 3.4, color);
    ctx.fillStyle = o.brass; ctx.fillRect(-s * 0.07, s * 0.5, s * 0.14, s * 0.3);
    circle(ctx, 0, s * 0.88, s * 0.11, color);
  },
  gear(ctx, o, s, color, detail, time) {
    const teeth = detail ? 7 : 10, rot = time / 2600 + o.phase;
    ctx.save(); ctx.rotate(rot);
    ctx.fillStyle = o.brass;
    for (let i = 0; i < teeth; i++) {
      ctx.save(); ctx.rotate((i / teeth) * Math.PI * 2);
      ctx.fillRect(-s * 0.1, -s * 0.62, s * 0.2, s * 0.26); ctx.restore();
    }
    circle(ctx, 0, 0, s * 0.44, o.brass);
    circle(ctx, 0, 0, s * 0.3, shade(o.brass, -34));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.2, Math.sin(a) * s * 0.2, s * 0.075, "rgba(30,20,8,0.75)");
    }
    circle(ctx, 0, 0, s * 0.1, color);
    ctx.restore();
  },
  plant(ctx, o, s, color, detail) {
    const leaves = detail ? 5 : 8;
    for (let i = 0; i < leaves; i++) {
      const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.34;
      const len = s * (0.62 + (i % 3) * 0.14);
      ctx.strokeStyle = o.leaf; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, s * 0.28);
      ctx.quadraticCurveTo(Math.cos(a) * len * 0.5, s * 0.28 + Math.sin(a) * len * 0.7, Math.cos(a) * len, s * 0.28 + Math.sin(a) * len);
      ctx.stroke();
      ellipse(ctx, Math.cos(a) * len, s * 0.28 + Math.sin(a) * len, s * 0.17, s * 0.08, a, i % 2 ? o.leaf : shade(o.leaf, 34));
    }
    ctx.fillStyle = "#a85a38";
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.24); ctx.lineTo(s * 0.3, s * 0.24); ctx.lineTo(s * 0.22, s * 0.58); ctx.lineTo(-s * 0.22, s * 0.58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color; ctx.fillRect(-s * 0.32, s * 0.16, s * 0.64, s * 0.11);
  },
  potFlower(ctx, o, s, color, detail) {
    PAINTERS.plant(ctx, o, s * 0.92, o.leaf, false);
    const blooms = detail ? 2 : 4;
    for (let i = 0; i < blooms; i++) {
      const x = Math.sin(i * 2.1 + o.phase) * s * 0.34, y = -s * 0.34 - (i % 2) * s * 0.2;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ellipse(ctx, x + Math.cos(a) * s * 0.1, y + Math.sin(a) * s * 0.1, s * 0.1, s * 0.065, a, color);
      }
      circle(ctx, x, y, s * 0.065, "#ffd97a");
    }
  },
  bottle(ctx, o, s, color, detail) {
    ctx.fillStyle = hexA(color, 0.88);
    rr(ctx, -s * 0.2, -s * 0.18, s * 0.4, s * 0.72, s * 0.09); ctx.fill();
    ctx.fillRect(-s * 0.085, -s * 0.52, s * 0.17, s * 0.38);
    ctx.fillStyle = "#c9a86a"; ctx.fillRect(-s * 0.1, -s * 0.62, s * 0.2, s * 0.13);
    ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(-s * 0.14, -s * 0.1, s * 0.07, s * 0.56);
    ctx.fillStyle = "#fff6dd"; rr(ctx, -s * 0.15, s * 0.08, s * 0.3, s * 0.3, 3); ctx.fill();
    ctx.fillStyle = detail ? "#c94f6d" : "#3a6e8c";
    ctx.fillRect(-s * 0.15, s * 0.2, s * 0.3, s * 0.07);
    circle(ctx, 0, s * 0.13, s * 0.045, detail ? "#3a6e8c" : "#c94f6d");
  },
  jar(ctx, o, s, color, detail) {
    ctx.fillStyle = "rgba(220,240,235,0.5)";
    rr(ctx, -s * 0.3, -s * 0.34, s * 0.6, s * 0.86, s * 0.1); ctx.fill();
    const fillTop = detail ? s * 0.16 : -s * 0.06;
    ctx.fillStyle = hexA(color, 0.85);
    rr(ctx, -s * 0.26, fillTop, s * 0.52, s * 0.48 - fillTop, s * 0.07); ctx.fill();
    for (let i = 0; i < 5; i++) circle(ctx, Math.sin(i * 2.7 + o.phase) * s * 0.17, fillTop + s * 0.14 + (i % 3) * s * 0.14, s * 0.055, "rgba(255,255,255,0.55)");
    ctx.fillStyle = o.brass; rr(ctx, -s * 0.33, -s * 0.48, s * 0.66, s * 0.15, 4); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(-s * 0.22, -s * 0.26, s * 0.07, s * 0.66);
  },
  bookStack(ctx, o, s, color, detail) {
    const cols = [color, o.alt, detail ? "#3a9ab5" : "#c94f6d"];
    let y = s * 0.52;
    for (let i = 0; i < 3; i++) {
      const w = s * (0.86 - i * 0.13), h = s * 0.24;
      y -= h;
      ctx.fillStyle = cols[i]; rr(ctx, -w / 2 + (i % 2 ? s * 0.05 : -s * 0.03), y, w, h, 3); ctx.fill();
      ctx.fillStyle = "#fff6dd"; ctx.fillRect(-w / 2 + s * 0.07, y + 3, w - s * 0.12, h - 6);
      ctx.fillStyle = cols[i]; ctx.fillRect(-w / 2 + (i % 2 ? s * 0.05 : -s * 0.03), y, s * 0.09, h);
      ctx.fillStyle = "#ffd97a"; ctx.fillRect(-w / 2 + s * 0.16, y + h * 0.38, w * 0.4, 2.4);
    }
    if (!detail) { ctx.strokeStyle = "#c94f6d"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s * 0.2, y); ctx.lineTo(s * 0.2, y + s * 0.34); ctx.stroke(); }
  },
  mushroom(ctx, o, s, color, detail) {
    ctx.fillStyle = "#f3e4c4";
    ctx.beginPath(); ctx.moveTo(-s * 0.14, s * 0.52); ctx.quadraticCurveTo(-s * 0.1, s * 0.05, 0, 0);
    ctx.quadraticCurveTo(s * 0.1, s * 0.05, s * 0.14, s * 0.52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, s * 0.06, s * 0.46, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    const spots = detail ? 2 : 5;
    for (let i = 0; i < spots; i++) {
      const a = Math.PI + (i + 0.7) / (spots + 0.6) * Math.PI;
      circle(ctx, Math.cos(a) * s * 0.3, s * 0.06 + Math.sin(a) * s * 0.3, s * 0.06, "rgba(255,255,255,0.9)");
    }
    ellipse(ctx, s * 0.42, s * 0.44, s * 0.16, s * 0.1, 0, shade(color, 26));
    ctx.fillStyle = "#f3e4c4"; ctx.fillRect(s * 0.37, s * 0.42, s * 0.1, s * 0.12);
  },
  candle(ctx, o, s, color, detail) {
    ctx.fillStyle = o.brass; ellipse(ctx, 0, s * 0.52, s * 0.3, s * 0.09, 0, o.brass);
    ctx.fillStyle = "#f7ecd2"; rr(ctx, -s * 0.15, -s * 0.2, s * 0.3, s * 0.72, 4); ctx.fill();
    ctx.fillStyle = color; ctx.fillRect(-s * 0.15, s * 0.06, s * 0.3, s * 0.1);
    if (!detail) {
      const glow = ctx.createRadialGradient(0, -s * 0.38, 1, 0, -s * 0.38, s * 0.62);
      glow.addColorStop(0, "rgba(255,190,90,0.65)"); glow.addColorStop(1, "rgba(255,190,90,0)");
      ctx.fillStyle = glow; ctx.fillRect(-s * 0.62, -s, s * 1.24, s * 1.24);
      ellipse(ctx, 0, -s * 0.38, s * 0.09, s * 0.19, 0.12, "#ffb35c");
      ellipse(ctx, 0, -s * 0.34, s * 0.045, s * 0.1, 0.12, "#fff2c0");
    } else {
      ctx.strokeStyle = "rgba(200,200,210,0.8)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.22); ctx.bezierCurveTo(s * 0.16, -s * 0.4, -s * 0.12, -s * 0.55, s * 0.05, -s * 0.74); ctx.stroke();
    }
  },
  key(ctx, o, s, color, detail) {
    ctx.save(); ctx.rotate(detail ? 0.85 : 0.3);
    ctx.strokeStyle = o.brass; ctx.lineWidth = s * 0.11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-s * 0.3, 0, s * 0.24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.08, 0); ctx.lineTo(s * 0.48, 0); ctx.stroke();
    ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(s * 0.34, 0); ctx.lineTo(s * 0.34, s * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.48, 0); ctx.lineTo(s * 0.48, s * (detail ? 0.14 : 0.3)); ctx.stroke();
    circle(ctx, -s * 0.3, 0, s * 0.09, color);
    ctx.restore();
  },
  teapot(ctx, o, s, color, detail) {
    ellipse(ctx, 0, s * 0.12, s * 0.44, s * 0.36, 0, color);
    ctx.fillStyle = shade(color, -30); ellipse(ctx, 0, s * 0.36, s * 0.36, s * 0.13, 0, shade(color, -30));
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s * 0.38, s * 0.02); ctx.quadraticCurveTo(-s * 0.72, -s * 0.24, -s * 0.78, -s * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.46, s * 0.08, s * 0.24, -1.2, 1.5); ctx.stroke();
    ellipse(ctx, 0, -s * 0.24, s * 0.24, s * 0.1, 0, shade(color, 28));
    circle(ctx, 0, -s * 0.36, s * 0.09, o.brass);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 3; i++) circle(ctx, -s * 0.2 + i * s * 0.2, s * 0.12, s * 0.05, "rgba(255,246,221,0.9)");
    if (!detail) {
      ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-s * 0.78, -s * 0.5); ctx.bezierCurveTo(-s * 0.62, -s * 0.72, -s * 0.92, -s * 0.86, -s * 0.76, -s * 1.05); ctx.stroke();
    }
  },
  globe(ctx, o, s, color, detail) {
    ctx.strokeStyle = o.brass; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.46, Math.PI * 0.72, Math.PI * 1.95); ctx.stroke();
    circle(ctx, 0, -s * 0.05, s * 0.4, "#3a6e9c");
    ctx.fillStyle = detail ? "#c9a86a" : "#7ab648";
    ellipse(ctx, -s * 0.14, -s * 0.2, s * 0.17, s * 0.12, 0.5, ctx.fillStyle);
    ellipse(ctx, s * 0.16, s * 0.08, s * 0.13, s * 0.17, -0.4, ctx.fillStyle);
    if (!detail) ellipse(ctx, s * 0.05, -s * 0.34, s * 0.09, s * 0.06, 0.2, "#7ab648");
    ctx.fillStyle = o.brass; ctx.fillRect(-s * 0.05, s * 0.36, s * 0.1, s * 0.14);
    ellipse(ctx, 0, s * 0.54, s * 0.3, s * 0.08, 0, o.brass);
  },
  butterfly(ctx, o, s, color, detail, time) {
    const flap = 0.55 + Math.abs(Math.sin(time / 190 + o.phase)) * 0.45;
    for (const side of [-1, 1]) {
      ellipse(ctx, side * s * 0.3 * flap, -s * 0.16, s * 0.34 * flap, s * 0.24, side * -0.55, color);
      ellipse(ctx, side * s * 0.26 * flap, s * 0.2, s * 0.27 * flap, s * 0.19, side * 0.6, shade(color, 34));
      if (!detail) circle(ctx, side * s * 0.34 * flap, -s * 0.18, s * 0.075, "#fff6dd");
    }
    ellipse(ctx, 0, 0, s * 0.09, s * 0.34, 0, "#43310d");
    circle(ctx, 0, -s * 0.36, s * 0.11, "#43310d");
    ctx.strokeStyle = "#43310d"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.44); ctx.quadraticCurveTo(-s * 0.24, -s * 0.68, -s * 0.34, -s * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.44); ctx.quadraticCurveTo(s * 0.24, -s * 0.68, s * 0.34, -s * 0.62); ctx.stroke();
  },
  bird(ctx, o, s, color, detail) {
    ellipse(ctx, 0, s * 0.05, s * 0.42, s * 0.32, -0.25, color);
    ellipse(ctx, s * 0.08, s * 0.16, s * 0.26, s * 0.2, -0.25, detail ? "#ffd97a" : "#fff6dd");
    circle(ctx, s * 0.34, -s * 0.24, s * 0.24, color);
    ellipse(ctx, -s * 0.08, -s * 0.02, s * 0.3, s * 0.16, -0.5, shade(color, -36));
    ctx.fillStyle = shade(color, -50);
    ctx.beginPath(); ctx.moveTo(-s * 0.36, s * 0.1); ctx.lineTo(-s * 0.72, s * 0.34); ctx.lineTo(-s * 0.3, s * 0.34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8873a";
    ctx.beginPath(); ctx.moveTo(s * 0.54, -s * 0.28); ctx.lineTo(s * 0.78, -s * 0.18); ctx.lineTo(s * 0.54, -s * 0.12); ctx.closePath(); ctx.fill();
    circle(ctx, s * 0.4, -s * 0.3, s * 0.055, "#1c1410");
    circle(ctx, s * 0.42, -s * 0.32, s * 0.02, "#fff");
    if (!detail) {
      ctx.strokeStyle = shade(color, -50); ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s * 0.26, -s * 0.46); ctx.quadraticCurveTo(s * 0.2, -s * 0.68, s * 0.34, -s * 0.72); ctx.stroke();
    }
    ctx.strokeStyle = "#8a5a10"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-s * 0.05, s * 0.36); ctx.lineTo(-s * 0.05, s * 0.54); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.14, s * 0.36); ctx.lineTo(s * 0.14, s * 0.54); ctx.stroke();
  },
  star(ctx, o, s, color, detail) {
    const points = detail ? 4 : 5;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? s * 0.42 : s, a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = "#ffe9a8"; ctx.fill();
  },
  frond(ctx, o, s, color, detail) {
    for (let i = 0; i < 6; i++) {
      const a = -0.4 - i * 0.32;
      ctx.strokeStyle = o.leaf; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, Math.cos(a) * s, Math.sin(a) * s + s * 0.22);
      ctx.stroke();
      for (let j = 1; j <= 4; j++) {
        const t = j / 4.6, x = Math.cos(a) * s * t, y = Math.sin(a) * s * t + s * 0.22 * t * t;
        ellipse(ctx, x, y, s * 0.13 * (1 - t * 0.5), s * 0.05, a + 0.7, j % 2 ? o.leaf : shade(o.leaf, 30));
      }
    }
  },
};

export function paintScene(ctx, scene, objects, time) {
  paintBackdrop(ctx, scene.level, scene.shelfYs);
  for (const o of objects) paintObject(ctx, o, time);
  const vignette = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95);
  vignette.addColorStop(0, "rgba(0,0,0,0)"); vignette.addColorStop(1, "rgba(8,6,16,0.34)");
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
