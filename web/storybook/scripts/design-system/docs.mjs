// The text files of the design system's components: the types, each card's guidelines and the manifest.

const code = (text) => `\`${text.replaceAll("|", "\\|").replaceAll("\n", " ")}\``;
const firstSentence = (text) =>
  (/^[\s\S]*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text).replace(/\s+/g, " ").trim();
const words = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
const jsDoc = (text, indent = "") =>
  text
    ? [
        `${indent}/**`,
        ...text.split("\n").map((line) => `${indent} * ${line}`.trimEnd()),
        `${indent} */`,
      ]
    : [];

/** The props interface and declaration of one component. */
function declareComponent(component) {
  const base = component.element
    ? ` extends React.ComponentPropsWithRef<"${component.element}">`
    : "";
  const lines = [
    ...jsDoc(component.doc),
    `export interface ${component.name}Props${base} {${component.props.length === 0 ? "}" : ""}`,
    ...component.props.flatMap((prop) => [
      ...jsDoc(
        [prop.note, prop.default ? `@default ${prop.default}` : ""].filter(Boolean).join("\n"),
        "  ",
      ),
      `  ${prop.name}${prop.optional ? "?" : ""}: ${prop.type};`,
    ]),
    ...(component.props.length === 0 ? [] : ["}"]),
    `export declare function ${component.name}(props: ${component.name}Props): React.JSX.Element;`,
  ];
  return lines.join("\n");
}

/** `components/index.d.ts`: every export of the bundle, typed. */
export function indexTypes({ namespace, modules, extra = [] }) {
  const parts = [
    [
      `// The components on \`window.${namespace}\`, typed for reading: the bundle is plain JavaScript over the page's React.`,
      "// Generated from @allied/ui; edit the components there.",
      'import type * as React from "react";',
    ].join("\n"),
  ];
  for (const module of modules) {
    parts.push(`// ${module.file}`);
    for (const one of module.exports) {
      parts.push(
        one.kind === "component"
          ? declareComponent(one)
          : [...jsDoc(one.doc), `export declare const ${one.name}: ${one.type};`].join("\n"),
      );
    }
  }
  for (const one of extra)
    parts.push([...jsDoc(one.doc), `export declare const ${one.name}: ${one.type};`].join("\n"));
  return parts.join("\n\n") + "\n";
}

/** The props table of a component: its own props (those @allied/ui declares), or none. */
function propsTable(component) {
  const own = component.props.filter((prop) => prop.allied);
  if (own.length === 0) return [];
  return [
    "| Prop | Type | Default | Notes |",
    "|---|---|---|---|",
    ...own.map(
      (prop) =>
        `| ${code(prop.name)}${prop.optional ? "" : " (required)"} | ${code(prop.type)} | ${prop.default ? code(prop.default) : ""} | ${prop.note.replace(/\s+/g, " ")} |`,
    ),
  ];
}

/** What a component takes, as a sentence: its own props (the table) and what it passes the rest to. */
function takes(component) {
  const passed = component.passes.map((one) =>
    one.omitted ? `${one.text} (except ${one.omitted.map(code).join(", ")})` : one.text,
  );
  const library = component.props.filter((prop) => !prop.allied).map((prop) => code(prop.name));
  const own = component.props.some((prop) => prop.allied);
  const what = [...(own ? ["the props below"] : []), ...passed];
  if (what.length === 0) return `\`${component.name}\` takes no props.`;
  return `\`${component.name}\` takes ${what.join(" and ")}${library.length > 0 ? `: ${library.join(", ")}` : ""}.`;
}

/** `components/<Card>/README.md`: what the component is for, its props, its parts and what the preview shows. */
export function cardReadme({ namespace, card, module, stories, shown, notes = [] }) {
  const main = module.exports.find((one) => one.name === card);
  const parts = module.exports.filter((one) => one.kind === "component" && one.name !== card);
  const values = module.exports.filter((one) => one.kind === "value");
  const lines = [`# ${card}`, "", main.doc.replace(/\s*\n\s*/g, " "), ""];
  for (const note of notes) lines.push(note, "");
  lines.push("## Props", "", takes(main), "");
  const table = propsTable(main);
  if (table.length > 0) lines.push(...table, "");
  if (parts.length > 0) {
    lines.push("## Parts", "");
    for (const part of parts) {
      lines.push(
        `### ${part.name}`,
        "",
        [part.doc.replace(/\s*\n\s*/g, " "), takes(part)].filter(Boolean).join(" "),
        "",
      );
      const partTable = propsTable(part);
      if (partTable.length > 0) lines.push(...partTable, "");
    }
  }
  if (values.length > 0) {
    lines.push("## Helpers", "");
    for (const value of values)
      lines.push(`- ${code(value.name)}: ${value.doc.replace(/\s*\n\s*/g, " ")}`);
    lines.push("");
  }
  lines.push("## Preview", "");
  for (const story of stories.filter((one) => shown.includes(one.name))) {
    lines.push(`- **${words(story.name)}**${story.doc ? `: ${story.doc}` : ""}`);
  }
  const names = [card, ...parts.map((part) => part.name)];
  lines.push(
    "",
    "## In a design",
    "",
    "```js",
    `const { ${names.join(", ")} } = window.${namespace};`,
    "```",
    "",
  );
  return lines.join("\n");
}

/** The summary of a card for the manifest: the first sentence of its doc comment. */
export const summaryOf = (module, card) =>
  firstSentence(module.exports.find((one) => one.name === card).doc);

/** `manifest.json`: the namespace, the libraries the previews load and the catalogue of cards. */
export function manifest({ name, namespace, libraries, cards }) {
  return (
    JSON.stringify(
      {
        manifestVersion: 3,
        name,
        namespace,
        libraries,
        components: cards.map(({ name: card, group, summary }) => ({
          name: card,
          group,
          summary,
        })),
      },
      null,
      2,
    ) + "\n"
  );
}

/** The bundle's first line: its format, namespace and cards in order. */
export const bundleHeader = (namespace, cards) =>
  `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace, components: cards.map((card) => ({ name: card })) })} */`;
