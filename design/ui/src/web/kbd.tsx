import type { ComponentProps } from "react";
import { cn } from "../shared/cn";

/** A key or a key combination, as the keyboard shows it: one `Kbd` per key. */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-icon-lg min-w-icon-lg items-center justify-center rounded-control bg-surface-ground px-inset-tight font-sans text-label-12 text-text-secondary border border-line-subtle",
        className,
      )}
      {...props}
    />
  );
}
