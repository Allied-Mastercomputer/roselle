import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-inline-gap overflow-hidden rounded-pill border px-item-padding-x py-inset-tight text-caption font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-icon-sm",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-accent-strong",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-surface-active",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground [a&]:hover:bg-destructive/90",
        outline: "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        waiting: "border-status-waiting-border bg-status-waiting-bg text-status-waiting-fg",
        running: "border-status-running-border bg-status-running-bg text-status-running-fg",
        success: "border-status-success-border bg-status-success-bg text-status-success-fg",
        danger: "border-status-danger-border bg-status-danger-bg text-status-danger-fg",
        warning: "border-status-warning-border bg-status-warning-bg text-status-warning-fg",
        info: "border-status-info-border bg-status-info-bg text-status-info-fg",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

/** A short label: a count, a kind or a run state. */
export function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
