import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { overlayGround } from "../shared/styles";

const tones = {
  neutral: "bg-surface-active text-text-primary",
  warning: "bg-status-warning-bg text-status-warning-fg",
  danger: "bg-status-danger-bg text-status-danger-fg",
} as const;

/**
 * A question that has to be answered before anything goes on, as a small window of its own or over the one it is about:
 * what would happen, in `detail`, and the answers, the safe one first and the act last.
 */
export function Question({
  icon,
  tone = "neutral",
  title,
  detail,
  children,
  actions,
}: {
  readonly icon: ReactNode;
  readonly tone?: keyof typeof tones;
  readonly title: string;
  readonly detail: string;
  /** Something to set with the answer, such as a `Checkbox` that stops the question from being asked again. */
  readonly children?: ReactNode;
  readonly actions: ReactNode;
}) {
  return (
    <section
      role="alertdialog"
      aria-label={title}
      aria-description={detail}
      data-slot="question"
      className={`flex w-toast-width flex-col gap-section-gap rounded-overlay ${overlayGround} p-card-padding text-text-primary shadow-modal`}
    >
      <span aria-hidden className={cn("flex size-control-lg items-center justify-center rounded-pill [&_svg]:size-icon-lg", tones[tone])}>
        {icon}
      </span>
      <div className="flex flex-col gap-inline-gap">
        <h2 className="text-heading-16">{title}</h2>
        <p className="text-copy-13 text-text-secondary">{detail}</p>
      </div>
      {children}
      <div className="flex flex-wrap justify-end gap-row-gap">{actions}</div>
    </section>
  );
}
