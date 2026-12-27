import { cn } from "../shared/cn";

/** Lines to hold things to, over the sheet they stand on; never a part of the picture itself. */
export function SheetGrid({ step }: { /** From one line to the next, in the pixels of the sheet. */ readonly step: number }) {
  return (
    <span
      aria-hidden
      data-slot="sheet-grid"
      className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--am-color-line-input)_1px,transparent_1px),linear-gradient(90deg,var(--am-color-line-input)_1px,transparent_1px)] opacity-disabled"
      style={{ backgroundSize: `${step}px ${step}px` }}
    />
  );
}

/** What shows through a sheet without a ground: small squares, as every picture editor draws nothing. */
export function SheetClear() {
  return (
    <span
      aria-hidden
      data-slot="sheet-clear"
      className="absolute inset-0 bg-[repeating-conic-gradient(var(--am-color-surface-raised)_0_25%,var(--am-color-surface-active)_0_50%)] bg-size-[1.25rem_1.25rem]"
    />
  );
}

const steps = [10, 20, 50, 100, 200, 500, 1000, 2000] as const;

/**
 * Numbers along one edge of a view, which count the pixels of the sheet in it. The app tells where the sheet begins and
 * how much it is enlarged; `from` and `to` mark how far what is chosen reaches.
 */
export function Ruler({
  axis,
  length,
  start,
  scale,
  from,
  to,
}: {
  readonly axis: "x" | "y";
  /** How long the ruler is on the screen, in pixels. */
  readonly length: number;
  /** Where the sheet begins on it. */
  readonly start: number;
  /** Pixels on the screen for one of the sheet. */
  readonly scale: number;
  readonly from?: number;
  readonly to?: number;
}) {
  const step = steps.find((one) => one * scale >= 56) ?? 5000;
  const first = Math.ceil(-start / scale / step);
  const marks = Array.from({ length: Math.max(0, Math.floor((length - start) / scale / step) - first + 1) }, (_, i) => (first + i) * step);
  const flat = axis === "x";
  return (
    <div
      aria-hidden
      data-slot="ruler"
      className={cn("relative shrink-0 overflow-hidden bg-surface-ground text-text-tertiary select-none", flat ? "h-control-xs border-b border-line-subtle" : "w-control-xs border-r border-line-subtle")}
      style={flat ? { width: length } : { height: length }}
    >
      {from !== undefined && to !== undefined && (
        <span
          className={cn("absolute bg-surface-active", flat ? "inset-y-0" : "inset-x-0")}
          style={flat ? { left: start + from * scale, width: (to - from) * scale } : { top: start + from * scale, height: (to - from) * scale }}
        />
      )}
      {marks.map((mark) => (
        <span
          key={mark}
          className={cn("absolute border-line-input text-label-12 tabular-nums", flat ? "inset-y-0 border-l pl-inset-tight" : "inset-x-0 border-t pt-inset-tight [writing-mode:vertical-rl]")}
          style={flat ? { left: start + mark * scale } : { top: start + mark * scale }}
        >
          {mark}
        </span>
      ))}
    </div>
  );
}
