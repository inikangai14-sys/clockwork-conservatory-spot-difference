// The Clockwork Conservatory — game state and screen flow.
// Screens: level select, twin-panel play (Rush timer or Zen calm), win/lose.
// A ?demo=cover|levels|scene|win link opens a posed mid-game moment, the
// same states a player reaches, for screenshots and sharing.

import { LEVELS, levelById } from "./levels.js";
import { buildScene, PANEL_W, PANEL_H } from "./scene-builder.js";
import { paintScene } from "./scene-painter.js";
import { makeTwin, differenceAt } from "./differences.js";
import { drawMascot } from "./mascot.js";
import { drawLoupe, LOUPE_R } from "./magnifier.js";
import { renderHud, owlSays, formatClock } from "./hud.js";
import { bindInput } from "./input.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("panel-left"), rightCanvas = $("panel-right");
const loupeCanvas = $("loupe"), mascotCanvas = $("mascot");

const state = {
  screen: "play", mode: "rush", level: LEVELS[3],
  scene: null, twin: [], differences: [],
  timeLeft: 0, elapsed: 0, streak: 0, bestStreak: 0, score: 0,
  hints: 3, hintsUsed: 0, wrongs: 0, loupeOn: true,
  mood: "idle", moodUntil: 0,
  particles: [], hintRing: null, wrongMark: null,
  hover: null, // {side, x, y}
  stars: {}, unlocked: 1,
};

function startLevel(id, mode = state.mode) {
  state.level = levelById(id);
  state.mode = mode;
  state.scene = buildScene(state.level);
  const { twin, differences } = makeTwin(state.scene, state.level.differences);
  state.twin = twin;
  state.differences = differences;
  state.timeLeft = state.level.rushSeconds;
  state.elapsed = 0; state.streak = 0; state.bestStreak = 0;
  state.score = 0; state.hints = 3; state.hintsUsed = 0; state.wrongs = 0;
  state.particles = []; state.hintRing = null; state.wrongMark = null;
  state.screen = "play";
  $("level-select").hidden = true;
  $("win-card").hidden = true;
  $("lose-card").hidden = true;
  setMood("idle"); owlSays(mode === "zen" ? "zen" : "start");
  renderHud(state);
}

function setMood(mood, ms = 1600) {
  state.mood = mood;
  state.moodUntil = performance.now() + ms;
}

function foundCount() { return state.differences.filter((d) => d.found).length; }

function pick(side, point) {
  if (state.screen !== "play") return;
  const hit = differenceAt(state.differences, point.x, point.y);
  if (hit) {
    hit.found = true;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.score += 100 + (state.streak - 1) * 40 + (state.mode === "rush" ? 25 : 0);
    burst(hit.x, hit.y);
    sfx.found(state.streak);
    setMood("delighted");
    owlSays(state.streak >= 3 ? "streak" : "found");
    if (foundCount() === state.differences.length) return winLevel();
  } else {
    state.streak = 0;
    state.wrongs += 1;
    state.wrongMark = { side, x: point.x, y: point.y, until: performance.now() + 650 };
    const wrap = $(side === "left" ? "panel-left-wrap" : "panel-right-wrap");
    wrap.classList.remove("shake"); void wrap.offsetWidth; wrap.classList.add("shake");
    if (state.mode === "rush") state.timeLeft = Math.max(0, state.timeLeft - 5);
    sfx.wrong(); setMood("stern"); owlSays("wrong");
  }
  renderHud(state);
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, v = 0.06 + Math.random() * 0.16;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.05,
      born: performance.now(), life: 750 + Math.random() * 450,
      color: ["#ffd97a", "#fff6dd", "#ffb35c", "#a8d88a"][i % 4],
      r: 2 + Math.random() * 3.4,
    });
  }
}

function useHint() {
  if (state.screen !== "play" || state.hints <= 0) return;
  const open = state.differences.filter((d) => !d.found);
  if (!open.length) return;
  const target = open[Math.floor(Math.random() * open.length)];
  state.hints -= 1; state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 60);
  state.hintRing = { x: target.x, y: target.y, born: performance.now(), life: 1700 };
  sfx.hint(); owlSays("hint");
  renderHud(state);
}

function winLevel() {
  state.screen = "win";
  const timeBonus = state.mode === "rush" ? Math.round(state.timeLeft) * 6 : 0;
  state.score += timeBonus;
  const stars = state.hintsUsed === 0 && state.wrongs <= 2 ? 3 : state.hintsUsed <= 2 && state.wrongs <= 5 ? 2 : 1;
  state.stars[state.level.id] = Math.max(state.stars[state.level.id] || 0, stars);
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length, state.level.id + 1));
  $("win-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("win-title").textContent = `Every lie in ${state.level.name} found!`;
  $("win-stats").textContent =
    `${state.differences.length} of ${state.differences.length} found · Time ${formatClock(state.elapsed)} · ` +
    `Best streak ×${Math.max(state.bestStreak, 1)} · Score ${state.score.toLocaleString("en-US")}` +
    (timeBonus ? ` (incl. ${timeBonus} time bonus)` : "");
  $("win-next").style.display = state.level.id < LEVELS.length ? "" : "none";
  $("win-card").hidden = false;
  setMood("proud", 4000); owlSays("win"); sfx.win();
  renderHud(state);
}

