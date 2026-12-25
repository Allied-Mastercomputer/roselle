import type { ComponentProps } from "react";
import { cn } from "./cn";

/** A pulsing block standing in for content that is loading. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-control bg-surface-selected", className)}
      {...props}
    />
  );
}
