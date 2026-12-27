import { Slider } from "../shared/slider";

/** A value picked along a track, with its name before it and what it is now after it. */
export function SliderRow({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  shown,
  onValueChange,
}: {
  readonly label: string;
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  /** The value in words, as in "38 %". */
  readonly shown: string;
  readonly onValueChange: (value: number) => void;
}) {
  return (
    <div data-slot="slider-row" className="flex flex-col gap-row-gap">
      <div className="flex items-center justify-between gap-row-gap">
        <span className="text-label-13-strong text-text-primary">{label}</span>
        <span className="text-label-13 text-text-secondary tabular-nums">{shown}</span>
      </div>
      <Slider
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([next = value]) => {
          onValueChange(next);
        }}
      />
    </div>
  );
}
