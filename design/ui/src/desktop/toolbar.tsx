import { Toolbar as ToolbarPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/**
 * Tools that float over what they work on, in one row: `ToolButton`s, a `SwatchPicker`, the main act as a `Button` at
 * the end, with a `ToolbarSeparator` between groups. Tab enters and leaves it, the arrow keys move inside.
 */
export function Toolbar({
  label,
  className,
  ...props
}: Omit<ComponentProps<typeof ToolbarPrimitive.Root>, "aria-label"> & {
  /** The toolbar's name for assistive technology. */
  readonly label: string;
}) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      aria-label={label}
      className={cn("inline-flex items-center gap-inline-gap rounded-overlay bg-surface-overlay p-inset shadow-menu", className)}
      {...props}
    />
  );
}

/** The line between two groups of tools. */
export function ToolbarSeparator() {
  return <ToolbarPrimitive.Separator data-slot="toolbar-separator" className="mx-inline-gap h-icon-xl w-hairline-width shrink-0 bg-line-subtle" />;
}

/**
 * One tool of a `Toolbar`. Its `label` stands under the icon with `showLabel`, for tools people meet rarely; without it
 * the label is the tooltip. `pressed` marks the tool in use, or one that is on; leave it out for a tool that acts once.
 */
export function ToolButton({
  icon,
  label,
  showLabel = false,
  pressed,
  className,
  ...props
}: Omit<ComponentProps<typeof ToolbarPrimitive.Button>, "aria-pressed" | "aria-label" | "title" | "children"> & {
  readonly icon: ReactNode;
  readonly label: string;
  readonly showLabel?: boolean;
  readonly pressed?: boolean;
}) {
  return (
    <ToolbarPrimitive.Button
      data-slot="tool-button"
      aria-pressed={pressed}
      {...(showLabel ? {} : { "aria-label": label, title: label })}
      className={cn(
        focusRing,
        "inline-flex shrink-0 items-center justify-center rounded-control text-text-primary transition-colors ease-fade hover:bg-surface-hover active:bg-surface-active disabled:pointer-events-none disabled:opacity-disabled aria-pressed:bg-text-primary aria-pressed:text-text-inverse [&_svg]:size-icon [&_svg]:shrink-0",
        showLabel ? "min-w-shell-header flex-col gap-inline-gap px-inset py-inset-tight text-label-12" : "size-control-lg",
        className,
      )}
      {...props}
    >
      {icon}
      {showLabel && <span className="whitespace-nowrap">{label}</span>}
    </ToolbarPrimitive.Button>
  );
}
