import { XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../shared/button";

/**
 * A card that stands in a corner of the screen, over every window, for something just made: its picture, its name with a
 * `detail`, and what can be done with it. It asks nothing and can be left alone; the app decides when it goes.
 */
export function FloatingCard({
  media,
  title,
  detail,
  actions,
  closeLabel,
  onClose,
}: {
  /** The picture; it takes the card's full width. */
  readonly media?: ReactNode;
  readonly title: string;
  readonly detail?: ReactNode;
  /** Small buttons, the main one first. */
  readonly actions?: ReactNode;
  readonly closeLabel: string;
  readonly onClose: () => void;
}) {
  return (
    <section
      role="status"
      aria-label={title}
      data-slot="floating-card"
      className="flex w-popover-width flex-col overflow-hidden rounded-overlay bg-surface-overlay text-text-primary shadow-modal"
    >
      {media !== undefined && <div className="border-b border-line-subtle [&_img]:block [&_img]:w-full">{media}</div>}
      <div className="flex items-start gap-row-gap p-panel-padding">
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-label-13-strong">{title}</p>
          {detail !== undefined && <p className="text-copy-13 text-text-secondary">{detail}</p>}
        </div>
        <Button variant="ghost" size="icon-xs" aria-label={closeLabel} title={closeLabel} onClick={onClose}>
          <XIcon aria-hidden />
        </Button>
      </div>
      {actions !== undefined && <div className="flex flex-wrap gap-inline-gap px-panel-padding pb-panel-padding">{actions}</div>}
    </section>
  );
}
