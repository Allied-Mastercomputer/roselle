// The setup the file and diff views share: the code blocks' syntax theme and languages registered with the view
// library, the language of a path, and the views' colours, type and sizes on the design tokens.

import { registerCustomLanguage, registerCustomTheme, type BaseCodeOptions } from "@pierre/diffs";
import { languageOf, languages, theme } from "../shared/highlight";

let registered = false;

/** Registers the syntax theme and the code blocks' languages once, before the first view draws. */
export function registerCodeViews(): void {
  if (registered) return;
  registered = true;
  registerCustomTheme("allied", () => Promise.resolve(theme));
  for (const [id, load] of Object.entries(languages)) registerCustomLanguage(id, load);
}

/**
 * The language a file is highlighted in, from its extension: one of the code blocks' languages, or plain text, so a
 * view never loads a grammar the code blocks do not have.
 */
export function languageOfPath(path: string): string {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  return (dot > 0 ? languageOf(name.slice(dot + 1)) : undefined) ?? "text";
}

/** The views' colours, face and sizes as design tokens, set on the view's own root. */
const tokens = `:host {
  --diffs-font-family: var(--am-typography-copy-13-mono-font-family);
  --diffs-font-size: var(--am-typography-copy-13-mono-font-size);
  --diffs-line-height: var(--am-typography-copy-13-mono-line-height);
  --diffs-bg: var(--am-color-surface-ground);
  --diffs-fg: var(--am-color-syntax-variable);
  --diffs-bg-context-override: var(--am-color-surface-ground);
  --diffs-bg-buffer-override: var(--am-color-surface-sunken);
  --diffs-bg-separator-override: var(--am-color-surface-raised);
  --diffs-fg-number-override: var(--am-color-diff-line-number);
  --diffs-bg-addition-override: var(--am-color-diff-add);
  --diffs-bg-deletion-override: var(--am-color-diff-del);
  --diffs-bg-addition-emphasis-override: var(--am-color-diff-add-word);
  --diffs-bg-deletion-emphasis-override: var(--am-color-diff-del-word);
  --diffs-addition-color-override: var(--am-color-status-success-fg);
  --diffs-deletion-color-override: var(--am-color-status-danger-fg);
  --diffs-modified-color-override: var(--am-color-status-info-fg);
  --diffs-bg-hover-override: var(--am-color-surface-hover);
  --diffs-bg-selection-override: var(--am-color-surface-selected);
  --diffs-bg-selection-number-override: var(--am-color-surface-selected);
  --diffs-selection-number-fg: var(--am-color-text-primary);
  --diffs-header-font-family: var(--am-typography-label-13-font-family);
}`;

/** The options every view starts from: the syntax theme, the tokens, no header of the library's own. */
export const viewOptions = {
  theme: "allied",
  unsafeCSS: tokens,
  disableFileHeader: true,
  overflow: "scroll",
} as const satisfies BaseCodeOptions;
