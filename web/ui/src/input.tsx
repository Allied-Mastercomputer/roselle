import type { ComponentProps } from "react";
import { cn } from "./cn";
import { fieldFrame } from "./styles";

/** A single-line text field. */
export function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldFrame,
        "h-control-height w-full min-w-0 rounded-control px-inset-wide text-copy-14 file:inline-flex file:h-control-sm file:border-0 file:bg-transparent file:text-label-13 file:text-text-primary",
        className,
      )}
      {...props}
    />
  );
}
