import { GripVerticalIcon } from "../shared/icons";
import { Toolbar as ToolbarPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing, overlayGround } from "../shared/styles";
import { Hint } from "../shared/tooltip";

/**
 * Tools that float over what they work on, in one row, or with `orientation="vertical"` in one column: `ToolButton`s, a `SwatchPicker`, the main act as a `Button` at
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
      className={cn(`group/toolbar inline-flex max-w-full items-center gap-inline-gap rounded-overlay data-[orientation=vertical]:flex-col ${overlayGround} p-inset shadow-menu`, className)}
      {...props}
    />
  );
}

/** What goes on while the toolbar is up: a lamp that is red while `live`, the time so far and a `detail`. */
export function ToolbarStatus({
  live,
  value,
  detail,
}: {
  readonly live: boolean;
  /** The time so far, or a short state. */
  readonly value: string;
  readonly detail?: string;
}) {
  return (
    <div data-slot="toolbar-status" className="flex shrink-0 items-center gap-row-gap px-inset group-data-[orientation=vertical]/toolbar:flex-col group-data-[orientation=vertical]/toolbar:gap-inline-gap group-data-[orientation=vertical]/toolbar:px-0 group-data-[orientation=vertical]/toolbar:py-inset-tight">
      <span aria-hidden className={cn("size-indicator shrink-0 rounded-pill", live ? "bg-status-danger-solid" : "bg-line-input")} />
      <span className="text-heading-16 text-text-primary tabular-nums group-data-[orientation=vertical]/toolbar:text-label-13-strong">{value}</span>
      {detail !== undefined && <span className="text-copy-13 whitespace-nowrap text-text-secondary">{detail}</span>}
    </div>
  );
}

/**
 * Where a `Toolbar` is taken hold of to move it off what it covers; it stands first. The app moves the toolbar with the
 * pointer, from `onPointerDown` on. A mouse only: whatever the toolbar covers can be reached without it too.
 */
export function ToolbarGrip({ label, ...props }: Omit<ComponentProps<"span">, "title" | "children" | "className"> & { readonly label: string }) {
  return (
    <span
      data-slot="toolbar-grip"
      title={label}
      className="inline-flex h-control-lg shrink-0 cursor-grab touch-none items-center text-text-tertiary hover:text-text-primary active:cursor-grabbing [&_svg]:size-icon group-data-[orientation=vertical]/toolbar:h-control-xs group-data-[orientation=vertical]/toolbar:rotate-90"
      {...props}
    >
      <GripVerticalIcon aria-hidden />
    </span>
  );
}

/**
 * A few words between the tools, as high as they are: what is in hand, or what to press next. Where the bar has no room for
 * all of them they are cut, before any tool gives way, and told whole when pointed at.
 */
export function ToolbarNote({ children }: { readonly children: ReactNode }) {
  return (
    <span data-slot="toolbar-note" title={typeof children === "string" ? children : undefined} className="flex h-control-lg min-w-0 items-center px-inset text-label-13 text-text-secondary">
      <span className="truncate">{children}</span>
    </span>
  );
}

/** The line between two groups of tools. */
export function ToolbarSeparator() {
  return <ToolbarPrimitive.Separator data-slot="toolbar-separator" className="shrink-0 bg-line-subtle data-[orientation=horizontal]:my-inline-gap data-[orientation=horizontal]:h-hairline-width data-[orientation=horizontal]:w-icon-xl data-[orientation=vertical]:mx-inline-gap data-[orientation=vertical]:h-icon-xl data-[orientation=vertical]:w-hairline-width" />;
}

/**
 * One tool of a `Toolbar`. Its `label` stands under the icon with `showLabel`, for tools people meet rarely; without it
 * the label is the tooltip, with the `keys` that do the same. `pressed` marks the tool in use, or one that is on, by a quiet ground and an icon in the accent; the solid fill
 * is the main act's alone. Leave it out for a tool that acts once.
 */
export function ToolButton({
  icon,
  label,
  showLabel = false,
  pressed,
  off = false,
  keys = [],
  hint,
  className,
  ...props
}: Omit<ComponentProps<typeof ToolbarPrimitive.Button>, "aria-pressed" | "aria-label" | "title" | "children"> & {
  readonly icon: ReactNode;
  readonly label: string;
  readonly showLabel?: boolean;
  readonly pressed?: boolean;
  /** What it turns on and off is off: its icon is struck through. It goes with `pressed={false}`. */
  readonly off?: boolean;
  /** The keys that do the same, held together. */
  readonly keys?: readonly string[];
  /** Where the tooltip stands, and whether it is kept in sight, as in a picture of it. */
  readonly hint?: { readonly side?: "top" | "right" | "bottom" | "left"; readonly open?: boolean };
}) {
  const tool = (
    <ToolbarPrimitive.Button
      data-slot="tool-button"
      aria-pressed={pressed}
      {...(showLabel ? {} : { "aria-label": label })}
      className={cn(
        focusRing,
        "inline-flex shrink-0 items-center justify-center rounded-control text-text-primary transition-colors ease-fade hover:bg-surface-active/wash active:bg-surface-active disabled:pointer-events-none disabled:opacity-disabled aria-pressed:bg-surface-active [&_svg]:size-icon [&[aria-pressed=true]_svg]:text-text-link [&_svg]:shrink-0",
        showLabel ? "min-w-shell-header group-data-[orientation=vertical]/toolbar:w-full flex-col gap-inline-gap px-inset py-inset-tight text-label-12" : "size-control-lg",
        className,
      )}
      {...props}
    >
      {off ? (
        <span className="relative inline-flex text-text-secondary">
          <span className="inline-flex [mask-image:linear-gradient(to_top_right,black_calc(50%-var(--am-border-width-focus)),transparent_0,transparent_calc(50%+var(--am-border-width-focus)),black_0)]">
            {icon}
          </span>
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="absolute inset-0">
            <path d="m4 4 16 16" />
          </svg>
        </span>
      ) : (
        icon
      )}
      {showLabel && <span className={cn("whitespace-nowrap", off && "text-text-secondary")}>{label}</span>}
    </ToolbarPrimitive.Button>
  );
  if (showLabel && keys.length === 0) return tool;
  return (
    <Hint name={label} keys={keys} offset={14} {...hint}>
      {tool}
    </Hint>
  );
}
