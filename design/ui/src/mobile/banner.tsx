import type { ReactNode } from "react";

const tones = {
  info: "border-status-info-border bg-status-info-bg text-status-info-fg",
  warning: "border-status-warning-border bg-status-warning-bg text-status-warning-fg",
  danger: "border-status-danger-border bg-status-danger-bg text-status-danger-fg",
};

/** A state of the whole app under the top bar while it lasts: the connection is lost, an update waits. */
export function Banner({
  tone = "info",
  icon,
  children,
  action,
}: {
  readonly tone?: keyof typeof tones;
  readonly icon?: ReactNode;
  readonly children: ReactNode;
  readonly action?: ReactNode;
}) {
  return (
    <div
      role="status"
      data-slot="banner"
      className={`flex min-h-(--am-mobile-touch-target) shrink-0 items-center gap-row-gap border-b px-(--am-mobile-margin-compact) py-inset-tight text-label-14 [&_svg]:size-icon [&_svg]:shrink-0 ${tones[tone]}`}
    >
      {icon}
      <span className="min-w-0 flex-1 text-text-primary">{children}</span>
      {action}
    </div>
  );
}
