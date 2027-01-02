import type { ReactNode } from "react";
import { cn } from "../shared/cn";

/**
 * A bar that floats over the end of a screen's body, for the one act the screen is for: what it is about and its buttons. It
 * is the `floating` part of a `Screen`, and grows in its place when it appears; with `turns` it turns level meanwhile.
 */
export function FloatingBar({ turns = false, children }: { readonly turns?: boolean; readonly children: ReactNode }) {
  return (
    <div
      data-slot="floating-bar"
      className={cn(
        "m-(--am-look-floating-bar-margin,var(--am-mobile-margin-compact)) mr-(--am-look-floating-bar-margin-end,var(--am-look-floating-bar-margin,var(--am-mobile-margin-compact))) mb-(--am-look-floating-bar-margin-bottom,var(--am-look-floating-bar-margin,var(--am-mobile-margin-compact))) flex animate-in items-center gap-stack-gap rounded-(--am-look-floating-bar-radius,var(--am-radius-overlay)) bg-(--am-look-floating-bar-ground,var(--am-color-surface-overlay)) pr-(--am-look-floating-bar-padding-end,var(--am-density-section-gap)) pl-(--am-look-floating-bar-padding-start,var(--am-density-section-gap)) py-inset text-body text-text-primary shadow-(--am-look-floating-bar-shadow,var(--am-elevation-menu)) duration-(--am-look-floating-bar-enter-duration,var(--am-motion-slide-duration)) ease-(--am-look-floating-bar-enter-easing,var(--am-motion-slide-easing)) zoom-in-0",
        turns && "-spin-in-45",
      )}
    >
      {children}
    </div>
  );
}
