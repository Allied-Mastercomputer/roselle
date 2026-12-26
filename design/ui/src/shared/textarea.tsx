import type { ComponentProps } from "react";
import { cn } from "./cn";
import { fieldFrame } from "./styles";

/** A multi-line text field that grows with its content up to its max height. */
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        fieldFrame,
        "flex field-sizing-content min-h-textarea-min-height w-full rounded-control px-inset-wide py-inset text-body mobile:resize-none mobile:px-control-padding mobile:py-inset-wide",
        className,
      )}
      {...props}
    />
  );
}
