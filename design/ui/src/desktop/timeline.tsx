import { Slider as SliderPrimitive } from "radix-ui";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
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

/**
 * The times over the rows, first in a `Timeline`: pressing or dragging along it shows that moment, and so do the arrow
 * keys, one `step` at a time. A mark is a moment to come back to, with its name as a tooltip.
 */
export function TimelineRuler({
  label,
  length,
  position,
  step = 1,
  ticks,
  marks = [],
  onSeek,
}: {
  /** What is moved, for assistive technology. */
  readonly label: string;
  readonly length: number;
  readonly position: number;
  readonly step?: number;
  readonly ticks: readonly { readonly at: number; readonly label: string }[];
  readonly marks?: readonly { readonly at: number; readonly label: string }[];
  readonly onSeek: (position: number) => void;
}) {
  return (
    <div data-slot="timeline-ruler" className="flex">
      <span className="w-timeline-label shrink-0" />
      <SliderPrimitive.Root
        min={0}
        max={length}
        step={step}
        value={[position]}
        onValueChange={([to = 0]) => {
          onSeek(to);
        }}
        className="relative flex h-control-sm min-w-0 flex-1 cursor-pointer touch-none items-stretch select-none [&>span:has([role=slider])]:inset-y-0"
      >
        <SliderPrimitive.Track className="relative w-full">
          {ticks.map((tick) => (
            <span
              key={tick.at}
              className="absolute inset-y-inline-gap border-l border-line-subtle pl-inset-tight text-label-12 whitespace-nowrap text-text-secondary tabular-nums"
              style={{ left: share(tick.at, length) }}
            >
              {tick.label}
            </span>
          ))}
          {marks.map((mark) => (
            <span
              key={mark.at}
              title={mark.label}
              className="absolute bottom-0 size-inset -translate-x-1/2 rounded-pill bg-status-warning-fg"
              style={{ left: share(mark.at, length) }}
            />
          ))}
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb aria-label={label} className="group/knob relative block h-full w-0 outline-none">
          <span
            aria-hidden
            className="absolute top-0 left-0 h-icon w-inset-wide -translate-x-1/2 rounded-check bg-status-danger-solid outline-line-focus group-focus-visible/knob:outline-2 group-focus-visible/knob:outline-offset-2"
          />
        </SliderPrimitive.Thumb>
      </SliderPrimitive.Root>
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
  danger: "border-status-danger-border bg-status-danger-bg text-status-danger-fg",
} as const;

const gripTones = {
  accent: "bg-accent-default",
  info: "bg-status-info-fg",
  success: "bg-status-success-fg",
  warning: "bg-status-warning-fg",
  danger: "bg-status-danger-fg",
} as const;

type Grip = "start" | "end" | "all";

/** Where a stretch stands after `grip` of it was moved by `by`: inside the recording, and never shorter than one step. */
function moved(grip: Grip, start: number, end: number, by: number, length: number): [number, number] {
  if (grip === "start") return [Math.min(Math.max(start + by, 0), end - 1), end];
  if (grip === "end") return [start, Math.max(Math.min(end + by, length), start + 1)];
  const kept = Math.min(Math.max(by, -start), length - end);
  return [start + kept, end + kept];
}

/**
 * A stretch of a row, from `start` to `end` of the `length`: a clip with its frames in `media`, or a block with its
 * words. With `onRangeChange` it is dragged to another time, and by its ends made longer or shorter; the
 * arrow keys do the same, with Shift for its end. A `fixed` one, such as a clip, moves only at its ends.
 */
export function TimelineBlock({
  start,
  end,
  length,
  label,
  icon,
  detail,
  tone = "accent",
  media,
  selected = false,
  fixed = false,
  onSelect,
  onRangeChange,
}: {
  readonly start: number;
  readonly end: number;
  readonly length: number;
  readonly label: string;
  /** What kind of block it is, before its words. */
  readonly icon?: ReactNode;
  /** A little more, after its words. */
  readonly detail?: string;
  readonly tone?: keyof typeof tones;
  readonly media?: ReactNode;
  readonly selected?: boolean;
  readonly fixed?: boolean;
  readonly onSelect: () => void;
  readonly onRangeChange?: (range: [number, number]) => void;
}) {
  const drag = (grip: Grip) => (event: PointerEvent<HTMLElement>) => {
    const row = event.currentTarget.closest("[data-slot=timeline-block]")?.parentElement;
    if (!row || !onRangeChange) return;
    event.stopPropagation();
    if (!selected) onSelect();
    const from = event.clientX;
    const unit = length / row.getBoundingClientRect().width;
    const move = (to: globalThis.PointerEvent) => {
      onRangeChange(moved(grip, start, end, Math.round((to.clientX - from) * unit), length));
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  };
  const press = (event: KeyboardEvent) => {
    const by = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (by === 0 || !onRangeChange || !selected || (fixed && !event.shiftKey)) return;
    event.preventDefault();
    onRangeChange(moved(event.shiftKey ? "end" : "all", start, end, by, length));
  };
  const grips = onRangeChange !== undefined;
  return (
    <button
      type="button"
      data-slot="timeline-block"
      aria-pressed={selected}
      aria-label={label}
      title={label}
      onClick={onSelect}
      onKeyDown={press}
      onPointerDown={fixed ? undefined : drag("all")}
      style={{ left: share(start, length), width: share(end - start, length) }}
      className={cn(
        focusRing,
        "absolute inset-y-0 flex items-center overflow-hidden rounded-control-lg border text-left aria-pressed:border-2 aria-pressed:border-accent-default",
        tones[tone],
        grips && "touch-none",
        grips && !fixed && "cursor-grab active:cursor-grabbing",
      )}
    >
      {media === undefined ? (
        <span className={cn("flex w-full min-w-0 items-center justify-center gap-inline-gap text-label-12-strong [&_svg]:size-icon-sm [&_svg]:shrink-0", grips ? "px-inset-wide" : "px-inset")}>
          {icon}
          <span className="truncate">{label}</span>
          {detail !== undefined && <span className="truncate text-label-12">{detail}</span>}
        </span>
      ) : <span className="flex size-full [&>*]:h-full [&>*]:min-w-0 [&>*]:flex-1">{media}</span>}
      {grips &&
        (["start", "end"] as const).map((grip) => (
          <span
            key={grip}
            aria-hidden
            data-grip={grip}
            onPointerDown={drag(grip)}
            className={cn(
              "absolute inset-y-0 flex w-inset cursor-ew-resize items-center justify-center",
              gripTones[selected ? "accent" : tone],
              grip === "start" ? "left-0" : "right-0",
            )}
          >
            <span className="h-icon-sm w-hairline-width bg-surface-ground" />
          </span>
        ))}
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
