import type { ReactNode } from "react";
import { XIcon } from "lucide-react";
import { IconButton } from "./icon-button";
import { StatusDot } from "./status";

/**
 * What the agent waits for, in the composer's place: a permission or a question. The `title`, what it is about
 * (`children`) and the answers (`actions`); `onClose` puts it off without answering.
 */
export function RequestCard({
  title,
  actions,
  closeLabel,
  onClose,
  children,
}: {
  readonly title: string;
  readonly actions: ReactNode;
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly children?: ReactNode;
}) {
  return (
    <section
      data-slot="request-card"
      aria-label={title}
      className="flex flex-col gap-stack-gap rounded-card bg-surface-ground p-panel-padding shadow-medium"
    >
      <header className="flex items-center gap-row-gap">
        <StatusDot status="waiting" />
        <h2 className="min-w-0 flex-1 text-heading-14 text-text-primary">{title}</h2>
        <IconButton label={closeLabel} size="icon-sm" onClick={onClose}>
          <XIcon aria-hidden />
        </IconButton>
      </header>
      {children}
      <div className="flex flex-wrap items-center gap-inline-gap">{actions}</div>
    </section>
  );
}
