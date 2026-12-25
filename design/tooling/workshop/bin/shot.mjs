#!/usr/bin/env node
// Screenshots of stories in headless Chrome, so an agent can look at a design without a browser session.
//   allied-shot [--build] [--theme <name>] [--mode light|dark] [--density comfortable|compact]
//             [--size <w>x<h>] [<story id or id prefix>…]
// No id: every story. Pictures go to shots/<id>.<theme>.<mode>.<density>.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openPage } from "../lib/browser.mjs";
import { ensureBuilt, here, serve, storyIds, storyUrl } from "../lib/serve.mjs";

const opts = { build: false, theme: "neutral", mode: "light", density: "comfortable", size: "1280x800", ids: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === "--build") opts.build = true;
  else if (arg.startsWith("--")) opts[arg.slice(2)] = argv[++i];
  else opts.ids.push(arg);
}

ensureBuilt(opts.build);
const stories = storyIds(opts.ids);
if (stories.length === 0) {
  console.error(`no story matches ${opts.ids.join(" ")}`);
  process.exit(1);
}

const { server, port } = await serve();
const [width, height] = opts.size.split("x").map(Number);
const page = await openPage({ width, height });
const outDir = join(here, "shots");
mkdirSync(outDir, { recursive: true });
for (const id of stories) {
  await page.story(storyUrl(port, id, opts));
  const out = join(outDir, `${id}.${opts.theme}.${opts.mode}.${opts.density}.png`);
  writeFileSync(out, await page.screenshot());
  console.log(out);
}
await page.close();
server.close();
