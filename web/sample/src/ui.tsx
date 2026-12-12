import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import type { ComponentProps } from "react";
import { extendTailwindMerge } from "tailwind-merge";

/** Class merging that knows the token text roles are font sizes, not colours. */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "title", "heading", "body", "prose", "label", "caption", "code"] }],
    },
  },
});

/** Joins class names, later Tailwind classes winning. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-row-gap whitespace-nowrap rounded-control text-label font-medium transition-colors ease-fade outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 h-(--spacing-control-height) px-(--spacing-padding-x)",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-accent-strong",
        secondary: "bg-secondary text-secondary-foreground hover:bg-surface-active",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-destructive-foreground hover:opacity-90",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

/** A button. */
export function Button({
  className,
  variant,
  asChild = false,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}

/** A card. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-card border bg-card text-card-foreground shadow-card", className)} {...props} />;
}

/** A card's header. */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-inline-gap p-(--spacing-padding-x)", className)} {...props} />;
}

/** A card's title. */
export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn("text-heading", className)} {...props} />;
}

/** A card's description. */
export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-caption text-muted-foreground", className)} {...props} />;
}

/** A card's body. */
export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("px-(--spacing-padding-x) pb-(--spacing-padding-x)", className)} {...props} />;
}

/** A text input. */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-(--spacing-control-height) w-full rounded-control border border-input bg-background px-(--spacing-padding-y) text-body placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  );
}

const badgeVariants = cva("inline-flex items-center rounded-pill border px-item-padding-x py-inset-tight text-caption font-medium", {
  variants: {
    status: {
      waiting: "bg-status-waiting-bg text-status-waiting-fg border-status-waiting-border",
      running: "bg-status-running-bg text-status-running-fg border-status-running-border",
      success: "bg-status-success-bg text-status-success-fg border-status-success-border",
      danger: "bg-status-danger-bg text-status-danger-fg border-status-danger-border",
      warning: "bg-status-warning-bg text-status-warning-fg border-status-warning-border",
      info: "bg-status-info-bg text-status-info-fg border-status-info-border",
    },
  },
  defaultVariants: { status: "info" },
});

/** A status badge. */
export function Badge({ className, status, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ status }), className)} {...props} />;
}

/** An alert box. */
export function Alert({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="alert"
      className={cn("rounded-card border border-status-warning-border bg-status-warning-bg p-(--spacing-padding-x) text-status-warning-fg", className)}
      {...props}
    />
  );
}

/** Tabs. */
export const Tabs = TabsPrimitive.Root;

/** The row of tab triggers. */
export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List className={cn("inline-flex rounded-control bg-muted p-inset-tight text-muted-foreground", className)} {...props} />;
}

/** One tab trigger. */
export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "rounded-control px-padding-x py-item-padding-y text-label data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-card",
        className,
      )}
      {...props}
    />
  );
}

/** One tab's panel. */
export const TabsContent = TabsPrimitive.Content;

/** A dialog. */
export const Dialog = DialogPrimitive.Root;

/** What opens the dialog. */
export const DialogTrigger = DialogPrimitive.Trigger;

/** The dialog's window over a scrim. */
export function DialogContent({ className, children, ...props }: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 bg-surface-scrim" />
      <DialogPrimitive.Content
        className={cn(
          "fixed left-inset-tight/2 top-inset-tight/2 w-full max-w-dialog-narrow -translate-x-1/2 -translate-y-1/2 rounded-overlay border bg-popover p-card-padding text-popover-foreground shadow-modal",
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

/** The dialog's title. */
export const DialogTitle = DialogPrimitive.Title;

/** The dialog's description. */
export const DialogDescription = DialogPrimitive.Description;
