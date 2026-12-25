import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** The token text styles: each sets a font size, so a later one replaces an earlier one, never a colour. */
const textStyles = [
  "display", "title", "heading", "body", "secondary", "prose", "label", "caption", "code", "code-inline",
  "markdown-h1", "markdown-h2", "markdown-h3",
  "heading-32", "heading-24", "heading-20", "heading-16", "heading-14",
  "copy-16", "copy-14", "copy-13", "copy-13-mono",
  "label-14", "label-13", "label-12", "label-13-mono", "label-12-mono",
  "label-14-strong", "label-13-strong", "label-12-strong",
  "button-16", "button-14", "button-13", "button-12",
];

/** Class merging that knows the token text styles are font sizes, not colours. */
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: textStyles }] } },
});

/** Joins class names; a later Tailwind class wins over an earlier one of the same group. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
