import type { PointerEvent } from "react";

/** One place a mark is taken hold of, in the pixels of the picture it stands on. */
export interface MarkHandle {
  readonly x: number;
  readonly y: number;
  /** Where a drag goes: along one of the slants, up and down, sideways, around the mark, or anywhere. */
  readonly way: "nwse" | "nesw" | "ns" | "ew" | "turn" | "free";
}

export interface MarkBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const cursors = {
  nwse: "cursor-nwse-resize",
  nesw: "cursor-nesw-resize",
  ns: "cursor-ns-resize",
  ew: "cursor-ew-resize",
  turn: "cursor-grab",
  free: "cursor-crosshair",
} as const;

/** The four corners, for a mark whose size changes as a whole, such as words. */
export function cornerHandles({ x, y, width, height }: MarkBounds): readonly MarkHandle[] {
  return [
    { x, y, way: "nwse" },
    { x: x + width, y, way: "nesw" },
    { x, y: y + height, way: "nesw" },
    { x: x + width, y: y + height, way: "nwse" },
  ];
}

/** The four corners and then the middle of each side, for a box. */
export function boxHandles(bounds: MarkBounds): readonly MarkHandle[] {
  const { x, y, width, height } = bounds;
  return [
    ...cornerHandles(bounds),
    { x: x + width / 2, y, way: "ns" },
    { x, y: y + height / 2, way: "ew" },
    { x: x + width, y: y + height / 2, way: "ew" },
    { x: x + width / 2, y: y + height, way: "ns" },
  ];
}

/** The handle that turns a mark, above the middle of it; it comes after the others. */
export function turnHandle({ x, y, width }: MarkBounds): MarkHandle {
  return { x: x + width / 2, y: y - 28, way: "turn" };
}

/** The two ends of a line or an arrow. */
export function lineHandles(from: { readonly x: number; readonly y: number }, to: { readonly x: number; readonly y: number }): readonly MarkHandle[] {
  return [
    { ...from, way: "free" },
    { ...to, way: "free" },
  ];
}

/**
 * Around the mark that is chosen on a picture: an `outline` for one with a body, and its handles. The app draws the mark,
 * and is told which handle was taken hold of; the mark itself is moved by its body. Each handle is easier to hit than it
 * looks. The keyboard has ways of its own, so a screen reader hears nothing of them.
 */
export function MarkHandles({
  outline,
  handles,
  turned = 0,
  guides = [],
  onGrab,
}: {
  readonly outline?: MarkBounds;
  readonly handles: readonly MarkHandle[];
  /** How far the mark is turned around its middle, in degrees; the handles are given as if it were not. */
  readonly turned?: number;
  /** Lines shown while the mark is dragged and stands in line with another one. */
  readonly guides?: readonly { readonly axis: "x" | "y"; readonly at: number }[];
  readonly onGrab: (index: number, event: PointerEvent<HTMLSpanElement>) => void;
}) {
  const middle = outline && `${outline.x + outline.width / 2}px ${outline.y + outline.height / 2}px`;
  return (
    <div aria-hidden data-slot="mark-handles" className="pointer-events-none absolute inset-0">
      {guides.map(({ axis, at }) => (
        <span key={axis + String(at)} className={axis === "x" ? "absolute inset-y-0 border-l border-status-warning-fg" : "absolute inset-x-0 border-t border-status-warning-fg"} style={axis === "x" ? { left: at } : { top: at }} />
      ))}
      <div className="absolute inset-0" style={{ transform: `rotate(${turned}deg)`, transformOrigin: middle }}>
      {outline && <span className="absolute border border-accent-default" style={{ left: outline.x, top: outline.y, width: outline.width, height: outline.height }} />}
      {handles.map((handle, index) => (
        <span
          key={index}
          style={{ left: handle.x, top: handle.y }}
          onPointerDown={(event) => {
            onGrab(index, event);
          }}
          className={`group/handle pointer-events-auto absolute flex size-control-xs -translate-1/2 touch-none items-center justify-center ${cursors[handle.way]}`}
        >
          <span className="size-inset-wide rounded-pill border-2 border-accent-default bg-surface-ground transition-colors ease-fade group-hover/handle:bg-accent-default" />
        </span>
      ))}
      </div>
    </div>
  );
}