// Builds the components and fonts of the design system: from @allied/ui and its stories, the bundle on
// `window.Allied` with its stylesheet and types, React as packed libraries, and for each component a live preview and
// its guidelines (design/design-system `components/`); from the font packages, `fonts/`, the list of its faces that
// am-tokens-gen writes into tokens.json and tokens.css (crates/am-tokens-gen/fonts.json) and the workshop's
// .storybook/fonts.css, the same faces under the names the token stacks use. Run it
// after changing a component, a story, the tokens or a font package: `pnpm design-system`. The test
// `design-system.test.mjs` fails while the committed files differ from a fresh build.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { components, libraries, preview, versionOf } from "./bundle.mjs";
import { cardWidth, cards } from "./cards.mjs";
import { fontFaceCss, fontFaces } from "./fonts.mjs";
import { entryCss, unlayered } from "./css.mjs";
import { bundleHeader, cardReadme, indexTypes } from "./docs.mjs";
import { readLibrary, readStories } from "./types.mjs";

const root = resolve(import.meta.dirname, "..", "..");
const design = resolve(root, "..");
const uiDir = join(design, "ui", "src");
const storiesDir = join(root, "src", "components");
export const repository = resolve(design, "..");
export const designSystem = join(design, "design-system");
const ds = "design/design-system";
const fontList = "crates/am-tokens-gen/fonts.json";

const namespace = "Allied";

/** The groups of components, each a folder of the package and of the stories, in the order the page lists them. */
const groups = { shared: "Shared", web: "Web", mobile: "Mobile", desktop: "Desktop" };

/** The folders under components/ that are written by hand, not by this build. */
export const handWritten = ["Cover"];

