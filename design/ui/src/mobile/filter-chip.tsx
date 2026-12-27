import { CheckIcon } from "../shared/icons";
import type { ComponentProps, ReactNode } from "react";
import { focusRing } from "../shared/styles";

/**
 * Narrows a list: on or off, several at once, with a check while on. It is drawn lower than a button and still answers
 * a touch over the whole target height. For one choice of a few use `Segmented`.
 */
export function FilterChip({
  selected,
  count,
  onSelectedChange,
  children,
  ...props
}: Omit<ComponentProps<"button">, "type" | "onClick" | "className"> & {
  readonly selected: boolean;
  /** How many rows it leaves. */
  readonly count?: number;
  readonly onSelectedChange: (selected: boolean) => void;
  readonly children: ReactNode;
}) {
  return (
    <button
      {...props}
      type="button"
      data-slot="filter-chip"
      aria-pressed={selected}
      onClick={() => {
        onSelectedChange(!selected);
      }}
      className={`relative inline-flex h-(--am-mobile-chip) shrink-0 items-center gap-inline-gap rounded-pill border border-line-strong px-inset-wide text-label-14 whitespace-nowrap text-text-secondary transition-colors ease-fade after:absolute after:inset-x-0 after:-inset-y-inset active:bg-surface-active aria-pressed:border-transparent aria-pressed:bg-text-primary aria-pressed:text-text-inverse aria-pressed:active:bg-text-primary/pressed ${focusRing}`}
    >
      {selected && <CheckIcon aria-hidden className="-ml-inset-tight size-icon" />}
      {children}
      {count !== undefined && <span className="tabular-nums">{count}</span>}
    </button>
  );
}

/** A line of chips that scrolls sideways when they do not fit; `label` names it for assistive technology. */
export function FilterChips({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="filter-chips"
      className="flex shrink-0 gap-(--am-mobile-touch-gap) overflow-x-auto px-(--am-mobile-margin-compact) py-inset"
    >
      {children}
    </div>
  );
}
