import type { ReactNode } from "react";
import { cn } from "../shared/cn";

const tones = {
  neutral: "text-text-secondary",
  success: "text-status-success-fg",
  warning: "text-status-warning-fg",
} as const;

/** A short line that floats over the screen: a size, what to do next, what was just done. It takes no pointer. */
export function ScreenNote({
  icon,
  tone = "neutral",
  children,
}: {
  readonly icon?: ReactNode;
  /** The colour of the icon. */
  readonly tone?: keyof typeof tones;
  readonly children: ReactNode;
}) {
  return (
    <span
      role="status"
      data-slot="screen-note"
      className="pointer-events-none inline-flex h-control-sm w-fit items-center gap-row-gap rounded-pill bg-surface-overlay px-inset-wide text-label-12 whitespace-nowrap text-text-primary shadow-menu"
    >
      {icon !== undefined && (
        <span aria-hidden className={cn("flex [&_svg]:size-icon-sm", tones[tone])}>
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
