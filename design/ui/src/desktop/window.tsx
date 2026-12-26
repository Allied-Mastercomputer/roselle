import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/**
 * A window that draws its own frame: a `TitleBar` at the top, `WindowBar`s for what acts on the whole window, and
 * the content between them. The app gives it its size.
 */
export function WindowFrame({
  label,
  className,
  children,
}: {
  /** The window's name for assistive technology. */
  readonly label: string;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      data-slot="window-frame"
      className={cn("flex size-full min-h-0 flex-col overflow-hidden rounded-overlay bg-surface-ground text-body text-text-primary shadow-modal", className)}
    >
      {children}
    </section>
  );
}

/**
 * A row of controls along an edge of a window: under the title for what changes the view, at the bottom for what is
 * done with it. What stands in `end` goes to the far side, the main act last.
 */
export function WindowBar({
  edge = "top",
  end,
  children,
}: {
  readonly edge?: "top" | "bottom";
  readonly end?: ReactNode;
  readonly children?: ReactNode;
}) {
  return (
    <div
      data-slot="window-bar"
      className={cn(
        "flex shrink-0 items-center gap-stack-gap border-line-subtle px-panel-padding py-inset-wide",
        edge === "top" ? "border-b" : "border-t",
      )}
    >
      {children}
      {end !== undefined && <div className="ml-auto flex shrink-0 items-center gap-row-gap">{end}</div>}
    </div>
  );
}

/** The places of a window, one under the other along its side. */
export function WindowNav<Value extends string>({
  label,
  items,
  value,
  onValueChange,
}: {
  /** What the places are, for assistive technology. */
  readonly label: string;
  readonly items: readonly { readonly value: Value; readonly label: string }[];
  readonly value: Value;
  readonly onValueChange: (value: Value) => void;
}) {
  return (
    <nav
      aria-label={label}
      data-slot="window-nav"
      className="flex w-column-wide shrink-0 flex-col gap-inline-gap border-r border-line-subtle p-inset-wide"
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-current={item.value === value ? "page" : undefined}
          onClick={() => {
            onValueChange(item.value);
          }}
          className={cn(
            focusRing,
            "flex h-control-height items-center rounded-control px-control-padding text-left text-label-13 text-text-secondary transition-colors ease-fade hover:bg-surface-hover hover:text-text-primary aria-[current=page]:bg-surface-active aria-[current=page]:text-text-primary",
          )}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