function loseLevel() {
  state.screen = "lose";
  $("lose-stats").textContent =
    `You found ${foundCount()} of ${state.differences.length} in ${state.level.name} before the clock ran out.`;
  $("lose-card").hidden = false;
  setMood("stern", 3000); owlSays("lose"); sfx.lose();
  renderHud(state);
}

function showLevelSelect() {
  state.screen = "levels";
  $("win-card").hidden = true;
  $("lose-card").hidden = true;
  const grid = $("level-grid");
  grid.innerHTML = "";
  for (const level of LEVELS) {
    const locked = level.id > state.unlocked;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "level-card" + (locked ? " locked" : "");
    const thumb = document.createElement("canvas");
    thumb.width = 372; thumb.height = 148;
    const tctx = thumb.getContext("2d");
    const scene = buildScene(level);
    tctx.save();
    tctx.scale(thumb.width / PANEL_W, thumb.width / PANEL_W);
    tctx.translate(0, -118);
    paintScene(tctx, scene, scene.objects, 900);
    tctx.restore();
    const stars = state.stars[level.id] || 0;
    card.appendChild(thumb);
    const title = document.createElement("h3");
    title.textContent = `${level.id}. ${level.name}${locked ? " 🔒" : ""}`;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.innerHTML = `<span>${level.differences} differences · ${level.blurb}</span>` +
      `<span class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>`;
    card.append(title, meta);
    if (!locked) card.addEventListener("click", () => startLevel(level.id));
    grid.appendChild(card);
  }
  $("level-select").hidden = false;
  renderHud(state);
}

