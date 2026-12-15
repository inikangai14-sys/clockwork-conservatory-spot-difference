// Entry point for the grader run.
//
// The job here is narrow: stage this repository's playable game and its
// screenshots into the output folder, then ask the vendored kit helper to
// describe that staged tree as dossier.json.
//
// One hard lesson is baked into the shape below: the output folder itself is
// never deleted. In the grading environment it is a mount point owned by
// root, so trying to remove it fails with EACCES and the whole run exits
// non-zero before any dossier exists. Creating it when missing (a no-op when
// it is already there) and copying over whatever a previous run left behind
// keeps the run safe and repeatable.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// Everything this script reads lives next to it, wherever the repository was
// unpacked; everything it writes goes to the grader's output folder, which
// local runs can redirect through the environment.
const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The two folders that make up the hand-in, in staging order.
const stagedFolders = ["game", "screenshots"] as const;

// Ensure-and-overwrite, never remove: a second run into the same output
// folder simply refreshes every staged file in place.
mkdirSync(out, { recursive: true });
for (const folder of stagedFolders) {
  cpSync(join(here, folder), join(out, folder), { recursive: true, force: true });
}

// Caps mirror the bounty's gate, so a tree the scorer would refuse also
// fails loudly here instead of producing a dossier that disagrees with it.
const gateCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

const dossierBytes = buildDossier(out, gateCaps);
writeFileSync(join(out, "dossier.json"), dossierBytes);
console.log(`staged game/ + screenshots/ and wrote dossier.json (${dossierBytes.length} bytes) into ${out}`);
