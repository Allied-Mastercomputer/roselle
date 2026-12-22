import type { ReactNode } from "react";
import { cn } from "./cn";
import { Skeleton } from "./skeleton";

/**
 * One thing in a list (a project, a source, a person): `leading` (an avatar or icon), a `title` and a line under it on
 * the left, and `trailing` (a time, a status, actions) on the right. `loading` shows its shape before the data comes.
 */
export function Entity({
  leading,
  title,
  description,
  trailing,
  loading = false,
  className,
}: {
  readonly leading?: ReactNode;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly trailing?: ReactNode;
  readonly loading?: boolean;
  readonly className?: string;
}) {
  return (
    <div data-slot="entity" aria-busy={loading} className={cn("flex min-h-control-lg items-center gap-row-gap py-inset", className)}>
      {loading ? (
        <>
          <Skeleton className="size-control-sm shrink-0 rounded-pill" />
          <div className="flex flex-1 flex-col gap-inline-gap">
            <Skeleton className="h-icon w-field-narrow" />
            <Skeleton className="h-icon-sm w-field-width max-w-full" />
          </div>
        </>
      ) : (
        <>
          {leading !== undefined && <div className="flex shrink-0 items-center">{leading}</div>}
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-label-14 font-medium text-text-primary">{title}</span>
            {description !== undefined && <span className="truncate text-copy-13 text-text-secondary">{description}</span>}
          </div>
          {trailing !== undefined && (
            <div className="flex shrink-0 items-center gap-row-gap text-copy-13 text-text-secondary">{trailing}</div>
          )}
        </>
      )}
    </div>
  );
}

/** Entities one under the other, split by hairlines. */
export function EntityList({ className, children }: { readonly className?: string; readonly children: ReactNode }) {
  return <div data-slot="entity-list" className={cn("flex flex-col divide-y divide-line-subtle", className)}>{children}</div>;
}