// ---------- painting one frame ----------
function paintPanel(canvas, objects, side, time) {
  const ctx = canvas.getContext("2d");
  paintScene(ctx, state.scene, objects, time);
  for (const d of state.differences) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(time / 260 + d.x) * 0.07;
    const r = Math.max(21, d.radius * 0.58) * pulse;
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    ctx.lineWidth = 7; ctx.strokeStyle = "rgba(60,30,0,0.55)"; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.lineWidth = 4.5; ctx.strokeStyle = "#ffd97a"; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r - 5, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,246,221,0.95)"; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + r * 0.72, d.y - r * 0.72, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#5da85f"; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = "#fff6dd"; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(d.x + r * 0.72 - 4.5, d.y - r * 0.72);
    ctx.lineTo(d.x + r * 0.72 - 1, d.y - r * 0.72 + 3.6);
    ctx.lineTo(d.x + r * 0.72 + 5, d.y - r * 0.72 - 4);
    ctx.lineWidth = 2.6; ctx.strokeStyle = "#fff"; ctx.stroke();
  }
  if (state.hintRing && side === "right") {
    const t = (time - state.hintRing.born) / state.hintRing.life;
    if (t < 1) {
      const r = 118 - t * 76;
      ctx.beginPath(); ctx.arc(state.hintRing.x, state.hintRing.y, r, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -time / 28;
      ctx.strokeStyle = `rgba(255,217,122,${1 - t * 0.35})`; ctx.stroke();
      ctx.setLineDash([]);
    } else state.hintRing = null;
  }
  if (state.wrongMark && state.wrongMark.side === side && time < state.wrongMark.until) {
    const { x, y } = state.wrongMark, r = 17;
    ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.strokeStyle = "rgba(226,87,76,0.95)";
    ctx.beginPath();
    ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
    ctx.stroke();
  }
  state.particles = state.particles.filter((p) => time - p.born < p.life);
  for (const p of state.particles) {
    const age = time - p.born;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + age * age * 0.00012, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function placeLoupe() {
  if (!state.loupeOn || !state.hover || state.screen === "levels") {
    loupeCanvas.hidden = true;
    return;
  }
  const canvas = state.hover.side === "left" ? leftCanvas : rightCanvas;
  const stage = $("stage").getBoundingClientRect();
  const rect = canvas.getBoundingClientRect();
  const cx = rect.left - stage.left + (state.hover.x / PANEL_W) * rect.width;
  const cy = rect.top - stage.top + (state.hover.y / PANEL_H) * rect.height;
  loupeCanvas.hidden = false;
  loupeCanvas.style.left = `${cx - loupeCanvas.width / 2}px`;
  loupeCanvas.style.top = `${cy - loupeCanvas.height / 2}px`;
  drawLoupe(loupeCanvas, canvas, state.hover.x, state.hover.y);
}

let lastTickSecond = -1;
function frame(time) {
  const dt = Math.min(0.05, (time - (frame.last || time)) / 1000);
  frame.last = time;
  if (state.screen === "play") {
    state.elapsed += dt;
    if (state.mode === "rush") {
      state.timeLeft -= dt;
      const sec = Math.ceil(state.timeLeft);
      if (sec <= 5 && sec > 0 && sec !== lastTickSecond) { lastTickSecond = sec; sfx.tick(); }
      if (state.timeLeft <= 0) { state.timeLeft = 0; loseLevel(); }
      renderHud(state);
    }
  }
  if (state.mood !== "idle" && time > state.moodUntil) state.mood = "idle";
  paintPanel(leftCanvas, state.scene.objects, "left", time);
  paintPanel(rightCanvas, state.twin, "right", time);
  drawMascot(mascotCanvas.getContext("2d"), state.mood, time);
  placeLoupe();
  requestAnimationFrame(frame);
}

// ---------- wiring ----------
bindInput({
  leftCanvas, rightCanvas,
  hintBtn: $("hint-btn"), loupeBtn: $("loupe-btn"), menuBtn: $("menu-btn"),
  rushBtn: $("mode-rush"), zenBtn: $("mode-zen"),
  onPick: pick,
  onHover: (side, point) => { state.hover = { side, ...point }; },
  onLeave: () => { state.hover = null; },
  onHint: useHint,
  onToggleLoupe: () => { state.loupeOn = !state.loupeOn; renderHud(state); },
  onMenu: showLevelSelect,
  onMode: (mode) => { if (mode !== state.mode) { startLevel(state.level.id, mode); owlSays(mode); } },
});
$("win-next").addEventListener("click", () => startLevel(Math.min(LEVELS.length, state.level.id + 1)));
$("win-replay").addEventListener("click", () => startLevel(state.level.id));
$("win-menu").addEventListener("click", showLevelSelect);
$("lose-retry").addEventListener("click", () => startLevel(state.level.id, "rush"));
$("lose-zen").addEventListener("click", () => startLevel(state.level.id, "zen"));
$("lose-menu").addEventListener("click", showLevelSelect);

// ---------- posed demo moments (?demo=…) ----------
function poseFound(n) {
  const order = [...state.differences].sort((a, b) => (a.x + a.y * 1.7) - (b.x + b.y * 1.7));
  const stride = Math.max(1, Math.floor(order.length / Math.max(1, n)));
  let marked = 0;
  for (let i = 0; i < order.length && marked < n; i += stride) { order[i].found = true; marked++; }
  for (const d of order) { if (marked >= n) break; if (!d.found) { d.found = true; marked++; } }
}

function applyDemo(name) {
  if (name === "cover") {
    startLevel(4, "rush");
    poseFound(5);
    state.streak = 3; state.bestStreak = 3; state.score = 1850;
    state.timeLeft = 84; state.elapsed = 101; state.hints = 3;
    state.loupeOn = true;
    // Park the loupe over a still-hidden difference in the crowded middle.
    const target = state.differences.filter((d) => !d.found)
      .sort((a, b) => Math.hypot(a.x - 380, a.y - 282) - Math.hypot(b.x - 380, b.y - 282))[0]
      || state.differences[0];
    state.hover = { side: "right", x: Math.min(492, Math.max(98, target.x)), y: Math.min(442, Math.max(98, target.y)) };
    setMood("delighted", 60000);
    $("speech").textContent = "Sharp eyes! Seven little lies still hiding…";
  } else if (name === "levels") {
    startLevel(4, "rush");
    state.stars = { 1: 3, 2: 3, 3: 2, 4: 1 };
    state.unlocked = 5;
    poseFound(5); state.streak = 3; state.score = 1850; state.timeLeft = 84;
    showLevelSelect();
  } else if (name === "scene") {
    startLevel(6, "rush");
    poseFound(3);
    state.streak = 2; state.bestStreak = 2; state.score = 940;
    state.timeLeft = 132; state.elapsed = 83; state.hints = 2;
    state.loupeOn = true;
    const target = state.differences.find((d) => !d.found) || state.differences[0];
    state.hover = { side: "left", x: Math.max(96, target.x - 40), y: Math.min(440, target.y + 30) };
    setMood("idle", 60000);
    $("speech").textContent = "The Observatory hides fifteen. Breathe, then look.";
  } else if (name === "win") {
    startLevel(4, "rush");
    for (const d of state.differences) d.found = true;
    state.streak = 6; state.bestStreak = 6; state.score = 4320;
    state.elapsed = 131; state.timeLeft = 54; state.hints = 2;
    state.screen = "win";
    $("win-stars").textContent = "★★★";
    $("win-title").textContent = "Every lie in Clockwork Conservatory found!";
    $("win-stats").textContent = "12 of 12 found · Time 2:11 · Best streak ×6 · Score 4,320";
    $("win-card").hidden = false;
    setMood("proud", 60000);
    $("speech").textContent = "Every single lie, caught. Bravo!";
  }
  renderHud(state);
}

const demo = new URLSearchParams(location.search).get("demo");
if (demo) applyDemo(demo);
else startLevel(1, "rush");
requestAnimationFrame(frame);

// Exposed for automated playtests (clicks a real difference, reads state).
window.__conservatory = { state, startLevel, pick, useHint, showLevelSelect, LEVELS };
