import { useEffect, useId, useRef } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing, overlayGround } from "../shared/styles";

/** The edge of the screen half a ring stands on; it opens away from it. */
export type RingEdge = "left" | "right" | "top" | "bottom";

export interface RingAction {
  readonly value: string;
  readonly label: string;
  readonly icon: ReactNode;
  readonly disabled?: boolean;
}

/** The part of the ring's reach that its centre takes. */
const hole = 1 / 3;
const middle = (1 + hole) / 2;
const full = 2 * Math.PI;

/** The direction of an action in radians, clockwise from the right. A whole ring starts at the top; half a ring runs along its edge. */
function direction(index: number, count: number, edge: RingEdge | undefined): number {
  if (edge === undefined) return (index / count) * full - full / 4;
  const along = ((index + 0.5) / count) * (full / 2);
  if (edge === "left") return along - full / 4;
  if (edge === "right") return -along - full / 4;
  return edge === "top" ? full / 2 - along : full / 2 + along;
}

const point = (angle: number, reach: number) => `${(Math.cos(angle) * reach).toFixed(4)} ${(Math.sin(angle) * reach).toFixed(4)}`;

function wedge(angle: number, share: number): string {
  const [from, to] = [angle - share / 2, angle + share / 2];
  return `M${point(from, hole)}L${point(from, 1)}A1 1 0 0 1 ${point(to, 1)}L${point(to, hole)}A${hole} ${hole} 0 0 0 ${point(from, hole)}Z`;
}

/**
 * The action that lies in the direction of a pointer `x` and `y` away from the centre, however far it is; nothing while the
 * pointer is still over the centre, which is `reach` times a third wide to each side.
 */
export function ringActionAt(x: number, y: number, reach: number, count: number, edge?: RingEdge): number | undefined {
  if (count === 0 || Math.hypot(x, y) < reach * hole) return undefined;
  const at = Math.atan2(y, x);
  const away = (index: number) => Math.abs(((at - direction(index, count, edge) + full * 1.5) % full) - full / 2);
  return Array.from({ length: count }, (_, index) => index).reduce((best, index) => (away(index) < away(best) ? index : best), 0);
}

const boxes = {
  whole: "aspect-square w-action-ring-width rounded-pill",
  left: "aspect-1/2 h-action-ring-half rounded-r-pill",
  right: "aspect-1/2 h-action-ring-half rounded-l-pill",
  top: "aspect-2/1 w-action-ring-half rounded-b-pill",
  bottom: "aspect-2/1 w-action-ring-half rounded-t-pill",
} as const;
const views = { whole: "-1 -1 2 2", left: "0 -1 1 2", right: "-1 -1 1 2", top: "-1 0 2 1", bottom: "-1 -1 2 1" } as const;
/** Where the centre of the ring lies in its box, and how many times the reach the box is wide and high. */
const frames = {
  whole: { x: 0.5, y: 0.5, width: 2, height: 2 },
  left: { x: 0, y: 0.5, width: 1, height: 2 },
  right: { x: 1, y: 0.5, width: 1, height: 2 },
  top: { x: 0.5, y: 0, width: 2, height: 1 },
  bottom: { x: 0.5, y: 1, width: 2, height: 1 },
} as const;
const centres = {
  whole: "rounded-pill",
  left: "rounded-r-pill",
  right: "rounded-l-pill",
  top: "rounded-b-pill",
  bottom: "rounded-t-pill",
} as const;

/** How wide the words of an action may be: as wide as its part of the ring, and never over the edge of the screen. */
function room(angle: number, share: number, edge: RingEdge | undefined): number {
  const wide = Math.min(0.6, 2 * middle * Math.sin(Math.min(share, Math.PI) / 2));
  return edge === "left" || edge === "right" ? Math.min(wide, 2 * middle * Math.abs(Math.cos(angle))) : wide;
}

const percent = (part: number) => `${(part * 100).toFixed(3)}%`;

/**
 * Up to eight actions around the pointer, each in a direction of its own, so the hand learns them: point and let go, or
 * press. The direction alone counts, not how far the pointer goes. The centre holds the one act that is always there. Near an
 * edge of the screen it is half a ring on that `edge`. The keys 1 to 8 choose at once; the arrow keys go round, Enter chooses.
 */
