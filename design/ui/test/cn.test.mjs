// The class merger knows every size, corner, shadow and easing name of the theme, so a caller's class replaces the
// component's own.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cn, opacities, themeScales } from "../src/shared/cn.ts";

const theme = readFileSync(new URL("../../tokens/theme.css", import.meta.url), "utf8");

test("the merger's names are the theme's", () => {
  for (const [scale, names] of Object.entries({ ...themeScales, opacity: opacities })) {
    const line = new RegExp(`^\\s*--${scale}-([a-z][a-z0-9-]*):`, "gm");
    const own = [...theme.matchAll(line)].map((match) => match[1]);
    assert.deepEqual([...names].sort(), own.sort(), scale);
  }
});

test("a later class replaces an earlier one of the same kind", () => {
  assert.equal(cn("w-sidebar-width", "w-full"), "w-full");
  assert.equal(cn("p-inset", "p-card-padding"), "p-card-padding");
  assert.equal(cn("rounded-control", "rounded-pill"), "rounded-pill");
  assert.equal(cn("shadow-small", "shadow-none"), "shadow-none");
  assert.equal(cn("size-control-height", "size-full"), "size-full");
  assert.equal(cn("opacity-disabled", "opacity-100"), "opacity-100");
});

test("classes of different kinds stay", () => {
  assert.equal(cn("text-body text-text-primary", "border border-line-subtle"), "text-body text-text-primary border border-line-subtle");
  assert.equal(cn("p-inset", "pt-stack-gap"), "p-inset pt-stack-gap");
});
