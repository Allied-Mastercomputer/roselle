import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/** One action behind a row. */
export interface RowAction {
  readonly label: string;
  readonly icon?: ReactNode;
  /** `danger` for one that removes; it goes last. */
  readonly tone?: "default" | "danger";
  readonly onSelect: () => void;
}

/**
 * A row with up to three actions behind its end, shown by swiping it aside. A swipe is a shortcut that nothing on the
 * screen announces, so each action also stands on the screen the row opens.
 */
export function RowActions({ actions, children }: { readonly actions: readonly RowAction[]; readonly children: ReactNode }) {
  return (
    <div
      data-slot="row-actions"
      className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
    >
      <div className="w-full shrink-0 snap-start">{children}</div>
      <div className="flex shrink-0 snap-end">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onSelect}
            className={cn(
              "flex min-w-(--am-mobile-row-two) flex-col items-center justify-center gap-inline-gap px-inset-wide text-label-12-strong active:opacity-pressed [&_svg]:size-icon-lg",
              action.tone === "danger" ? "bg-status-danger-fg text-text-inverse" : "bg-surface-active text-text-primary",
              focusRing,
              "focus-visible:-outline-offset-2",
            )}
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
