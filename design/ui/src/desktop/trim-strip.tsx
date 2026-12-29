import { Slider as SliderPrimitive } from "radix-ui";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/**
 * A recording laid out as a strip of its frames (`media`), with a handle at each end that cuts it: what falls outside
 * the two is dimmed. The arrow keys move a handle by one `step`, or ten with Shift. It tells where the pointer has a
 * handle and whether Alt is held (`free`); the app answers with the `value`, which may hold at something near, and with
 * the `guide`: the time where the handle is, and whether it is `caught`.
 */
export function TrimStrip({
  media,
  max,
  step = 1,
  marks = [],
  value,
  guide,
  startLabel,
  endLabel,
  onValueChange,
  onValueEnd,
}: {
  readonly media: ReactNode;
  /** The length of the recording, in the unit of `value`. */
  readonly max: number;
  readonly step?: number;
  /** Moments that were marked while it was recorded, each with its name as a tooltip. */
  readonly marks?: readonly { readonly at: number; readonly label: string }[];
  /** Where the kept part starts and ends. */
  readonly value: readonly [number, number];
  readonly guide?: { readonly at: number; readonly label: string; readonly caught?: boolean } | undefined;
  /** The names of the two handles, for assistive technology. */
  readonly startLabel: string;
  readonly endLabel: string;
  readonly onValueChange: (value: [number, number], free: boolean) => void;
  /** The handle was let go. */
  readonly onValueEnd?: () => void;
}) {
  const free = useRef(false);
  const watch = (event: PointerEvent) => {
    free.current = event.altKey;
  };
  const [start, end] = value;
  return (
    <SliderPrimitive.Root
      data-slot="trim-strip"
      min={0}
      max={max}
      step={step}
      minStepsBetweenThumbs={1}
      value={[start, end]}
      onValueChange={([from = 0, to = max]) => {
        onValueChange([from, to], free.current);
      }}
      onValueCommit={onValueEnd}
      onPointerDownCapture={watch}
      onPointerMoveCapture={watch}
      className="relative flex w-full touch-none items-stretch select-none [&>span:has([role=slider])]:inset-y-0"
    >
      <SliderPrimitive.Track className="relative w-full overflow-hidden rounded-control">
        {media}
        <span aria-hidden className="absolute inset-y-0 left-0 bg-surface-scrim" style={{ width: `${String((start / max) * 100)}%` }} />
        <span aria-hidden className="absolute inset-y-0 right-0 bg-surface-scrim" style={{ width: `${String(100 - (end / max) * 100)}%` }} />
        <SliderPrimitive.Range className="absolute h-full border-y-2 border-accent-default" />
        {marks.map((mark) => (
          <span
            key={mark.at}
            title={mark.label}
            className="absolute inset-y-0 border-l border-status-warning-fg before:absolute before:top-0 before:left-0 before:h-inset before:w-inset-wide before:rounded-r-check before:bg-status-warning-fg"
            style={{ left: `${String((mark.at / max) * 100)}%` }}
          />
        ))}
      </SliderPrimitive.Track>
      {[startLabel, endLabel].map((label) => (
        <SliderPrimitive.Thumb
          key={label}
          aria-label={label}
          className={`${focusRing} flex h-full w-inset-wide cursor-ew-resize items-center justify-center rounded-control bg-accent-default`}
        >
          <span aria-hidden className="h-icon-sm w-hairline-width bg-text-on-accent" />
        </SliderPrimitive.Thumb>
      ))}
      {guide !== undefined && (
        <span className="pointer-events-none absolute inset-y-0 w-0" style={{ left: `${String((guide.at / max) * 100)}%` }}>
          <span aria-hidden className={cn("absolute inset-y-0", guide.caught ? "border-l-2 border-text-primary" : "border-l border-dashed border-text-primary")} />
          <span
            role="status"
            className={cn(
              "absolute bottom-full left-0 mb-inset-tight -translate-x-1/2 rounded-check px-inset-tight text-label-12-strong whitespace-nowrap tabular-nums shadow-menu",
              guide.caught ? "bg-accent-default text-text-on-accent" : "bg-surface-overlay text-text-primary",
            )}
          >
            {guide.label}
          </span>
        </span>
      )}
    </SliderPrimitive.Root>
  );
}
