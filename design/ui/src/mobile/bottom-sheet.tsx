import { useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { Button } from "../shared/button";
import { ChevronDownIcon } from "../shared/icons";
import { focusRing, overlayGround, sheetDescription, sheetTitle } from "../shared/styles";

/** A height a sheet rests at: about half of the screen, or all of it below the status bar. */
export type SheetDetent = "medium" | "large";

const room = "calc(100% - var(--safe-area-top, env(safe-area-inset-top)) - var(--am-density-inset))";
const heights: Record<SheetDetent, string> = { medium: "calc(100% * var(--am-mobile-sheet-detent-medium))", large: room };

/** How far a finger moves before a touch is a drag and no longer a tap. */
const slop = 6;

/**
 * A panel that rises from the bottom over the screen, for a choice or a short task that keeps the screen in sight. A
 * drag down, a tap beside it, Escape or its own action closes it. It is as tall as its content; with two `detents` it
 * rests at either, and a drag or a tap on the handle moves between them. With `modal={false}` the screen behind stays
 * undimmed and in use, for a note about what it shows. It lives in the `overlay` of its `Screen`, one at a time;
 * `Sheet` is the web's side panel. `head` puts the tabs of the sheet, or the thing it is about, in place of the title, and
 * `closeButton` a button that closes it in place of the handle.
 */
export function BottomSheet({
  open,
  modal = true,
  handle = true,
  closeButton,
  detents,
  resizeLabel,
  title,
  description,
  head,
  closeLabel,
  onClose,
  children,
  actions,
  centred = false,
  flush = false,
  height,
}: {
  readonly open: boolean;
  readonly modal?: boolean;
  /** The bar at the top that says the sheet can be dragged; without it the sheet stays put until answered. */
  readonly handle?: boolean;
  /** The name of a button at the end of the top that closes the sheet, which then has no handle and can still be dragged. */
  readonly closeButton?: string;
  /** The heights it rests at, the first one when it opens. */
  readonly detents?: readonly SheetDetent[];
  /** The name of the handle of a sheet with two detents, for assistive technology. */
  readonly resizeLabel?: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** What stands at the top; the title and the description are then read by assistive technology alone. */
  readonly head?: ReactNode;
  /** The name of the area beside the sheet, which closes it, for assistive technology. */
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly children?: ReactNode;
  /** The sheet's buttons, stacked, the main one first. */
  readonly actions?: ReactNode;
  /** Sets the title and the description in the middle. */
  readonly centred?: boolean;
  /** Runs the children from edge to edge, for a plain `ListSection`. */
  readonly flush?: boolean;
  /** Its height in pixels above the system's own bar, whatever it holds; at most what the screen has room for. */
  readonly height?: number;
}) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const [moved, setMoved] = useState(0);
  const [picked, setPicked] = useState<SheetDetent | undefined>(undefined);
  if (!open) return null;

  const detent = picked ?? detents?.[0];
  const resizable = detents !== undefined && detents.length > 1;
  const close = () => {
    setPicked(undefined);
    onClose();
  };
  const release = () => {
    const height = panel.current?.offsetHeight ?? 0;
    if (resizable && moved < -slop) setPicked("large");
    else if (moved > height / 4) {
      if (resizable && detent === "large" && moved < height / 2) setPicked("medium");
      else close();
    }
    start.current = null;
    setMoved(0);
  };
  const bare = closeButton !== undefined;
  const drag = (handle || bare) && {
    onPointerDown: (event: PointerEvent) => {
      start.current = event.clientY;
    },
    onPointerMove: (event: PointerEvent) => {
      if (start.current === null) return;
      const by = event.clientY - start.current;
      if (moved === 0 && Math.abs(by) < slop) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setMoved(by);
    },
    onPointerUp: release,
    onPointerCancel: () => {
      start.current = null;
      setMoved(0);
    },
  };
  const bar = "h-(--am-mobile-sheet-handle-height) w-(--am-mobile-sheet-handle-width) rounded-pill bg-line-input";
  const style: CSSProperties = {
    maxHeight: room,
    ...(detent && { height: heights[detent] }),
    ...(height !== undefined && { height: `calc(${String(height)}px + var(--safe-area-bottom, env(safe-area-inset-bottom)))` }),
    ...(moved > 0 && { transform: `translateY(${String(moved)}px)`, transition: "none" }),
  };
  return (
    <div
      data-slot="bottom-sheet"
      className={cn("absolute inset-0 z-10 flex flex-col items-center justify-end", !modal && "pointer-events-none")}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      {modal && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={close}
          className="absolute inset-0 animate-in cursor-default bg-surface-scrim duration-(--am-motion-fade-duration) fade-in-0"
        />
      )}
      <div
        ref={panel}
        role="dialog"
        aria-modal={modal}
        aria-labelledby={id}
        style={style}
        className={`pointer-events-auto relative flex w-full max-w-(--am-mobile-sheet-max-width) animate-in flex-col rounded-t-(--am-look-bottom-sheet-radius,var(--am-radius-overlay)) ${overlayGround} [background-color:var(--am-look-bottom-sheet-ground,var(--am-color-surface-overlay))] pb-[max(var(--am-density-card-padding),var(--safe-area-bottom,env(safe-area-inset-bottom)))] text-text-primary shadow-(--am-look-bottom-sheet-shadow,var(--am-elevation-modal)) transition-[height,transform] duration-(--am-look-bottom-sheet-enter-duration,var(--am-motion-slide-duration)) ease-(--am-look-bottom-sheet-enter-easing,var(--am-motion-slide-easing)) slide-in-from-bottom`}
      >
        <div
          {...drag}
          className={cn(
            "flex shrink-0 flex-col pb-stack-gap",
            drag && "cursor-grab touch-none select-none",
            bare ? "pt-(--am-look-bottom-sheet-head-gap,var(--am-density-inset))" : !handle && "pt-card-padding",
          )}
        >
          {handle &&
            !bare &&
            (resizable ? (
              <button
                type="button"
                aria-label={resizeLabel}
                onClick={() => {
                  setPicked(detent === "large" ? "medium" : "large");
                }}
                className={cn("relative flex h-icon-xl w-(--am-mobile-touch-target) items-center justify-center self-center rounded-control", focusRing)}
              >
                <span className={bar} />
              </button>
            ) : (
              <span aria-hidden className="flex h-icon-xl items-center justify-center self-center">
                <span className={bar} />
              </span>
            ))}
          <div className="flex items-center">
            {head && <div className="min-w-0 flex-1">{head}</div>}
            <div className={head ? "sr-only" : cn("flex min-w-0 flex-1 flex-col gap-(--am-look-bottom-sheet-description-gap,var(--am-density-inline-gap)) px-(--am-look-bottom-sheet-padding,var(--am-mobile-margin-compact))", centred && "text-center")}>
              <h2 id={id} className={sheetTitle}>
                {title}
              </h2>
              {description && <p className={`text-(color:--am-look-bottom-sheet-text-description,var(--am-color-text-secondary)) ${sheetDescription}`}>{description}</p>}
            </div>
            {bare && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={closeButton}
                onClick={close}
                className="mr-(--am-look-bottom-sheet-close-end,var(--am-density-inset)) shrink-0 text-(--am-look-bottom-sheet-close,var(--am-color-text-secondary))"
              >
                <ChevronDownIcon aria-hidden className="size-(--am-look-bottom-sheet-close-size,var(--am-density-icon-lg))" />
              </Button>
            )}
          </div>
        </div>
        {children && (
          <div className={cn("-my-hairline-width flex min-h-0 flex-1 flex-col gap-stack-gap overflow-x-hidden overflow-y-auto overscroll-contain py-hairline-width", !flush && "px-(--am-mobile-margin-compact)")}>
            {children}
          </div>
        )}
        {actions && (
          <div className="flex shrink-0 flex-col gap-(--am-mobile-touch-gap) px-(--am-look-bottom-sheet-action-padding,var(--am-mobile-margin-compact)) pt-(--am-look-bottom-sheet-action-gap,var(--am-density-stack-gap))">{actions}</div>
        )}
      </div>
    </div>
  );
}
