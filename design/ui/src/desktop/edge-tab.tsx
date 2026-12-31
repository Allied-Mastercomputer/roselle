import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing, overlayGround } from "../shared/styles";
import type { RingEdge } from "./action-ring";

const shapes: Readonly<Record<RingEdge, string>> = {
  left: "h-edge-tab-length w-control-xs rounded-r-control",
  right: "h-edge-tab-length w-control-xs rounded-l-control",
  top: "h-control-xs w-edge-tab-length rounded-b-control",
  bottom: "h-control-xs w-edge-tab-length rounded-t-control",
};

/**
 * A small tab that stays on an `edge` of the screen while the app has no window: pointed at or pressed, it opens what the
 * app puts beside it. It is faint until the pointer comes near, or while `aria-expanded` is not set. The app moves it along the
 * edges, from `onPointerDown` on.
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
        "inline-flex shrink-0 touch-none items-center justify-center text-text-primary opacity-veil shadow-menu transition-opacity ease-fade hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100 [&_img]:size-icon [&_svg]:size-icon",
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
