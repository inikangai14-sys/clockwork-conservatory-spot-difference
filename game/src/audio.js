// Tiny WebAudio chimes, synthesized live — no audio files, no network.

let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = audio(), t = ac.currentTime + at;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const sfx = {
  found(streak) {
    const base = 660 + Math.min(streak, 8) * 55;
    tone(base, 0, 0.22, "triangle");
    tone(base * 1.5, 0.07, 0.3, "triangle");
    tone(base * 2, 0.14, 0.36, "sine", 0.1);
  },
  wrong() { tone(196, 0, 0.2, "square", 0.06); tone(147, 0.09, 0.26, "square", 0.06); },
  hint() { tone(1175, 0, 0.34, "sine", 0.1); tone(1568, 0.12, 0.4, "sine", 0.08); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.5, "triangle", 0.15)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.42, "triangle", 0.12)); },
  tick() { tone(1568, 0, 0.07, "sine", 0.05); },
};
