import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-inline-gap overflow-hidden rounded-pill text-label-12 font-medium whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-icon-sm",
  {
    variants: {
      variant: {
        default: "bg-surface-active text-text-primary [a&]:hover:bg-surface-selected",
        secondary: "bg-surface-raised text-text-secondary [a&]:hover:bg-surface-hover",
        outline: "border border-line-subtle text-text-secondary [a&]:hover:bg-surface-hover",
        accent: "bg-accent-subtle text-text-link",
        destructive: "bg-status-danger-bg text-status-danger-fg",
        waiting: "bg-status-waiting-bg text-status-waiting-fg",
        running: "bg-status-running-bg text-status-running-fg",
        success: "bg-status-success-bg text-status-success-fg",
        danger: "bg-status-danger-bg text-status-danger-fg",
        warning: "bg-status-warning-bg text-status-warning-fg",
        info: "bg-status-info-bg text-status-info-fg",
      },
      size: {
        sm: "h-icon-lg px-inset",
        default: "h-control-xs px-inset-wide",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

/** A short label: a count, a kind or a run state. */
export function Badge({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp data-slot="badge" className={cn(badgeVariants({ variant, size }), className)} {...props} />
  );
}
