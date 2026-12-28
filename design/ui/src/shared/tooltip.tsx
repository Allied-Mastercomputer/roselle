import { Tooltip as TooltipPrimitive } from "radix-ui";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "./cn";
import { Kbd } from "./kbd";

/** Shares the open delay among the tooltips below it. */
export function TooltipProvider({
  delayDuration = 0,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  );
}

/** A hint shown on hover or focus. */
export function Tooltip(props: ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

/** The element the hint describes. */
export function TooltipTrigger(props: ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

/** The hint's bubble. */
export function TooltipContent({
  className,
  sideOffset = 6,
  children,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-fit max-w-field-width origin-(--radix-tooltip-content-transform-origin) animate-in rounded-tooltip bg-surface-overlay px-inset py-inset-tight text-copy-13 text-balance text-text-primary shadow-tooltip fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          className,
        )}
        {...props}
      >
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

/** The name of a control that shows only its icon, and the `keys` that do the same, held together. */
export function Hint({
  name,
  keys = [],
  side,
  offset,
  open,
  children,
}: {
  readonly name: ReactNode;
  readonly keys?: readonly string[];
  readonly side?: ComponentProps<typeof TooltipContent>["side"];
  /** How far from the control it stands, in pixels, such as clear of the bar the control is in. */
  readonly offset?: number;
  /** Keeps it in sight, as in a picture of it. */
  readonly open?: boolean;
  /** The one control it is about. */
  readonly children: ReactElement;
}) {
  return (
    <TooltipProvider>
      <Tooltip {...(open === undefined ? {} : { open })}>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent {...(side === undefined ? {} : { side })} {...(offset === undefined ? {} : { sideOffset: offset })}>
          <span className="flex items-center gap-row-gap text-label-12">
            {name}
            {keys.length > 0 && (
              <span className="flex gap-inset-tight">
                {keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </span>
            )}
          </span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
