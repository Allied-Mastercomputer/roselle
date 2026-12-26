import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";

/** The name of a control, read out with it; a field's label sits above its control. */
export function Label({ className, ...props }: ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "text-label-13 text-text-secondary select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-disabled",
        className,
      )}
      {...props}
    />
  );
}
