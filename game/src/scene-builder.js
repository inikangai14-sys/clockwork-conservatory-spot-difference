// Builds one dense, named-object scene per level from a fixed seed, so both
// twin panels (and every screenshot) show exactly the same crowded room.
// Panel space is 590 x 540. Objects carry a `mut` slot the twin may change.

export const PANEL_W = 590;
export const PANEL_H = 540;

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const JEWEL = ["#c94f6d", "#e8873a", "#e8c53a", "#5da85f", "#3a9ab5", "#5e6ec9", "#9a5ec9", "#d86aa8", "#7ab648", "#c96a3a"];
const LEAF = ["#3f7a3a", "#57a047", "#2e5c33", "#79b657", "#4c8a5a"];
const BRASS = ["#c9973a", "#a87a28", "#e0b354"];

export function buildScene(level) {
  const rnd = seededRandom(level.seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const objects = [];
  const add = (kind, x, y, s, extra = {}) => {
    objects.push({
      kind, x, y, s,
      color: extra.color || pick(JEWEL),
      alt: extra.alt || pick(JEWEL),
      leaf: pick(LEAF), brass: pick(BRASS),
      flip: rnd() < 0.5 ? 1 : -1,
      variant: Math.floor(rnd() * 4),
      phase: rnd() * Math.PI * 2,
      mut: null,
    });
  };

  // Hanging rows: lanterns and trailing vines from the glass roof, then a
  // second, smaller row of lanterns strung between the arches.
  for (let i = 0; i < 8; i++) {
    const x = 42 + i * 72 + rnd() * 24;
    add(i % 2 ? "vine" : "lantern", x, 60 + rnd() * 44, 34 + rnd() * 16);
  }
  for (let i = 0; i < 5; i++) add("lantern", 86 + i * 108 + rnd() * 30, 138 + rnd() * 22, 24 + rnd() * 8);
  add("moon", 512, 74, 36);
  add("clock", 84, 132, 50);
  add("gear", 502, 152, 44);
  add("gear", 450, 106, 28);
  add("gear", 128, 92, 24);

  // Three crowded shelves, each a row of named clutter on a plank, with a
  // shadowy back row of bottles and jars behind the front row.
  const shelfYs = [200, 298, 396];
  for (const shelfY of shelfYs) {
    let bx = 26;
    while (bx < 540) {
      const s = 26 + rnd() * 16;
      add(pick(["bottle", "jar", "bookStack"]), bx + s / 2, shelfY - s * 0.52, s);
      bx += s + 16 + rnd() * 30;
    }
    let x = 28;
    while (x < 532) {
      const kind = pick(level.mix.filter((k) => k !== "butterfly" && k !== "bird"));
      const s = 38 + rnd() * 26;
      add(kind, x + s / 2, shelfY - s * 0.52, s);
      x += s + 5 + rnd() * 14;
    }
  }

  // Hanging decor between the shelves so no wall band sits empty.
  for (let i = 0; i < 6; i++) {
    const y = i % 2 ? 344 : 246;
    add(i % 3 ? "vine" : "lantern", 70 + i * 92 + rnd() * 34, y + rnd() * 16, 26 + rnd() * 10);
  }

  // Floor row: big pots, mushrooms and a teapot on a stool.
  let fx = 22;
  while (fx < 512) {
    const kind = pick(["potFlower", "plant", "mushroom", "potFlower", "plant", "potFlower"]);
    const s = 58 + rnd() * 34;
    add(kind, fx + s / 2, 518 - s * 0.56, s);
    fx += s + 8 + rnd() * 18;
  }
  add("teapot", 550, 480, 46);
  add("key", 42, 466, 38);
  add("mushroom", 548, 430, 34);

  // Life: butterflies, birds and stars drifting in the open air.
  for (let i = 0; i < 8; i++) add("butterfly", 56 + rnd() * 478, 96 + rnd() * 320, 26 + rnd() * 13);
  for (let i = 0; i < 5; i++) add("bird", 66 + rnd() * 458, 108 + rnd() * 280, 32 + rnd() * 13);
  for (let i = 0; i < 20; i++) add("star", 22 + rnd() * 546, 24 + rnd() * 230, 7 + rnd() * 8);

  // Foreground leaves framing the corners, drawn last and largest.
  add("frond", 26, 516, 120);
  add("frond", 566, 520, 132);
  add("frond", 30, 40, 92);
  add("frond", 564, 34, 100);

  return { level, objects, shelfYs };
}

export function cloneObjects(objects) {
  return objects.map((o) => ({ ...o }));
}
