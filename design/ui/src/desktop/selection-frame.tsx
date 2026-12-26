import { cn } from "../shared/cn";

/** Where the handles stand, across and down: the corners and the middle of each side. */
const handles = [
  ["0%", "0%"],
  ["50%", "0%"],
  ["100%", "0%"],
  ["0%", "50%"],
  ["100%", "50%"],
  ["0%", "100%"],
  ["50%", "100%"],
  ["100%", "100%"],
] as const;

/**
 * The part of the screen in use, over everything else, placed in the pixels of its container. With `handles` it can
 * still be resized; `tone="live"` is the frame around a recording; `shade` dims what lies outside.
 */
export function SelectionFrame({
  x,
  y,
  width,
  height,
  tone = "accent",
  withHandles = false,
  shade = false,
}: {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly tone?: "accent" | "live";
  readonly withHandles?: boolean;
  readonly shade?: boolean;
}) {
  return (
    <div
      aria-hidden
      data-slot="selection-frame"
      className="pointer-events-none absolute"
      style={{ left: x, top: y, width, height, ...(shade ? { boxShadow: "0 0 0 100vmax var(--am-color-surface-scrim)" } : {}) }}
    >
      <span className={cn("absolute inset-0 outline-2", tone === "live" ? "outline-status-danger-solid" : "outline-accent-default")} />
      {withHandles &&
        handles.map(([left, top]) => (
          <span
            key={left + top}
            style={{ left, top, transform: "translate(-50%, -50%)" }}
            className="absolute size-inset-wide rounded-pill bg-accent-default"
          />
        ))}
    </div>
  );
}
