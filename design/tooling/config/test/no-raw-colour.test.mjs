import assert from "node:assert/strict";
import { test } from "node:test";
import { Linter } from "eslint";
import { harnessApp, local } from "../eslint.js";

const linter = new Linter({ configType: "flat" });

function colourMessages(code) {
  return linter
    .verify(code, [{ plugins: { local }, rules: { "local/no-raw-colour": "error" } }], "sample.js")
    .filter((message) => message.ruleId === "local/no-raw-colour")
    .map((message) => message.messageId);
}

test("rejects a palette class", () => {
  assert.deepEqual(colourMessages('export const style = "p-2 bg-red-500";\n'), ["palette"]);
});

test("rejects a palette class behind a variant and with an opacity", () => {
  assert.deepEqual(colourMessages('export const style = "hover:text-white/80";\n'), ["palette"]);
});

test("rejects an arbitrary colour value", () => {
  assert.deepEqual(colourMessages("export const style = `border-[#ff0000]`;\n"), ["arbitrary"]);
});

test("rejects a token variable", () => {
  assert.deepEqual(colourMessages('export const style = "bg-(--am-primitive-color-ink-500)";\n'), ["token"]);
});

test("accepts semantic utilities", () => {
  const code = 'export const style = "bg-primary text-status-danger-fg border-input/50 ring-ring/50";\n';
  assert.deepEqual(colourMessages(code), []);
});

test("the app config turns the rule on for the sources", () => {
  const config = harnessApp({ root: import.meta.dirname });
  const sources = config.filter((entry) => entry.rules?.["local/no-raw-colour"] === "error");
  assert.deepEqual(sources.map((entry) => entry.files), [["src/**/*.{ts,tsx}"]]);
});
