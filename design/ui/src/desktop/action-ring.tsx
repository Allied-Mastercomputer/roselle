import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing, overlayGround } from "../shared/styles";

/** The edge of the screen half a ring stands on; it opens away from it. */
export type RingEdge = "left" | "right" | "top" | "bottom";

export interface RingAction {
  readonly value: string;
  readonly label: string;
  readonly icon: ReactNode;
  /** What comes of it right now, in a few words: which screen, how long, how many. */
  readonly detail?: string;
  /** What it is about to take or open, as a picture that fills the middle; without it the middle shows the icon. */
  readonly media?: ReactNode;
  /** `danger` for what starts or ends a recording. */
  readonly tone?: "accent" | "danger";
  readonly disabled?: boolean;
}

/** How large the middle is, and from where to where the mark on the band runs, as parts of the reach. */
const parts = { whole: { middle: 0.54, from: 0.575, to: 0.965 }, half: { middle: 0.63, from: 0.66, to: 0.97 } } as const;
const corner = 0.07;
/** How far the pointer goes before a direction counts, as a part of the reach: a short flick is enough. */
const still = 0.2;
/** The mark is never wider than this, in radians, with few actions. */
const widest = 0.95;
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

/** The mark behind the action pointed at, drawn to the right: a piece of the band with round corners. */
function mark(wide: number, from: number, to: number): string {
  const half = wide / 2;
  const [near, far] = [half - corner / from, half - corner / to];
  return [
    `M${point(-far, to)}A${String(to)} ${String(to)} 0 0 1 ${point(far, to)}`,
    `Q${point(half, to)} ${point(half, to - corner)}L${point(half, from + corner)}`,
    `Q${point(half, from)} ${point(near, from)}A${String(from)} ${String(from)} 0 0 0 ${point(-near, from)}`,
    `Q${point(-half, from)} ${point(-half, from + corner)}L${point(-half, to - corner)}Q${point(-half, to)} ${point(-far, to)}Z`,
  ].join("");
}

/**
 * The action that lies in the direction of a pointer `x` and `y` away from the centre, however far it is; nothing while the
 * pointer has hardly moved.
 */
export function ringActionAt(x: number, y: number, reach: number, count: number, edge?: RingEdge): number | undefined {
  if (count === 0 || Math.hypot(x, y) < reach * still) return undefined;
  const at = Math.atan2(y, x);
  const away = (index: number) => Math.abs(((at - direction(index, count, edge) + full * 1.5) % full) - full / 2);
  return Array.from({ length: count }, (_, index) => index).reduce((best, index) => (away(index) < away(best) ? index : best), 0);
}

/** Its box, its round side, where its words stand, and where its centre lies in the box, whose sides are so many times the reach. */
const shapes = {
  whole: { box: "aspect-square w-action-ring-width", round: "rounded-pill", words: "top-full mt-row-gap -translate-x-1/2", view: "-1 -1 2 2", x: 0.5, y: 0.5, width: 2, height: 2 },
  left: { box: "aspect-1/2 h-action-ring-half", round: "rounded-r-pill", words: "left-full ml-row-gap -translate-y-1/2", view: "0 -1 1 2", x: 0, y: 0.5, width: 1, height: 2 },
  right: { box: "aspect-1/2 h-action-ring-half", round: "rounded-l-pill", words: "right-full mr-row-gap -translate-y-1/2", view: "-1 -1 1 2", x: 1, y: 0.5, width: 1, height: 2 },
  top: { box: "aspect-2/1 w-action-ring-half", round: "rounded-b-pill", words: "top-full mt-row-gap -translate-x-1/2", view: "-1 0 2 1", x: 0.5, y: 0, width: 2, height: 1 },
  bottom: { box: "aspect-2/1 w-action-ring-half", round: "rounded-t-pill", words: "bottom-full mb-row-gap -translate-x-1/2", view: "-1 -1 2 1", x: 0.5, y: 1, width: 2, height: 1 },
} as const;

const percent = (part: number) => `${(part * 100).toFixed(3)}%`;

/** The turn that brings the mark to `angle` the short way round. */
const nearest = (turn: number, angle: number) => turn + (((((angle - turn) % full) + full * 1.5) % full) - full / 2);

