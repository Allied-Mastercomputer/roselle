import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/** One colour to pick. */
export interface Swatch {
  readonly value: string;
  /** The colour's name for assistive technology and its tooltip. */
  readonly label: string;
  /** The colour itself, as CSS writes it: it is the app's, and the same in every theme. */
  readonly colour: string;
}

/** One colour of a few, each a round dot, with a ring around the picked one. */
export function SwatchPicker({
  label,
  swatches,
  value,
  onValueChange,
  disabled = false,
  className,
}: {
  /** What the colour is for, for assistive technology. */
  readonly label: string;
  readonly swatches: readonly Swatch[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="swatch-picker"
      aria-label={label}
      orientation="horizontal"
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      className={cn("inline-flex items-center gap-inline-gap group-data-[orientation=vertical]/toolbar:flex-col", className)}
    >
      {swatches.map((swatch) => (
        <RadioGroupPrimitive.Item
          key={swatch.value}
          value={swatch.value}
          aria-label={swatch.label}
          title={swatch.label}
          className={cn(
            focusRing,
            "group/swatch inline-flex size-control-sm shrink-0 items-center justify-center rounded-pill disabled:pointer-events-none disabled:opacity-disabled",
          )}
        >
          <span
            aria-hidden
            style={{ backgroundColor: swatch.colour }}
            className="size-icon-lg rounded-pill border border-line-input outline-offset-2 outline-text-primary group-data-[state=checked]/swatch:outline-2"
          />
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}