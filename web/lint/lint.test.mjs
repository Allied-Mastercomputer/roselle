import assert from "node:assert/strict";
import { test } from "node:test";
import { lintText } from "./lint.mjs";

const rules = (text) => lintText(text).map((f) => f.rule);

test("a raw colour is refused, a semantic one is not", () => {
  assert.deepEqual(rules('<div className="bg-[#ff0000]" />'), ["raw-colour"]);
  assert.deepEqual(rules('const c = "oklch(0.5 0.1 200)";'), ["raw-colour"]);
  assert.deepEqual(rules('<div className="bg-primary text-foreground" />'), []);
  assert.deepEqual(rules("&#8212; and #main anchors are not colours"), []);
});

test("a palette colour is refused", () => {
  assert.deepEqual(rules('<p className="text-red-500 dark:bg-slate-900" />'), ["palette-colour"]);
  assert.deepEqual(rules('<p className="bg-white" />'), ["palette-colour"]);
  assert.deepEqual(rules('<p className="text-muted-foreground bg-accent-strong" />'), []);
});

test("a pixel spacing or size is refused, the scale and density are not", () => {
  assert.deepEqual(rules('<div className="p-[12px] -mt-[3px]" />'), ["px-spacing"]);
  assert.deepEqual(rules('<div style={{ padding: "8px" }} />'), ["px-spacing"]);
  assert.deepEqual(rules('<div className="p-4 gap-row-gap px-padding-x h-(--spacing-control-height)" />'), []);
  assert.deepEqual(rules('<div className="ring-[3px] border-[1px]" />'), []);
});

test("a primitive token is refused, a semantic one is not", () => {
  assert.deepEqual(rules("const x = 'var(--am-primitive-space-4)';"), ["primitive-token"]);
  assert.deepEqual(rules("const x = 'var(--am-density-row-gap)';"), []);
});

test("a finding names its line", () => {
  const [finding] = lintText('ok\n<p className="bg-black" />', "a.tsx");
  assert.deepEqual([finding.file, finding.line, finding.rule], ["a.tsx", 2, "palette-colour"]);
});
