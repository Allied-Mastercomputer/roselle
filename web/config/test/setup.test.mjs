import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { checkSetup, kinds } from "../lib/rules.mjs";

const versions = JSON.parse(
  (await import("node:fs")).readFileSync(new URL("../versions.json", import.meta.url), "utf8"),
);

/** A package folder of `kind` that follows the shared setup, with `change` applied to its files. */
function packageDir(kind, change = (files) => files) {
  const rules = kinds[kind];
  const scripts = Object.fromEntries(
    Object.entries(rules.scripts).map(([name, want]) => [
      name,
      typeof want === "function"
        ? want({})
        : typeof want === "string"
          ? want
          : name === "storybook"
          ? "storybook dev -p 6100 --disable-telemetry"
          : "storybook dev -p 6100 --host 0.0.0.0 --disable-telemetry",
    ]),
  );
  const devDependencies = Object.fromEntries(rules.tools.map((tool) => [tool, versions[tool]]));
  const files = {
    "package.json": JSON.stringify({ name: "sample", scripts, devDependencies }),
    ...Object.fromEntries(
      Object.entries(rules.presets).map(([path, preset]) => [path, `// uses ${preset}\n`]),
    ),
  };
  const dir = mkdtempSync(join(tmpdir(), "web-setup-"));
  for (const [path, text] of Object.entries(change(files))) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

function problemsOf(kind, change) {
  const dir = packageDir(kind, change);
  try {
    return checkSetup(dir, kind);
  } finally {
    rmSync(dir, { recursive: true });
  }
}

test("an app and a workshop on the shared setup pass", () => {
  assert.deepEqual(problemsOf("app"), []);
  assert.deepEqual(problemsOf("workshop"), []);
});

test("a copy of a shared preset fails", () => {
  const problems = problemsOf("app", (files) => ({ ...files, ".prettierrc.json": "{}" }));
  assert.match(problems.join("\n"), /\.prettierrc\.json is a copy/);
});

test("a config file that does not import its preset fails", () => {
  const problems = problemsOf("app", (files) => ({ ...files, "vite.config.ts": "export default {};\n" }));
  assert.match(problems.join("\n"), /vite\.config\.ts does not use @allied\/web-config\/vite/);
});

test("a check that runs other steps fails", () => {
  const problems = problemsOf("app", (files) => {
    const pkg = JSON.parse(files["package.json"]);
    pkg.scripts.check = "pnpm typecheck";
    return { ...files, "package.json": JSON.stringify(pkg) };
  });
  assert.match(problems.join("\n"), /script check is "pnpm typecheck"/);
});

test("a tool off the shared version fails", () => {
  const problems = problemsOf("workshop", (files) => {
    const pkg = JSON.parse(files["package.json"]);
    pkg.devDependencies.vite = "7.0.0";
    return { ...files, "package.json": JSON.stringify(pkg) };
  });
  assert.match(problems.join("\n"), /vite is 7\.0\.0, the shared version is/);
});
