import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

const share = (part: number, whole: number) => `${String((part / whole) * 100)}%`;

/**
 * A recording laid out over its `length`, one `TimelineRow` per part of it, with the line of the moment that is shown
 * at `position`. Both are in the same unit, as are the blocks.
 */
export function Timeline({
  label,
  length,
  position,
  children,
}: {
  readonly label: string;
  readonly length: number;
  readonly position: number;
  readonly children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} data-slot="timeline" className="relative flex flex-col gap-inline-gap">
      {children}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 left-timeline-label">
        <span className="absolute inset-y-0 border-l-2 border-status-danger-solid" style={{ left: share(position, length) }} />
      </div>
    </div>
  );
}

/** One part of the recording: its icon and name, then what happens in it. `tall` is for the recording itself. */
export function TimelineRow({
  icon,
  label,
  tall = false,
  children,
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly tall?: boolean;
  readonly children?: ReactNode;
}) {
  return (
    <div data-slot="timeline-row" className="flex items-center">
      <span className="flex w-timeline-label shrink-0 items-center gap-row-gap text-label-12 text-text-secondary [&_svg]:size-icon">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      <div
        className={cn(
          "relative min-w-0 flex-1 overflow-hidden rounded-control-lg bg-surface-raised",
          tall ? "h-timeline-clip" : "h-timeline-row",
        )}
      >
        {children}
      </div>
    </div>
  );
}

const tones = {
  accent: "border-accent-default bg-accent-subtle text-text-primary",
  info: "border-status-info-border bg-status-info-bg text-status-info-fg",
  success: "border-status-success-border bg-status-success-bg text-status-success-fg",
  warning: "border-status-warning-border bg-status-warning-bg text-status-warning-fg",
} as const;

/** A stretch of a row, from `start` to `end` of the `length`: a clip with its frames in `media`, or a block with its words. */
export function TimelineBlock({
  start,
  end,
  length,
  label,
  tone = "accent",
  media,
  selected = false,
  onSelect,
}: {
  readonly start: number;
  readonly end: number;
  readonly length: number;
  readonly label: string;
  readonly tone?: keyof typeof tones;
  readonly media?: ReactNode;
  readonly selected?: boolean;
  readonly onSelect: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="timeline-block"
      aria-pressed={selected}
      aria-label={label}
      title={label}
      onClick={onSelect}
      style={{ left: share(start, length), width: share(end - start, length) }}
      className={cn(
        focusRing,
        "absolute inset-y-0 flex items-center overflow-hidden rounded-control-lg border text-left aria-pressed:border-2 aria-pressed:border-accent-default",
        tones[tone],
      )}
    >
      {media === undefined ? <span className="truncate px-inset text-label-12-strong">{label}</span> : <span className="flex size-full [&>*]:h-full [&>*]:min-w-0 [&>*]:flex-1">{media}</span>}
    </button>
  );
}

/** The loudness of a sound over a row, each of `levels` from 0 to 1; it dims where the sound is `muted`. */
export function TimelineWave({ levels, muted = false }: { readonly levels: readonly number[]; readonly muted?: boolean }) {
  return (
    <div aria-hidden data-slot="timeline-wave" className={cn("absolute inset-0 flex items-center gap-hairline-width px-inset-tight", muted ? "text-text-tertiary" : "text-status-success-fg")}>
      {levels.map((level, index) => (
        <span key={index} className="min-h-hairline-width flex-1 rounded-pill bg-current" style={{ height: `${String(Math.round(level * 80))}%` }} />
      ))}
    </div>
  );
}