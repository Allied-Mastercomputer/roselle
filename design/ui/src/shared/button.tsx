import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/** The classes of a button by variant and size, for elements that look like one. */
export const buttonVariants = cva(
  `inline-flex shrink-0 items-center justify-center gap-inline-gap rounded-control text-button-13 whitespace-nowrap transition-colors ease-fade ${focusRing} disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon`,
  {
    variants: {
      variant: {
        default: "bg-text-primary text-text-inverse hover:bg-text-primary/85",
        secondary: "border border-line-subtle bg-surface-ground text-text-primary hover:bg-surface-hover",
        outline: "border border-line-subtle bg-transparent text-text-primary hover:bg-surface-hover",
        ghost: "text-label-13 text-text-secondary hover:bg-surface-hover hover:text-text-primary",
        destructive:
          "border border-status-danger-border bg-status-danger-bg text-status-danger-fg hover:bg-status-danger-bg/70",
        warning:
          "border border-status-warning-border bg-status-warning-bg text-status-warning-fg hover:bg-status-warning-bg/70",
        accent: "bg-accent-default text-text-on-accent hover:bg-accent-strong",
        link: "h-auto px-0 text-text-link underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-control-sm px-control-padding-sm",
        default: "h-control-height px-control-padding",
        lg: "h-control-lg rounded-control-lg px-control-padding-lg text-button-16",
        icon: "size-control-height",
        "icon-sm": "size-control-sm",
        "icon-xs": "size-control-xs rounded-control",
      },
    },
    compoundVariants: [{ variant: "ghost", size: "lg", className: "text-copy-16" }],
    defaultVariants: { variant: "default", size: "default" },
  },
);

/** A button; `asChild` renders its single child (a link, say) with the button's look. */
export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
