#!/usr/bin/env node
// The check that a harness web package follows the shared setup (its scripts, its configs on the shared presets, no
// copies, the shared tool versions).
//   allied-web-setup app|workshop      (run in the package, as its lint:setup script)
import { checkSetup } from "../lib/rules.mjs";

const kind = process.argv[2] ?? "";
const problems = checkSetup(process.cwd(), kind);
for (const problem of problems) console.error(`allied-web-setup: ${problem}`);
process.exit(problems.length === 0 ? 0 : 1);
