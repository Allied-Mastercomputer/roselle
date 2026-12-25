/** Tailwind's default palette; colours come from the semantic tokens instead. */
const palette = [
  "slate",
  "gray",
  "zinc",
  "neutral",
  "stone",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
  "black",
  "white",
];

/** Utilities that take a colour. */
const colourUtilities = [
  "bg",
  "text",
  "border",
  "border-x",
  "border-y",
  "border-s",
  "border-e",
  "border-t",
  "border-r",
  "border-b",
  "border-l",
  "divide",
  "outline",
  "ring",
  "ring-offset",
  "inset-ring",
  "shadow",
  "inset-shadow",
  "drop-shadow",
  "text-shadow",
  "decoration",
  "accent",
  "caret",
  "fill",
  "stroke",
  "from",
  "via",
  "to",
];

const paletteClass = new RegExp(
  `(?:^|[\\s:!])(?:${colourUtilities.join("|")})-(?:${palette.join("|")})(?:-\\d{2,3})?(?:/[^\\s!]+)?!?(?=$|\\s)`,
);
const arbitraryColour = /-\[(?:#|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\()/;
const tokenVariable = /--am-/;

/** @type {import("eslint").Rule.RuleModule} */
export const noRawColour = {
  meta: {
    type: "problem",
    docs: { description: "Colours come from the semantic token utilities only" },
    messages: {
      palette: "Use a semantic colour utility instead of Tailwind's palette.",
      arbitrary: "Use a semantic colour utility instead of an arbitrary colour value.",
      token: "Use a semantic utility instead of a token variable.",
    },
    schema: [],
  },
  create(context) {
    /** @param {import("estree").Node} node @param {string} text */
    function check(node, text) {
      if (tokenVariable.test(text)) {
        context.report({ node, messageId: "token" });
      } else if (arbitraryColour.test(text)) {
        context.report({ node, messageId: "arbitrary" });
      } else if (paletteClass.test(text)) {
        context.report({ node, messageId: "palette" });
      }
    }
    return {
      Literal(node) {
        if (typeof node.value === "string") {
          check(node, node.value);
        }
      },
      TemplateElement(node) {
        check(node, node.value.cooked ?? node.value.raw);
      },
    };
  },
};
