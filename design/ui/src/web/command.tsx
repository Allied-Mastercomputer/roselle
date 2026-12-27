import { Command as CommandPrimitive } from "cmdk";
import { SearchIcon } from "../shared/icons";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";
import { menuRowBase, overlayGround } from "../shared/styles";
import { Kbd } from "../shared/kbd";

/** A filterable list of actions driven by the keyboard. */
export function Command({ className, ...props }: ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        `flex h-full w-full flex-col overflow-hidden rounded-overlay ${overlayGround} text-text-primary`,
        className,
      )}
      {...props}
    />
  );
}

/** The filter field. */
export function CommandInput({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="flex h-shell-header items-center gap-row-gap border-b border-line-subtle px-panel-padding">
      <SearchIcon className="size-icon shrink-0 text-text-tertiary" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "flex h-shell-header w-full bg-transparent text-copy-14 outline-hidden placeholder:text-text-tertiary disabled:cursor-not-allowed disabled:opacity-disabled",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/** The scrolling list under the field. */
export function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "max-h-menu-max-height scroll-py-inset overflow-x-hidden overflow-y-auto p-inset",
        className,
      )}
      {...props}
    />
  );
}

/** What the list shows when nothing matches. */
export function CommandEmpty(props: ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className="py-card-padding text-center text-copy-14 text-text-secondary"
      {...props}
    />
  );
}

/** A titled group of actions. */
export function CommandGroup({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden text-text-primary [&_[cmdk-group-heading]]:px-inset [&_[cmdk-group-heading]]:pt-inset [&_[cmdk-group-heading]]:pb-inset-tight [&_[cmdk-group-heading]]:text-label-12 [&_[cmdk-group-heading]]:text-text-tertiary",
        className,
      )}
      {...props}
    />
  );
}

/** One action. */
export function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        menuRowBase,
        "min-h-control-lg data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-disabled data-[selected=true]:bg-surface-hover",
        className,
      )}
      {...props}
    />
  );
}

/** A key hint at the end of an action. */
export function CommandShortcut({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ml-auto text-label-12 text-text-tertiary", className)}
      {...props}
    />
  );
}

/** The strip under the list that says which keys do what: a `CommandHint` for each. */
export function CommandFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="command-footer"
      className={cn(
        "flex items-center gap-section-gap border-t border-line-subtle bg-surface-sunken px-panel-padding py-inset text-label-12 text-text-secondary",
        className,
      )}
      {...props}
    />
  );
}

/** One hint of a `CommandFooter`: its keys, then what they do. */
export function CommandHint({
  keys,
  className,
  children,
  ...props
}: ComponentProps<"span"> & { readonly keys: readonly ReactNode[] }) {
  return (
    <span data-slot="command-hint" className={cn("inline-flex items-center gap-inline-gap", className)} {...props}>
      {keys.map((key, index) => (
        <Kbd key={index}>{key}</Kbd>
      ))}
      {children}
    </span>
  );
}
