// What the design system says about each component, read from the TypeScript source of @allied/ui: its doc comment,
// its props (their types, defaults and notes) and what it passes the rest of its props to.
import { readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import ts from "typescript";

const flags =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.WriteArrowStyleSignature |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

/** A type's text without the `import("…").` prefixes the checker writes for names out of scope. */
const typeText = (checker, type, at) =>
  checker.typeToString(type, at, flags).replace(/import\("[^"]+"\)\./g, "");

/** The elements a `ref` type names, by the DOM interface. */
const elementOf = (refType) => {
  const match = /HTML(\w*)Element/.exec(refType);
  if (!match) return null;
  const known = {
    Anchor: "a",
    Button: "button",
    Div: "div",
    Input: "input",
    Span: "span",
    Table: "table",
    TableSection: "tbody",
    TableRow: "tr",
    TableCell: "td",
    TextArea: "textarea",
    Paragraph: "p",
    Heading: "h2",
    Image: "img",
    Label: "label",
    UList: "ul",
    OList: "ol",
    LI: "li",
    Select: "select",
    Form: "form",
    "": "element",
  };
  return known[match[1]] ?? match[1].toLowerCase();
};

const docOf = (symbol, checker) =>
  ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();

/** The import a local name comes from in `file`: `{ module, name }`, or null for a local declaration. */
function importOf(file, local) {
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause) continue;
    const module = statement.moduleSpecifier.text;
    const bindings = statement.importClause.namedBindings;
    if (statement.importClause.name?.text === local) return { module, name: "default" };
    if (bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) {
        if (element.name.text === local)
          return { module, name: (element.propertyName ?? element.name).text };
      }
    }
  }
  return null;
}

/** A readable name for what `typeof <expression>` names: `radix-ui's Dialog.Content`, `Button`. */
function describeTypeof(file, expression) {
  const [head, ...rest] = expression.split(".");
  const source = importOf(file, head);
  const name = [source && source.name !== "default" ? source.name : head, ...rest].join(".");
  if (!source || source.module.startsWith(".")) return { allied: true, text: `\`${name}\`` };
  return { allied: false, text: `${source.module}'s \`${name}\`` };
}

