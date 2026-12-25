import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { fieldFrame, fieldSizes, floatingPanel, focusRing, menuRow, type FieldSize } from "./styles";

/** A choice of one value from a list. */
export function Select(props: ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}

/** The chosen value, or the placeholder. */
export function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

/** The button that opens the list. */
export function SelectTrigger({
  className,
  children,
  size = "default",
  variant = "field",
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger> & {
  readonly size?: FieldSize;
  /** `ghost` has no frame: a choice inside a toolbar or a composer. */
  readonly variant?: "field" | "ghost";
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        variant === "field"
          ? fieldFrame
          : cn(focusRing, "rounded-control text-text-secondary transition-colors ease-fade hover:bg-surface-hover hover:text-text-primary"),
        fieldSizes[size],
        "flex w-fit items-center justify-between gap-row-gap whitespace-nowrap data-[placeholder]:text-text-tertiary [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="text-text-tertiary" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

/** Choices that belong together, under a `SelectLabel`. */
export function SelectGroup(props: ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

/** The title of a `SelectGroup`. */
export function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-item-padding-x py-item-padding-y text-label-12 text-text-tertiary", className)}
      {...props}
    />
  );
}

/** The list of choices. */
export function SelectContent({
  className,
  children,
  position = "popper",
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        className={cn(
          floatingPanel,
          "relative z-50 max-h-(--radix-select-content-available-height) min-w-menu-min overflow-x-hidden overflow-y-auto data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport
          className={cn(
            "p-inset",
            position === "popper" &&
              "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width) scroll-my-1",
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

/** One choice; `description` shows under it in the list but not in the trigger. */
export function SelectItem({
  className,
  children,
  description,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item> & { readonly description?: ReactNode }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        menuRow,
        "w-full py-inset-tight pr-control-sm",
        className,
      )}
      {...props}
    >
      <span className="absolute right-inset flex size-icon-sm items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-icon" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <span className="flex flex-col">
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
        {description !== undefined && (
          <span className="text-copy-13 text-text-secondary">{description}</span>
        )}
      </span>
    </SelectPrimitive.Item>
  );
}
