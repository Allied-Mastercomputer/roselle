import { Checkbox } from "../shared/checkbox";
import { cn } from "../shared/cn";
import { Slider } from "../shared/slider";

/**
 * A value picked along a track, with its name before it and what it is now after it. With `automatic` the device can set
 * it by itself; moving the slider takes it over.
 */
export function SliderRow({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  shown,
  automatic,
  disabled = false,
  onValueChange,
}: {
  readonly label: string;
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  /** The value in words, as in "38 %". */
  readonly shown: string;
  readonly automatic?: { readonly label: string; readonly on: boolean; readonly onChange: (on: boolean) => void };
  /** It has no effect now, such as while what it belongs to is off. */
  readonly disabled?: boolean;
  readonly onValueChange: (value: number) => void;
}) {
  return (
    <div data-slot="slider-row" className="flex flex-col gap-row-gap">
      <div className={cn("flex min-h-control-sm items-center gap-row-gap", disabled && "opacity-disabled")}>
        <span className="min-w-0 flex-1 truncate text-label-13-strong text-text-primary">{label}</span>
        <span className="text-label-13 text-text-secondary tabular-nums">{shown}</span>
        {automatic && (
          <label className="flex shrink-0 items-center gap-row-gap text-label-13 text-text-primary">
            <Checkbox
              checked={automatic.on}
              onCheckedChange={(on) => {
                automatic.onChange(on === true);
              }}
            />
            {automatic.label}
          </label>
        )}
      </div>
      <Slider
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={[value]}
        disabled={disabled}
        onValueChange={([next = value]) => {
          onValueChange(next);
        }}
      />
    </div>
  );
}
