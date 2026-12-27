import assert from "node:assert/strict";
import { test } from "node:test";
import { lintGroups, lintText } from "./lint.mjs";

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
  assert.deepEqual(rules('<div className="p-[12px] -mt-[3px]" />'), ["px-spacing", "scale-step"]);
  assert.deepEqual(rules('<div style={{ padding: "8px" }} />'), ["px-spacing"]);
  assert.deepEqual(rules('<div className="p-panel-padding gap-row-gap px-padding-x h-(--spacing-control-height)" />'), []);
  assert.deepEqual(rules('<div className="ring-[3px] border-[1px]" />'), []);
});

test("a scale step is refused, a semantic utility and the keywords are not", () => {
  for (const step of ["gap-2", "p-4", "py-0.5", "-mt-1", "size-4", "w-64", "max-w-md", "h-px", "w-1/2", "min-w-[8rem]",
    "text-sm", "text-2xl", "top-inset-tight/2", "rounded-md", "rounded-full", "rounded-t-lg", "leading-tight", "tracking-wide", "sm:gap-3"]) {
    assert.deepEqual(rules(`<div className="${step}" />`), ["scale-step"], step);
  }
  assert.deepEqual(
    rules('<div className="gap-inline-gap p-inset size-icon w-menu-width max-w-dialog-width text-body rounded-control rounded-pill" />'),
    [],
  );
  assert.deepEqual(rules('<div className="w-full h-full min-w-0 inset-0 m-auto h-screen w-fit grid-cols-2 col-span-3" />'), []);
});

test("a primitive token is refused, a semantic one is not", () => {
  assert.deepEqual(rules("const x = 'var(--am-primitive-space-4)';"), ["primitive-token"]);
  assert.deepEqual(rules("const x = 'var(--am-density-row-gap)';"), []);
});

test("the groups of components stay apart, and shared ones stand alone", () => {
  const found = (group, from) => lintGroups(`import { X } from "${from}";`, `design/ui/src/${group}/x.tsx`).map((f) => f.rule);
  assert.deepEqual(found("mobile", "../web/table"), ["group-import"]);
  assert.deepEqual(found("web", "../mobile/top-bar"), ["group-import"]);
  assert.deepEqual(found("desktop", "../web/table"), ["group-import"]);
  assert.deepEqual(found("shared", "../desktop/toolbar"), ["group-import"]);
  assert.deepEqual(found("shared", "../web/table"), ["group-import"]);
  assert.deepEqual(found("shared", "@allied/ui/mobile/top-bar"), ["group-import"]);
  assert.deepEqual(found("mobile", "../shared/button"), []);
  assert.deepEqual(found("web", "./table"), []);
  assert.deepEqual(lintGroups('import { X } from "../web/table";', "app/src/page.tsx"), []);
});

test("a line token that does not exist is refused", () => {
  assert.deepEqual(rules('<div className="border border-line-default" />'), ["unknown-line"]);
  assert.deepEqual(rules('<div className="border-line-subtle hover:border-line-strong focus-visible:ring-line-focus/25" />'), []);
});

test("a component of the library renders a context through its Provider, an app as it likes", () => {
  const found = (text, file) => [...lintText(text, file), ...lintGroups(text, file)].map((f) => f.rule);
  assert.deepEqual(found("<RailContext value={rail}>", "design/ui/src/web/x.tsx"), ["context-element"]);
  assert.deepEqual(found("<RailContext.Provider value={rail}>", "design/ui/src/web/x.tsx"), []);
  assert.deepEqual(found("<RailContext value={rail}>", "app/src/page.tsx"), []);
});

test("a finding names its line", () => {
  const [finding] = lintText('ok\n<p className="bg-black" />', "a.tsx");
  assert.deepEqual([finding.file, finding.line, finding.rule], ["a.tsx", 2, "palette-colour"]);
});
test("an icon from outside the set is refused", () => {
  assert.deepEqual(rules('import { XIcon } from "lucide-react";'), ["foreign-icon"]);
  assert.deepEqual(rules('import { X } from "@phosphor-icons/react";'), ["foreign-icon"]);
  assert.deepEqual(rules('import { XIcon } from "@allied/ui/icons";'), []);
});
