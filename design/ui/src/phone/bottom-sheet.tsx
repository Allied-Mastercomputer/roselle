import { useId, type ReactNode } from "react";

/**
 * A panel that rises from the bottom over the screen, for a choice or a short task that keeps the screen in sight. A
 * tap beside it, Escape or its own action closes it. It lives in the `overlay` of its `Screen`; `Sheet` is the web's
 * side panel.
 */
export function BottomSheet({
  open,
  title,
  description,
  closeLabel,
  onClose,
  children,
  actions,
}: {
  readonly open: boolean;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** The name of the area beside the sheet, which closes it, for assistive technology. */
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly children?: ReactNode;
  /** The sheet's buttons, stacked, the main one first. */
  readonly actions?: ReactNode;
}) {
  const id = useId();
  if (!open) return null;
  return (
    <div
      data-slot="bottom-sheet"
      className="absolute inset-0 z-10 flex flex-col justify-end"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <button type="button" aria-label={closeLabel} onClick={onClose} className="min-h-0 flex-1 cursor-default bg-surface-scrim" />
      <div className="bg-surface-scrim">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={id}
          className="flex max-h-full flex-col gap-stack-gap rounded-t-overlay border-t border-line-strong bg-surface-overlay px-(--am-phone-margin-compact) pt-inset pb-[max(var(--am-density-card-padding),var(--safe-area-bottom,env(safe-area-inset-bottom)))] text-text-primary shadow-modal"
        >
          <span aria-hidden className="h-(--am-phone-sheet-handle-height) w-(--am-phone-sheet-handle-width) shrink-0 self-center rounded-pill bg-line-strong" />
          <div className="flex flex-col gap-inline-gap">
            <h2 id={id} className="text-heading-20">
              {title}
            </h2>
            {description && <p className="text-body text-text-secondary">{description}</p>}
          </div>
          {children}
          {actions && <div className="flex flex-col gap-row-gap">{actions}</div>}
        </div>
      </div>
    </div>
  );
}
