import type { ReactNode } from "react";
import { cn } from "./cn";
import { StatusDot, type RunStatus } from "./status";

const edges = {
  waiting: "border-l-status-waiting-fg",
  running: "border-l-status-running-fg",
  success: "border-l-status-success-fg",
  error: "border-l-status-danger-fg",
} as const satisfies Record<RunStatus, string>;

/**
 * What a workspace is doing or waits for, at the top of its page: a `title` behind the state's dot, a fact at the
 * end of the row (`trailing`: a cost, a time), a text and the `actions` that move it on. The left edge takes the
 * state's colour.
 */
export function StatusCard({
  status,
  title,
  trailing,
  actions,
  children,
}: {
  readonly status: RunStatus;
  readonly title: ReactNode;
  readonly trailing?: ReactNode;
  readonly actions?: ReactNode;
  readonly children?: ReactNode;
}) {
  return (
    <section
      data-slot="status-card"
      className={cn("flex flex-col gap-stack-gap rounded-card border-l-2 bg-surface-ground p-panel-padding shadow-small", edges[status])}
    >
      <header className="flex flex-wrap items-center gap-row-gap">
        <StatusDot status={status} />
        <h2 className="text-heading-16 text-text-primary">{title}</h2>
        {trailing !== undefined && (
          <span className="ml-auto text-label-13-mono font-mono text-text-secondary">{trailing}</span>
        )}
      </header>
      {children !== undefined && <div className="text-copy-14 text-text-secondary">{children}</div>}
      {actions !== undefined && <div className="flex flex-wrap items-center gap-inline-gap">{actions}</div>}
    </section>
  );
}
