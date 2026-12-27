import type { ReactNode } from "react";
import { cn } from "../shared/cn";

const tones = {
  neutral: "text-text-secondary",
  success: "text-status-success-fg",
  warning: "text-status-warning-fg",
  danger: "text-status-danger-fg",
} as const;

/** A short line that floats over the screen: a size, what to do next, what was just done. It takes no pointer. */
export function ScreenNote({
  icon,
  tone = "neutral",
  detail,
  children,
}: {
  readonly icon?: ReactNode;
  /** The colour of the icon. */
  readonly tone?: keyof typeof tones;
  /** What it means for what goes on, under the line, as for a microphone that was lost. */
  readonly detail?: string;
  readonly children: ReactNode;
}) {
  return (
    <span
      role="status"
      data-slot="screen-note"
      className={cn(
        "pointer-events-none inline-flex w-fit items-center gap-row-gap rounded-control-lg bg-surface-overlay whitespace-nowrap text-text-primary shadow-menu",
        detail === undefined ? "h-control-sm px-inset-wide text-label-12" : "px-panel-padding py-inset text-label-13-strong",
      )}
    >
      {icon !== undefined && (
        <span aria-hidden className={cn("flex", detail === undefined ? "[&_svg]:size-icon-sm" : "[&_svg]:size-icon-lg", tones[tone])}>
          {icon}
        </span>
      )}
      {detail === undefined ? (
        children
      ) : (
        <span className="flex flex-col">
          {children}
          <span className="text-label-12 text-text-secondary">{detail}</span>
        </span>
      )}
    </span>
  );
}