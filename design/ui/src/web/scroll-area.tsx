import { cva } from "class-variance-authority";
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/** A region with thin, styled scroll bars. */
export function ScrollArea({
  className,
  children,
  ...props
}: ComponentProps<typeof ScrollAreaPrimitive.Root>) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        tabIndex={0}
        className={cn("size-full rounded-[inherit]", focusRing, "focus-visible:outline-offset-0")}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

const scrollBarVariants = cva("flex touch-none p-inset-tight transition-colors select-none", {
  variants: {
    orientation: {
      vertical: "h-full w-indicator border-l border-l-transparent",
      horizontal: "h-indicator flex-col border-t border-t-transparent",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

/** One scroll bar of a `ScrollArea`. */
export function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(scrollBarVariants({ orientation }), className)}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-pill bg-line-strong hover:bg-text-tertiary"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  );
}
