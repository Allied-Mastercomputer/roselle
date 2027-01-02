import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "./cn";
import { CheckIcon } from "./icons";
import { focusRing } from "./styles";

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
  check = false,
  fill = false,
  className,
}: {
  /** What the colour is for, for assistive technology. */
  readonly label: string;
  readonly swatches: readonly Swatch[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly disabled?: boolean;
  /** Draws a check on the picked one. */
  readonly check?: boolean;
  /** Spreads the dots evenly over the width, in one row. */
  readonly fill?: boolean;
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
      className={cn("items-center", fill ? "flex w-full" : "inline-flex gap-inline-gap", "group-data-[orientation=vertical]/toolbar:flex-col", className)}
    >
      {swatches.map((swatch) => (
        <RadioGroupPrimitive.Item
          key={swatch.value}
          value={swatch.value}
          aria-label={swatch.label}
          title={swatch.label}
          className={cn(
            focusRing,
            "group/swatch inline-flex h-control-sm items-center justify-center rounded-pill",
            fill ? "min-w-0 flex-1" : "w-control-sm shrink-0",
            "disabled:pointer-events-none disabled:opacity-disabled",
          )}
        >
          <span
            aria-hidden
            style={{ backgroundColor: swatch.colour }}
            className="flex size-(--am-look-swatch-dot,var(--am-density-icon-lg)) items-center justify-center rounded-pill border-(length:--am-look-swatch-ring-width,var(--am-border-width-default)) border-solid border-(--am-look-swatch-ring,var(--am-color-line-input)) outline-offset-(--am-look-swatch-ring-on-gap,2px) outline-(--am-look-swatch-ring-on,var(--am-color-text-primary)) group-data-[state=checked]/swatch:outline-(length:--am-look-swatch-ring-on-width,var(--am-border-width-focus)) group-data-[state=checked]/swatch:outline-solid"
          >
            {check && swatch.value === value && (
              <CheckIcon className="size-(--am-look-swatch-mark-size,var(--am-density-icon)) shrink-0 text-(--am-look-swatch-mark,var(--am-color-text-primary))" />
            )}
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}