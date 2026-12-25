import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/**
 * One project in the list of a machine's projects: its mark, name and badges, its folder, the figures its app gives
 * (`facts`), what state it is in (`status`), when it was opened (`meta`) and what can be done to it (`actions`).
 * With `onOpen` the name opens it, and the whole row is its target. `dimmed` is a project that cannot be opened.
 */
export function ProjectRow({
  name,
  path,
  mark,
  badges,
  facts = [],
  status,
  meta,
  actions,
  onOpen,
  dimmed = false,
  className,
}: {
  readonly name: string;
  readonly path: string;
  readonly mark?: ReactNode;
  readonly badges?: ReactNode;
  readonly facts?: readonly string[];
  readonly status?: ReactNode;
  readonly meta?: ReactNode;
  readonly actions?: ReactNode;
  readonly onOpen?: (() => void) | undefined;
  readonly dimmed?: boolean;
  readonly className?: string;
}) {
  const title = cn("truncate text-label-14-strong", dimmed ? "text-text-secondary" : "text-text-primary");
  return (
    <li
      data-slot="project-row"
      className={cn(
        "relative flex items-center gap-section-gap px-panel-padding py-inset-wide",
        onOpen && "transition-colors ease-fade hover:bg-surface-hover",
        className,
      )}
    >
      {mark !== undefined && <span className="flex shrink-0">{mark}</span>}
      <div className="flex min-w-0 flex-1 flex-col gap-inline-gap">
        <div className="flex min-w-0 items-center gap-row-gap">
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              className={cn(focusRing, title, "rounded-control text-left after:absolute after:inset-0")}
            >
              {name}
            </button>
          ) : (
            <span className={title}>{name}</span>
          )}
          {badges}
        </div>
        <span className="truncate font-mono text-label-12-mono text-text-secondary" title={path}>
          {path}
        </span>
        {facts.length > 0 && <span className="text-copy-13 text-text-secondary">{facts.join(" · ")}</span>}
        {status !== undefined && (
          <span className="flex items-center gap-inline-gap text-copy-13 text-text-secondary">{status}</span>
        )}
      </div>
      {meta !== undefined && <span className="shrink-0 text-label-12 text-text-tertiary">{meta}</span>}
      {actions !== undefined && <div className="relative flex shrink-0 items-center gap-inline-gap">{actions}</div>}
    </li>
  );
}

/** Projects one under the other, on one ground, split by hairlines. */
export function ProjectList({
  label,
  className,
  children,
}: {
  /** The list's name for screen readers. */
  readonly label: string;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return (
    <ul
      data-slot="project-list"
      aria-label={label}
      className={cn("flex flex-col divide-y divide-line-subtle overflow-hidden rounded-card bg-surface-ground shadow-card", className)}
    >
      {children}
    </ul>
  );
}
