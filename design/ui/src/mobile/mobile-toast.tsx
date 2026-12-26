import { useEffect, useRef, type ReactNode } from "react";
import { StatusIcon, type RunStatus } from "../shared/status";
import { overlayGround } from "../shared/styles";

/**
 * A short word that something is done, over the bottom of the screen, one at a time; `action` undoes it or opens it.
 * It leaves by itself: with `onDone` it says when, later when there is an action to reach.
 */
export function MobileToast({
  status = "success",
  children,
  action,
  onDone,
}: {
  readonly status?: RunStatus;
  readonly children: ReactNode;
  /** At most one, never a "Dismiss". */
  readonly action?: ReactNode;
  readonly onDone?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const lasting = action !== undefined;
  useEffect(() => {
    if (!onDone || !box.current) return undefined;
    const time = getComputedStyle(box.current).getPropertyValue(lasting ? "--am-mobile-toast-time-action" : "--am-mobile-toast-time");
    const timer = setTimeout(onDone, Number.parseFloat(time));
    return () => {
      clearTimeout(timer);
    };
  }, [onDone, lasting]);
  return (
    <div
      ref={box}
      role="status"
      data-slot="mobile-toast"
      className={`mx-(--am-mobile-margin-compact) flex min-h-(--am-mobile-touch-target) animate-in items-center gap-row-gap rounded-card ${overlayGround} py-inset-tight pr-inset-tight pl-panel-padding text-label-14 text-text-primary shadow-menu duration-(--am-motion-slide-duration) fade-in-0 slide-in-from-bottom-2`}
    >
      <StatusIcon status={status} />
      <span className="min-w-0 flex-1 py-inset">{children}</span>
      {action}
    </div>
  );
}
