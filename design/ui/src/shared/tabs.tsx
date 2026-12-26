import { cva, type VariantProps } from "class-variance-authority";
import { Tabs as TabsPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/** A set of panels, one shown at a time. */
export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-section-gap", className)}
      {...props}
    />
  );
}

const tabsListVariants = cva("group/tabs-list flex items-center text-text-secondary", {
  variants: {
    variant: {
      line: "w-full gap-card-padding border-b border-line-subtle mobile:gap-0 mobile:overflow-x-auto mobile:overflow-y-hidden",
      segmented: "w-fit gap-hairline-width rounded-control-lg bg-surface-sunken p-inset-tight shadow-base mobile:w-full",
    },
  },
  defaultVariants: { variant: "line" },
});

/**
 * The row of tabs: `line` underlines the chosen tab along a hairline (page sections), `segmented` raises it inside a
 * sunken track (a view switch in a toolbar). On a phone the tabs share the width, and a line of more than fit
 * scrolls sideways.
 */
export function TabsList({
  className,
  variant = "line",
  ...props
}: ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

/** One tab. */
export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        focusRing,
        "inline-flex items-center justify-center gap-inline-gap text-copy-14 whitespace-nowrap transition-colors ease-fade hover:text-text-primary disabled:pointer-events-none disabled:opacity-disabled data-[state=active]:text-text-primary [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon",
        "group-data-[variant=line]/tabs-list:-mb-hairline-width group-data-[variant=line]/tabs-list:border-b-2 group-data-[variant=line]/tabs-list:border-transparent group-data-[variant=line]/tabs-list:h-control-lg group-data-[variant=line]/tabs-list:data-[state=active]:border-text-primary",
        "mobile:flex-auto mobile:active:text-text-primary mobile:group-data-[variant=line]/tabs-list:mb-0 mobile:group-data-[variant=line]/tabs-list:h-(--am-mobile-touch-target) mobile:group-data-[variant=line]/tabs-list:px-inset-wide mobile:group-data-[variant=segmented]/tabs-list:min-w-0 mobile:group-data-[variant=segmented]/tabs-list:flex-1 mobile:group-data-[variant=segmented]/tabs-list:px-inset",
        "group-data-[variant=segmented]/tabs-list:h-control-sm group-data-[variant=segmented]/tabs-list:rounded-control group-data-[variant=segmented]/tabs-list:px-control-padding group-data-[variant=segmented]/tabs-list:data-[state=active]:bg-surface-ground group-data-[variant=segmented]/tabs-list:data-[state=active]:shadow-small",
        className,
      )}
      {...props}
    />
  );
}

/** The panel of one tab. */
export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 text-copy-14 outline-none", className)}
      {...props}
    />
  );
}
