import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { overlayGround } from "../shared/styles";

const shapes = {
  round: "aspect-square rounded-pill",
  square: "aspect-square rounded-overlay",
  wide: "aspect-(--am-component-screen-ratio) rounded-overlay",
} as const;

const sizes = {
  small: "w-camera-small",
  default: "w-camera-default",
  large: "w-camera-large",
} as const;

/**
 * The person's own camera over the screen, from the moment it is switched on until the recording ends: what is seen here
 * is what the video shows. `state` stands in for the picture while there is none, or over it while the recording is
 * paused. `tools`, a `Toolbar`, stands above it while it is pointed at. The app moves it with the pointer.
 */
export function CameraBubble({
  shape = "round",
  size = "default",
  picture,
  state,
  tools,
}: {
  readonly shape?: keyof typeof shapes;
  readonly size?: keyof typeof sizes;
  readonly picture?: ReactNode;
  readonly state?: {
    readonly icon: ReactNode;
    readonly label: string;
    readonly tone?: "neutral" | "warning";
    /** One thing to do about it, a small `Button`. */
    readonly action?: ReactNode;
  };
  readonly tools?: ReactNode;
}) {
  return (
    <div data-slot="camera-bubble" className="inline-flex flex-col items-center gap-stack-gap">
      {tools}
      <div className={cn("relative cursor-grab overflow-hidden border-2 border-text-primary active:cursor-grabbing", overlayGround, shapes[shape], sizes[size])}>
        {picture !== undefined && <div className="absolute inset-0 [&>*]:size-full [&>*]:object-cover">{picture}</div>}
        {state && (
          <div
            role="status"
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center gap-inline-gap p-panel-padding text-center text-label-12",
              picture !== undefined && "bg-surface-overlay/veil",
              state.tone === "warning" ? "text-status-warning-fg" : "text-text-primary",
            )}
          >
            <span aria-hidden className="flex [&_svg]:size-icon-xl">
              {state.icon}
            </span>
            {state.label}
            {state.action}
          </div>
        )}
      </div>
    </div>
  );
}