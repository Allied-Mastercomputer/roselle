import { MinusIcon, SquareIcon, XIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { cn } from "../shared/cn";

/** A caption button: the bar's full height, so the corner of the window itself can be hit. */
const caption =
  "flex h-full w-shell-header shrink-0 items-center justify-center text-text-secondary outline-none transition-colors ease-fade hover:bg-surface-hover hover:text-text-primary focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-line-focus active:bg-surface-active [&_svg]:size-icon";

/**
 * The top of a window that draws its own frame: the app's mark, the window's name with a `status` after it, the
 * window's own `actions`, then minimise, maximise and close, up against the corner. An empty stretch of it moves the window.
 */
export function TitleBar({
  icon,
  title,
  status,
  actions,
  minimizeLabel,
  onMinimize,
  maximizeLabel,
  onMaximize,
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
  readonly maximizeLabel?: string;
  /** Fills the screen with the window, or takes it back; without it there is no such button. */
  readonly onMaximize?: () => void;
  readonly closeLabel: string;
  readonly onClose: () => void;
}) {
  return (
    <header
      data-slot="title-bar"
      className="flex h-shell-header shrink-0 items-center gap-row-gap border-b border-line-subtle pl-panel-padding select-none"
    >
      {icon !== undefined && (
        <span aria-hidden className="flex shrink-0 items-center text-text-secondary [&_svg]:size-icon-lg">
          {icon}
        </span>
      )}
      <h1 className="min-w-0 truncate text-label-13-strong text-text-primary">{title}</h1>
      {status}
      <div className="ml-auto flex h-full shrink-0 items-center">
        {actions !== undefined && <div className="flex items-center gap-inline-gap pr-inset">{actions}</div>}
        {onMinimize && (
          <button type="button" aria-label={minimizeLabel} title={minimizeLabel} onClick={onMinimize} className={caption}>
            <MinusIcon aria-hidden />
          </button>
        )}
        {onMaximize && (
          <button type="button" aria-label={maximizeLabel} title={maximizeLabel} onClick={onMaximize} className={caption}>
            <SquareIcon aria-hidden />
          </button>
        )}
        <button
          type="button"
          aria-label={closeLabel}
          title={closeLabel}
          onClick={onClose}
          className={cn(caption, "hover:bg-status-danger-solid hover:text-status-danger-on-solid active:bg-status-danger-solid/pressed")}
        >
          <XIcon aria-hidden />
        </button>
      </div>
    </header>
  );
}