/** The size each file may have at most, by its path pattern. */
const caps = [
  [/^components\/bundle\.js$/, 6 * 1024 * 1024],
  [/^components\/bundle\.css$/, 2 * 1024 * 1024],
  [/^components\/lib\//, 2 * 1024 * 1024],
  [/^components\/index\.d\.ts$/, 1.5 * 1024 * 1024],
  [/\/preview\.html$/, 256 * 1024],
  [/\/README\.md$/, 64 * 1024],
  [/^fonts\//, 1024 * 1024],
];

/** Script text safe inside an inline `<script>`: no `</script` or `<!--`, which would end or escape it. */
const inlineSafe = (js) => js.replaceAll("</script", "<\\/script").replaceAll("<!--", "\\x3C!--");

/** Every generated file, by its path from the repository root: text, or bytes for a font. */
export async function generate() {
  const cache = join(root, "node_modules", ".design-system");
  rmSync(cache, { recursive: true, force: true });
  mkdirSync(cache, { recursive: true });
  const scratch = async (file, text) => {
    const path = join(cache, file);
    writeFileSync(path, text);
    return path;
  };

  const modules = readLibrary({ uiDir, tsconfig: join(root, "tsconfig.json") });
  const taken = new Map();
  for (const module of modules)
    for (const one of module.exports) {
      const from = `${module.group}/${module.file}`;
      if (taken.has(one.name))
        throw new Error(`${one.name} is in ${taken.get(one.name)} and in ${from}: names are unique`);
      taken.set(one.name, from);
    }
  const moduleIds = modules.map((module) =>
    module.group === "shared"
      ? `@allied/ui/${module.file}`
      : `@allied/ui/${module.group}/${module.file}`,
  );
  const storyFiles = Object.keys(groups)
    .filter((folder) => existsSync(join(storiesDir, folder)))
    .flatMap((folder) =>
      readdirSync(join(storiesDir, folder))
        .filter((file) => file.endsWith(".stories.tsx"))
        .sort()
        .map((file) => `${folder}/${file}`),
    );
  const shown = storyFiles.map((file) => {
    const read = readStories(join(storiesDir, file));
    const [group, ...rest] = read.title.split("/");
    const card = rest.at(-1);
    const [folder, name] = file.replace(/\.stories\.tsx$/, "").split("/");
    if (group !== groups[folder])
      throw new Error(`${file}: its title starts with ${group}, its folder is ${groups[folder]}`);
    const module = modules.find((one) => one.group === folder && one.file === name);
    if (!module?.exports.some((one) => one.name === card))
      throw new Error(`${file}: no export ${card} in @allied/ui`);
    if (!cards[card]) throw new Error(`${card} has no entry in scripts/design-system/cards.mjs`);
    const names = cards[card].stories ?? read.stories.map((story) => story.name);
    return {
      file,
      card,
      group,
      module,
      stories: read.stories,
      names,
      ...cards[card],
    };
  });
  const order = shown.map((one) => one.card);

  const files = {};
  const libs = await libraries({ root, scratch });
  // line 1 of each library is its entry for the index's `libraries`, which the page reads in this order
  const libraryList = [
    {
      name: "react",
      version: versionOf("react"),
      global: "React",
      file: "components/lib/react.js",
    },
    {
      name: "react-dom",
      version: versionOf("react-dom"),
      global: "ReactDOM",
      file: "components/lib/react-dom.js",
    },
  ];
  for (const [entry, js] of [
    [libraryList[0], libs.react],
    [libraryList[1], libs.reactDom],
  ]) {
    files[entry.file] = `/* library: ${JSON.stringify(entry)} */\n${inlineSafe(js)}`;
  }

  const cssEntry = await scratch(
    "bundle.css",
    entryCss({
      design,
      designSystem,
      sources: [
        uiDir,
        storiesDir,
        join(import.meta.dirname, "preview.jsx"),
        join(root, "node_modules", "streamdown", "dist", "*.js"),
      ],
    }),
  );
  const bundle = await components({
    root,
    scratch,
    namespace,
    modules: moduleIds,
    extra: ['export { toast } from "sonner";'],
    cssEntry,
  });
  files["components/bundle.js"] = `${bundleHeader(namespace, order)}\n${inlineSafe(bundle.js)}`;
  files["components/bundle.css"] = unlayered(bundle.css);
  files["components/index.d.ts"] = indexTypes({
    namespace,
    modules,
    extra: [
      {
        kind: "value",
        name: "toast",
        doc: 'Shows a toast in the `Toaster`: `toast("Saved")`, `toast.success(…)`, `toast.error(…)`.',
        type: 'typeof import("sonner").toast',
      },
    ],
  });

  const fromPage = Object.fromEntries([...moduleIds, "sonner"].map((id) => [id, namespace]));
  for (const one of shown) {
    const source = [
      `import * as stories from ${JSON.stringify(join(storiesDir, one.file))};`,
      `import { mount } from ${JSON.stringify(join(import.meta.dirname, "preview.jsx"))};`,
      `mount(stories, ${JSON.stringify(one.names)});`,
    ].join("\n");
    const js = await preview({
      root,
      scratch,
      file: `preview-${one.card}.js`,
      source,
      imports: fromPage,
    });
    files[`components/${one.card}/preview.html`] = [
      `<!-- @dsCard group="${one.group}" height=${one.height} width=${cardWidth} -->`,
      '<div id="root"></div>',
      `<script>${inlineSafe(js)}</script>`,
      "",
    ].join("\n");
    files[`components/${one.card}/README.md`] = cardReadme({
      namespace,
      card: one.card,
      module: one.module,
      stories: one.stories,
      shown: one.names,
    });
  }

  const fonts = fontFaces(root);
  for (const [file, bytes] of Object.entries(fonts.files)) files[`fonts/${file}`] = bytes;

  for (const [path, text] of Object.entries(files)) {
    const cap = caps.find(([pattern]) => pattern.test(path))?.[1];
    if (cap && Buffer.byteLength(text) > cap)
      throw new Error(`${path} is ${Buffer.byteLength(text)} bytes, over ${cap}`);
  }
  rmSync(cache, { recursive: true, force: true });
  const outputs = Object.fromEntries(
    Object.entries(files).map(([path, text]) => [`${ds}/${path}`, text]),
  );
  const note =
    "The font faces of design/design-system/fonts, written by pnpm design-system in design/storybook from the font " +
    "packages; am-tokens-gen lists them in the design system's tokens.json and tokens.css.";
  outputs[fontList] = `${JSON.stringify({ note, faces: fonts.faces }, null, 2)}\n`;
  outputs["design/storybook/.storybook/fonts.css"] = fontFaceCss(
    fonts.faces,
    "../../design-system/fonts",
  );
  return outputs;
}

/**
 * What this build no longer writes, by its path from the repository root: a removed component's folder, a font file
 * the packages no longer have.
 */
export function stale(outputs) {
  const written = new Set(Object.keys(outputs));
  const under = (folder, keep) => {
    const dir = join(designSystem, folder);
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
      .filter(keep)
      .map((entry) => `${ds}/${folder}/${entry.name}`);
  };
  const folders = new Set([...written].map((path) => path.split("/").slice(0, 4).join("/")));
  return [
    ...under(
      "components",
      (entry) => entry.isDirectory() && !handWritten.includes(entry.name),
    ).filter((path) => !folders.has(path)),
    ...under("fonts", (entry) => entry.isFile()).filter((path) => !written.has(path)),
  ];
}

/** Whether the committed file at `path` (from the repository root) holds `text`. */
export function same(path, text) {
  const full = join(repository, path);
  return existsSync(full) && readFileSync(full).equals(Buffer.from(text));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outputs = await generate();
  const fontsChanged = !same(fontList, outputs[fontList]);
  for (const path of stale(outputs)) rmSync(join(repository, path), { recursive: true });
  for (const [path, text] of Object.entries(outputs)) {
    if (same(path, text)) continue;
    mkdirSync(dirname(join(repository, path)), { recursive: true });
    writeFileSync(join(repository, path), text);
  }
  console.log(`design system: ${Object.keys(outputs).length} files`);
  if (fontsChanged) {
    console.log(
      "the font list changed: regenerate tokens.json and tokens.css with " +
        "AM_TOKENS_BLESS=1 cargo test -p am-tokens-gen --test outputs",
    );
  }
}