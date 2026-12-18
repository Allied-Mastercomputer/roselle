// Builds the components of the design system from @allied/ui and its stories: the bundle on `window.Allied` with its
// stylesheet and types, React as packed libraries, and for each component a live preview and its guidelines, into
// web/design-system (`components/`, `manifest.json`). Run it after changing a component, a story or the tokens:
// `pnpm design-system`. The test `design-system.test.mjs` fails while the committed files differ from a fresh build.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { components, libraries, preview, versionOf } from "./bundle.mjs";
import { cardWidth, cards } from "./cards.mjs";
import { entryCss } from "./css.mjs";
import { bundleHeader, cardReadme, indexTypes, manifest, summaryOf } from "./docs.mjs";
import { readLibrary, readStories } from "./types.mjs";

const root = resolve(import.meta.dirname, "..", "..");
const web = resolve(root, "..");
const uiDir = join(web, "ui", "src");
const storiesDir = join(root, "src", "components");
export const designSystem = join(web, "design-system");

const name = "Allied Design System";
const namespace = "Allied";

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
];

/** Script text safe inside an inline `<script>`: no `</script` or `<!--`, which would end or escape it. */
const inlineSafe = (js) => js.replaceAll("</script", "<\\/script").replaceAll("<!--", "\\x3C!--");

/** Every generated file, by its path under web/design-system. */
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
  const moduleIds = modules.map((module) => `@allied/ui/${module.file}`);
  const storyFiles = readdirSync(storiesDir)
    .filter((file) => file.endsWith(".stories.tsx"))
    .sort();
  const shown = storyFiles.map((file) => {
    const read = readStories(join(storiesDir, file));
    const [group, ...rest] = read.title.split("/");
    const card = rest.at(-1);
    const module = modules.find((one) => one.file === file.replace(/\.stories\.tsx$/, ""));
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
  files["components/lib/react.js"] = inlineSafe(libs.react);
  files["components/lib/react-dom.js"] = inlineSafe(libs.reactDom);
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

  const cssEntry = await scratch(
    "bundle.css",
    entryCss({
      web,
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
  files["components/bundle.css"] = bundle.css;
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

  files["manifest.json"] = manifest({
    name,
    namespace,
    libraries: libraryList,
    cards: shown.map((one) => ({
      name: one.card,
      group: one.group,
      summary: summaryOf(one.module, one.card),
    })),
  });

  for (const [path, text] of Object.entries(files)) {
    const cap = caps.find(([pattern]) => pattern.test(path))?.[1];
    if (cap && Buffer.byteLength(text) > cap)
      throw new Error(`${path} is ${Buffer.byteLength(text)} bytes, over ${cap}`);
  }
  rmSync(cache, { recursive: true, force: true });
  return files;
}

/** The component folders under components/ this build does not write (a removed component's leftovers). */
export function staleFolders(files, dir = designSystem) {
  const written = new Set(Object.keys(files).map((path) => path.split("/")[1]));
  const folder = join(dir, "components");
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() && !handWritten.includes(entry.name) && !written.has(entry.name),
    )
    .map((entry) => entry.name);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = await generate();
  for (const stale of staleFolders(files))
    rmSync(join(designSystem, "components", stale), { recursive: true });
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(designSystem, path)), { recursive: true });
    writeFileSync(join(designSystem, path), text);
  }
  console.log(`design system: ${Object.keys(files).length} files in ${designSystem}`);
}
