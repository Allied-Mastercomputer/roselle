import { File, Virtualizer, useVirtualizer } from "@pierre/diffs/react";
import { FileCodeIcon } from "../shared/icons";
import { useEffect, useMemo, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { languageOfPath, registerCodeViews, viewOptions } from "./code-view";
import { CopyButton } from "../shared/copy-button";

/** A range of lines, both ends counted from 1 and included. */
export interface LineRange {
  readonly start: number;
  readonly end: number;
}

/** A file's path in the code face: its folders quiet and cut first when space runs out, its name in full. */
export function FilePath({ path, className }: { readonly path: string; readonly className?: string }) {
  const cut = path.lastIndexOf("/") + 1;
  return (
    <span data-slot="file-path" title={path} className={cn("flex min-w-0 font-mono text-label-13-mono", className)}>
      {cut > 0 && <span className="min-w-0 truncate text-text-tertiary">{path.slice(0, cut)}</span>}
      <span className="shrink-0 whitespace-pre text-text-primary">{path.slice(cut)}</span>
    </span>
  );
}

/** The header row of a file or diff view: an icon, the path, then whatever the view adds at the end. */
export function ViewHeader({ path, children }: { readonly path: ReactNode; readonly children?: ReactNode }) {
  return (
    <figcaption className="flex h-control-height shrink-0 items-center gap-row-gap border-b border-line-subtle pr-inset-tight pl-inset-wide">
      <FileCodeIcon aria-hidden className="size-icon-sm shrink-0 text-text-tertiary" />
      <span className="flex min-w-0 flex-1 items-center gap-inline-gap">{path}</span>
      {children}
    </figcaption>
  );
}

/** How many lines show above the line a view opens at. */
const lead = 3;

/**
 * Scrolls the view it sits in so `line` shows near the top. Rows out of sight are not drawn and their height is only
 * estimated, so it steps: from the drawn row nearest the line it scrolls by whole rows, and again once the rows there
 * are drawn, until the line's own row is placed.
 */
function OpenAtLine({ line }: { readonly line: number | undefined }) {
  const virtualizer = useVirtualizer();
  useEffect(() => {
    if (line === undefined || !virtualizer) return;
    let frame = 0;
    let tries = 0;
    const seek = () => {
      const root = virtualizer.getRoot();
      const rows =
        root instanceof HTMLElement
          ? root.querySelector("diffs-container")?.shadowRoot?.querySelectorAll<HTMLElement>("[data-line]")
          : undefined;
      if (!(root instanceof HTMLElement) || !rows || rows.length === 0) {
        if (++tries < 60) frame = requestAnimationFrame(seek);
        return;
      }
      let anchor = rows[0];
      for (const row of rows) {
        if (Math.abs(Number(row.dataset.line) - line) < Math.abs(Number(anchor?.dataset.line) - line)) anchor = row;
      }
      if (!anchor) return;
      const at = Number(anchor.dataset.line);
      const box = anchor.getBoundingClientRect();
      const origin = root.getBoundingClientRect().top - root.scrollTop;
      virtualizer.scrollTo({ top: Math.max(0, box.top - origin + (line - lead - at) * box.height) });
      if (at !== line && ++tries < 60) frame = requestAnimationFrame(seek);
    };
    frame = requestAnimationFrame(seek);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [virtualizer, line]);
  return null;
}

/**
 * A file of the repository to read: a header with its path and a copy button, then its lines, numbered and coloured
 * by the theme's syntax roles. Only the lines in sight are drawn, so a file of thousands of lines stays light; give
 * the view a height (the pane it fills). `line` opens the view at a line (it shows near the top); `selected` marks a
 * range of lines, such as the passage a statement cites; with `onSelect` the reader can pick a range by its line
 * numbers.
 */
export function FileView({
  path,
  contents,
  line,
  selected,
  onSelect,
  copyLabel,
  className,
}: {
  readonly path: string;
  readonly contents: string;
  readonly line?: number | undefined;
  readonly selected?: LineRange | undefined;
  readonly onSelect?: (range: LineRange | undefined) => void;
  readonly copyLabel: string;
  readonly className?: string;
}) {
  registerCodeViews();
  const file = useMemo(() => ({ name: path, contents, lang: languageOfPath(path) }), [path, contents]);
  const options = useMemo(
    () => ({
      ...viewOptions,
      enableLineSelection: onSelect !== undefined,
      onLineSelected: (range: LineRange | null) => onSelect?.(range ?? undefined),
    }),
    [onSelect],
  );
  return (
    <figure
      data-slot="file-view"
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-control-lg border border-line-subtle bg-surface-ground",
        className,
      )}
    >
      <ViewHeader path={<FilePath path={path} />}>
        <CopyButton text={contents} label={copyLabel} />
      </ViewHeader>
      <Virtualizer className="min-h-0 flex-1 overflow-auto">
        <File file={file} options={options} selectedLines={selected ?? null} />
        <OpenAtLine line={line} />
      </Virtualizer>
    </figure>
  );
}
