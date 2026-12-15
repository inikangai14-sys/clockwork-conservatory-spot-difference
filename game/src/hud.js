// HUD text and bars: counter, timer, streak, score, hints, owl speech.

const $ = (id) => document.getElementById(id);

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function renderHud(state) {
  const total = state.differences.length;
  const found = state.differences.filter((d) => d.found).length;
  $("level-label").textContent = `Scene ${state.level.id} · ${state.level.name}`;
  $("counter").textContent = `${found} of ${total} found · ${total - found} to go`;
  $("streak").textContent = state.streak > 1 ? `🔥 streak ×${state.streak}` : "✨ find one to start a streak";
  $("score").textContent = `Score ${state.score.toLocaleString("en-US")}`;
  $("hint-count").textContent = state.hints;
  $("hint-btn").disabled = state.hints <= 0 || state.screen !== "play";
  $("loupe-btn").classList.toggle("active", state.loupeOn);
  $("mode-rush").classList.toggle("active", state.mode === "rush");
  $("mode-zen").classList.toggle("active", state.mode === "zen");

  const bar = $("timer-bar"), label = $("timer-label");
  if (state.mode === "zen") {
    label.textContent = "🍃 zen";
    bar.style.width = "100%";
    bar.classList.add("calm");
  } else {
    label.textContent = formatClock(state.timeLeft);
    bar.style.width = `${Math.max(0, (state.timeLeft / state.level.rushSeconds) * 100)}%`;
    bar.classList.toggle("calm", state.timeLeft > state.level.rushSeconds * 0.55);
    label.style.color = state.timeLeft <= 20 ? "#ff8a7a" : "#ffd97a";
  }
}

const LINES = {
  start: "Two pictures, a dozen little lies. Find them all!",
  found: ["Sharp eyes! That one was hiding well.", "Yes! The twin blushes.", "Found it — I never doubted you.", "Splendid. Keep sweeping the shelves."],
  streak: ["On fire! The conservatory applauds.", "Three in a row — magnificent!"],
  wrong: ["Hm. That bit is innocent, I'm afraid.", "No lie there. Look slower, look wider."],
  hint: "Watch the shrinking ring, quickly now…",
  win: "Every single lie, caught. Bravo!",
  lose: "The clock is a rude opponent. Again?",
  zen: "Zen it is. The plants approve of slowness.",
  rush: "Rush! The clock starts ticking…",
};
let lineIndex = 0;
export function owlSays(kind) {
  const pool = LINES[kind] || LINES.start;
  $("speech").textContent = Array.isArray(pool) ? pool[lineIndex++ % pool.length] : pool;
}
