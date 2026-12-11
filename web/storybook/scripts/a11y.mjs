#!/usr/bin/env node
// Accessibility check of stories: axe-core over each story page in headless Chrome.
//   pnpm a11y [--build] [--theme <name>] [--mode light|dark] [--density comfortable|compact] [<story id or prefix>…]
// Prints every violation as story, rule, impact and nodes; exits 1 when there is one.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { openPage } from "./browser.mjs";
import { ensureBuilt, serve, storyIds, storyUrl } from "./serve.mjs";

const opts = { build: false, theme: "neutral", mode: "light", density: "comfortable", ids: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === "--build") opts.build = true;
  else if (arg.startsWith("--")) opts[arg.slice(2)] = argv[++i];
  else opts.ids.push(arg);
}

/** Rules a story may break on purpose, each with the reason; anything else is a finding. */
const allowed = {
  // an open select hides the rest of the page from assistive technology while its trigger keeps focus: the
  // listbox library's modal behaviour, not the component's
  "components-select--open": ["aria-hidden-focus"],
};

ensureBuilt(opts.build);
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const stories = storyIds(opts.ids);
const { server, port } = await serve();
const page = await openPage();

let violations = 0;
for (const id of stories) {
  await page.story(storyUrl(port, id, opts));
  await page.evaluate(axe);
  const found = await page.evaluate(`axe.run(document, {
    resultTypes: ["violations"],
    // a story is a fragment, not a page: the page-structure rules do not apply
    rules: { region: { enabled: false }, "landmark-one-main": { enabled: false }, "page-has-heading-one": { enabled: false } },
  }).then((r) =>
    r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help,
      targets: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) })))`);
  for (const v of found.filter((v) => !(allowed[id] ?? []).includes(v.id))) {
    violations++;
    console.log(`${id}: ${v.id} (${v.impact}, ${v.nodes} node${v.nodes === 1 ? "" : "s"}) ${v.help}\n    ${v.targets.join("\n    ")}`);
  }
}
console.log(`${stories.length} stories, ${violations} violation${violations === 1 ? "" : "s"} (${opts.theme} ${opts.mode} ${opts.density})`);
await page.close();
server.close();
process.exit(violations ? 1 : 0);
