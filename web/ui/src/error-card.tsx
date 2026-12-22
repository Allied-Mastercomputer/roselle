import { CircleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";

/**
 * A failure that stops a whole area (an answer that could not be made, a scan that broke): the icon, the `title`, a
 * line of what to do, and an `action` to try again.
 */
export function ErrorCard({
  title,
  children,
  action,
  className,
}: {
  readonly title: ReactNode;
  readonly children?: ReactNode;
  readonly action?: ReactNode;
  readonly className?: string;
}) {
  return (
    <div
      data-slot="error-card"
      role="alert"
      className={cn(
        "flex flex-col items-center gap-inline-gap rounded-control-lg border border-status-danger-border bg-status-danger-bg px-card-padding py-panel-padding text-center text-status-danger-fg",
        className,
      )}
    >
      <CircleAlertIcon aria-hidden className="size-icon-lg" />
      <p className="text-label-14 font-medium">{title}</p>
      {children !== undefined && <p className="max-w-dialog-narrow text-copy-13">{children}</p>}
      {action !== undefined && <div className="mt-inset">{action}</div>}
    </div>
  );
}
