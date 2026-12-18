// The design system's components in web/design-system (`components/`, `manifest.json`) are a fresh build of
// @allied/ui and its stories: after a change to a component, a story or the tokens, run `pnpm design-system`.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { designSystem, generate, staleFolders } from "./design-system/build.mjs";

test("the design system's components are built from the current sources", async () => {
  const files = await generate();
  const differ = Object.entries(files)
    .filter(
      ([path, text]) =>
        !existsSync(join(designSystem, path)) ||
        readFileSync(join(designSystem, path), "utf8") !== text,
    )
    .map(([path]) => path);
  assert.deepEqual(differ, [], `out of date (run pnpm design-system): ${differ.join(", ")}`);
  assert.deepEqual(
    staleFolders(files),
    [],
    "component folders no build writes (run pnpm design-system)",
  );
});
