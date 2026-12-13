// HIGHWATER TACTICS — make.fun entry builder (Node 22, no dependencies).
// Copies game/ and screenshots/ into $MAKEFUN_OUTPUT_DIR (default /output),
// then writes dossier.json with buildDossier from the vendored kit library.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
cpSync("game", join(outDir, "game"), { recursive: true });
cpSync("screenshots", join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log("dossier.json written to " + outDir + " (" + dossier.length + " bytes)");
