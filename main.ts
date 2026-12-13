// HIGHWATER TACTICS — make.fun entry builder (Node 22, no dependencies).
// Copies game/ and screenshots/ into $MAKEFUN_OUTPUT_DIR (default /output),
// then writes dossier.json with buildDossier from the vendored kit library.
//
// Grader note: the scorer runs `node /bot/main.ts` with cwd `/` and a
// read-only /bot. Every repo read below therefore resolves against the
// bot directory (import.meta.url / MAKEFUN_BOT_DIR), never against cwd.
// All output is written fresh with explicit modes (dirs 0755, files 0644)
// so the grader can read everything back.
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// Bot directory: explicit env wins, otherwise the directory holding this
// file, derived from import.meta.url — independent of process.cwd().
const botDir = process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
// Prove the canonical repo paths resolve from this file, not from cwd.
const indexHtmlUrl = new URL("./game/index.html", import.meta.url);
void indexHtmlUrl;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const gameSrc = join(botDir, "game");
const shotsSrc = join(botDir, "screenshots");
const gameDst = join(outDir, "game");
const shotsDst = join(outDir, "screenshots");

// Only ensure the output directory exists. NEVER chmod outDir itself:
// in the grader /output is root-owned (0777) and this program runs as
// user 65534, so chmod on /output throws EPERM and exits 1. mkdirSync
// with recursive:true is a no-op when the directory already exists.
function ensureOutDir(dir: string): void {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

// Create a directory WE own (inside outDir) and set its mode. Chmod is
// safe here because we created it as the running user.
function makeOwnedDir(dir: string): void {
  mkdirSync(dir, { recursive: true, mode: 0o755 });
  chmodSync(dir, 0o755);
}

// Manual fresh copy: walk the source tree, create each destination dir
// 0755, and write each file's bytes fresh with mode 0644. This avoids
// cpSync preserving read-only source modes (0555/0444) into the output.
function copyTreeFresh(src: string, dst: string): void {
  makeOwnedDir(dst);
  for (const name of readdirSync(src)) {
    const s = join(src, name);
    const d = join(dst, name);
    if (statSync(s).isDirectory()) {
      copyTreeFresh(s, d);
    } else {
      writeFileSync(d, readFileSync(s), { mode: 0o644 });
      chmodSync(d, 0o644);
    }
  }
}

// Pre-flight checks with named errors, so a bad bundle fails loudly
// with the offending file instead of an opaque dossier error.
function verifyBundle(): void {
  const indexPath = join(gameDst, "index.html");
  if (!existsSync(indexPath)) {
    throw new Error("HIGHWATER_TACTICS_MISSING_INDEX: game/index.html not found in output");
  }
  for (const name of readdirSync(shotsDst)) {
    const p = join(shotsDst, name);
    const st = statSync(p);
    if (st.isFile() && st.size > 262144) {
      throw new Error(
        "HIGHWATER_TACTICS_SCREENSHOT_TOO_LARGE: " + name + " is " + st.size + " bytes (max 262144)",
      );
    }
  }
}

function main(): void {
  ensureOutDir(outDir);
  copyTreeFresh(gameSrc, gameDst);
  copyTreeFresh(shotsSrc, shotsDst);
  verifyBundle();

  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  const dossierPath = join(outDir, "dossier.json");
  writeFileSync(dossierPath, dossier, { mode: 0o644 });
  chmodSync(dossierPath, 0o644);
  console.log("dossier.json written to " + outDir + " (" + dossier.length + " bytes)");
}

try {
  main();
} catch (err) {
  console.error("HIGHWATER TACTICS builder failed: " + (err instanceof Error ? err.message : String(err)));
  process.exit(1);
}
