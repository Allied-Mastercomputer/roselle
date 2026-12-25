import type { LucideIcon } from "lucide-react";
import { Slot } from "radix-ui";
import { cloneElement, createContext, isValidElement, useContext, type ComponentProps, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";
import { Tooltip, TooltipContent, TooltipTrigger } from "../shared/tooltip";

/** Whether the sidebar around a part is collapsed to its rail. */
const RailContext = createContext(false);

/**
 * The app's navigation column, standing on the frame beside the floating panel. `rail` collapses it: its items show
 * their icons only, each with its name in a tooltip (which needs a `TooltipProvider`), and its sections lose their titles.
 */
export function Sidebar({ rail = false, className, ...props }: ComponentProps<"nav"> & { readonly rail?: boolean }) {
  return (
    <RailContext.Provider value={rail}>
      <nav
        data-slot="sidebar"
        data-rail={rail || undefined}
        className={cn(
          "flex h-full w-sidebar-width shrink-0 flex-col gap-section-gap p-inset text-copy-14 text-text-secondary",
          rail && "w-sidebar-rail",
          className,
        )}
        {...props}
      />
    </RailContext.Provider>
  );
}

/** The sidebar's top row: the app's mark and name, or a workspace switch. */
export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("flex h-sidebar-header items-center gap-row-gap px-inset text-label-14 text-text-primary", className)}
      {...props}
    />
  );
}

/** A titled group of items; `action` sits at the end of the title row. */
export function SidebarSection({
  title,
  action,
  children,
  className,
}: {
  readonly title?: string;
  readonly action?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  const rail = useContext(RailContext);
  return (
    <div data-slot="sidebar-section" className={cn("flex flex-col", className)}>
      {title !== undefined && !rail && (
        <div className="flex h-control-sm items-center justify-between px-inset text-label-12 text-text-tertiary">
          {title}
          {action}
        </div>
      )}
      <ul className="flex flex-col gap-hairline-width">{children}</ul>
    </div>
  );
}

/**
 * One place in the navigation: `active` marks the one shown, `count` says how many things wait there, `trailing` holds a shortcut
 * or a mark. `asChild`
 * renders its single child (a router link, an `<a href>`) with the item's look, the icon, label and trailing inside it.
 * `action` (a menu) takes the end of the row while the item is pointed at or holds the focus. In a rail only the icon
 * and the count show.
 */
export function SidebarItem({
  icon: Icon,
  active = false,
  count,
  trailing,
  action,
  asChild = false,
  className,
  children,
  ...props
}: ComponentProps<"button"> & {
  readonly icon?: LucideIcon;
  readonly active?: boolean;
  readonly count?: number;
  readonly trailing?: ReactNode;
  readonly action?: ReactNode;
  readonly asChild?: boolean;
}) {
  const rail = useContext(RailContext);
  const end = count ?? trailing;
  const inner = (label: ReactNode) =>
    rail ? (
      <>
        {Icon && <Icon aria-hidden />}
        <span className="sr-only">{label}</span>
        {count !== undefined && <span className="absolute top-0 right-0 rounded-pill bg-accent-default px-inset-tight text-label-12 text-text-on-accent tabular-nums">{count}</span>}
      </>
    ) : (
      <>
        {Icon && <Icon aria-hidden />}
        <span className="flex min-w-0 flex-1 items-center gap-row-gap overflow-hidden whitespace-nowrap">{label}</span>
        {end !== undefined && (
          <span
            className={cn(
              "flex items-center text-label-12 text-text-tertiary",
              action !== undefined &&
                "[@media(hover:hover)]:group-focus-within/item:invisible [@media(hover:hover)]:group-hover/item:invisible [@media(hover:none)]:mr-control-sm",
            )}
          >
            {end}
          </span>
        )}
      </>
    );
  const link = asChild && isValidElement<{ children?: ReactNode }>(children) ? children : null;
  const label = link ? link.props.children : children;
  const Comp = link ? Slot.Root : "button";
  const row = (
    <Comp
      data-slot="sidebar-item"
      data-active={active}
      aria-current={active ? "page" : undefined}
      className={cn(
        focusRing,
        "flex h-control-height w-full items-center gap-row-gap rounded-control px-inset text-left transition-colors ease-fade hover:bg-surface-hover hover:text-text-primary data-[active=true]:bg-surface-selected data-[active=true]:text-text-primary [&_svg]:size-icon [&_svg]:shrink-0",
        rail && "relative justify-center px-0",
        className,
      )}
      {...props}
    >
      {link ? cloneElement(link, undefined, inner(label)) : inner(label)}
    </Comp>
  );
  if (rail)
    return (
      <li>
        <Tooltip>
          <TooltipTrigger asChild>{row}</TooltipTrigger>
          <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
      </li>
    );
  return (
    <li className="group/item relative">
      {row}
      {action !== undefined && (
        <div className="absolute inset-y-0 right-inset-tight flex items-center has-data-[state=open]:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/item:opacity-100 [@media(hover:hover)]:group-hover/item:opacity-100">
          {action}
        </div>
      )}
    </li>
  );
}

/** The bottom of the sidebar; its items go in a `SidebarSection`, so each row sits in a list. */
export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("mt-auto flex flex-col", className)} {...props} />;
}
