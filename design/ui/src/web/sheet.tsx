import { cva, type VariantProps } from "class-variance-authority";
import { XIcon } from "../shared/icons";
import { Dialog as SheetPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { buttonVariants } from "../shared/button";
import { cn } from "../shared/cn";
import { scrim, overlayGround } from "../shared/styles";

/** A panel that slides in from an edge of the screen. */
export function Sheet(props: ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

/** What opens the sheet. */
export function SheetTrigger(props: ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

/** What closes the sheet. */
export function SheetClose(props: ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetOverlay({ className, ...props }: ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        scrim,
        className,
      )}
      {...props}
    />
  );
}

const sheetVariants = cva(
  `fixed z-50 flex flex-col overflow-hidden rounded-overlay ${overlayGround} text-text-primary shadow-modal transition ease-in-out data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:animate-in data-[state=open]:duration-500`,
  {
    variants: {
      side: {
        right:
          "inset-y-shell-inset right-shell-inset left-shell-inset data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:left-auto sm:w-full sm:max-w-dialog-narrow",
        left: "inset-y-shell-inset right-shell-inset left-shell-inset data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:right-auto sm:w-full sm:max-w-dialog-narrow",
        top: "inset-x-shell-inset top-shell-inset h-auto data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
        bottom:
          "inset-x-shell-inset bottom-shell-inset h-auto data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
      },
    },
    defaultVariants: { side: "right" },
  },
);

/** The sheet's panel; `closeLabel` names its close button for assistive technology. */
export function SheetContent({
  className,
  children,
  side,
  closeLabel,
  ...props
}: ComponentProps<typeof SheetPrimitive.Content> &
  VariantProps<typeof sheetVariants> & { closeLabel: string }) {
  return (
    <SheetPrimitive.Portal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(sheetVariants({ side }), className)}
        {...props}
      >
        {children}
        <SheetPrimitive.Close
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "absolute top-inset right-inset",
          )}
        >
          <XIcon className="size-icon" />
          <span className="sr-only">{closeLabel}</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

/** The sheet's title block. */
export function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex min-h-shell-header flex-col justify-center gap-inline-gap border-b border-line-subtle py-inset-wide pr-control-lg pl-panel-padding", className)}
      {...props}
    />
  );
}

/** The sheet's action row. */
export function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-row-gap border-t border-line-subtle bg-surface-sunken p-panel-padding sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

/** The sheet's title. */
export function SheetTitle({ className, ...props }: ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-heading-16 text-text-primary", className)}
      {...props}
    />
  );
}

/** A line under the sheet's title. */
export function SheetDescription({
  className,
  ...props
}: ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-copy-13 text-text-secondary", className)}
      {...props}
    />
  );
}
