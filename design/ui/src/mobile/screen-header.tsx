import { ArrowLeftIcon, XIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { Button } from "../shared/button";
import { cn } from "../shared/cn";
import { innerTitle, screenTitle } from "../shared/styles";

/**
 * The bar at the top of a screen: the way back, the title in the middle with a line under it, one or two actions. A
 * screen opened over another closes (`leave="close"`); one further in goes back. `large` sets the title big at the left,
 * for the first screen of a tab; it shrinks into the bar once the body scrolls. `start` keeps it in the bar, at the left.
 */
export function ScreenHeader({
  title,
  detail,
  leave = "back",
  leaveLabel,
  onLeave,
  actions,
  large = false,
  start = false,
  field,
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
  /** Sets the title at the left of the bar and not in its middle. */
  readonly start?: boolean;
  /** Stands in the bar in place of the title, as wide as the room between the buttons: a bare `SearchInput`. */
  readonly field?: ReactNode;
}) {
  const Title = large ? "p" : "h1";
  const Icon = leave === "close" ? XIcon : ArrowLeftIcon;
  const swap = large && "hidden group-data-[scrolled]/screen:flex";
  return (
    <header
      data-slot="screen-header"
      className="flex shrink-0 flex-col border-b-(length:--am-look-screen-header-line-width,var(--am-border-width-default)) border-solid border-transparent [color:var(--am-look-screen-header-text,inherit)] bg-(--am-look-screen-header-ground,transparent) transition-colors ease-fade group-data-[scrolled]/screen:border-line-subtle"
    >
      <div
        className={cn(
          "grid min-h-(--am-mobile-bar-top) items-center pr-(--am-look-screen-header-end,var(--am-density-inset-tight)) pl-inset-tight",
          start || field
            ? "grid-cols-[auto_minmax(0,1fr)_auto]"
            : "grid-cols-[minmax(var(--am-mobile-touch-target),1fr)_minmax(0,auto)_minmax(var(--am-mobile-touch-target),1fr)]",
          large && !onLeave && !actions && "hidden group-data-[scrolled]/screen:grid",
        )}
      >
        <div className="flex justify-start">
          {onLeave && (
            <Button variant="ghost" size="icon" aria-label={leaveLabel} onClick={onLeave} className="text-(--am-look-screen-header-icon,var(--am-color-text-primary))">
              <Icon aria-hidden className="size-(--am-mobile-bar-icon)" />
            </Button>
          )}
        </div>
        {field ? <div className="min-w-0 px-inset-tight">{field}</div> : (
        <div className={cn("flex min-w-0 flex-col", start ? "items-start text-left" : "items-center text-center", start && !onLeave && "pl-inset-wide", swap)}>
          <Title className={cn("max-w-full truncate", onLeave ? innerTitle : screenTitle)}>{title}</Title>
          {detail && <p className="max-w-full truncate text-copy-14 text-text-secondary">{detail}</p>}
        </div>
        )}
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
