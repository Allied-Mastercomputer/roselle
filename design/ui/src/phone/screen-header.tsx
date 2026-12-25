import { ArrowLeftIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../shared/button";

/**
 * The bar at the top of a screen: the way back, the title in the middle with a line under it, one or two actions. A
 * screen opened over another closes (`leave="close"`); one further in goes back.
 */
export function ScreenHeader({
  title,
  detail,
  leave = "back",
  leaveLabel,
  onLeave,
  actions,
}: {
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly leave?: "back" | "close";
  /** The name of the back or close button for assistive technology. */
  readonly leaveLabel?: string;
  /** Goes back or closes; without it the bar has no such button, as on a tab's first screen. */
  readonly onLeave?: () => void;
  readonly actions?: ReactNode;
}) {
  const Icon = leave === "close" ? XIcon : ArrowLeftIcon;
  return (
    <header
      data-slot="screen-header"
      className="grid min-h-(--am-phone-bar-top) shrink-0 grid-cols-[minmax(var(--am-phone-touch-target),1fr)_minmax(0,auto)_minmax(var(--am-phone-touch-target),1fr)] items-center border-b border-line-subtle px-inset-tight"
    >
      <div className="flex justify-start">
        {onLeave && (
          <Button variant="ghost" size="icon" aria-label={leaveLabel} onClick={onLeave} className="text-text-primary">
            <Icon aria-hidden className="size-icon-lg" />
          </Button>
        )}
      </div>
      <div className="flex min-w-0 flex-col items-center text-center">
        <h1 className="max-w-full truncate text-heading-16">{title}</h1>
        {detail && <p className="max-w-full truncate text-copy-14 text-text-secondary">{detail}</p>}
      </div>
      <div className="flex justify-end">{actions}</div>
    </header>
  );
}
