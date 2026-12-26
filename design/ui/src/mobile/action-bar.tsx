import type { ReactNode } from "react";

/**
 * The actions of a screen, held at the bottom in reach of the thumb: the main one on the right, up to two others or a
 * short note on the left. `stacked` gives the main action the full width with the others under it.
 */
export function ActionBar({
  children,
  others,
  note,
  stacked = false,
}: {
  /** The main action. */
  readonly children: ReactNode;
  readonly others?: ReactNode;
  readonly note?: ReactNode;
  readonly stacked?: boolean;
}) {
  return (
    <div
      data-slot="action-bar"
      className="shrink-0 border-t border-line-subtle bg-surface-ground px-(--am-mobile-margin-compact) pt-inset pb-[max(var(--am-density-inset),var(--safe-area-bottom,env(safe-area-inset-bottom)))]"
    >
      {stacked ? (
        <div className="flex flex-col gap-row-gap">
          {note && <p className="text-copy-14 text-text-secondary">{note}</p>}
          {children}
          {others}
        </div>
      ) : (
        <div className="flex items-center justify-between gap-stack-gap">
          <div className="flex min-w-0 items-center gap-(--am-mobile-touch-gap) text-copy-14 text-text-secondary">{others ?? note}</div>
          <div className="flex shrink-0 items-center">{children}</div>
        </div>
      )}
    </div>
  );
}
