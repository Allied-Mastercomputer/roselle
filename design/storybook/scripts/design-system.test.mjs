// The design system's generated files are a fresh build: its components (design/design-system `components/`) of
// @allied/ui and its stories, its `fonts/`, their list (crates/am-tokens-gen/fonts.json) and the workshop's
// .storybook/fonts.css of the font packages. After a change to a component, a story, the tokens or a font package, run `pnpm design-system`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { generate, same, stale } from "./design-system/build.mjs";

test("the design system's components and fonts are built from the current sources", async () => {
  const outputs = await generate();
  const differ = Object.entries(outputs)
    .filter(([path, text]) => !same(path, text))
    .map(([path]) => path);
  assert.deepEqual(differ, [], `out of date (run pnpm design-system): ${differ.join(", ")}`);
  assert.deepEqual(stale(outputs), [], "files no build writes (run pnpm design-system)");
});
