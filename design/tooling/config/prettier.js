import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The Prettier config of a harness web package at `root` (its `.prettierrc.mjs` passes `import.meta.dirname`):
 * 100 columns and Tailwind's class order, read from the package's stylesheet.
 */
export function harnessPrettier(root, { stylesheet = "src/app/styles.css" } = {}) {
  return {
    printWidth: 100,
    plugins: [fileURLToPath(import.meta.resolve("prettier-plugin-tailwindcss"))],
    tailwindStylesheet: join(root, stylesheet),
    tailwindFunctions: ["cn", "cva"],
  };
}
