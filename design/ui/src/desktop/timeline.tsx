import { Slider as SliderPrimitive } from "radix-ui";
import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { FlagIcon } from "../shared/icons";
import { focusRing } from "../shared/styles";
import { Hint } from "../shared/tooltip";

const share = (part: number, whole: number) => `${String((part / whole) * 100)}%`;

/**
 * A recording laid out over its `length`, one `TimelineRow` per part of it, with the line of the moment that is shown
 * at `position`. Both are in the same unit, as are the blocks. `over` holds what goes through all rows: `TimelineMark`s
 * and a `TimelineGuide`. To show a stretch of a long recording, take its start away from every place and give its length.
 */
export function Timeline({
  label,
  length,
  position,
  over,
  children,
}: {
  readonly label: string;
  readonly length: number;
  readonly position: number;
  readonly over?: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} data-slot="timeline" className="relative flex flex-col gap-inline-gap">
      {children}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 left-timeline-label">
        {position >= 0 && position <= length && (
          <span className="absolute inset-y-0 border-l-2 border-status-danger-solid" style={{ left: share(position, length) }} />
        )}
      </div>
      {over !== undefined && <div className="pointer-events-none absolute inset-y-0 right-0 left-timeline-label">{over}</div>}
    </div>
  );
}

/**
 * The times over the rows, first in a `Timeline`: pressing or dragging along it shows that moment, and so do the arrow
 * keys, one `step` at a time, or ten with Shift. It tells where the pointer is and whether Alt is held (`free`); the app
 * answers with the `position`, which may hold at something near. `aside` stands before the times.
 */
export function TimelineRuler({
  label,
  length,
  position,
  step = 1,
  ticks,
  aside,
  onSeek,
}: {
  /** What is moved, for assistive technology. */
  readonly label: string;
  readonly length: number;
  readonly position: number;
  readonly step?: number;
  readonly ticks: readonly { readonly at: number; readonly label: string }[];
  readonly aside?: ReactNode;
  readonly onSeek: (position: number, free: boolean) => void;
}) {
  const free = useRef(false);
  const watch = (event: PointerEvent) => {
    free.current = event.altKey;
  };
  const seen = position >= 0 && position <= length;
  return (
    <div data-slot="timeline-ruler" className="flex">
      <span className="flex w-timeline-label shrink-0 items-center gap-inline-gap">{aside}</span>
      <SliderPrimitive.Root
        min={0}
        max={length}
        step={step}
        value={[position]}
        onValueChange={([to = 0]) => {
          onSeek(to, free.current);
          free.current = false;
        }}
        onPointerDownCapture={watch}
        onPointerMoveCapture={watch}
        className="relative flex h-control-lg min-w-0 flex-1 cursor-pointer touch-none items-stretch select-none [&>span:has([role=slider])]:inset-y-0"
      >
        <SliderPrimitive.Track className="relative w-full">
          {ticks.map((tick) => (
            <span
              key={tick.at}
              className="absolute bottom-inline-gap border-l border-line-subtle pl-inset-tight text-label-12 whitespace-nowrap text-text-secondary tabular-nums"
              style={{ left: share(tick.at, length) }}
            >
              {tick.label}
            </span>
          ))}
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb aria-label={label} className={cn("group/knob relative block h-full w-0 outline-none", !seen && "invisible")}>
          <span
            aria-hidden
            className="absolute top-0 left-0 h-icon w-inset-wide -translate-x-1/2 rounded-check bg-status-danger-solid outline-line-focus group-focus-visible/knob:outline-2 group-focus-visible/knob:outline-offset-2"
          />
        </SliderPrimitive.Thumb>
      </SliderPrimitive.Root>
    </div>
  );
}

/**
 * One moment to come back to, in `over`: a small flag on the times and a thin line through all rows. Its name is the
 * tooltip, and stands beside the flag while it is `selected`. Marks too near to be told apart are one, with their `count`.
 */
