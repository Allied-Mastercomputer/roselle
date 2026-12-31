import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing, overlayGround } from "../shared/styles";
import type { RingEdge } from "./action-ring";

const shapes: Readonly<Record<RingEdge, string>> = {
  left: "h-edge-tab-length w-bar rounded-r-control hover:w-control-xs focus-visible:w-control-xs",
  right: "h-edge-tab-length w-bar rounded-l-control hover:w-control-xs focus-visible:w-control-xs",
  top: "h-bar w-edge-tab-length rounded-b-control hover:h-control-xs focus-visible:h-control-xs",
  bottom: "h-bar w-edge-tab-length rounded-t-control hover:h-control-xs focus-visible:h-control-xs",
};

/**
 * A thin line that stays on an `edge` of the screen while the app has no window. Only the line itself
 * answers to the pointer, so nothing beside it is covered; pointed at, it grows into a tab with the app's mark. When the
 * pointer rests there with no button held, or presses, the app puts something in its place, such as half an `ActionRing`. The app moves it along
 * the edges, from `onPointerDown` on.
 */
export function EdgeTab({
  edge,
  icon,
  label,
  className,
  ...props
}: Omit<ComponentProps<"button">, "aria-label" | "title" | "children"> & {
  readonly edge: RingEdge;
  /** The app's own mark. */
  readonly icon: ReactNode;
  readonly label: string;
}) {
  return (
    <button
      type="button"
      data-slot="edge-tab"
      aria-label={label}
      className={cn(
        focusRing,
        "inline-flex shrink-0 touch-none items-center justify-center overflow-hidden shadow-menu transition-[width,height] ease-expand [&>*]:shrink-0 [&>*]:opacity-0 [&>*]:transition-opacity [&>*]:ease-fade hover:[&>*]:opacity-100 focus-visible:[&>*]:opacity-100",
        overlayGround,
        shapes[edge],
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  );
}
