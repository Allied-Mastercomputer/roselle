import { File, Virtualizer } from "@pierre/diffs/react";
import { FileCodeIcon } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { cn } from "./cn";
import { languageOfPath, registerCodeViews, viewOptions } from "./code-view";
import { CopyButton } from "./copy-button";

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

/**
 * A file of the repository to read: a header with its path and a copy button, then its lines, numbered and coloured
 * by the theme's syntax roles. Only the lines in sight are drawn, so a file of thousands of lines stays light; give
 * the view a height (the pane it fills). `selected` marks a range of lines, such as the passage a statement cites;
 * with `onSelect` the reader can pick a range by its line numbers.
 */
export function FileView({
  path,
  contents,
  selected,
  onSelect,
  copyLabel,
  className,
}: {
  readonly path: string;
  readonly contents: string;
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
      </Virtualizer>
    </figure>
  );
}
