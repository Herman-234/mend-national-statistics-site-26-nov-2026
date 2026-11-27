// Statistika Nusantara — the hand-in program (Node 22, standard library only).
//
// The site itself lives in app/ as plain static files (index.html, style.css,
// data.js, main.js): no build step, no network request, it opens straight from
// its own files in a desktop browser or on a phone. This program copies app/
// and screenshots/ from beside it into the grader's output directory and writes
// /output/dossier.json with the vendored make.fun library, the summary the
// judge reads. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// vendor/makefun-frontend.ts stays exactly as the kit shipped it: the scorer
// rebuilds the dossier with its own copy and compares the two byte for byte.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function handInDir(name: string): string {
  const target = join(OUT, name);
  mkdirSync(target, { recursive: true });
  return target;
}

function copyIfPresent(name: string): void {
  const src = join(ROOT, name);
  if (!existsSync(src)) return;
  cpSync(src, handInDir(name), { recursive: true });
}

mkdirSync(OUT, { recursive: true });
copyIfPresent("app");
copyIfPresent("screenshots");

// The one file the whole entry stands on: without it there is no site to judge.
if (!existsSync(join(OUT, "app", "index.html"))) {
  throw new Error("app/index.html is missing — nothing to hand in");
}

const dossier = buildDossier(OUT, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(OUT, "dossier.json"), dossier);

// A short human-readable receipt on stdout so a local run shows what landed.
const shots = existsSync(join(OUT, "screenshots"))
  ? readdirSync(join(OUT, "screenshots"))
  : [];
console.log(`handed in: app/ + ${shots.length} screenshot(s) + dossier.json -> ${OUT}`);
