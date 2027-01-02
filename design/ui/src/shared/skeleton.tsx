import type { ComponentProps } from "react";
import { cn } from "./cn";

/** A pulsing block standing in for content that is loading; with `shine` a light runs over it instead. */
export function Skeleton({ className, shine = false, ...props }: ComponentProps<"div"> & { readonly shine?: boolean }) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "rounded-control bg-(--am-look-skeleton-ground,var(--am-color-surface-selected))",
        shine
          ? "relative overflow-hidden after:absolute after:inset-0 after:-translate-x-full after:animate-shine after:bg-linear-to-r after:from-transparent after:via-(--am-look-skeleton-shine,var(--am-color-surface-ground)) after:to-transparent motion-reduce:after:hidden"
          : "animate-pulse",
        className,
      )}
      {...props}
    />
  );
}
