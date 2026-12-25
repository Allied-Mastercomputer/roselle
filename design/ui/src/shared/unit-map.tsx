import type { ReactNode } from "react";
import { cn } from "./cn";

/** How far one unit of a work (a chapter, a page) has come. */
export type UnitState = "done" | "running" | "waiting" | "ready" | "planned";

/** One unit on the map; `flagged` puts a warning dot on it. */
export interface MapUnit {
  readonly key: string | number;
  /** What it is and how far it has come, for its tooltip and assistive technology. */
  readonly label: string;
  readonly state: UnitState;
  readonly flagged?: boolean;
}

const cells = {
  done: "bg-text-secondary",
  running: "bg-status-running-fg",
  waiting: "bg-status-waiting-fg",
  ready: "border border-text-secondary",
  planned: "border border-line-strong",
} as const satisfies Record<UnitState, string>;

/** One square of a unit map. */
function Cell({ state, flagged = false }: { readonly state: UnitState; readonly flagged?: boolean }) {
  return (
    <span className={cn("relative block size-icon rounded-check", cells[state])}>
      {flagged && (
        <span className="absolute -top-inset-tight -right-inset-tight size-indicator rounded-pill bg-status-warning-fg" />
      )}
    </span>
  );
}

/** One stretch of a work: its name and a line about it, a square for each unit, and how far it is at the end. */
export function UnitMapRow({
  title,
  detail,
  units,
  trailing,
}: {
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly units: readonly MapUnit[];
  readonly trailing?: ReactNode;
}) {
  return (
    <li
      data-slot="unit-map-row"
      className="grid grid-cols-2 items-center gap-x-section-gap gap-y-row-gap border-t border-line-subtle py-inset-wide sm:grid-cols-[var(--spacing-column-wide)_1fr_var(--spacing-column-narrow)]"
    >
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-label-14 text-text-primary">{title}</span>
        {detail !== undefined && <span className="truncate text-label-12 text-text-secondary">{detail}</span>}
      </span>
      <ul className="col-span-2 row-start-2 flex flex-wrap gap-inline-gap sm:col-span-1 sm:row-start-auto">
        {units.map(({ key, label, ...unit }) => (
          <li key={key} title={label}>
            <Cell {...unit} />
            <span className="sr-only">{label}</span>
          </li>
        ))}
      </ul>
      <span className="text-right text-label-12 text-text-secondary">{trailing}</span>
    </li>
  );
}

/** What the squares of a map mean, in one line. */
export function UnitMapLegend({ items }: { readonly items: readonly { readonly state: UnitState; readonly label: string }[] }) {
  return (
    <ul data-slot="unit-map-legend" className="flex flex-wrap gap-section-gap pt-inset text-label-12 text-text-secondary">
      {items.map(({ state, label }) => (
        <li key={state} className="flex items-center gap-inline-gap">
          <Cell state={state} />
          {label}
        </li>
      ))}
    </ul>
  );
}
