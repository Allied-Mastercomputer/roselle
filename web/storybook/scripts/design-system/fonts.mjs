// The font files of the design system: each family the token stacks name, from its font package's faces (the
// variable weights, upright), copied into fonts/ with the characters each file covers.
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** The families the token stacks name, by the package that holds their files. */
export const fontFamilies = [
  { family: "Inter", package: "@fontsource-variable/inter" },
  { family: "JetBrains Mono", package: "@fontsource-variable/jetbrains-mono" },
  { family: "Noto Sans SC", package: "@fontsource-variable/noto-sans-sc" },
  { family: "Noto Serif SC", package: "@fontsource-variable/noto-serif-sc" },
];

/**
 * The faces of every family (`{ family, file, weight, style, unicodeRange }`, as tokens.json lists them) and the
 * bytes of each file, read from the packages under `root`/node_modules.
 */
export function fontFaces(root) {
  const faces = [];
  const files = {};
  for (const { family, package: name } of fontFamilies) {
    const dir = join(root, "node_modules", name);
    const css = readFileSync(join(dir, "index.css"), "utf8");
    for (const [, body] of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
      const get = (key) => new RegExp(`${key}:\\s*([^;]+);`).exec(body)?.[1].trim();
      const file = /url\(\.\/files\/([^)]+)\)/.exec(get("src") ?? "")?.[1];
      if (!file) throw new Error(`${name}: a face without a file`);
      const range = get("unicode-range");
      faces.push({
        family,
        file,
        weight: get("font-weight"),
        style: get("font-style"),
        ...(range ? { unicodeRange: range.split(/\s*,\s*/).join(", ") } : {}),
      });
      files[file] = readFileSync(join(dir, "files", file));
    }
  }
  return { faces, files };
}
