// Chooses which objects the twin picture lies about, spread across the
// whole panel so the hunt uses every corner, and applies each mutation.

import { seededRandom, cloneObjects } from "./scene-builder.js";

const MUTATIONS = ["hue", "detail", "vanish", "detail", "hue", "grow", "flip", "detail"];
const SKIP = new Set(["frond", "star"]); // framing and dust never lie

export function makeTwin(scene, count) {
  const rnd = seededRandom(scene.level.seed * 7 + 13);
  const candidates = scene.objects
    .map((o, i) => ({ o, i }))
    .filter(({ o }) => !SKIP.has(o.kind) && o.x > 44 && o.x < 548 && o.y > 44 && o.y < 508);

  // Greedy spread: prefer candidates far from ones already chosen.
  const chosen = [];
  const pool = [...candidates];
  while (chosen.length < count && pool.length) {
    let best = 0, bestScore = -1;
    for (let i = 0; i < pool.length; i++) {
      const { o } = pool[i];
      const near = chosen.length
        ? Math.min(...chosen.map((c) => Math.hypot(c.o.x - o.x, c.o.y - o.y)))
        : 200 + rnd() * 200;
      const score = near + rnd() * 90;
      if (score > bestScore) { bestScore = score; best = i; }
    }
    chosen.push(pool.splice(best, 1)[0]);
  }

  const twin = cloneObjects(scene.objects);
  const differences = chosen.map(({ o, i }, n) => {
    let mut = MUTATIONS[n % MUTATIONS.length];
    if (o.kind === "moon" || o.kind === "clock" || o.kind === "gear") mut = "detail";
    // Only clearly asymmetric objects may flip; symmetric ones recolour.
    if (mut === "flip" && !["bird", "teapot", "key", "butterfly"].includes(o.kind)) mut = "hue";
    // A vine's colour lives in its berries, so it lies by berry count.
    if (o.kind === "vine") mut = "detail";
    if (mut === "hue" && o.color === o.alt) mut = "detail";
    twin[i].mut = mut;
    return {
      index: i, kind: o.kind, mut,
      x: o.x, y: o.y,
      radius: Math.max(30, o.s * 0.78),
      found: false,
    };
  });
  return { twin, differences };
}

export function differenceAt(differences, x, y) {
  let hit = null, best = Infinity;
  for (const d of differences) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.radius && dist < best) { best = dist; hit = d; }
  }
  return hit;
}