export function TimelineMark({
  at,
  length,
  label,
  count = 1,
  selected = false,
  onSelect,
}: {
  readonly at: number;
  readonly length: number;
  readonly label: string;
  readonly count?: number;
  readonly selected?: boolean;
  readonly onSelect: () => void;
}) {
  return (
    <span data-slot="timeline-mark" className="absolute inset-y-0 w-0" style={{ left: share(at, length) }}>
      <span aria-hidden className={cn("absolute top-inset-tight bottom-0 border-l border-status-warning-fg", !selected && "opacity-disabled")} />
      <Hint name={label}>
        <button
          type="button"
          aria-label={label}
          aria-pressed={selected}
          onClick={onSelect}
          className={cn(
            focusRing,
            "pointer-events-auto absolute top-0 left-0 flex h-icon items-center gap-inline-gap rounded-r-check bg-status-warning-fg px-inset-tight text-label-12-strong whitespace-nowrap text-surface-ground tabular-nums [&_svg]:size-icon-sm",
          )}
        >
          {count > 1 ? count : <FlagIcon aria-hidden />}
          {selected && <span>{label}</span>}
        </button>
      </Hint>
    </span>
  );
}

/**
 * Where something stands while it is dragged, in `over`: a line through all rows with the time in `label`. It is thin
 * and quiet while the thing moves freely, and in the accent once it is `caught` by something near. The time stands below
 * the flags, so that a mark stays in sight.
 */
