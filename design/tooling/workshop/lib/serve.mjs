// The static Storybook build of the package the command runs in, served on a free local port, and the browser the
// commands drive.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

/** The Storybook package the command runs in (pnpm runs a script in its package). */
export const here = process.cwd();
export const staticDir = join(here, "storybook-static");

/** Builds the static Storybook when asked or when there is none yet. */
export function ensureBuilt(force) {
  if (!force && existsSync(join(staticDir, "index.json"))) return;
  const built = spawnSync("pnpm", ["run", "build-storybook"], { cwd: here, stdio: "inherit" });
  if (built.status !== 0) process.exit(built.status ?? 1);
}

/** The ids of the stories matching any of `wanted` (an id or an id prefix); every story when it is empty. */
export function storyIds(wanted) {
  const entries = Object.values(JSON.parse(readFileSync(join(staticDir, "index.json"), "utf8")).entries);
  return entries
    .filter((entry) => entry.type === "story")
    .map((entry) => entry.id)
    .filter((id) => wanted.length === 0 || wanted.some((want) => id === want || id.startsWith(want)));
}

/** $CHROME, else the first of chromium, google-chrome-stable, google-chrome on PATH. */
export function findBrowser() {
  const found =
    process.env.CHROME ??
    ["chromium", "google-chrome-stable", "google-chrome"].find(
      (name) => spawnSync("sh", ["-c", `command -v ${name}`]).status === 0,
    );
  if (!found) {
    console.error("no Chrome or Chromium found: set CHROME");
    process.exit(1);
  }
  return found;
}

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

/** Serves the static build; resolves the server and its port. */
export async function serve() {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/+/, "");
    let file = join(staticDir, path || "index.html");
    if (!file.startsWith(staticDir) || !existsSync(file)) return res.writeHead(404).end();
    if (statSync(file).isDirectory()) file = join(file, "index.html");
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  return { server, port: server.address().port };
}

/** The iframe address of a story with the toolbar globals. */
export const storyUrl = (port, id, { theme, mode, density }) =>
  `http://127.0.0.1:${port}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};mode:${mode};density:${density}`;
