import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

const noteVariants = cva("flex items-center gap-row-gap rounded-control border text-copy-14", {
  variants: {
    variant: {
      default: "border-line-subtle bg-surface-ground text-text-secondary",
      info: "border-status-info-border bg-status-info-bg text-status-info-fg",
      success: "border-status-success-border bg-status-success-bg text-status-success-fg",
      warning: "border-status-warning-border bg-status-warning-bg text-status-warning-fg",
      danger: "border-status-danger-border bg-status-danger-bg text-status-danger-fg",
    },
    size: {
      sm: "min-h-control-sm px-inset-wide py-inset-tight text-copy-13",
      default: "min-h-control-height px-inset-wide py-inset",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

const icons = { default: InfoIcon, info: InfoIcon, success: CircleCheckIcon, warning: TriangleAlertIcon, danger: CircleAlertIcon };

/**
 * A line that asks for attention or adds a fact: an icon, an optional bold `label` ("Note:"), the text, and an
 * `action` (a small button) on the right. `variant` colours it by the status it reports.
 */
export function Note({
  variant,
  size,
  label,
  action,
  className,
  children,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof noteVariants> & { readonly label?: ReactNode; readonly action?: ReactNode }) {
  const Icon = icons[variant ?? "default"];
  return (
    <div
      data-slot="note"
      role={variant === "danger" || variant === "warning" ? "alert" : "note"}
      className={cn(noteVariants({ variant, size }), className)}
      {...props}
    >
      <Icon aria-hidden className="size-icon shrink-0" />
      <p className="min-w-0 flex-1">
        {label !== undefined && <span className="mr-inline-gap text-label-14-strong">{label}</span>}
        {children}
      </p>
      {action !== undefined && <span className="shrink-0">{action}</span>}
    </div>
  );
}
