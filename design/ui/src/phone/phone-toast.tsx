import type { ReactNode } from "react";
import { StatusIcon, type RunStatus } from "../shared/status";

/** A short word that something is done, over the bottom of the screen; `action` undoes it or opens it. */
export function PhoneToast({
  status = "success",
  children,
  action,
}: {
  readonly status?: RunStatus;
  readonly children: ReactNode;
  readonly action?: ReactNode;
}) {
  return (
    <div
      role="status"
      data-slot="phone-toast"
      className="mx-(--am-phone-margin-compact) flex min-h-(--am-phone-touch-target) items-center gap-row-gap rounded-card bg-surface-overlay py-inset-tight pr-inset-tight pl-panel-padding text-label-14 text-text-primary shadow-menu"
    >
      <StatusIcon status={status} />
      <span className="min-w-0 flex-1 py-inset">{children}</span>
      {action}
    </div>
  );
}
