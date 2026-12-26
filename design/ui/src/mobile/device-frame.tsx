import type { CSSProperties, ReactNode } from "react";

/** The size of the drawn phone in points, a common compact phone, and the areas its system keeps for itself. */
const device = {
  width: 390,
  height: 844,
  borderRadius: "calc(var(--am-radius-fullscreen) * 3)",
  "--safe-area-top": "var(--am-density-control-sm)",
  "--safe-area-bottom": "var(--am-density-card-padding)",
} as CSSProperties;

/**
 * A drawn phone around a `Screen`, for boards and stories only: it is no part of an app and no part of the
 * specification. It shows the time and the home mark where the system draws them.
 */
export function DeviceFrame({ children }: { readonly children: ReactNode }) {
  return (
    <div
      data-slot="device-frame"
      data-layer="mobile"
      style={device}
      className="relative shrink-0 overflow-hidden border border-line-strong bg-surface-ground shadow-menu"
    >
      {children}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-control-sm items-center px-card-padding text-label-14-strong text-text-primary">
        9:41
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-inset z-20 mx-auto h-(--am-mobile-sheet-handle-height) w-menu-min rounded-pill bg-text-secondary" />
    </div>
  );
}
