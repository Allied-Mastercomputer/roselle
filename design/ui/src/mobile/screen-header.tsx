import { ArrowLeftIcon, XIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { Button } from "../shared/button";
import { cn } from "../shared/cn";

/**
 * The bar at the top of a screen: the way back, the title in the middle with a line under it, one or two actions. A
 * screen opened over another closes (`leave="close"`); one further in goes back. `large` sets the title big at the left,
 * for the first screen of a tab; it shrinks into the bar once the body scrolls.
 */
export function ScreenHeader({
  title,
  detail,
  leave = "back",
  leaveLabel,
  onLeave,
  actions,
  large = false,
}: {
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly leave?: "back" | "close";
  /** The name of the back or close button for assistive technology. */
  readonly leaveLabel?: string;
  /** Goes back or closes; without it the bar has no such button, as on a tab's first screen. */
  readonly onLeave?: () => void;
  readonly actions?: ReactNode;
  readonly large?: boolean;
}) {
  const Title = large ? "p" : "h1";
  const Icon = leave === "close" ? XIcon : ArrowLeftIcon;
  const swap = large && "hidden group-data-[scrolled]/screen:flex";
  return (
    <header
      data-slot="screen-header"
      className="flex shrink-0 flex-col border-b border-transparent transition-colors ease-fade group-data-[scrolled]/screen:border-line-subtle"
    >
      <div
        className={cn(
          "grid min-h-(--am-mobile-bar-top) grid-cols-[minmax(var(--am-mobile-touch-target),1fr)_minmax(0,auto)_minmax(var(--am-mobile-touch-target),1fr)] items-center px-inset-tight",
          large && !onLeave && !actions && "hidden group-data-[scrolled]/screen:grid",
        )}
      >
        <div className="flex justify-start">
          {onLeave && (
            <Button variant="ghost" size="icon" aria-label={leaveLabel} onClick={onLeave} className="text-text-primary">
              <Icon aria-hidden className="size-(--am-mobile-bar-icon)" />
            </Button>
          )}
        </div>
        <div className={cn("flex min-w-0 flex-col items-center text-center", swap)}>
          <Title className="max-w-full truncate text-heading-16">{title}</Title>
          {detail && <p className="max-w-full truncate text-copy-14 text-text-secondary">{detail}</p>}
        </div>
        <div className="col-start-3 flex justify-end">{actions}</div>
      </div>
      {large && (
        <div className="flex flex-col px-(--am-mobile-margin-compact) py-inset group-data-[scrolled]/screen:hidden">
          <h1 className="text-heading-32">{title}</h1>
          {detail && <p className="text-copy-14 text-text-secondary">{detail}</p>}
        </div>
      )}
    </header>
  );
}
