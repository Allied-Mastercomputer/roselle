import type { LucideIcon } from "lucide-react";
import { Slot } from "radix-ui";
import { cloneElement, isValidElement, type ComponentProps, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/** The app's navigation column, standing on the frame beside the floating panel. */
export function Sidebar({ className, ...props }: ComponentProps<"nav">) {
  return (
    <nav
      data-slot="sidebar"
      className={cn(
        "flex h-full w-sidebar-width shrink-0 flex-col gap-section-gap p-inset text-copy-14 text-text-secondary",
        className,
      )}
      {...props}
    />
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
  return (
    <div data-slot="sidebar-section" className={cn("flex flex-col", className)}>
      {title !== undefined && (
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
 * One place in the navigation: `active` marks the one shown, `trailing` holds a count or a shortcut. `asChild`
 * renders its single child (a router link, an `<a href>`) with the item's look, the icon, label and trailing inside it.
 * `action` (a menu) takes the end of the row while the item is pointed at or holds the focus.
 */
export function SidebarItem({
  icon: Icon,
  active = false,
  trailing,
  action,
  asChild = false,
  className,
  children,
  ...props
}: ComponentProps<"button"> & {
  readonly icon?: LucideIcon;
  readonly active?: boolean;
  readonly trailing?: ReactNode;
  readonly action?: ReactNode;
  readonly asChild?: boolean;
}) {
  const inner = (label: ReactNode) => (
    <>
      {Icon && <Icon aria-hidden />}
      <span className="flex min-w-0 flex-1 items-center gap-row-gap overflow-hidden whitespace-nowrap">{label}</span>
      {trailing !== undefined && (
        <span
          className={cn(
            "flex items-center text-label-12 text-text-tertiary",
            action !== undefined &&
              "[@media(hover:hover)]:group-focus-within/item:invisible [@media(hover:hover)]:group-hover/item:invisible [@media(hover:none)]:mr-control-sm",
          )}
        >
          {trailing}
        </span>
      )}
    </>
  );
  const link = asChild && isValidElement<{ children?: ReactNode }>(children) ? children : null;
  const Comp = link ? Slot.Root : "button";
  return (
    <li className="group/item relative">
      <Comp
        data-slot="sidebar-item"
        data-active={active}
        aria-current={active ? "page" : undefined}
        className={cn(
          focusRing,
          "flex h-control-height w-full items-center gap-row-gap rounded-control px-inset text-left transition-colors ease-fade hover:bg-surface-hover hover:text-text-primary data-[active=true]:bg-surface-selected data-[active=true]:text-text-primary [&_svg]:size-icon [&_svg]:shrink-0",
          className,
        )}
        {...props}
      >
        {link ? cloneElement(link, undefined, inner(link.props.children)) : inner(children)}
      </Comp>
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
