import { Progress as ProgressPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";

const tones = {
  accent: "bg-(--am-look-progress-fill,var(--am-color-accent-default))",
  success: "bg-status-success-fg",
  warning: "bg-status-warning-fg",
  danger: "bg-status-danger-fg",
} as const;

/** A bar that fills to `value` percent; `tone` says how good that is, as for a disk that runs full. */
export function Progress({
  className,
  value,
  tone = "accent",
  ...props
}: ComponentProps<typeof ProgressPrimitive.Root> & { readonly tone?: keyof typeof tones }) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn("relative h-(--am-look-progress-height,var(--am-density-bar)) w-full overflow-hidden rounded-pill bg-(--am-look-progress-ground,var(--am-color-surface-active))", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn("h-full w-full flex-1 rounded-pill transition-transform ease-expand", tones[tone])}
        style={{ transform: `translateX(-${String(100 - (value ?? 0))}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
