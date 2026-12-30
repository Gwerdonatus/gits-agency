// Renders film.html to the videos on the homepage hero.
//
//   node scripts/hero-film/render.mjs [websites|websites-portrait|automation|automation-portrait]
//
// Needs ffmpeg, and a Chrome for puppeteer (set PUPPETEER_EXECUTABLE_PATH to
// use one that is already installed). Allow several minutes without a GPU.
import { spawnSync } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const FPS = 60;
const WORKERS = 2;
const CUTS = ["websites", "automation"].flatMap((film) => [
  { name: film, hash: `#${film}`, width: 1600, height: 1000, scale: "1920:1200", out: `public/hero/${film}-film.mp4`, crf: 22 },
  { name: `${film}-portrait`, hash: `#${film}-portrait`, width: 720, height: 1320, scale: "1080:1980", out: `public/hero/${film}-film-portrait.mp4`, crf: 23 },
]).filter((cut) => !process.argv[2] || cut.name === process.argv[2]);

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const path = join(ROOT, normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
  const found = path.startsWith(ROOT) && (await stat(path).catch(() => null))?.isFile();
  if (!found) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" });
  createReadStream(path).pipe(res);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${server.address().port}/scripts/hero-film/film.html`;

for (const cut of CUTS) {
  const dir = await mkdtemp(join(tmpdir(), "hero-film-"));
  let total = 0;
  let done = 0;
  await Promise.all(Array.from({ length: WORKERS }, async (_, worker) => {
    // A browser each: Chrome stops drawing tabs that are behind another.
    const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
    const [page] = await browser.pages();
    await page.setViewport({ width: cut.width, height: cut.height, deviceScaleFactor: 2 });
    await page.goto(url + cut.hash);
    await page.waitForFunction("window.ready === true", { polling: 100 });
    total = Math.round(FPS * await page.evaluate(() => window.seconds));
    for (let f = worker; f < total; f += WORKERS) {
      await page.evaluate((t) => window.draw(t), f / FPS);
      await page.screenshot({ path: join(dir, `${String(f).padStart(4, "0")}.jpg`), type: "jpeg", quality: 96 });
      if (++done % 100 === 0) console.log(`${cut.name} ${done}/${total}`);
    }
    await browser.close();
  }));
  const { status } = spawnSync("ffmpeg", [
    "-y", "-v", "error", "-framerate", String(FPS), "-i", join(dir, "%04d.jpg"),
    "-c:v", "libx264", "-preset", "slow", "-crf", String(cut.crf), "-pix_fmt", "yuv420p",
    "-vf", `scale=${cut.scale}:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709`,
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-movflags", "+faststart", "-an", join(ROOT, cut.out),
  ], { stdio: "inherit" });
  await rm(dir, { recursive: true });
  if (status) throw new Error(`ffmpeg failed on ${cut.out}`);
  console.log(`rendered ${cut.out}`);
}
server.close();
