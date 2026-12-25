import type { ReactNode } from "react";
import { cn } from "./cn";

/** Lines of a text with a margin beside each, split by hairlines: what a line says, and what it rests on. */
export function MarginRows({ children }: { readonly children: ReactNode }) {
  return (
    <ol data-slot="margin-rows" className="flex flex-col divide-y divide-line-subtle">
      {children}
    </ol>
  );
}

/** One line and its `margin`; `marked` puts the waiting colour on the line between them. */
export function MarginRow({
  id,
  margin,
  marked = false,
  children,
}: {
  readonly id?: string;
  readonly margin?: ReactNode;
  readonly marked?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <li
      id={id}
      className="grid scroll-mt-section-gap gap-section-gap py-section-gap target:bg-surface-raised lg:grid-cols-[minmax(0,1fr)_var(--spacing-menu-max-height)]"
    >
      <div className="flex min-w-0 flex-col gap-row-gap">{children}</div>
      {margin !== undefined && (
        <div
          className={cn(
            "flex min-w-0 flex-col gap-row-gap border-l pl-inset-wide text-copy-13 text-text-secondary",
            marked ? "border-status-waiting-fg" : "border-line-subtle",
          )}
        >
          {margin}
        </div>
      )}
    </li>
  );
}