export function TimelineGuide({ at, length, label, caught = false }: { readonly at: number; readonly length: number; readonly label: string; readonly caught?: boolean }) {
  return (
    <span data-slot="timeline-guide" className="absolute inset-y-0 w-0" style={{ left: share(at, length) }}>
      <span aria-hidden className={cn("absolute inset-y-0", caught ? "border-l-2 border-accent-default" : "border-l border-dashed border-text-secondary")} />
      <span
        role="status"
        className={cn(
          "absolute top-icon left-0 -translate-x-1/2 rounded-check px-inset-tight text-label-12-strong whitespace-nowrap tabular-nums shadow-menu",
          caught ? "bg-accent-default text-text-on-accent" : "bg-surface-overlay text-text-primary",
        )}
      >
        {label}
      </span>
    </span>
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

/** What of a block is moved, and whether it should not hold at anything near (`free`, while Alt is held). */
export interface TimelineMove {
  readonly grip: "start" | "end" | "all";
  readonly free: boolean;
}

const after = (grip: TimelineMove["grip"], start: number, end: number, by: number): [number, number] => [
  grip === "end" ? start : start + by,
  grip === "start" ? end : end + by,
];

/**
 * A stretch of a row, from `start` to `end` of the `length`: a clip with its frames in `media`, or a block with its
 * words. With `onRangeChange` it is dragged to another time, and by its ends made longer or shorter; the arrow keys move
 * the block or the end that has the focus by one `step`, or ten with Shift. It tells where the pointer has it, and the
 * app answers with the place it takes. Only what is inside the timeline is drawn, and an end outside it has no handle.
 * A `fixed` one, such as a clip, moves only at its ends. The handles are small knobs on the very edges, so that hardly
 * anything of the block is covered.
 */
export function TimelineBlock({
  start,
  end,
  length,
  step = 1,
  label,
  icon,
  detail,
  tone = "accent",
  media,
  selected = false,
  fixed = false,
  startLabel = "Start",
  endLabel = "End",
  onSelect,
  onRangeChange,
  onRangeEnd,
}: {
  readonly start: number;
  readonly end: number;
  readonly length: number;
  readonly step?: number;
  readonly label: string;
  /** What kind of block it is, before its words. */
  readonly icon?: ReactNode;
  /** A little more, after its words. */
  readonly detail?: string;
  readonly tone?: keyof typeof tones;
  readonly media?: ReactNode;
  readonly selected?: boolean;
  readonly fixed?: boolean;
  /** The names of the two ends, for assistive technology. */
  readonly startLabel?: string;
  readonly endLabel?: string;
  readonly onSelect: () => void;
  readonly onRangeChange?: (range: [number, number], move: TimelineMove) => void;
  /** It was let go, by the pointer or the keys. */
  readonly onRangeEnd?: () => void;
}) {
  const drag = (grip: TimelineMove["grip"]) => (event: PointerEvent<HTMLElement>) => {
    const row = event.currentTarget.closest("[data-slot=timeline-block]")?.parentElement;
    if (!row || !onRangeChange || event.button !== 0) return;
    if (!selected) onSelect();
    const from = event.clientX;
    const unit = length / row.getBoundingClientRect().width;
    const move = (to: globalThis.PointerEvent) => {
      onRangeChange(after(grip, start, end, (to.clientX - from) * unit), { grip, free: to.altKey });
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      onRangeEnd?.();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  };
  const press = (grip: TimelineMove["grip"]) => (event: KeyboardEvent) => {
    const way = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (way === 0 || !onRangeChange) return;
    event.preventDefault();
    onRangeChange(after(grip, start, end, way * step * (event.shiftKey ? 10 : 1)), { grip, free: true });
  };
  const [from, to] = [Math.max(start, 0), Math.min(end, length)];
  if (to <= from) return null;
  const movable = onRangeChange !== undefined;
  const place = { left: share(from, length), width: share(to - from, length) };
  return (
    <div data-slot="timeline-block" className="absolute inset-y-0" style={place}>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={label}
        title={label}
        onClick={onSelect}
        {...(movable && !fixed && { onKeyDown: press("all"), onKeyUp: onRangeEnd, onPointerDown: drag("all") })}
        className={cn(
          focusRing,
          "flex size-full items-center overflow-hidden rounded-control-lg border text-left focus-visible:-outline-offset-2 aria-pressed:border-2 aria-pressed:border-accent-default",
          tones[tone],
          movable && !fixed && "cursor-grab touch-none active:cursor-grabbing",
        )}
      >
        {media === undefined ? (
          // what does not fit beside the name wraps to a second line, which is out of sight
          <span className={cn("flex h-icon w-full min-w-0 flex-wrap content-start items-center justify-center gap-x-inline-gap overflow-hidden text-label-12-strong", movable ? "px-inset-wide" : "px-inset")}>
            <span className="flex h-full max-w-full min-w-0 items-center gap-inline-gap [&_svg]:size-icon-sm [&_svg]:shrink-0">
              {icon}
              <span className="truncate">{label}</span>
            </span>
            {detail !== undefined && <span className="flex h-full shrink-0 items-center text-label-12 whitespace-nowrap">{detail}</span>}
          </span>
        ) : (
          <span className="flex size-full [&>*]:h-full [&>*]:min-w-0 [&>*]:flex-1">{media}</span>
        )}
      </button>
      {movable &&
        (["start", "end"] as const).filter((grip) => (grip === "start" ? start >= 0 : end <= length)).map((grip) => (
          <span
            key={grip}
            role="slider"
            tabIndex={selected ? 0 : -1}
            aria-label={`${label}: ${grip === "start" ? startLabel : endLabel}`}
            aria-valuemin={0}
            aria-valuemax={length}
            aria-valuenow={grip === "start" ? start : end}
            data-grip={grip}
            onPointerDown={drag(grip)}
            onKeyDown={press(grip)}
            onKeyUp={onRangeEnd}
            className={cn(
              focusRing,
              "absolute inset-y-0 flex w-inset cursor-ew-resize touch-none items-center focus-visible:-outline-offset-2 focus-visible:outline-text-primary",
              grip === "start" ? "left-0 justify-start" : "right-0 justify-end",
            )}
          >
            <span aria-hidden className={cn("h-icon w-inset-tight", gripTones[selected ? "accent" : tone], grip === "start" ? "rounded-r-check" : "rounded-l-check")} />
          </span>
        ))}
    </div>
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
