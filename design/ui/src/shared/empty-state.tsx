import type { IconType } from "./icons";
import type { ReactNode } from "react";

/**
 * What a place holds when it holds nothing yet: what is missing and what to do next, with the action to do it.
 * `icon` sits in a raised tile above the title.
 */
export function EmptyState({
  title,
  hint,
  icon: Icon,
  children,
}: {
  readonly title: string;
  readonly hint: string;
  readonly icon?: IconType;
  readonly children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-inline-gap rounded-card border border-line-subtle bg-surface-ground px-card-padding py-region-gap text-center">
      {Icon && (
        <span className="mb-inset flex size-control-lg items-center justify-center rounded-control-lg bg-surface-ground text-text-secondary shadow-small">
          <Icon aria-hidden className="size-icon-lg" />
        </span>
      )}
      <p className="text-heading-16 text-text-primary">{title}</p>
      <p className="max-w-dialog-narrow text-copy-14 text-text-secondary">{hint}</p>
      {children && <div className="mt-inset flex flex-wrap items-center justify-center gap-row-gap">{children}</div>}
    </div>
  );
}
