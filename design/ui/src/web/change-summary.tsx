import { FileCodeIcon } from "../shared/icons";
import { cn } from "../shared/cn";
import { LineCounts } from "./diff-view";
import { FilePath } from "./file-view";
import { focusRing } from "../shared/styles";

/** One file a turn changed, with how many lines it added and removed. */
export interface ChangedFile {
  readonly path: string;
  readonly added: number;
  readonly removed: number;
}

/**
 * What a turn of the agent changed, at its end: a title (such as "Edited 2 files, ran 1 command") with the lines added
 * and removed in all, then one row per file with its own counts. With `onOpen` each row is a button that opens the
 * file's diff.
 */
export function ChangeSummary({
  title,
  files,
  onOpen,
  className,
}: {
  readonly title: string;
  readonly files: readonly ChangedFile[];
  readonly onOpen?: (path: string) => void;
  readonly className?: string;
}) {
  const added = files.reduce((sum, file) => sum + file.added, 0);
  const removed = files.reduce((sum, file) => sum + file.removed, 0);
  const row = "flex h-control-height w-full items-center gap-row-gap px-inset-wide";
  return (
    <section
      data-slot="change-summary"
      className={cn("overflow-hidden rounded-control-lg border border-line-subtle bg-surface-ground", className)}
    >
      <header className={cn(row, "border-b border-line-subtle")}>
        <span className="min-w-0 flex-1 truncate text-label-13-strong text-text-primary">{title}</span>
        <LineCounts added={added} removed={removed} />
      </header>
      <ul>
        {files.map((file) => {
          const content = (
            <>
              <FileCodeIcon aria-hidden className="size-icon-sm shrink-0 text-text-tertiary" />
              <FilePath path={file.path} className="flex-1" />
              <LineCounts added={file.added} removed={file.removed} />
            </>
          );
          return (
            <li key={file.path} className="border-b border-line-subtle last:border-b-0">
              {onOpen === undefined ? (
                <div className={row}>{content}</div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onOpen(file.path);
                  }}
                  className={cn(focusRing, row, "text-left transition-colors ease-fade hover:bg-surface-hover")}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
