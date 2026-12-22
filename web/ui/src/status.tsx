import { CircleCheckIcon, CircleDashedIcon, CircleXIcon, LoaderCircleIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "./cn";

/** The states a step of work goes through. */
export type RunStatus = "waiting" | "running" | "success" | "error";

/** A spinning ring for work under way; `label` names it for assistive technology. */
export function Spinner({ label, className }: { readonly label: string; readonly className?: string }) {
  return (
    <LoaderCircleIcon
      role="status"
      aria-label={label}
      className={cn("size-icon animate-spin text-text-tertiary", className)}
    />
  );
}

const dotColour: Record<RunStatus, string> = {
  waiting: "bg-status-waiting-fg",
  running: "bg-status-running-fg animate-pulse",
  success: "bg-status-success-fg",
  error: "bg-status-danger-fg",
};

/** A small round dot for a state beside a name: a session, a deployment, a server. */
export function StatusDot({
  status,
  className,
  ...props
}: ComponentProps<"span"> & { readonly status: RunStatus }) {
  return (
    <span
      data-slot="status-dot"
      data-status={status}
      className={cn("inline-block size-indicator shrink-0 rounded-pill", dotColour[status], className)}
      {...props}
    />
  );
}

/** The icon of a state at the head of a row: a dashed ring, a spinner, a tick or a cross. */
export function StatusIcon({ status, className }: { readonly status: RunStatus; readonly className?: string }) {
  const shared = cn("size-icon shrink-0", className);
  switch (status) {
    case "waiting":
      return <CircleDashedIcon aria-hidden className={cn(shared, "text-status-waiting-fg")} />;
    case "running":
      return <LoaderCircleIcon aria-hidden className={cn(shared, "animate-spin text-status-running-fg")} />;
    case "success":
      return <CircleCheckIcon aria-hidden className={cn(shared, "text-status-success-fg")} />;
    case "error":
      return <CircleXIcon aria-hidden className={cn(shared, "text-status-danger-fg")} />;
  }
}
