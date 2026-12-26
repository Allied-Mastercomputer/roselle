import { useState, type ReactNode } from "react";
import { cn } from "../shared/cn";

/**
 * One phone screen: a top bar, a body that scrolls and what stays at the bottom (an `ActionBar` or the `BottomNav`).
 * It sets the mobile layer, so every component inside takes its phone size, and it holds an open `BottomSheet` in
 * `overlay`. The bars keep clear of the system's own areas at the top and the bottom, and the top bar
 * draws its edge once the body scrolls under it.
 */
export function Screen({
  label,
  top,
  bottom,
  overlay,
  children,
  className,
}: {
  /** The screen's name for assistive technology. */
  readonly label: string;
  readonly top?: ReactNode;
  readonly bottom?: ReactNode;
  readonly overlay?: ReactNode;
  readonly children?: ReactNode;
  /** Classes of the scrolling body. */
  readonly className?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  return (
    <section
      data-slot="screen"
      data-scrolled={scrolled || undefined}
      data-layer="mobile"
      aria-label={label}
      className="group/screen relative flex size-full min-h-0 flex-col overflow-hidden bg-surface-ground pt-[var(--safe-area-top,env(safe-area-inset-top))] text-body text-text-primary"
    >
      {top}
      <div
        onScroll={(event) => {
          setScrolled(event.currentTarget.scrollTop > 0);
        }}
        className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain", className)}
      >
        {children}
      </div>
      {bottom}
      {overlay}
    </section>
  );
}
