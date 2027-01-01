import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { MiddleTruncate } from "../shared/middle-truncate";

/** Settings that belong together, one `OptionRow` each, in one frame. */
export function OptionList({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="option-list"
      className="shrink-0 overflow-hidden rounded-card border border-line-subtle"
    >
      <div className="-mt-hairline-width flex flex-col">{children}</div>
    </div>
  );
}

/**
 * One setting: its icon and name, a `detail` under it, what it is set to in `value`, and its `control` at the end.
 * Pressing anywhere on the row works the control. `warning` says the detail needs a look. A `disabled` one cannot be
 * chosen now, and its detail says why; the control is disabled with it. `path` is where something is kept, in place of the
 * detail: on one line, cut in the middle where it does not fit.
 */
export function OptionRow({
  icon,
  label,
  detail,
  path,
  value,
  warning = false,
  disabled = false,
  control,
}: {
  readonly icon?: ReactNode;
  readonly label: string;
  readonly detail?: string;
  readonly path?: string;
  readonly value?: string;
  readonly warning?: boolean;
  readonly disabled?: boolean;
  /** A `Switch`, a `Select` or a `Button`. */
  readonly control: ReactNode;
}) {
  return (
    <label
      data-slot="option-row"
      className={cn(
        "flex min-h-control-lg items-center gap-stack-gap border-t border-line-subtle px-inset-wide py-inset transition-colors ease-fade",
        disabled ? "cursor-default" : "cursor-pointer hover:bg-surface-hover",
      )}
    >
      {icon !== undefined && (
        <span aria-hidden className="flex shrink-0 text-text-secondary [&_svg]:size-icon">
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn("truncate text-label-13-strong", disabled ? "text-text-tertiary" : "text-text-primary")}>{label}</span>
        {detail !== undefined && (
          <span className={cn("text-copy-13", warning ? "text-status-warning-fg" : "text-text-secondary")}>{detail}</span>
        )}
        {path !== undefined && <MiddleTruncate text={path} className="text-copy-13 text-text-secondary" />}
      </span>
      {value !== undefined && <span className="truncate text-copy-13 text-text-secondary">{value}</span>}
      <span className="flex shrink-0">{control}</span>
    </label>
  );
}