/** What a props annotation passes on: `[{ text, omitted }]`, from its `ComponentProps<…>` and imported types. */
function passThrough(file, node) {
  if (!node) return [];
  if (ts.isIntersectionTypeNode(node)) return node.types.flatMap((part) => passThrough(file, part));
  if (ts.isParenthesizedTypeNode(node)) return passThrough(file, node.type);
  if (!ts.isTypeReferenceNode(node)) return [];
  const name = node.typeName.getText(file);
  const args = node.typeArguments ?? [];
  if (name === "Omit" && args.length === 2) {
    const omitted = args[1]
      .getText(file)
      .replace(/["']/g, "")
      .split("|")
      .map((key) => key.trim());
    return passThrough(file, args[0]).map((one) => ({ ...one, omitted }));
  }
  if (
    name === "ComponentProps" ||
    name === "ComponentPropsWithoutRef" ||
    name === "ComponentPropsWithRef"
  ) {
    const [arg] = args;
    if (ts.isLiteralTypeNode(arg))
      return [
        {
          text: `the attributes of \`<${arg.literal.text}>\``,
          element: arg.literal.text,
        },
      ];
    if (ts.isTypeQueryNode(arg)) {
      const described = describeTypeof(file, arg.exprName.getText(file));
      return [{ text: `the props of ${described.text}`, allied: described.allied }];
    }
  }
  if (name === "VariantProps") return [];
  const source = importOf(file, name);
  if (source && !source.module.startsWith("."))
    return [{ text: `${source.module}'s \`${source.name}\`` }];
  return [];
}

/** The defaults of every `cva(…)` in a file, by the variable name: `{ buttonVariants: { variant: "default" } }`. */
function variantDefaults(file) {
  const found = {};
  const visit = (node) => {
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      ts.isCallExpression(node.initializer)
    ) {
      const call = node.initializer;
      if (
        call.expression.getText(file) === "cva" &&
        call.arguments[1] &&
        ts.isObjectLiteralExpression(call.arguments[1])
      ) {
        const defaults = call.arguments[1].properties.find(
          (p) => p.name?.getText(file) === "defaultVariants",
        );
        if (defaults && ts.isObjectLiteralExpression(defaults.initializer)) {
          found[node.name.getText(file)] = Object.fromEntries(
            defaults.initializer.properties.map((p) => [
              p.name.getText(file),
              p.initializer.getText(file),
            ]),
          );
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/** The defaults a parameter's destructuring gives: `{ asChild: "false" }`. */
function bindingDefaults(file, parameter) {
  if (!parameter || !ts.isObjectBindingPattern(parameter.name)) return {};
  return Object.fromEntries(
    parameter.name.elements
      .filter((element) => element.initializer && !element.dotDotDotToken)
      .map((element) => [
        (element.propertyName ?? element.name).getText(file),
        element.initializer.getText(file),
      ]),
  );
}

/** One prop: name, type text, optional, note, default, and whether its declaration is in @allied/ui itself. */
function propOf(symbol, checker, at, uiDir, defaults) {
  const declarations = symbol.getDeclarations() ?? [];
  const files = declarations.map((declaration) => declaration.getSourceFile().fileName);
  const optional = (symbol.flags & ts.SymbolFlags.Optional) !== 0;
  let type = checker.getTypeOfSymbolAtLocation(symbol, at);
  if (optional) type = checker.getNonNullableType(type);
  return {
    name: symbol.getName(),
    // the checker spells ReactNode out as its whole union
    type: symbol.getName() === "children" ? "React.ReactNode" : typeText(checker, type, at),
    optional,
    note: docOf(symbol, checker),
    default: defaults[symbol.getName()] ?? null,
    dom: files.length > 0 && files.every((name) => name.includes("/@types/react/")),
    allied: files.some((name) => name.startsWith(uiDir)),
  };
}

/** Every export of every module in `uiDir` (`<group>/<name>.tsx`), read with the compiler options of `tsconfig`. */
export function readLibrary({ uiDir, tsconfig }) {
  const config = ts.getParsedCommandLineOfConfigFile(
    tsconfig,
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
  );
  const names = ts.sys.readDirectory(uiDir, [".ts", ".tsx"]).sort();
  const program = ts.createProgram(names, { ...config.options, noEmit: true });
  const checker = program.getTypeChecker();
  const modules = [];
  for (const fileName of names) {
    const file = program.getSourceFile(fileName);
    const moduleSymbol = checker.getSymbolAtLocation(file);
    const cvaDefaults = variantDefaults(file);
    const exports = [];
    for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
      const declaration = symbol.getDeclarations()?.[0];
      if (!declaration) continue;
      const doc = docOf(symbol, checker);
      if (ts.isFunctionDeclaration(declaration) && /^[A-Z]/.test(symbol.getName())) {
        const parameter = declaration.parameters[0];
        const annotation = parameter?.type;
        const text = annotation?.getText(file) ?? "";
        const defaults = { ...bindingDefaults(file, parameter) };
        for (const [variable, values] of Object.entries(cvaDefaults)) {
          if (text.includes(`typeof ${variable}`))
            for (const [key, value] of Object.entries(values)) defaults[key] ??= value;
        }
        const props = parameter
          ? checker
              .getPropertiesOfType(checker.getTypeAtLocation(parameter))
              .map((prop) => propOf(prop, checker, parameter, uiDir, defaults))
          : [];
        const ref = props.find((prop) => prop.name === "ref");
        const passes = passThrough(file, annotation);
        const literal = passes.find((one) => one.element)?.element;
        exports.push({
          kind: "component",
          name: symbol.getName(),
          doc,
          position: declaration.getStart(file),
          element: literal ?? (ref ? elementOf(ref.type) : null),
          passes,
          props: props.filter((prop) => !prop.dom && prop.name !== "ref" && prop.name !== "key"),
        });
      } else {
        const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
        exports.push({
          kind: "value",
          name: symbol.getName(),
          doc,
          position: declaration.getStart(file),
          type: typeText(checker, type, declaration),
        });
      }
    }
    exports.sort((a, b) => a.position - b.position);
    modules.push({
      group: basename(dirname(fileName)),
      file: basename(fileName).replace(/\.tsx?$/, ""),
      exports,
    });
  }
  return modules;
}

/** The stories of a story file in source order: `{ title, component, stories: [{ name, doc }] }`. */
export function readStories(path) {
  const text = readFileSync(path, "utf8");
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const title = /title:\s*"([^"]+)"/.exec(text)?.[1];
  const component = /component:\s*(\w+)/.exec(text)?.[1];
  const stories = [];
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    if (!statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
      continue;
    const doc = ts
      .getJSDocCommentsAndTags(statement)
      .map((comment) => (typeof comment.comment === "string" ? comment.comment : ""))
      .join(" ")
      .trim();
    for (const declaration of statement.declarationList.declarations)
      stories.push({ name: declaration.name.getText(file), doc });
  }
  return { title, component, stories };
}