export function ActionRing({
  label,
  actions,
  centre,
  edge,
  follows = true,
  value,
  onValueChange,
  onSelect,
  onClose,
}: {
  /** The ring's name for assistive technology. */
  readonly label: string;
  readonly actions: readonly RingAction[];
  readonly centre: { readonly label: string; readonly icon: ReactNode };
  readonly edge?: RingEdge;
  /** The pointer chooses by its direction wherever it is; off in a ring that is part of a page, where only a press counts. */
  readonly follows?: boolean;
  /** The action pointed at; none is the centre. */
  readonly value: string | undefined;
  readonly onValueChange: (value: string | undefined) => void;
  /** An action is chosen; none is the centre. */
  readonly onSelect: (value: string | undefined) => void;
  /** Escape, or whatever else puts it away with nothing chosen. */
  readonly onClose?: () => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const shape = edge ?? "whole";
  const frame = frames[shape];
  const share = (edge === undefined ? full : full / 2) / actions.length;
  const pointed = actions.findIndex((action) => action.value === value);

  useEffect(() => {
    if (!follows) return undefined;
    const follow = (event: PointerEvent) => {
      const box = root.current?.getBoundingClientRect();
      if (!box) return;
      const reach = box.height / frame.height;
      const index = ringActionAt(event.clientX - box.left - box.width * frame.x, event.clientY - box.top - box.height * frame.y, reach, actions.length, edge);
      const action = index === undefined ? undefined : actions[index];
      const next = action?.disabled === true ? undefined : action?.value;
      if (next !== value) onValueChange(next);
    };
    window.addEventListener("pointermove", follow);
    return () => {
      window.removeEventListener("pointermove", follow);
    };
  }, [actions, edge, follows, frame, value, onValueChange]);

  const press = (event: KeyboardEvent) => {
    const numbered = /^[1-8]$/.test(event.key) ? actions[Number(event.key) - 1] : undefined;
    if (numbered !== undefined) {
      if (numbered.disabled !== true) onSelect(numbered.value);
    } else if (event.key === "Escape") onClose?.();
    else if (event.key.startsWith("Arrow")) {
      const open = actions.filter((action) => action.disabled !== true);
      const now = open.findIndex((action) => action.value === value);
      const on = event.key === "ArrowRight" || event.key === "ArrowDown";
      const next = now === -1 ? (on ? 0 : open.length - 1) : (now + (on ? 1 : -1) + open.length) % open.length;
      onValueChange(open[next]?.value);
    } else return;
    event.preventDefault();
  };

  return (
    <div
      ref={root}
      role="menu"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={`${id}-${pointed === -1 ? "centre" : String(pointed)}`}
      data-slot="action-ring"
      onKeyDown={press}
      className={cn("relative touch-none overflow-hidden shadow-menu outline-none select-none", overlayGround, boxes[shape])}
    >
      <svg aria-hidden viewBox={views[shape]} className="absolute inset-0 size-full">
        {actions.map((action, index) => (
          <path
            key={action.value}
            d={wedge(direction(index, actions.length, edge), share)}
            className={index === pointed ? "fill-accent-default" : "fill-transparent"}
            onClick={() => {
              if (action.disabled !== true) onSelect(action.value);
            }}
          />
        ))}
        {actions.map((action, index) => {
          const from = direction(index, actions.length, edge) + share / 2;
          return (
            <path
              key={action.value}
              d={`M${point(from, hole)}L${point(from, 1)}`}
              vectorEffect="non-scaling-stroke"
              className="stroke-line-subtle [stroke-width:var(--am-border-width-hairline)]"
            />
          );
        })}
      </svg>
      {actions.map((action, index) => {
        const angle = direction(index, actions.length, edge);
        return (
          <button
            key={action.value}
            id={`${id}-${String(index)}`}
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={action.disabled}
            onClick={() => {
              onSelect(action.value);
            }}
            style={{
              left: percent(frame.x + (Math.cos(angle) * middle) / frame.width),
              top: percent(frame.y + (Math.sin(angle) * middle) / frame.height),
              width: percent(room(angle, share, edge) / frame.width),
            }}
            className={cn(
              "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-inline-gap p-inset-tight text-center text-label-12 disabled:opacity-disabled [&_svg]:size-icon-lg",
              index === pointed ? "text-text-on-accent" : "text-text-primary",
            )}
          >
            {action.icon}
            {action.label}
          </button>
        );
      })}
      <button
        id={`${id}-centre`}
        type="button"
        role="menuitem"
        tabIndex={-1}
        onClick={() => {
          onSelect(undefined);
        }}
        style={{
          left: percent(frame.x * (1 - hole)),
          top: percent(frame.y * (1 - hole)),
          width: percent(hole),
          height: percent(hole),
        }}
        className={cn(
          focusRing,
          "absolute flex flex-col items-center justify-center gap-inline-gap p-inset-tight text-center text-label-12 text-text-primary shadow-base",
          pointed === -1 ? "bg-surface-active" : "bg-surface-sunken",
          centres[shape],
        )}
      >
        {centre.icon}
        {centre.label}
      </button>
    </div>
  );
}
