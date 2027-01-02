import { cva, type VariantProps } from "class-variance-authority";
import { Tabs as TabsPrimitive } from "radix-ui";
import { Children, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";
import { focusRing, tabLabel, tabLabelOn } from "./styles";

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
      line: "w-full gap-card-padding border-b border-(--am-look-tabs-rule,var(--am-color-line-subtle)) mobile:gap-0 mobile:overflow-x-auto mobile:overflow-y-hidden",
      segmented: "w-fit gap-hairline-width rounded-control-lg bg-surface-sunken p-inset-tight shadow-base mobile:w-full",
    },
  },
  defaultVariants: { variant: "line" },
});

/**
 * The row of tabs: `line` underlines the chosen tab along a hairline (page sections), `segmented` raises it inside a
 * sunken track (a view switch in a toolbar). On a phone the tabs share the width, and a line of more than fit
 * scrolls sideways. There `hug` keeps each tab as wide as its words, from the left, and `inset` the line under the
 * chosen one.
 */
export function TabsList({
  className,
  variant = "line",
  hug = false,
  inset = false,
  ...props
}: ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants> & {
    /** On a phone, each tab is as wide as its words, from the left of the row. */
    readonly hug?: boolean;
    /** On a phone, the line under the chosen tab is as wide as its words and not as the tab. */
    readonly inset?: boolean;
  }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-hug={hug || undefined}
      data-inset={inset || undefined}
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
        "group-data-[variant=line]/tabs-list:relative group-data-[variant=line]/tabs-list:-mb-hairline-width group-data-[variant=line]/tabs-list:h-control-lg group-data-[variant=line]/tabs-list:pb-(--am-look-tabs-line-width,var(--am-border-width-focus)) group-data-[variant=line]/tabs-list:text-(color:--am-look-tabs-text,var(--am-color-text-secondary)) group-data-[variant=line]/tabs-list:data-[state=active]:text-(color:--am-look-tabs-text-on,var(--am-color-text-primary))",
        "group-data-[variant=line]/tabs-list:after:absolute group-data-[variant=line]/tabs-list:after:inset-x-0 group-data-[variant=line]/tabs-list:after:bottom-0 group-data-[variant=line]/tabs-list:after:h-(--am-look-tabs-line-width,var(--am-border-width-focus)) group-data-[variant=line]/tabs-list:after:rounded-t-(--am-look-tabs-line-radius,0px) group-data-[variant=line]/tabs-list:after:transition-colors group-data-[variant=line]/tabs-list:after:ease-fade group-data-[variant=line]/tabs-list:data-[state=active]:after:bg-(--am-look-tabs-line,var(--am-color-text-primary))",
        tabLabel,
        tabLabelOn,
        "mobile:flex-auto mobile:active:text-text-primary mobile:group-data-[variant=line]/tabs-list:mb-0 mobile:group-data-[variant=line]/tabs-list:h-(--am-look-tabs-height,var(--am-mobile-touch-target)) mobile:group-data-[variant=line]/tabs-list:px-(--am-look-tabs-padding,var(--am-density-inset-wide)) mobile:group-data-[hug]/tabs-list:flex-none mobile:group-data-[inset]/tabs-list:after:inset-x-(--am-look-tabs-padding,var(--am-density-inset-wide)) mobile:group-data-[variant=segmented]/tabs-list:min-w-0 mobile:group-data-[variant=segmented]/tabs-list:flex-1 mobile:group-data-[variant=segmented]/tabs-list:px-inset",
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

/**
 * The panels under the tabs `values`, in the same order, side by side: they slide to the one of `value`. `TabsContent` shows
 * one at a time without a movement.
 */
export function TabPanels({
  value,
  values,
  children,
  className,
}: {
  readonly value: string;
  readonly values: readonly string[];
  readonly children: ReactNode;
  readonly className?: string;
}) {
  const shown = Math.max(0, values.indexOf(value));
  return (
    <div data-slot="tab-panels" className={cn("min-h-0 flex-1 overflow-hidden", className)}>
      <div
        className="flex h-full transition-transform duration-(--am-look-tabs-slide-duration,var(--am-motion-slide-duration)) ease-(--am-look-tabs-slide-easing,var(--am-motion-slide-easing))"
        style={{ transform: `translateX(${String(-100 * shown)}%)` }}
      >
        {Children.map(children, (panel, at) => (
          <TabsPrimitive.Content
            forceMount
            value={values[at] ?? ""}
            inert={at !== shown}
            className="h-full w-full shrink-0 overflow-y-auto text-copy-14 outline-none"
          >
            {panel}
          </TabsPrimitive.Content>
        ))}
      </div>
    </div>
  );
}
