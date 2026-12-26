import { MinusIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../shared/button";

/**
 * The top of a window that draws its own frame: the app's mark, the window's name with a `status` after it, the
 * window's own `actions`, then minimise and close. An empty stretch of it moves the window.
 */
export function TitleBar({
  icon,
  title,
  status,
  actions,
  minimizeLabel,
  onMinimize,
  closeLabel,
  onClose,
}: {
  readonly icon?: ReactNode;
  readonly title: string;
  /** What the window is doing, a `Badge` or a short text. */
  readonly status?: ReactNode;
  readonly actions?: ReactNode;
  /** The name of the button that minimises, for assistive technology. */
  readonly minimizeLabel?: string;
  /** Minimises the window; without it there is no such button, as in a dialog. */
  readonly onMinimize?: () => void;
  readonly closeLabel: string;
  readonly onClose: () => void;
}) {
  return (
    <header
      data-slot="title-bar"
      className="flex h-shell-header shrink-0 items-center gap-row-gap border-b border-line-subtle pr-inset pl-panel-padding select-none"
    >
      {icon !== undefined && (
        <span aria-hidden className="flex shrink-0 items-center text-text-secondary [&_svg]:size-icon-lg">
          {icon}
        </span>
      )}
      <h1 className="min-w-0 truncate text-label-13-strong text-text-primary">{title}</h1>
      {status}
      <div className="ml-auto flex shrink-0 items-center gap-inline-gap">
        {actions}
        {onMinimize && (
          <Button variant="ghost" size="icon" aria-label={minimizeLabel} title={minimizeLabel} onClick={onMinimize}>
            <MinusIcon aria-hidden />
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label={closeLabel} title={closeLabel} onClick={onClose}>
          <XIcon aria-hidden />
        </Button>
      </div>
    </header>
  );
}
