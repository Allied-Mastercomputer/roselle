// Every @allied/ui component has a story file: design/ui/src/<group>/<name>.tsx needs
// src/components/<group>/<name>.stories.tsx.
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const here = resolve(import.meta.dirname, "..");
const ui = join(here, "..", "ui", "src");

test("every @allied/ui component has a story", () => {
  const missing = readdirSync(ui)
    .flatMap((group) => readdirSync(join(ui, group)).map((name) => `${group}/${name}`))
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => name.slice(0, -".tsx".length))
    .filter((name) => !existsSync(join(here, "src", "components", `${name}.stories.tsx`)));
  assert.deepEqual(missing, [], `components without a story: ${missing.join(", ")}`);
});
