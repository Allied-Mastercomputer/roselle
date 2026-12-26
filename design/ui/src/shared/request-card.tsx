import type { ReactNode } from "react";
import { XIcon } from "lucide-react";
import { Button } from "./button";
import { StatusDot } from "./status";

/**
 * What the agent waits for, in the composer's place: a permission or a question. The `title`, what it is about
 * (`children`) and the answers (`actions`), which a phone stacks at full width; `onClose` puts it off without answering.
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
      className="flex flex-col gap-stack-gap rounded-card bg-surface-ground p-panel-padding shadow-medium mobile:p-(--am-mobile-margin-compact)"
    >
      <header className="flex items-center gap-row-gap">
        <StatusDot status="waiting" />
        <h2 className="min-w-0 flex-1 text-heading-14 text-text-primary mobile:text-body-strong">{title}</h2>
        <Button variant="ghost" size="icon-sm" aria-label={closeLabel} title={closeLabel} onClick={onClose}>
          <XIcon aria-hidden />
        </Button>
      </header>
      {children}
      <div className="flex flex-wrap items-center gap-inline-gap mobile:flex-col mobile:items-stretch mobile:gap-(--am-mobile-touch-gap)">{actions}</div>
    </section>
  );
}
