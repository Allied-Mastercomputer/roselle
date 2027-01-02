import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { buttonLabel, buttonLink, buttonWeight, focusRing } from "./styles";

/** The variants whose words have the weight of a button. */
const worded = ["default", "secondary", "outline", "destructive", "warning", "danger-solid", "accent"] as const;

/** The classes of a button by variant and size, for elements that look like one. */
export const buttonVariants = cva(
  `inline-flex shrink-0 items-center justify-center gap-inline-gap rounded-control whitespace-nowrap transition-colors ease-fade ${focusRing} disabled:pointer-events-none disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon`,
  {
    variants: {
      variant: {
        default: "bg-text-primary text-text-inverse hover:bg-text-primary/hover active:bg-text-primary/pressed",
        secondary: "border border-line-subtle bg-surface-ground text-text-primary hover:bg-surface-hover active:bg-surface-active",
        outline: "border border-line-subtle bg-transparent text-text-primary hover:bg-surface-hover active:bg-surface-active",
        ghost: "font-normal text-text-secondary hover:bg-surface-hover hover:text-text-primary active:bg-surface-active active:text-text-primary",
        destructive:
          "border border-status-danger-border bg-status-danger-bg text-status-danger-fg hover:bg-status-danger-bg/veil active:bg-status-danger-border",
        warning:
          "border border-status-warning-border bg-status-warning-bg text-status-warning-fg hover:bg-status-warning-bg/veil active:bg-status-warning-border",
        "danger-solid":
          "bg-status-danger-solid text-status-danger-on-solid hover:bg-status-danger-solid/hover active:bg-status-danger-solid/pressed",
        accent: "bg-accent-default text-text-on-accent hover:bg-accent-strong active:bg-accent-strong active:opacity-hover",
        link: "h-auto px-0 text-text-link underline-offset-4 hover:underline active:underline",
      },
      size: {
        sm: "h-control-sm px-control-padding-sm text-button-13",
        default: "h-(--am-look-button-height,var(--am-density-control-height)) gap-(--am-look-button-gap,var(--am-density-inline-gap)) rounded-(--am-look-button-radius,var(--am-radius-control)) px-control-padding [&_svg:not([class*='size-'])]:size-(--am-look-button-icon,var(--am-density-icon))",
        lg: "h-control-lg rounded-control-lg px-control-padding-lg text-button-14",
        xl: "h-shell-header rounded-control-lg px-card-padding text-button-16",
        icon: "size-control-height text-button-13",
        "icon-sm": "size-control-sm text-button-13",
        "icon-xs": "size-control-xs rounded-control text-button-13",
      },
    },
    // A link stands in a line of text or at the edge of a row, so no size may give it a height or an inset.
    compoundVariants: [
      { variant: "link", class: "h-auto px-0" },
      { variant: "link", size: "default", class: `min-h-(--am-look-button-link-height,0px) ${buttonLink}` },
      { variant: "ghost", size: "default", class: buttonLabel },
      { variant: [...worded], size: "default", class: `${buttonLabel} ${buttonWeight}` },
    ],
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
