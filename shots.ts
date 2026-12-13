// Headless screenshotter: renders game/index.html?shot=NN at 1280x800 with
// Chromium, converts PNG -> JPG with ffmpeg, shrinking quality until each
// file is <= 262144 bytes. Usage: node shots.ts
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const MAX_BYTES = 262144;
const chrome =
  process.env.CHROME_BIN ??
  join(homedir(), ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome");
if (!existsSync(chrome)) throw new Error("Chromium not found at " + chrome);

mkdirSync("screenshots", { recursive: true });
mkdirSync("tmp-shots", { recursive: true });

const shots: Array<[string, string]> = [
  ["01", "01-cover.jpg"],
  ["02", "02-move-range.jpg"],
  ["03", "03-flood-rise.jpg"],
  ["04", "04-victory.jpg"],
];
const pageUrl = pathToFileURL(join(process.cwd(), "game/index.html")).href;

for (const [nn, outName] of shots) {
  const png = join("tmp-shots", "shot-" + nn + ".png");
  execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    "--window-size=1280,800",
    "--virtual-time-budget=4000",
    "--screenshot=" + png,
    pageUrl + "?shot=" + nn,
  ], { stdio: "inherit" });

  const out = join("screenshots", outName);
  let quality = 4; // ffmpeg -q:v scale: 2 = best, 31 = worst
  for (;;) {
    execFileSync("ffmpeg", ["-y", "-i", png, "-q:v", String(quality), out], { stdio: "pipe" });
    const size = statSync(out).size;
    console.log(outName + " q=" + quality + " -> " + size + " bytes");
    if (size <= MAX_BYTES || quality >= 28) break;
    quality += 4;
  }
}
console.log("screenshots done");