/**
 * Up to eight actions on a band around the pointer, each in a direction of its own, so the hand learns them: a flick and let
 * go, or a press. The direction alone counts, not how far the pointer goes. The middle is a mirror: it shows what the action
 * pointed at is about to take, and with nothing pointed at it is the one act that is always there. The words stand outside,
 * always in the same place. Near an `edge` of the screen it is half a ring. Each action carries its number: that key chooses it at once, with no pointer; the arrow keys go
 * round, Enter chooses.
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
  readonly centre: Pick<RingAction, "label" | "icon" | "detail">;
  readonly edge?: RingEdge;
  /** The pointer chooses by its direction wherever it is; off in a ring that is part of a page, where only a press counts. */
  readonly follows?: boolean;
  /** The action pointed at; none is the middle. */
  readonly value: string | undefined;
  readonly onValueChange: (value: string | undefined) => void;
  /** An action is chosen; none is the middle. */
  readonly onSelect: (value: string | undefined) => void;
  /** Escape, or whatever else puts it away with nothing chosen. */
  readonly onClose?: () => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const shape = shapes[edge ?? "whole"];
  const { middle, from, to } = parts[edge === undefined ? "whole" : "half"];
  const share = (edge === undefined ? full : full / 2) / Math.max(actions.length, 1);
  const pointed = actions.findIndex((action) => action.value === value);
  const now = actions[pointed] ?? centre;
  const media = actions[pointed]?.media;
  const [turn, setTurn] = useState(() => direction(Math.max(pointed, 0), actions.length, edge));
  const next = pointed === -1 ? turn : nearest(turn, direction(pointed, actions.length, edge));
  if (Math.abs(next - turn) > 0.001) setTurn(next);

  useEffect(() => {
    if (!follows) return undefined;
    const follow = (event: PointerEvent) => {
      const box = root.current?.getBoundingClientRect();
      if (!box) return;
      const index = ringActionAt(event.clientX - box.left - box.width * shape.x, event.clientY - box.top - box.height * shape.y, box.height / shape.height, actions.length, edge);
      const action = index === undefined ? undefined : actions[index];
      const chosen = action?.disabled === true ? undefined : action?.value;
      if (chosen !== value) onValueChange(chosen);
    };
    window.addEventListener("pointermove", follow);
    return () => {
      window.removeEventListener("pointermove", follow);
    };
  }, [actions, edge, follows, shape, value, onValueChange]);

  const press = (event: KeyboardEvent) => {
    const numbered = /^[1-8]$/.test(event.key) ? actions[Number(event.key) - 1] : undefined;
    if (numbered !== undefined) {
      if (numbered.disabled !== true) onSelect(numbered.value);
    } else if (event.key === "Escape") onClose?.();
    else if (event.key === "Enter") onSelect(value);
    else if (event.key.startsWith("Arrow")) {
      const open = actions.filter((action) => action.disabled !== true);
      const at = open.findIndex((action) => action.value === value);
      const on = event.key === "ArrowRight" || event.key === "ArrowDown";
      const step = at === -1 ? (on ? 0 : open.length - 1) : (at + (on ? 1 : -1) + open.length) % open.length;
      onValueChange(open[step]?.value);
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
      className={cn("relative shrink-0 touch-none shadow-menu transition-opacity ease-fade outline-none select-none starting:opacity-0", overlayGround, shape.box, shape.round)}
    >
      <svg aria-hidden viewBox={shape.view} className="absolute inset-0 size-full overflow-hidden">
        <path
          d={mark(Math.min(share * 0.86, widest), from, to)}
          style={{ transform: `rotate(${turn.toFixed(4)}rad)` }}
          className={cn(
            "transition-[transform,opacity,fill] ease-fade",
            actions[pointed]?.tone === "danger" ? "fill-status-danger-solid" : "fill-accent-default",
            pointed === -1 && "opacity-0",
          )}
        />
      </svg>
      {actions.map((action, index) => {
        const angle = direction(index, actions.length, edge);
        const reach = (from + to) / 2;
        return (
          <button
            key={action.value}
            id={`${id}-${String(index)}`}
            type="button"
            role="menuitem"
            tabIndex={-1}
            aria-label={action.label}
            disabled={action.disabled}
            onClick={() => {
              onSelect(action.value);
            }}
            style={{ left: percent(shape.x + (Math.cos(angle) * reach) / shape.width), top: percent(shape.y + (Math.sin(angle) * reach) / shape.height) }}
            className={cn(
              "absolute flex size-control-lg -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center transition-colors ease-fade disabled:opacity-disabled [&_svg]:size-icon",
              index !== pointed && "text-text-secondary",
              index === pointed && (action.tone === "danger" ? "text-status-danger-on-solid" : "text-text-on-accent"),
            )}
          >
            {action.icon}
            <span aria-hidden className={cn("text-label-12 tabular-nums", index !== pointed && "text-text-tertiary")}>
              {index + 1}
            </span>
          </button>
        );
      })}
      <button
        id={`${id}-centre`}
        type="button"
        role="menuitem"
        tabIndex={-1}
        aria-label={centre.label}
        onClick={() => {
          onSelect(follows ? value : undefined);
        }}
        style={{ left: percent(shape.x * (1 - middle)), top: percent(shape.y * (1 - middle)), width: percent(middle), height: percent(middle) }}
        className={cn(focusRing, "absolute flex items-center justify-center overflow-hidden bg-surface-sunken text-text-primary shadow-base [&_svg]:size-icon-xl", shape.round)}
      >
        {media === undefined ? (
          now.icon
        ) : (
          <span
            className="absolute"
            style={{
              left: percent(shape.x - 1 / shape.width),
              top: percent(shape.y - 1 / shape.height),
              width: percent(2 / shape.width),
              height: percent(2 / shape.height),
            }}
          >
            {media}
          </span>
        )}
      </button>
      <div role="status" style={shape.width >= shape.height ? { left: "50%" } : { top: "50%" }} className={cn("pointer-events-none absolute flex items-baseline gap-row-gap rounded-control px-inset-wide py-inset-tight whitespace-nowrap text-text-primary shadow-menu", overlayGround, shape.words)}>
        <span className="text-label-13-strong">{now.label}</span>
        {now.detail !== undefined && <span className="text-label-12 text-text-secondary">{now.detail}</span>}
      </div>
    </div>
  );
}
