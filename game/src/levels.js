// The six rooms of the conservatory: rising difference counts, each with
// its own palette, backdrop and object mix. Rush seconds shrink as scenes grow.

export const LEVELS = [
  {
    id: 1, name: "Glasshouse Dawn", differences: 8, rushSeconds: 150, seed: 1103,
    blurb: "First light through the panes",
    sky: ["#f7c873", "#e88ca0", "#7a5a8c"], wall: "#4a5d43", floor: "#3a2e22",
    trim: "#ffd97a", glow: "#ffca7a",
    mix: ["plant", "potFlower", "lantern", "butterfly", "bird", "jar", "mushroom", "candle"],
  },
  {
    id: 2, name: "Lantern Night Market", differences: 10, rushSeconds: 165, seed: 2207,
    blurb: "Stalls, steam and paper moons",
    sky: ["#2b2a5e", "#5e2a4e", "#a83e5c"], wall: "#3d2c46", floor: "#2c1e2e",
    trim: "#ffb35c", glow: "#ff9d5c",
    mix: ["lantern", "teapot", "jar", "bottle", "key", "candle", "butterfly", "potFlower"],
  },
  {
    id: 3, name: "The Apothecary Shelves", differences: 11, rushSeconds: 175, seed: 3311,
    blurb: "Bottles that hum when nobody looks",
    sky: ["#173a3a", "#1f5c50", "#7a9a4e"], wall: "#2c4034", floor: "#241c14",
    trim: "#a8d88a", glow: "#b8e986",
    mix: ["bottle", "jar", "bookStack", "mushroom", "candle", "key", "plant", "globe"],
  },
  {
    id: 4, name: "Clockwork Conservatory", differences: 12, rushSeconds: 185, seed: 4417,
    blurb: "Gears, vines and one very smug owl",
    sky: ["#f2a03d", "#c65d7b", "#4a3a6e"], wall: "#44503c", floor: "#33261a",
    trim: "#ffd97a", glow: "#ffca7a",
    mix: ["clock", "gear", "plant", "potFlower", "lantern", "butterfly", "bird", "bottle", "bookStack", "jar", "teapot", "key"],
  },
  {
    id: 5, name: "The Moonlit Library", differences: 14, rushSeconds: 200, seed: 5521,
    blurb: "Books shelve themselves after midnight",
    sky: ["#101c3e", "#27406e", "#5e7aa8"], wall: "#2c3350", floor: "#1e1a2c",
    trim: "#c8d8ff", glow: "#a8c0ff",
    mix: ["bookStack", "candle", "globe", "clock", "key", "lantern", "bird", "jar", "bottle"],
  },
  {
    id: 6, name: "Observatory of Small Hours", differences: 15, rushSeconds: 215, seed: 6637,
    blurb: "Fifteen lies among the stars",
    sky: ["#0c1030", "#2a1e5e", "#6e3a7a"], wall: "#2a2444", floor: "#1a1626",
    trim: "#e0b0ff", glow: "#d8a8ff",
    mix: ["gear", "clock", "globe", "lantern", "bottle", "butterfly", "bird", "candle", "key", "plant", "jar", "mushroom"],
  },
];

export const levelById = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];
