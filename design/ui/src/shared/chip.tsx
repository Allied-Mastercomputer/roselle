import { Toggle as TogglePrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/**
 * A small choice that is on or off by itself, such as what a recording takes with it; several stand in one row. Its icon
 * comes first. For one choice of a few use `ChipGroup`, for one setting of a list a `Switch`.
 */
export function Chip({ className, ...props }: ComponentProps<typeof TogglePrimitive.Root>) {
  return <TogglePrimitive.Root data-slot="chip" className={cn(chip, className)} {...props} />;
}

const chip = `inline-flex h-control-sm shrink-0 items-center gap-inline-gap rounded-control border border-line-strong px-inset-wide text-label-13 whitespace-nowrap text-text-secondary transition-colors ease-fade ${focusRing} hover:bg-surface-active/wash hover:text-text-primary disabled:pointer-events-none disabled:opacity-disabled data-[state=on]:border-accent-default data-[state=on]:bg-accent-subtle data-[state=on]:text-text-primary [&_svg]:size-icon [&_svg]:shrink-0`;

/** One choice of a few, each a chip, for sets that are too uneven or too long for a `Segmented`. */
export function ChipGroup<Value extends string>({
  label,
  value,
  options,
  onValueChange,
  className,
}: {
  /** The group's name for screen readers. */
  readonly label: string;
  readonly value: Value;
  readonly options: readonly { readonly value: Value; readonly label: string }[];
  readonly onValueChange: (value: Value) => void;
  readonly className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} data-slot="chip-group" className={cn("flex flex-wrap items-center gap-inline-gap", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          data-state={option.value === value ? "on" : "off"}
          onClick={() => {
            onValueChange(option.value);
          }}
          className={chip}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}