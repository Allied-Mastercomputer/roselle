import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** The token text styles: each sets a font size, so a later one replaces an earlier one, never a colour. */
const textStyles = [
  "display", "title", "heading", "body", "body-strong", "secondary", "prose", "label", "caption", "code", "code-inline",
  "markdown-h1", "markdown-h2", "markdown-h3",
  "heading-32", "heading-24", "heading-20", "heading-16", "heading-14",
  "copy-16", "copy-16-strong", "copy-14", "copy-13", "copy-13-mono",
  "label-14", "label-13", "label-12", "label-13-mono", "label-12-mono",
  "label-14-strong", "label-13-strong", "label-12-strong",
  "button-16", "button-14", "button-13", "button-12",
];

/** The names of the opacity tokens, as in `opacity-disabled`; `test/cn.test.mjs` holds them to theme.css. */
export const opacities = ["hover", "pressed", "disabled", "veil", "halo", "mark", "wash"];

/** The names the theme gives its sizes, corners, shadows and easings; `test/cn.test.mjs` holds them to theme.css. */
export const themeScales = {
  spacing: [
    "control-height", "row-gap", "padding-x", "padding-y", "item-padding-x", "item-padding-y", "card-padding",
    "inline-gap", "stack-gap", "section-gap", "region-gap", "inset-tight", "inset", "inset-wide", "panel-padding",
    "indicator", "bar", "icon-sm", "icon", "icon-lg", "icon-xl", "control-xs", "control-sm", "control-lg",
    "control-padding-sm", "control-padding", "control-padding-lg", "sidebar-width", "sidebar-min", "sidebar-max",
    "sidebar-rail", "sidebar-header", "composer-min-height", "composer-max-height", "chat-width", "chat-bubble",
    "tree-row", "reader-measure", "tool-card-padding", "toast-width", "panel-min", "centre-min", "hairline-width",
    "menu-width", "menu-min", "menu-max-height", "field-width", "field-narrow", "popover-width", "dialog-width",
    "dialog-narrow", "command-width", "header-height", "placeholder-height", "loupe-width", "loupe-height",
    "window-dialog-width", "window-dialog-height", "window-page-width", "window-page-height", "window-home-width",
    "window-home-height", "window-stage-width", "window-stage-height", "window-notice-width",
    "window-notice-height", "window-welcome-width", "window-welcome-height", "textarea-min-height", "editor-min-height",
    "pane-min-height", "shell-inset", "shell-header", "column-narrow", "column-label", "column-wide", "page-narrow",
    "page-width", "page-wide", "camera-small", "camera-default", "camera-large", "timeline-row", "timeline-clip", "timeline-label",
    "action-ring-width", "action-ring-half", "edge-tab-length",
  ],
  radius: [
    "check", "control", "control-lg", "card", "overlay", "tooltip", "fullscreen", "pill",
  ],
  shadow: [
    "base", "small", "medium", "large", "tooltip", "menu", "modal", "fullscreen", "card", "popover",
  ],
  ease: [
    "fade", "slide", "expand", "exit", "travel",
    "mtc-chapter", "mtc-turn", "mtc-tab", "mtc-screen", "mtc-sheet-in", "mtc-sheet-out", "mtc-float",
  ],
};

/**
 * Class merging that knows the token text styles are font sizes, not colours, and that the theme's names are sizes,
 * corners, shadows and easings: `w-full` replaces `w-sidebar-width`.
 */
const twMerge = extendTailwindMerge({
  extend: { theme: themeScales, classGroups: { "font-size": [{ text: textStyles }], opacity: [{ opacity: opacities }] } },
});

/** Joins class names; a later Tailwind class wins over an earlier one of the same group. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
