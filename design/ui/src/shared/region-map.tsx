import type { ReactNode } from "react";
import { cn } from "./cn";

/** The colours of the regions, from the chart tokens: the covered share, and the field under it. */
const fills = ["fill-chart-4", "fill-chart-1", "fill-chart-2", "fill-chart-3", "fill-chart-5"] as const;

const fields = [
  "border-chart-4/45 bg-chart-4/25",
  "border-chart-1/45 bg-chart-1/25",
  "border-chart-2/45 bg-chart-2/25",
  "border-chart-3/45 bg-chart-3/25",
  "border-chart-5/45 bg-chart-5/25",
] as const;

const dots = ["bg-chart-4", "bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-5"] as const;

/** The places of a map by size: the first takes the whole height, the next ones share the rest. */
const places = [
  "lg:col-span-5 lg:row-span-2",
  "lg:col-span-4",
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-2",
  "lg:col-span-2",
] as const;

/** A map of what a workspace holds, each part a region; the parts come largest first. */
export function RegionMap({ children }: { readonly children: ReactNode }) {
  return (
    <ul data-slot="region-map" className="grid auto-rows-fr gap-inline-gap sm:grid-cols-2 lg:grid-cols-12">
      {children}
    </ul>
  );
}

/**
 * One region: its `title`, a line under it, a mark at the end of the row, what lies in it (`children`) and at its foot
 * how much of it is covered (`share` from 0 to 1, worded by `shareLabel`). `index` is its place in the map; `empty`
 * draws a part nothing has been written about.
 */
export function Region({
  index,
  title,
  detail,
  mark,
  share,
  shareLabel,
  empty = false,
  children,
}: {
  readonly index: number;
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly mark?: ReactNode;
  readonly share?: number | null;
  readonly shareLabel?: ReactNode;
  readonly empty?: boolean;
  readonly children?: ReactNode;
}) {
  const tone = index % fields.length;
  return (
    <li
      data-slot="region"
      className={cn(
        "flex min-w-0 flex-col gap-row-gap rounded-control-lg border p-inset-wide",
        empty ? "border-dashed border-line-strong" : fields[tone],
        places[index % places.length],
      )}
    >
      <div className="flex items-start gap-row-gap">
        <div className="flex min-w-0 flex-1 flex-col gap-inline-gap">
          <h3 className="text-heading-16 text-text-primary">{title}</h3>
          {detail !== undefined && <span className="text-label-12 text-text-secondary">{detail}</span>}
        </div>
        {mark}
      </div>
      {children}
      {shareLabel !== undefined && (
        <div className="mt-auto flex items-center gap-row-gap">
          {share !== undefined && share !== null && (
            <svg aria-hidden viewBox="0 0 100 1" preserveAspectRatio="none" className="h-bar min-w-0 flex-1 rounded-pill bg-surface-active">
              <rect width={Math.round(share * 100)} height="1" className={fills[tone]} />
            </svg>
          )}
          <span className="text-label-12 text-text-secondary">{shareLabel}</span>
        </div>
      )}
    </li>
  );
}

/** The mark of a region where it is named outside the map, in the colour `index` gives it there. */
export function RegionDot({ index }: { readonly index: number }) {
  return (
    <span aria-hidden data-slot="region-dot" className={cn("size-indicator shrink-0 rounded-pill", dots[index % dots.length])} />
  );
}

/** One thing in a region: its name, and a count at the end. */
export function RegionItem({ children, trailing }: { readonly children: ReactNode; readonly trailing?: ReactNode }) {
  return (
    <div className="flex items-baseline gap-row-gap rounded-control bg-surface-ground/veil p-inset">
      <span className="min-w-0 flex-1 truncate text-label-13 text-text-primary">{children}</span>
      {trailing !== undefined && <span className="text-label-12 text-text-secondary tabular-nums">{trailing}</span>}
    </div>
  );
}