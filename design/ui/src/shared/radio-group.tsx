import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/** A set of choices of which one is picked. */
export function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("flex flex-col gap-row-gap", className)} {...props} />;
}

/** One choice: a round mark with a dot when picked. */
export function RadioGroupItem({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        focusRing,
        "peer inline-flex size-icon shrink-0 items-center justify-center rounded-pill border border-line-input bg-surface-ground transition-colors ease-fade disabled:cursor-not-allowed disabled:opacity-disabled data-[state=checked]:border-text-primary",
        "mobile:relative mobile:size-icon-lg mobile:after:absolute mobile:after:-inset-panel-padding",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="size-indicator rounded-pill bg-text-primary" />
    </RadioGroupPrimitive.Item>
  );
}
