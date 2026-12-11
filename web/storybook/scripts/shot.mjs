#!/usr/bin/env node
// Headless screenshots of stories, so an agent can look at a design without a browser session.
//   pnpm shot [--build] [--theme <name>] [--mode light|dark] [--density comfortable|compact]
//             [--size <w>x<h>] [<story id or id prefix>…]
// No id: every story. Pictures go to shots/<id>.<theme>.<mode>.<density>.png. The browser is $CHROME, else the first
// of chromium, google-chrome-stable, google-chrome on PATH.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";

const here = resolve(import.meta.dirname, "..");
const staticDir = join(here, "storybook-static");
const outDir = join(here, "shots");

const opts = { build: false, theme: "neutral", mode: "light", density: "comfortable", size: "1280x800", ids: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === "--build") opts.build = true;
  else if (arg.startsWith("--")) opts[arg.slice(2)] = argv[++i];
  else opts.ids.push(arg);
}

if (opts.build || !existsSync(join(staticDir, "index.json"))) {
  const built = spawnSync("pnpm", ["run", "build"], { cwd: here, stdio: "inherit" });
  if (built.status !== 0) process.exit(built.status ?? 1);
}

const browser =
  process.env.CHROME ??
  ["chromium", "google-chrome-stable", "google-chrome"].find(
    (name) => spawnSync("sh", ["-c", `command -v ${name}`]).status === 0,
  );
if (!browser) {
  console.error("no Chrome or Chromium found: set CHROME");
  process.exit(1);
}

const entries = Object.values(JSON.parse(readFileSync(join(staticDir, "index.json"), "utf8")).entries);
const stories = entries
  .filter((entry) => entry.type === "story")
  .map((entry) => entry.id)
  .filter((id) => opts.ids.length === 0 || opts.ids.some((want) => id === want || id.startsWith(want)));
if (stories.length === 0) {
  console.error(`no story matches ${opts.ids.join(" ")}`);
  process.exit(1);
}

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/+/, "");
  let file = join(staticDir, path || "index.html");
  if (!file.startsWith(staticDir) || !existsSync(file)) return res.writeHead(404).end();
  if (statSync(file).isDirectory()) file = join(file, "index.html");
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
const port = server.address().port;

mkdirSync(outDir, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), "allied-shot-"));
const globals = `theme:${opts.theme};mode:${opts.mode};density:${opts.density}`;
let failed = 0;
for (const id of stories) {
  const out = join(outDir, `${id}.${opts.theme}.${opts.mode}.${opts.density}.png`);
  const url = `http://127.0.0.1:${port}/iframe.html?id=${id}&viewMode=story&globals=${globals}`;
  // async: the page server lives in this process and must keep answering while the browser loads
  const run = await new Promise((done) => {
    const child = spawn(
    browser,
    ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
      `--user-data-dir=${profile}`, `--window-size=${opts.size.replace("x", ",")}`, "--virtual-time-budget=5000",
      `--screenshot=${out}`, url],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    let stderr = "";
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("close", (status) => done({ status, stderr }));
  });
  if (run.status === 0 && existsSync(out)) console.log(out);
  else {
    failed++;
    console.error(`failed: ${id}\n${run.stderr}`);
  }
}
server.close();
rmSync(profile, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
