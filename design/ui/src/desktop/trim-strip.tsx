import { Slider as SliderPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { focusRing } from "../shared/styles";

/**
 * A recording laid out as a strip of its frames (`media`), with a handle at each end that cuts it: what falls outside
 * the two is dimmed. The arrow keys move a handle by one `step`.
 */
export function TrimStrip({
  media,
  max,
  step = 1,
  marks = [],
  value,
  startLabel,
  endLabel,
  onValueChange,
}: {
  readonly media: ReactNode;
  /** The length of the recording, in the unit of `value`. */
  readonly max: number;
  readonly step?: number;
  /** Moments that were marked while it was recorded, each with its name as a tooltip. */
  readonly marks?: readonly { readonly at: number; readonly label: string }[];
  /** Where the kept part starts and ends. */
  readonly value: readonly [number, number];
  /** The names of the two handles, for assistive technology. */
  readonly startLabel: string;
  readonly endLabel: string;
  readonly onValueChange: (value: [number, number]) => void;
}) {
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
        onValueChange([from, to]);
      }}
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
            className="absolute inset-y-0 border-l-2 border-status-warning-fg before:absolute before:top-0 before:-left-inset-tight before:size-inset before:rounded-pill before:bg-status-warning-fg"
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
    </SliderPrimitive.Root>
  );
}
