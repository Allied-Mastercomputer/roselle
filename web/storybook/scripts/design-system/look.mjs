// Renders every generated preview card the way the design system's page frames it (tokens.css, bundle.css, the
// libraries and bundle.js, then the card) in headless Chrome: a screenshot each in shots/design-system/, script errors,
// the web fonts it loaded, and the in-flow height beside the one in cards.mjs. `node scripts/design-system/look.mjs [Card,…] [--theme id]`.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { openPage } from "@allied/workshop/browser";
import { designSystem } from "./build.mjs";
import { cardWidth, cards } from "./cards.mjs";

const args = process.argv.slice(2);
const themeAt = args.indexOf("--theme");
const theme = themeAt >= 0 ? args[themeAt + 1] : "light";
const only = args
  .find((arg, index) => !arg.startsWith("--") && (themeAt < 0 || index !== themeAt + 1))
  ?.split(",");
const out = resolve(import.meta.dirname, "..", "..", "shots", "design-system");
mkdirSync(out, { recursive: true });

const read = (path) => readFileSync(join(designSystem, path), "utf8");
const head = [
  "<script>window.__errors = []; addEventListener('error', (event) => __errors.push(String(event.message)));</script>",
  `<style>${read("tokens.css").replaceAll('url("fonts/', `url("file://${designSystem}/fonts/`)}</style>`,
  `<style>${read("components/bundle.css")}</style>`,
  `<script>${read("components/lib/react.js")}</script>`,
  `<script>${read("components/lib/react-dom.js")}</script>`,
  `<script>${read("components/bundle.js")}</script>`,
].join("\n");

const names = readdirSync(join(designSystem, "components"), {
  withFileTypes: true,
})
  .filter(
    (entry) => entry.isDirectory() && cards[entry.name] && (!only || only.includes(entry.name)),
  )
  .map((entry) => entry.name);
let failed = false;
for (const name of names) {
  const { height } = cards[name];
  const page = await openPage({ width: cardWidth, height });
  const file = join(out, `${name}.html`);
  writeFileSync(
    file,
    `<!doctype html><html data-theme="${theme}"><head><meta charset="utf-8">${head}</head><body style="margin:0">${read(`components/${name}/preview.html`)}</body></html>`,
  );
  await page.call("Page.navigate", { url: `file://${file}` });
  await new Promise((done) => setTimeout(done, 800));
  const seen = await page.evaluate(
    "document.fonts.ready.then(() => ({ errors: window.__errors, height: Math.ceil(document.getElementById('root').firstElementChild?.getBoundingClientRect().height ?? 0), fonts: [...new Set([...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family))] }))",
  );
  writeFileSync(join(out, `${name}-${theme}.png`), await page.screenshot());
  await page.close();
  failed ||= seen.errors.length > 0 || seen.height === 0;
  console.log(
    `${name.padEnd(14)} in-flow ${String(seen.height).padStart(4)}  card ${height}  fonts: ${seen.fonts.join(", ") || "none"}${seen.errors.length ? `  errors: ${seen.errors.join(" | ")}` : ""}`,
  );
}
process.exitCode = failed ? 1 : 0;
