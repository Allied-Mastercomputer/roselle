import { parseDiffFromFile } from "@pierre/diffs";
import { FileDiff, Virtualizer } from "@pierre/diffs/react";
import { ArrowRightIcon } from "../shared/icons";
import { useMemo } from "react";
import { cn } from "../shared/cn";
import { languageOfPath, registerCodeViews, viewOptions } from "./code-view";
import { FilePath, ViewHeader } from "./file-view";

/** How a diff lays out its two versions: one column with removed lines above added ones, or side by side. */
export type DiffLayout = "unified" | "split";

/** How many lines a change added and removed, in the success and danger colours: "+12 −3". */
export function LineCounts({
  added,
  removed,
  className,
}: {
  readonly added: number;
  readonly removed: number;
  readonly className?: string;
}) {
  return (
    <span data-slot="line-counts" className={cn("flex shrink-0 gap-inline-gap font-mono text-label-12-mono", className)}>
      <span className="text-status-success-fg">+{added}</span>
      <span className="text-status-danger-fg">−{removed}</span>
    </span>
  );
}

/**
 * The change to one file: a header with its path (the old path first when it moved) and the count of added and
 * removed lines, then the lines, unified or split, with the changed words marked and unchanged stretches folded
 * into rows that open, or, with `hunkHeaders`, each hunk under its `@@` line as git prints it. Only the lines in sight
 * are drawn; give the view a height. `before` is empty for a new file, `after` for a deleted one.
 */
export function DiffView({
  path,
  previousPath,
  before,
  after,
  layout = "unified",
  hunkHeaders = false,
  className,
}: {
  readonly path: string;
  readonly previousPath?: string;
  readonly before: string;
  readonly after: string;
  readonly layout?: DiffLayout;
  readonly hunkHeaders?: boolean;
  readonly className?: string;
}) {
  registerCodeViews();
  const oldPath = previousPath ?? path;
  const diff = useMemo(
    () =>
      parseDiffFromFile(
        { name: oldPath, contents: before, lang: languageOfPath(oldPath) },
        { name: path, contents: after, lang: languageOfPath(path) },
      ),
    [oldPath, path, before, after],
  );
  const added = diff.hunks.reduce((sum, hunk) => sum + hunk.additionLines, 0);
  const removed = diff.hunks.reduce((sum, hunk) => sum + hunk.deletionLines, 0);
  const options = useMemo(
    () => ({ ...viewOptions, diffStyle: layout, hunkSeparators: hunkHeaders ? "metadata" : "line-info" }) as const,
    [layout, hunkHeaders],
  );
  return (
    <figure
      data-slot="diff-view"
      data-layout={layout}
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-control-lg border border-line-subtle bg-surface-ground",
        className,
      )}
    >
      <ViewHeader
        path={
          previousPath !== undefined && previousPath !== path ? (
            <>
              <FilePath path={previousPath} className="min-w-0 shrink" />
              <ArrowRightIcon aria-hidden className="size-icon-sm shrink-0 text-text-tertiary" />
              <FilePath path={path} className="min-w-0 shrink" />
            </>
          ) : (
            <FilePath path={path} />
          )
        }
      >
        <LineCounts added={added} removed={removed} className="pr-inset-tight" />
      </ViewHeader>
      <Virtualizer className="min-h-0 flex-1 overflow-auto">
        <FileDiff fileDiff={diff} options={options} />
      </Virtualizer>
    </figure>
  );
}
